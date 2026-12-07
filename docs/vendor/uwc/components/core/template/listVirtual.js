/*
 * Variable-height list window controller — leaf (no template.js / list.js import).
 *
 * estimatedHeight = seed for unmeasured keys only.
 * Per-key size cache { height, atWidth } invalidates when the list host width
 * changes. Mounted rows are measured after patch; ResizeObserver self-heals
 * drift. Layout is NEVER written through reactive assignState.
 *
 * Layout reads go through overridable methods so happy-dom tests can stub.
 * No observer reports a transform, so while an ancestor of the host animates
 * the window is cut again on each frame (windowOffset).
 */
import { defaultLogger } from '../debug/logger.js';
import { flatParent } from '../dom/flatTree.js';
import { rafCoalesce, rafCoalesceCancel } from '../dom/rafCoalesce.js';
import { ResizeWatch } from '../dom/resizeWatch.js';
import { ScrollDirection } from '../dom/scrollDirection.js';
import { declaredRoot, findScrollableAncestor, scrollEventTarget } from '../dom/scrollRoot.js';
import { distanceFromEnd } from '../dom/stickToBottom.js';
import { scrollsSynthetically, SYNTHETIC_MOTION_ID, SyntheticScroll } from '../dom/syntheticScroll.js';
import { isPrinting, unwatchPrint, watchPrint } from '../environment/print.js';
import { masonryTracks } from '../layout/masonry.js';
import { registerFlushTail } from '../state/pathSubscriptions.js';
import { isFalse, isFunction, isNumber } from '../utilities.js';
import { cutWindow, HeightIndex } from './heightIndex.js';
import { viewKeyIndex, viewWindowIndices } from './listView.js';
const PASSIVE_SCROLL = {
	passive: true,
};
/** A frame of estimate calls stops around this long, so a rebuild never asks for every row. */
const ESTIMATE_FRAME_MS = 2;
/**
 * Rows under the held row that a hold records with their own offsets, so the
 * first one still there keeps its place when the held row leaves: at least
 * the minimum, then down to the foot of the view, at most the maximum.
 */
const ANCHOR_FALLBACKS_MIN = 2;
const ANCHOR_FALLBACKS_MAX = 8;
/**
 * A list under this indexed total never reads the layout clamp. Past it,
 * a synthetic block scroller holds pad pixels back in steps. A native
 * scroller clamps the written pads to one probed layout limit.
 */
const EXTENT_GATE_PX = 16000000;
/** Pixels of pad held back in one step, once a synthetic list passes the gate. */
const HOLD_STEP_PX = 2000000;
/** A written pad at or above this is held back again, so it returns under 4M. */
const HOLD_WRITTEN_HIGH_PX = 5000000;
/** A held pad written under this is held back again, so a boundary does not toggle. */
const HOLD_WRITTEN_LOW_PX = 1000000;
const EXTENT_PROBE_HEIGHT_PX = 1000000000;
/** One probe per page. Zero until a list passes the gate and a document answers. */
let probedLayoutClamp = 0;
const ELEMENT_NODE = 1;
/**
 * Whether a scroll root is the page. The page scrolls the viewport, and the
 * page's own box moves with that scroll.
 * @param {Element|null} root - A scroll root.
 * @returns {boolean} True for the document's scrolling element.
 */
export function isPageRoot(root) {
	return root === document.scrollingElement || root === document.documentElement;
}
/**
 * Whether an animation plays and will end. An infinite one (a busy tail, a
 * pulse) never settles, so it never keeps a window following.
 * @param {Animation} animation - One of an element's animations.
 * @returns {boolean} True while a finite animation plays.
 */
function endsWhileRunning(animation) {
	// That animation is the scroll itself. Treating it as motion would drop the corrections the scroll is carrying.
	if (animation.id === SYNTHETIC_MOTION_ID) {
		return false;
	}
	if (animation.playState !== 'running') {
		return false;
	}
	return Number.isFinite(animation.effect?.getComputedTiming?.().endTime);
}
/**
 * Whether the element or a flat-tree ancestor plays a finite animation. A
 * transform there moves the list on screen with no resize and no scroll.
 * Only elements are asked: a shadow root's or the document's getAnimations
 * answers for its whole subtree, rows included.
 * @param {Element|null|undefined} element - The list host.
 * @returns {boolean} True while something that holds the list is moving.
 */
function inMotion(element) {
	let node = element;
	while (node) {
		if (node.nodeType === ELEMENT_NODE && isFunction(node.getAnimations) && node.getAnimations().some(endsWhileRunning)) {
			return true;
		}
		node = flatParent(node);
	}
	return false;
}
/**
 * Integer compare of two filtered source-index lists.
 * @param {Array<number>|null|undefined} left - Stamped indexes.
 * @param {Array<number>|null|undefined} right - The view's indexes.
 * @returns {boolean} True when both lists hold the same indexes.
 */
function sameSourceIndices(left, right) {
	if (!left || !right) {
		return false;
	}
	const count = left.length;
	if (count !== right.length) {
		return false;
	}
	for (let slot = 0; slot < count; slot += 1) {
		if (left[slot] !== right[slot]) {
			return false;
		}
	}
	return true;
}
/**
 * A row's border-box height at layout precision, from its computed style: the
 * used height, plus padding and border for a box that sizes its content.
 * Neither the row's position nor a transform changes it.
 * @param {Element} element - A connected row.
 * @returns {number} Pixels, or NaN when the style has no used height to give.
 */
function layoutRowHeight(element) {
	if (isFunction(globalThis.getComputedStyle) !== true) {
		return Number.NaN;
	}
	const style = globalThis.getComputedStyle(element);
	const height = Number.parseFloat(style.height);
	if (style.boxSizing === 'border-box') {
		return height;
	}
	const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
	const border = Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth);
	return height + padding + border;
}
/*
 * Keys at positions in `from..to`, where the previous cut's rows now sit.
 * An append leaves them at the front and a prepend moves them to the back,
 * so markEnteredKeys treats the added rows as new without a second key map.
 */
class PriorKeys {
	/**
	 * Remember the index lookup and the positions of the previous cut's rows.
	 * @param {HeightIndex} index - The list index after the rows went in.
	 * @param {number} from - First position of the previous cut's rows.
	 * @param {number} to - Position past the last of them.
	 */
	constructor(index, from, to) {
		this.lookup = index.keyToIndex;
		this.shift = index.shift;
		this.from = from;
		this.to = to;
	}
	/**
	 * Whether the key sat in the previous cut.
	 * @param {*} key - Item key.
	 * @returns {boolean} True when the key was indexed before the rows went in.
	 */
	has(key) {
		const stored = this.lookup.get(key);
		if (stored === undefined) {
			return false;
		}
		const position = stored + this.shift;
		return position >= this.from && position < this.to;
	}
}
/*
 * Every size write goes through here, including a test that sets the map
 * directly. A key the index does not hold is left alone: prune deletes those
 * right after a rebuild. clear() of a non-empty cache marks the index stale.
 */
class SizeCache extends Map {
	/**
	 * Bind the cache to the controller its writes update.
	 * @param {ListVirtualController} controller - The list the sizes belong to.
	 */
	constructor(controller) {
		super();
		this.controller = controller;
	}
	/**
	 * Store a size and tell the list index.
	 * @param {*} key - Item key.
	 * @param {SizeEntry} value - Measured height and width.
	 * @returns {this} The cache.
	 */
	set(key, value) {
		super.set(key, value);
		this.controller.noteSizeWrite(key);
		return this;
	}
	/**
	 * Drop a size and tell the list index.
	 * @param {*} key - Item key.
	 * @returns {boolean} True when the key was present.
	 */
	delete(key) {
		const removed = super.delete(key);
		if (removed === true) {
			this.controller.noteSizeWrite(key);
		}
		return removed;
	}
	/**
	 * Drop every size. A non-empty clear marks the list index stale.
	 * @returns {void}
	 */
	clear() {
		const held = this.size;
		super.clear();
		if (held > 0) {
			this.controller.noteSizeClear();
		}
	}
}
/**
 * Scroll-window slice, plus the pinned row when it sits outside that window.
 * Pads stay on [windowStart, windowEnd). A filtered view's indexes are the
 * raw source indexes, so a sparse pin does not steal the neighbour's key.
 * An unfiltered view keeps the view slot, which is already the source index.
 * @param {Array} viewItems - Full view.
 * @param {number} windowStart - Scroll window start.
 * @param {number} windowEnd - Scroll window end (exclusive).
 * @param {number} pin - pinnedIndex, or -1. A view slot.
 * @returns {{items:Array, sourceIndices:number[]|null}} Mounted view.
 */
export function mountWithPin(viewItems, windowStart, windowEnd, pin) {
	const windowCount = windowEnd - windowStart;
	if (!(pin >= 0) || pin >= viewItems.length || (pin >= windowStart && pin < windowEnd)) {
		return {
			items: viewItems.slice(windowStart, windowEnd),
			sourceIndices: viewWindowIndices(viewItems, windowStart, windowEnd),
		};
	}
	const mounted = new Array(windowCount + 1);
	const sourceIndices = new Array(windowCount + 1);
	if (pin < windowStart) {
		mounted[0] = viewItems[pin];
		sourceIndices[0] = viewKeyIndex(viewItems, pin);
		for (let index = 0; index < windowCount; index += 1) {
			mounted[index + 1] = viewItems[windowStart + index];
			sourceIndices[index + 1] = viewKeyIndex(viewItems, windowStart + index);
		}
	} else {
		for (let index = 0; index < windowCount; index += 1) {
			mounted[index] = viewItems[windowStart + index];
			sourceIndices[index] = viewKeyIndex(viewItems, windowStart + index);
		}
		mounted[windowCount] = viewItems[pin];
		sourceIndices[windowCount] = viewKeyIndex(viewItems, pin);
	}
	return {
		items: mounted,
		sourceIndices,
	};
}
/**
 * Non-reactive layout stamp on a row element (component or light).
 * Survives only while the element lives; durable cache is sizeByKey.
 */
export const LIST_ROW_LAYOUT = Symbol.for('uwc.listRowLayout');
/*
 * Live controllers. The page print watch lives in environment/print.js.
 * While it reports printing, recompute mounts the whole list. Masonry
 * overrides recompute and stays windowed: its rows are placed by column
 * packing, and a zero-pad flow window would stack them in the on-screen band.
 */
const printControllers = new Set();
function onVirtualPrint() {
	const controllers = Array.from(printControllers);
	const count = controllers.length;
	for (let index = 0; index < count; index += 1) {
		controllers[index].refreshWindow(false);
	}
}
function registerPrintController(controller) {
	if (printControllers.has(controller) === true) {
		return;
	}
	const arm = printControllers.size === 0;
	printControllers.add(controller);
	if (arm === true) {
		watchPrint(onVirtualPrint);
	}
}
function unregisterPrintController(controller) {
	if (printControllers.delete(controller) !== true) {
		return;
	}
	if (printControllers.size === 0) {
		unwatchPrint(onVirtualPrint);
	}
}
/*
 * One frame for every list that asked, and one drain at the end of a state
 * flush. A callback per list reads layout the previous list's patch just
 * dirtied, so each drain reads every list, then patches, then measures,
 * then writes. A refresh that captured plays after its own write. The
 * enqueue also arms a frame, so a flush that throws before the drain still
 * runs the lists it queued. A list the flush queued is marked, so that
 * frame reads its keys again. A window schedule is not.
 */
export class VirtualFrameBatch {
	due = new Set();
	refreshed = new Map();
	schedule(controller) {
		if (this.due.has(controller)) {
			return;
		}
		this.due.add(controller);
		rafCoalesce(this, this.run);
	}
	/**
	 * A state flush joins the same due set and arms the frame. The entry is
	 * the motion the refresh captured, or null. A list already due for a
	 * window still counts as queued, because the rows changed.
	 * @param {ListVirtualController} controller - The list the flush refreshed.
	 * @param {object|null} motion - The list's motion, or null when it has none.
	 * @returns {void}
	 */
	enqueue(controller, motion) {
		this.schedule(controller);
		this.refreshed.set(controller, motion ?? null);
	}
	cancel(controller) {
		if (this.due.delete(controller) !== true) {
			return;
		}
		this.releaseRefreshed(controller);
		if (this.due.size === 0) {
			rafCoalesceCancel(this);
		}
	}
	/**
	 * The flush tail. Same passes as a frame, in this microtask. The armed
	 * frame is dropped so the lists are not drained twice.
	 * @returns {void}
	 */
	flushNow() {
		if (this.due.size === 0) {
			return;
		}
		rafCoalesceCancel(this);
		this.run();
	}
	/**
	 * Run one pass. A false result, or a throw, ends that list's frame and
	 * leaves it out of the passes that follow.
	 * @param {Array} controllers - The lists still in this frame.
	 * @param {string} method - The pass, called as this[method](controller).
	 * @returns {Array} The lists the next pass still owes.
	 */
	keepPass(controllers, method) {
		const kept = [];
		const count = controllers.length;
		for (let index = 0; index < count; index += 1) {
			const controller = controllers[index];
			try {
				if (this[method](controller) === false) {
					controller.endFrame();
					this.releaseRefreshed(controller);
					continue;
				}
				kept.push(controller);
			} catch (error) {
				// Component code. Reported like an uncaught callback error, and it stops only this list.
				globalThis.reportError(error);
				controller.endFrame();
				this.releaseRefreshed(controller);
			}
		}
		return kept;
	}
	openDue(controller) {
		controller.beginFrame(this.refreshed.has(controller));
		const spot = controller.spot;
		if (spot?.element?.isConnected === true && spot.virtualController === controller) {
			return true;
		}
		if (controller.attached === true) {
			controller.detach();
		}
		return false;
	}
	readDue(controller) {
		if (controller.attached !== true) {
			controller.attach();
		}
		controller.readPass(this.refreshed.has(controller) !== true);
	}
	patchDue(controller) {
		return controller.patchPass();
	}
	measureDue(controller) {
		controller.measurePass();
	}
	writeDue(controller) {
		controller.writePass();
		const motion = this.refreshed.get(controller);
		if (motion) {
			motion.play();
		}
		this.refreshed.delete(controller);
		controller.endFrame();
	}
	/**
	 * Drop a capture that will not play. The list left the frame.
	 * @param {ListVirtualController} controller - The list that left.
	 * @returns {void}
	 */
	releaseRefreshed(controller) {
		if (this.refreshed.has(controller) !== true) {
			return;
		}
		const motion = this.refreshed.get(controller);
		this.refreshed.delete(controller);
		if (motion) {
			motion.resetCapture();
		}
	}
	run() {
		const due = Array.from(this.due);
		this.due.clear();
		const live = this.keepPass(due, 'openDue');
		const read = this.keepPass(live, 'readDue');
		const patched = this.keepPass(read, 'patchDue');
		const measured = this.keepPass(patched, 'measureDue');
		this.keepPass(measured, 'writeDue');
	}
}
export const virtualFrames = new VirtualFrameBatch();
/**
 * First index whose slot is at or past `target`.
 * @param {Array<number>} slots - Pending item slots, ascending.
 * @param {number} target - Item slot.
 * @returns {number} An index in `0..slots.length`.
 */
function lowerBoundSlot(slots, target) {
	let low = 0;
	let high = slots.length;
	while (low < high) {
		const mid = Math.floor((low + high) / 2);
		if (slots[mid] < target) {
			low = mid + 1;
		} else {
			high = mid;
		}
	}
	return low;
}
/**
 * One `loadingdone` listener per document, held while a controller with an
 * estimate is attached. The listener drops cached hints and does not ask.
 */
class FontWatch {
	controllers = new Set();
	constructor(doc) {
		this.doc = doc;
	}
	handleEvent() {
		const pending = Array.from(this.controllers);
		const count = pending.length;
		for (let index = 0; index < count; index += 1) {
			pending[index].refreshEstimates();
		}
	}
}
const fontWatches = new Map();
function retainFontWatch(controller) {
	if (controller.usesEstimateHint() !== true) {
		return;
	}
	const host = controller.spot?.element;
	const doc = host?.ownerDocument ?? globalThis.document;
	const fontSet = doc?.fonts;
	if (isFunction(fontSet?.addEventListener) !== true) {
		return;
	}
	let watch = fontWatches.get(doc);
	if (!watch) {
		watch = new FontWatch(doc);
		fontSet.addEventListener('loadingdone', watch);
		fontWatches.set(doc, watch);
	}
	watch.controllers.add(controller);
	controller.fontDocument = doc;
}
function releaseFontWatch(controller) {
	const doc = controller.fontDocument;
	if (!doc) {
		return;
	}
	controller.fontDocument = null;
	const watch = fontWatches.get(doc);
	if (!watch) {
		return;
	}
	watch.controllers.delete(controller);
	if (watch.controllers.size > 0) {
		return;
	}
	doc.fonts?.removeEventListener('loadingdone', watch);
	fontWatches.delete(doc);
}
function drainFrameAfterFlush() {
	virtualFrames.flushNow();
}
/**
 * The height a layout engine keeps of a 1e9px box. The node is absolute and
 * hidden so it does not shift the page, and it is gone after the read.
 * @param {Document} doc - The list host's document.
 * @returns {number} offsetHeight, or 0 when the document has nowhere to put the box.
 */
function measureLayoutClamp(doc) {
	const probeRoot = doc.body ?? doc.documentElement;
	if (!probeRoot) {
		return 0;
	}
	const probe = doc.createElement('div');
	probe.style.position = 'absolute';
	probe.style.visibility = 'hidden';
	probe.style.height = `${EXTENT_PROBE_HEIGHT_PX}px`;
	probeRoot.append(probe);
	const reported = probe.offsetHeight;
	probe.remove();
	return reported;
}
/**
 * The one line a controller prints when its pads have to shrink.
 * @param {number} total - Indexed extent, in pixels.
 * @param {number} limit - The probed clamp.
 * @returns {string} The warning.
 */
function extentWarning(total, limit) {
	return `indexed extent ${total}px exceeds the layout limit ${limit}px. Trim with CollectionEngine.trim and ListHandle.keyAtDistance, or set scroll to 'synthetic'.`;
}
/**
 * Pixels of one pad the scroller keeps instead of laying out.
 * Once the pad is tall enough, the written part lands between 2M and 4M.
 * A written part inside 1M to 5M stays, so a reader parked on the boundary
 * does not toggle it, and content around the list stays at least 1M off screen.
 * @param {number} pad - The logical pad, in px.
 * @param {number} held - Pixels held back on the last write.
 * @returns {number} Pixels to hold back.
 */
function heldPad(pad, held) {
	const written = pad - held;
	if (written >= HOLD_WRITTEN_HIGH_PX || (held > 0 && written < HOLD_WRITTEN_LOW_PX)) {
		if (pad >= 2 * HOLD_STEP_PX) {
			return (Math.floor(pad / HOLD_STEP_PX) - 1) * HOLD_STEP_PX;
		}
		return 0;
	}
	return held;
}
registerFlushTail(drainFrameAfterFlush);
/**
 * @typedef {object} VirtualConfig
 * @property {boolean} enabled - Virtual windowing is on.
 * @property {number} estimatedHeight - Seed for unmeasured rows (px).
 * @property {number} overscan - Extra rows kept outside the viewport.
 * @property {Element|Function|null} scrollRoot - The owner's scroll box, or an owner method that answers it.
 */
/**
 * @typedef {object} SizeEntry
 * @property {number} height - Measured row height, in pixels.
 * @property {number} atWidth - List host clientWidth when measured.
 */
export class ListVirtualController {
	spot = null;
	config = null;
	scrollRoot = null;
	windowStart = 0;
	windowEnd = 0;
	padTop = 0;
	padBottom = 0;
	attached = false;
	/** Prefix index for the list layout. Grid and masonry do not cut through it. */
	heightIndex = new HeightIndex();
	/** Pitch buffer for `windowOver`. Never the list index, and it holds no keys. */
	scratchIndex = new HeightIndex();
	/** Row pitches for the grid layout. A row holds its tallest cell, without the gap. */
	gridIndex = new HeightIndex();
	/** Item key to its position in the grid view. */
	gridItems = new Map();
	/** Item key at each grid position, so a size write can re-read one row. */
	gridItemKeys = [];
	/** Stamp of the view the grid index was built from. Null before a build. */
	gridStamp = null;
	/** True when a size clear or a missing measured key needs a grid rebuild. */
	gridStale = false;
	/** @type {SizeCache} durable sizes by item key */
	sizeByKey = new SizeCache(this);
	/** Hint cache: key to `{height, atWidth}`. A null height was asked and was not usable. */
	estimateByKey = new Map();
	/** Item slots still waiting for a hint, ascending. A reuse keeps this; a rebuild replaces it. */
	estimateSlots = [];
	/** Milliseconds the last fill spent. Zero when nothing was queued. */
	estimateFillMs = 0;
	/** Document whose font listener this controller holds. */
	fontDocument = null;
	/** @type {Map|null} the last cut's item keys; null before a first cut */
	layoutKeys = null;
	/** Stamp of the view the list index was built from. Null before a build. */
	indexStamp = null;
	/** True when a size clear or a missing measured key needs a rebuild. */
	indexStale = false;
	/** Stamp at which a missing pin already rebuilt once. */
	pinMissStamp = null;
	/*
	 * Keys that entered the list inside the window. Each mounted at its own
	 * height and never sat in a pad, so the height a pad would assume was never
	 * on screen, and its first measure moves nothing.
	 */
	enteredKeys = new Set();
	/** Host width that current size entries were measured against. */
	containerWidth = 0;
	/** @type {ResizeWatch|null} */
	hostObserver = null;
	/** @type {ResizeWatch|null} */
	rowObserver = null;
	/** @type {ResizeWatch|null} watches an element scroll root's own size */
	rootObserver = null;
	/** @type {Map<Element, *>} mounted element → item key */
	observedRows = new Map();
	/*
	 * Last pads actually written to the host's inline style. Most scroll frames
	 * land inside the SAME window and recompute identical pads — writing them
	 * again dirties the CSSOM (and invalidates layout) for no visual change.
	 */
	appliedPadTop = 0;
	appliedPadBottom = 0;
	/** The extent warning already fired. The clamp still runs on later frames. */
	extentWarned = false;
	/** Logical top pad pixels the synthetic box holds instead of laying out. */
	heldTop = 0;
	/** Logical bottom pad pixels the synthetic box holds instead of laying out. */
	heldBottom = 0;
	/** The synthetic box whose extent this list set. Null when it holds none. */
	extentEngine = null;
	/*
	 * True while a cut's rows are not in the box yet. The extent is handed over
	 * first; the limit is read after the rows mount, or a reader at the end is
	 * clamped by the rows that are about to appear.
	 */
	rangeAfterPaint = false;
	/** A limit check is already waiting for the rows this cut mounts. */
	extentRangeQueued = false;
	/*
	 * Something that could move the scroll root happened (attach, host resize,
	 * window resize) — the next recompute re-walks. Scroll frames never set it,
	 * which is what keeps the walk off the hot path. See healScrollRoot.
	 */
	scrollRootDirty = true;
	/**
	 * Absolute source index kept mounted for a reorder drag; -1 = none.
	 * Pads still follow the scroll window. The extra row is a sparse union,
	 * not a contiguous expansion (that would mount the gap).
	 */
	pinnedIndex = -1;
	/**
	 * Key of the row kept mounted by pinKey, or null. Each window cut finds its
	 * index again and writes it to pinnedIndex, so the pin follows the row when
	 * the items move.
	 */
	pinnedKey = null;
	/**
	 * Pixels from the top of the window's first row to the top of the pinned
	 * row's slot, negative above the window, as the last cut laid the heights
	 * out. 0 while nothing is pinned outside the window.
	 */
	pinOffset = 0;
	/** Content-Y of the host at the last window cut; NaN before the first. */
	lastOffset = Number.NaN;
	/** True while an ancestor of the host animates: each frame cuts the window again. */
	followingMotion = false;
	/*
	 * True while ListSpot.refreshAdoptMounted re-windows. Its caller placed the
	 * scroller from the live layout, so a row measured in that pass records its
	 * height and moves nothing.
	 */
	adopting = false;
	/*
	 * Pixels the written top pad differs from padTop. While the reader scrolls,
	 * a height change above the view moves the pad instead of the scroller: a
	 * script write to scrollTop mid-gesture stops the browser's own scroll
	 * animation and the reader feels the list jump. The pad and the scroller
	 * settle together once the scroll goes idle.
	 */
	padShift = 0;
	/** True while the scroll root is moving (ScrollDirection active). */
	readerMoving = false;
	/**
	 * The row read from the index a rebuild is about to replace: its key,
	 * how far the local sits into it, the rows under it down to the view's
	 * foot with their own offsets, and that local.
	 * One object, kept and rewritten. Null when this cut has no anchor.
	 */
	holdAnchor = null;
	/** Bumps on each hold, so a late retake cannot undo a newer one. */
	holdGeneration = 0;
	/**
	 * A place the box clamped, taken back once after the rows are mounted.
	 * `local` is the list-local that hold aimed at, so a rebuild before the
	 * retake does not sample the clamp.
	 */
	holdRetake = null;
	/** Pixels of a hold waiting until the new band's padTop is known. Null when none is. */
	holdShift = null;
	/** List-local the waiting hold aims at. */
	holdTarget = 0;
	/** List-local of the last cut. A size write reads the anchor from it before the index moves. */
	holdSample = null;
	/** @type {ScrollDirection|null} the scroll root's direction watch */
	direction = null;
	/** Geometry sampled for the open frame. Null outside a pass. */
	frameGeometry = null;
	/** Grid tracks sampled for the open frame. */
	frameTracks = null;
	/** Rows measured in this frame, written in the write pass. */
	measureKeyMap = null;
	/** Elements still mounted after the measure, so the write can drop the rest. */
	measureObserved = null;
	/** Pixels the write pass moves the scroller. */
	measureDelta = 0;
	/** A measured size changed, so the write pass asks for another frame. */
	measureChanged = false;
	/**
	 * The measure pass wrote its own rows (masonry places them). The write
	 * pass then only notifies and reschedules.
	 */
	measureInline = false;
	/** Tier-3 promise forwarder: a row that mounts asks for a pass. */
	rowMountTick = null;
	constructor(spot, config) {
		this.spot = spot;
		this.config = config;
		this.rowMountTick = () => {
			this.onRowMount();
		};
		this.extentRangeTick = () => {
			this.onExtentRange();
		};
	}
	static is(value) {
		return value instanceof ListVirtualController;
	}
	/**
	 * Viewport height of the scroll root (overridable in tests).
	 * @returns {number} Pixels. Zero when there is no root.
	 */
	readViewportHeight() {
		const root = this.scrollRoot;
		if (!root) {
			return 0;
		}
		if (isPageRoot(root)) {
			return globalThis.innerHeight || root.clientHeight || 0;
		}
		return root.clientHeight || 0;
	}
	/**
	 * Scroll offset of the root (overridable in tests).
	 * @returns {number} Pixels. Zero when there is no root.
	 */
	readScrollTop() {
		const root = this.scrollRoot;
		if (!root) {
			return 0;
		}
		if (isPageRoot(root)) {
			return globalThis.scrollY ?? root.scrollTop ?? 0;
		}
		return root.scrollTop || 0;
	}
	/**
	 * Content-Y of the list host's border-box top inside the scroll root.
	 * Do NOT subtract padTop: padding-block lives inside the border box, so
	 * getBoundingClientRect().top is stable across pad changes. Subtracting
	 * padTop fed back into local → padTop (startTarget climbed to totalHeight
	 * and the window collapsed to 0 rows on scroll).
	 * The page root's own box moves with the page scroll, so its origin is the
	 * viewport top. Its rect counted the scroll twice, and a list that scrolled
	 * with the page never left its first band.
	 * @returns {number} Content-Y of the host inside the scroll root. Zero when either box is missing.
	 */
	readListOffset() {
		const root = this.scrollRoot;
		const element = this.spot?.element;
		// A rect on a detached host forces layout for a box the document does not have yet.
		if (!root || !element?.isConnected) {
			return 0;
		}
		if (root === element) {
			return 0;
		}
		const rootTop = isPageRoot(root) ? 0 : root.getBoundingClientRect().top;
		const offset = (element.getBoundingClientRect().top - rootTop) + this.readScrollTop();
		return this.correctHostOffset(offset);
	}
	/**
	 * A host rect plus the scroll offset counts the held top pad twice. The
	 * translate already placed the border box, and the scroll offset still
	 * includes the pixels that pad did not lay out. A row inside the window
	 * is already on that translate, so its viewport rect is left as read.
	 * @param {number} offset - Content offset read from the host's rect.
	 * @returns {number} The offset in the indexed content.
	 */
	correctHostOffset(offset) {
		const root = this.scrollRoot;
		if (!root) {
			return offset;
		}
		const before = SyntheticScroll.of(root)?.extentBefore;
		if (!(before > 0)) {
			return offset;
		}
		return offset - before;
	}
	/**
	 * The list offset a window is cut from. A rect read mid-transform puts the
	 * list where the motion has it (a page swinging into view sits above the
	 * viewport), and no observer reports the transform settling. So when the
	 * offset moves, and for as long as an ancestor plays a finite animation,
	 * the next frame cuts the window again. The first cut after the motion
	 * ends reads where the list rests. A scroll leaves the offset where it was,
	 * so a scroll frame never walks the ancestors.
	 * @returns {number} Content-Y of the host inside the scroll root.
	 */
	windowOffset() {
		if (!this.scrollRoot) {
			return 0;
		}
		const offset = this.readListOffset();
		const moved = Number.isNaN(this.lastOffset) || Math.abs(offset - this.lastOffset) >= 1;
		this.lastOffset = offset;
		if (moved || this.followingMotion) {
			this.followingMotion = inMotion(this.spot?.element);
			if (this.followingMotion) {
				this.scheduleRecompute();
			}
		}
		return offset;
	}
	/**
	 * List host content width (overridable in tests). A detached host has no box.
	 * @returns {number} Pixels. Zero when the host is detached.
	 */
	readContainerWidth() {
		const element = this.spot?.element;
		if (!element?.isConnected) {
			return 0;
		}
		return element.clientWidth || 0;
	}
	/**
	 * Row border-box height (overridable in tests). Every measure path reads
	 * through here. A detached row, or one with no box, reads 0. offsetHeight
	 * snaps the height to a whole pixel against the row's top, and the rows
	 * above a held row would carry that rounding as drift, so the layout height
	 * is read whenever it sits within a pixel of offsetHeight.
	 * @param {Element} element - Mounted row.
	 * @returns {number} Pixels.
	 */
	readRowHeight(element) {
		if (!element?.isConnected) {
			return 0;
		}
		const snapped = element.offsetHeight || 0;
		if (snapped === 0) {
			return 0;
		}
		const laidOut = layoutRowHeight(element);
		if (Math.abs(laidOut - snapped) < 1) {
			return laidOut;
		}
		return snapped;
	}
	/**
	 * Row border-box top (overridable in tests).
	 * @param {Element} element - Mounted row.
	 * @returns {number} Border-box top, in pixels.
	 */
	readRowTop(element) {
		if (!element?.isConnected) {
			return 0;
		}
		return element.getBoundingClientRect().top ?? 0;
	}
	/**
	 * The host's row gap (overridable in tests). The pads stand in for rows
	 * that are not mounted, so they count the gap after each of them too.
	 * @returns {number} Row gap, in pixels; 0 when the host sets none.
	 */
	readRowGap() {
		const element = this.spot?.element;
		if (!element?.isConnected || isFunction(globalThis.getComputedStyle) !== true) {
			return 0;
		}
		return Number.parseFloat(globalThis.getComputedStyle(element).rowGap) || 0;
	}
	attach() {
		if (this.attached) {
			return;
		}
		this.attached = true;
		this.ensureScrollRoot();
		globalThis.addEventListener('resize', this, PASSIVE_SCROLL);
		this.ensureObservers();
		const host = this.spot?.element;
		if (host) {
			/* The window is a function of scrollTop, and the browser's anchor
			   moves scrollTop on every window shift and reverses the reader's scroll. */
			host.style.overflowAnchor = 'none';
			this.hostObserver.observe(host);
		}
		this.containerWidth = this.readContainerWidth();
		retainFontWatch(this);
		registerPrintController(this);
	}
	detach() {
		// A list can be queued before it attaches. Releasing the spot still takes it out of the frame.
		virtualFrames.cancel(this);
		if (!this.attached) {
			return;
		}
		this.unbindScrollRoot();
		globalThis.removeEventListener('resize', this, PASSIVE_SCROLL);
		this.teardownObservers();
		this.scrollRoot = null;
		this.attached = false;
		this.pinnedIndex = -1;
		this.pinnedKey = null;
		this.pinOffset = 0;
		this.lastOffset = Number.NaN;
		this.followingMotion = false;
		this.layoutKeys = null;
		this.indexStamp = null;
		this.indexStale = true;
		this.pinMissStamp = null;
		this.gridStamp = null;
		this.gridStale = true;
		this.enteredKeys.clear();
		const host = this.spot?.element;
		if (host?.style) {
			host.style.overflowAnchor = '';
		}
		this.clearPadding();
		releaseFontWatch(this);
		unregisterPrintController(this);
	}
	/**
	 * Re-resolve the scroll root and rebind the scroll listener when it changes.
	 * First attach often runs while an overlay scroll-lock has set the real
	 * shell scroller to overflow:hidden — the walk then falls through to
	 * document and never hears shell scrolls. Re-checking on every recompute
	 * heals once the lock releases (overflow returns to auto/scroll).
	 */
	ensureScrollRoot() {
		this.scrollRootDirty = false;
		const next = this.resolveScrollRoot();
		if (next === this.scrollRoot) {
			return;
		}
		this.unbindScrollRoot();
		this.scrollRoot = next;
		this.bindScrollRoot();
	}
	/*
	 * The window is a function of the root's height as well as its scroll, so
	 * an element root is watched for size. A root that grows or shrinks with
	 * no scroll and no host change (a pane resized, a box gliding to a new
	 * height) re-windows the frame after. The page root answers window resize.
	 */
	bindScrollRoot() {
		const root = this.scrollRoot;
		if (!this.attached || !root) {
			return;
		}
		// A page root fires its scroll at the document, never at itself.
		scrollEventTarget(root).addEventListener('scroll', this, PASSIVE_SCROLL);
		if (isPageRoot(root)) {
			return;
		}
		this.rootObserver ??= new ResizeWatch(this, 'onRootResizeEntries');
		this.rootObserver.observe(root);
		this.direction = ScrollDirection.watch(this, {
			scroller: root,
			onChange: this.onReaderMove,
		});
	}
	unbindScrollRoot() {
		const root = this.scrollRoot;
		if (root) {
			scrollEventTarget(root).removeEventListener('scroll', this, PASSIVE_SCROLL);
			this.rootObserver?.unobserve(root);
		}
		this.direction?.detach();
		this.direction = null;
		this.readerMoving = false;
	}
	/**
	 * The scroll root started or stopped moving. At rest the pad and the
	 * scroller settle the height changes the pad took while it moved.
	 * @param {{active:boolean}} snapshot - ScrollDirection's live snapshot.
	 * @returns {void}
	 */
	onReaderMove(snapshot) {
		this.readerMoving = snapshot.active === true;
		if (this.readerMoving) {
			return;
		}
		this.settleShift();
	}
	onRootResizeEntries() {
		this.scheduleRecompute();
	}
	/**
	 * Per-recompute heal, gated. `ensureScrollRoot` costs a `getComputedStyle`
	 * (and, on the scroll-lock branch, a `scrollHeight`/`clientHeight` layout
	 * read) for EVERY ancestor up to the root — running it on each scroll frame
	 * was the controller's largest fixed per-frame cost.
	 *
	 * Two states still need the walk. (1) The bound root is the DOCUMENT
	 * FALLBACK — the walk found no element scroller (an unbounded list, or an
	 * overlay scroll-lock hiding the real one). A missing root is the same
	 * re-entry: the host was detached, so the next recompute binds it. The
	 * host resize watch schedules that recompute once the host connects.
	 * (2) `scrollRootDirty`
	 * — something that can MOVE the root happened. Both re-entry paths that
	 * matter raise it via the host ResizeObserver, because both change the
	 * host's box: `ui-collection` flipping `tableMaxHeight` from null makes a
	 * NEARER ancestor scrollable, and the `htmlElementCache` retain path
	 * (template.js — a cached subtree keeps live spots while detached, so
	 * `unsubscribe`/`detach` may never fire) can re-insert the list under a
	 * different scroller with `attached` still true.
	 *
	 * A plain scroll frame raises neither, so the walk stays off the hot path.
	 */
	healScrollRoot() {
		const root = this.scrollRoot;
		if (!this.scrollRootDirty && root && !isPageRoot(root)) {
			return;
		}
		this.ensureScrollRoot();
	}
	ensureObservers() {
		this.hostObserver ??= new ResizeWatch(this, 'onHostResizeEntries');
		this.rowObserver ??= new ResizeWatch(this, 'onRowResizeEntries');
	}
	teardownObservers() {
		if (this.hostObserver) {
			this.hostObserver.disconnect();
			this.hostObserver = null;
		}
		if (this.rowObserver) {
			this.rowObserver.disconnect();
			this.rowObserver = null;
		}
		if (this.rootObserver) {
			this.rootObserver.disconnect();
			this.rootObserver = null;
		}
		this.observedRows.clear();
	}
	/**
	 * The scroll box the owner named: an element, or an owner method that
	 * answers one once the list is in the document (a template ref does not
	 * exist yet when the first paint reads the options). Null when the owner
	 * named none, or its method answers none.
	 * @returns {Element|null} The named scroll box, or null.
	 */
	declaredScrollRoot() {
		return declaredRoot(this.config.scrollRoot, this.spot?.component);
	}
	resolveScrollRoot() {
		const element = this.spot?.element;
		/*
		 * A detached host has no box yet. Binding the page would read its scroll
		 * on the first cut, and a declared root that answers null has not been
		 * built. Once the host is connected, a null answer takes the ancestor
		 * walk, so an unbounded list still scrolls with the page.
		 */
		if (!element?.isConnected) {
			return null;
		}
		const configured = this.declaredScrollRoot();
		if (configured) {
			return configured;
		}
		const ancestor = findScrollableAncestor(element, {
			requireOverflow: false,
		});
		if (ancestor) {
			return ancestor;
		}
		return document.scrollingElement || document.documentElement;
	}
	handleEvent(domEvent) {
		const eventType = domEvent.type;
		if (eventType === 'scroll' || eventType === 'resize') {
			if (eventType === 'resize') {
				this.checkContainerWidth();
				this.scrollRootDirty = true;
			}
			this.scheduleRecompute();
		}
	}
	onHostResizeEntries() {
		this.checkContainerWidth();
		/* The host's box moved — a nearer ancestor may have become the scroller
		 * (tableMaxHeight), or the list was re-inserted elsewhere. Re-walk once. */
		this.scrollRootDirty = true;
		this.scheduleRecompute();
	}
	onRowResizeEntries(entries) {
		const width = this.containerWidth || this.readContainerWidth();
		const shifts = [];
		let changed = false;
		const entryCount = entries.length;
		for (let entryIndex = 0; entryIndex < entryCount; entryIndex++) {
			const entry = entries[entryIndex];
			const element = entry.target;
			const itemKey = this.observedRows.get(element);
			if (itemKey === undefined) {
				continue;
			}
			if (this.rowSettled(element) && this.measureRow(itemKey, element, width, shifts)) {
				changed = true;
			}
		}
		this.holdRowsAbove(shifts);
		if (changed) {
			this.scheduleRecompute();
		}
	}
	/**
	 * If host width changed, drop all size entries (they were measured under
	 * another wrap width). Row elements keep LIST_ROW_LAYOUT only when width matches.
	 * @returns {boolean} True when the width changed and the size cache was dropped.
	 */
	checkContainerWidth() {
		const nextWidth = this.readContainerWidth();
		if (nextWidth === this.containerWidth) {
			return false;
		}
		this.settleShift();
		this.containerWidth = nextWidth;
		this.estimateByKey.clear();
		this.estimateSlots = [];
		this.sizeByKey.clear();
		return true;
	}
	scheduleRecompute() {
		virtualFrames.schedule(this);
	}
	/** A layout marks its own frame. The list has nothing to mark. */
	beginFrame() {}
	/** Drops this frame's geometry sample. A layout also clears what its beginFrame marked. */
	endFrame() {
		this.clearFrame();
	}
	/**
	 * Print mounts every row and reads no geometry. A layout that stays
	 * windowed while printing still samples.
	 * @returns {boolean} True when a sample is taken during print.
	 */
	readsWhilePrinting() {
		return false;
	}
	/**
	 * The viewport read is the root's box. With no root the page height is
	 * the estimate. A layout whose window is the scroll view even before a
	 * root is bound reads the viewport methods instead.
	 * @returns {boolean} True when the sample calls the viewport methods.
	 */
	readsHostGeometry() {
		return this.scrollRoot !== null;
	}
	/**
	 * Sample every layout read the cut and the motion flush need. A window
	 * refresh flushes a play that has not measured yet: that sample reads
	 * layout, so it stays here. Print mounts everything and reads nothing.
	 * @param {boolean} fromWindow - True when a scroll frame asked.
	 * @returns {void}
	 */
	readPass(fromWindow) {
		if (fromWindow === true) {
			this.spot?.motion?.flushPendingPlay();
		}
		if (isPrinting() === true && this.readsWhilePrinting() !== true) {
			return;
		}
		this.sampleGeometry();
	}
	/** The viewport, scroll and gap the cut uses. */
	sampleGeometry() {
		this.healScrollRoot();
		if (this.scrollRoot && this.containerWidth === 0) {
			this.containerWidth = this.readContainerWidth();
		}
		if (this.config.layout === 'grid') {
			this.frameTracks = this.scrollRoot ? this.readTracks() : {
				columnWidth: this.config.columnWidth,
				gap: this.config.gap,
			};
		}
		const rooted = this.scrollRoot !== null;
		const hostGeometry = this.readsHostGeometry() === true;
		this.frameGeometry = {
			rooted,
			rowGap: rooted ? this.readRowGap() : 0,
			viewport: hostGeometry ? this.readViewportHeight() : (globalThis.innerHeight || 0),
			scrollTop: hostGeometry ? this.readScrollTop() : 0,
			offset: hostGeometry ? this.windowOffset() : 0,
		};
	}
	clearFrame() {
		this.frameGeometry = null;
		this.frameTracks = null;
	}
	/**
	 * Patch this list from the sample. An outer list's patch can unmount an
	 * inner host, so the connection is checked again here.
	 * @returns {boolean} True when the rows were patched.
	 */
	patchPass() {
		const spot = this.spot;
		const element = spot?.element;
		if (element?.isConnected !== true) {
			if (this.attached === true) {
				this.detach();
			}
			return false;
		}
		if (spot.virtualController !== this || isFunction(spot.patchWindow) !== true) {
			return false;
		}
		spot.patchWindow();
		if (element.isConnected !== true || this.attached !== true) {
			return false;
		}
		return true;
	}
	/**
	 * Re-window now. A host that left the document detaches when a scroll
	 * frame asked. Print calls this inside beforeprint, which is already
	 * too late for a frame.
	 * @param {boolean} fromScroll - True when a scroll frame asked.
	 * @returns {void}
	 */
	refreshWindow(fromScroll) {
		const spot = this.spot;
		if (spot?.element?.isConnected) {
			if (spot.virtualController === this && isFunction(spot.requestVirtualRefresh) === true) {
				spot.requestVirtualRefresh();
			}
			return;
		}
		if (fromScroll === true) {
			this.detach();
		}
	}
	/**
	 * List and grid may ask `config.estimate`. Masonry keeps its own row height.
	 * @returns {boolean} True when this layout fills hints lazily.
	 */
	usesEstimateHint() {
		if (this.config?.layout === 'masonry') {
			return false;
		}
		return isFunction(this.config?.estimate);
	}
	/**
	 * Width passed to the estimate. A list uses the host. A grid uses the cell.
	 * @returns {number} Pixels.
	 */
	estimateWidth() {
		if (this.config?.layout !== 'grid') {
			return this.containerWidth;
		}
		const tracks = this.frameTracks ?? {
			columnWidth: this.config.columnWidth,
			gap: this.config.gap,
		};
		return masonryTracks(this.containerWidth, tracks.columnWidth, tracks.gap).width;
	}
	/**
	 * Whether this key already has a measure or a hint at the current width.
	 * @param {*} itemKey - Item key.
	 * @returns {boolean} True when the estimate must not be asked.
	 */
	estimateReady(itemKey) {
		const measured = this.sizeByKey.get(itemKey);
		if (measured && measured.atWidth === this.containerWidth) {
			return true;
		}
		const hinted = this.estimateByKey.get(itemKey);
		return hinted != null && hinted.atWidth === this.estimateWidth();
	}
	/**
	 * Height for one view index. A measure at the host width wins, then a
	 * cached hint at the estimate width, then the seed.
	 * @param {*} itemKey - Item key.
	 * @returns {number} Pixels.
	 */
	heightForKey(itemKey) {
		const entry = this.sizeByKey.get(itemKey);
		if (entry && entry.atWidth === this.containerWidth) {
			return entry.height;
		}
		if (this.usesEstimateHint() === true) {
			const hinted = this.estimateByKey.get(itemKey);
			if (hinted && hinted.atWidth === this.estimateWidth() && hinted.height > 0) {
				return hinted.height;
			}
		}
		return this.config.estimatedHeight;
	}
	/**
	 * Remember one hint. A value that is not a finite number above zero is
	 * stored as no hint, so this width is not asked again.
	 * @param {*} itemKey - Item key.
	 * @param {*} item - The view item.
	 * @returns {void}
	 */
	rememberEstimate(itemKey, item) {
		const width = this.estimateWidth();
		const hint = this.config.estimate.call(this.spot?.component ?? null, item, width);
		const usable = isNumber(hint) && Number.isFinite(hint) && hint > 0;
		this.estimateByKey.set(itemKey, {
			height: usable ? hint : null,
			atWidth: width,
		});
	}
	/**
	 * Write one hinted height into the index. List rows use setHeight. A grid
	 * row keeps the tallest cell.
	 * @param {number} slot - Item slot.
	 * @param {*} itemKey - Item key.
	 * @returns {{position:number, delta:number}|null} The change, or null when the slot is not indexed.
	 */
	commitEstimate(slot, itemKey) {
		if (this.config?.layout === 'grid') {
			const columns = this.gridStamp?.columns || 1;
			const row = Math.floor(slot / columns);
			if (row < 0 || row >= this.gridIndex.count) {
				return null;
			}
			const rowHeight = this.gridIndex.heights[row];
			this.noteGridSize(itemKey);
			return {
				position: row * columns,
				delta: this.gridIndex.heights[row] - rowHeight,
			};
		}
		if (slot < 0 || slot >= this.heightIndex.count) {
			return null;
		}
		const slotHeight = this.heightIndex.heights[slot];
		this.heightIndex.setHeight(slot, this.heightForKey(itemKey));
		return {
			position: slot,
			delta: this.heightIndex.heights[slot] - slotHeight,
		};
	}
	/**
	 * Drop cached hints and queue every slot that still needs one. Asks nothing.
	 * @returns {void}
	 */
	refreshEstimates() {
		if (this.usesEstimateHint() !== true) {
			return;
		}
		this.estimateByKey.clear();
		const stamp = this.config?.layout === 'grid' ? this.gridStamp : this.indexStamp;
		const view = stamp?.view;
		const keyFn = stamp?.keyFn;
		if (!view || !isFunction(keyFn)) {
			this.estimateSlots = [];
			this.scheduleRecompute();
			return;
		}
		const count = view.length;
		const pending = [];
		for (let slot = 0; slot < count; slot += 1) {
			const itemKey = keyFn(view[slot], viewKeyIndex(view, slot));
			if (this.estimateReady(itemKey) !== true) {
				pending.push(slot);
			}
		}
		this.estimateSlots = pending;
		this.scheduleRecompute();
	}
	/**
	 * Pads for the window already cut, after a fill changed heights.
	 * The mounted range stays. The next frame cuts again from the shifted scroll.
	 * @returns {void}
	 */
	refreshEstimatePads() {
		const grid = this.config?.layout === 'grid';
		const index = grid ? this.gridIndex : this.heightIndex;
		const columns = grid ? (this.gridStamp?.columns || 1) : 1;
		const rowStart = grid ? Math.floor(this.windowStart / columns) : this.windowStart;
		const rowEnd = grid ? Math.ceil(this.windowEnd / columns) : this.windowEnd;
		this.padTop = index.offsetOf(rowStart);
		const end = rowEnd > index.count ? index.count : rowEnd;
		this.padBottom = index.total() - index.offsetOf(end);
	}
	/**
	 * Move the reader by hinted growth above the window. A shrink under a
	 * reader at the end does not move. While the reader scrolls, applyShift
	 * holds the delta in the pad.
	 * @param {number} delta - Pixels the content above the window grew by.
	 * @returns {void}
	 */
	applyEstimateShift(delta) {
		if (!delta) {
			return;
		}
		const root = this.scrollRoot;
		if (root && delta < 0 && distanceFromEnd(root) <= 1) {
			return;
		}
		this.applyShift(delta);
	}
	/**
	 * List layout only. A grid row is several item keys, and masonry places
	 * by column, so neither has one key on the pitch the view top reads.
	 * @returns {boolean} True when a cut records and restores an anchor.
	 */
	holdsByKey() {
		const layout = this.config?.layout;
		if (layout === 'grid' || layout === 'masonry') {
			return false;
		}
		return this.config?.hold === true;
	}
	/**
	 * Read the anchor from the index a rebuild or a prepend is about to change.
	 * The local is this frame's sample. A clamped hold that has not been
	 * retaken uses the place it aimed at, because the sample is the clamp.
	 * A page whose list top is already in view grows downward under the
	 * content above it, so it keeps no anchor. A bounded root at its top
	 * still anchors its first row. The rows under the anchored row, down to
	 * the foot of the view, are recorded too, each with its own offset.
	 * @param {{local:number, viewportHeight:(number|undefined)}} cut - This frame's window inputs.
	 * @returns {void}
	 */
	captureHoldAnchor(cut) {
		if (this.holdsByKey() !== true) {
			this.holdAnchor = null;
			return;
		}
		const frame = this.frameGeometry;
		const rawLocal = frame && frame.rooted === true ? frame.scrollTop - frame.offset - this.padShift : 0;
		const root = this.scrollRoot;
		if (root && isPageRoot(root) && rawLocal < 0) {
			this.holdAnchor = null;
			return;
		}
		const index = this.heightIndex;
		const count = index.count;
		if (count === 0) {
			this.holdAnchor = null;
			return;
		}
		const pending = this.holdRetake;
		const local = pending && isNumber(pending.local) ? pending.local : cut.local;
		/*
		 * A size write already read this row, before that write moved the
		 * index under the scroll. Reading startFor again would anchor whichever
		 * row now occupies the old local.
		 */
		if (this.holdAnchor?.live === true && this.holdAnchor.local === local) {
			return;
		}
		let row = index.startFor(local);
		if (row >= count) {
			row = count - 1;
		}
		const itemKey = index.keyAt(row);
		if (itemKey === undefined) {
			this.holdAnchor = null;
			return;
		}
		const anchor = this.holdAnchor || {
			key: undefined,
			offset: 0,
			fallbacks: new Array(ANCHOR_FALLBACKS_MAX),
			fallbackOffsets: new Array(ANCHOR_FALLBACKS_MAX).fill(0),
			fallbackCount: 0,
			local: 0,
			live: false,
		};
		this.holdAnchor = anchor;
		anchor.live = true;
		anchor.key = itemKey;
		anchor.offset = local - index.offsetOf(row);
		anchor.local = local;
		const viewFoot = local + (cut.viewportHeight ?? this.frameGeometry?.viewport ?? 0);
		let fallbackCount = 0;
		for (let below = row + 1; below < count && fallbackCount < ANCHOR_FALLBACKS_MAX; below += 1) {
			const belowTop = index.offsetOf(below);
			if (fallbackCount >= ANCHOR_FALLBACKS_MIN && belowTop >= viewFoot) {
				break;
			}
			const belowKey = index.keyAt(below);
			if (belowKey !== undefined) {
				anchor.fallbacks[fallbackCount] = belowKey;
				anchor.fallbackOffsets[fallbackCount] = local - belowTop;
				fallbackCount += 1;
			}
		}
		anchor.fallbackCount = fallbackCount;
	}
	/**
	 * The held place in the index just built. The anchored row keeps its
	 * place. When it left, the first recorded row under it that is still
	 * there keeps its own place on screen, so the rows the reader sees stay.
	 * @param {{key:*, offset:number, fallbacks:Array, fallbackOffsets:Array<number>, fallbackCount:number}} saved - The anchor from the previous cut.
	 * @returns {number|null} The list-local place, or null when none of the keys survived.
	 */
	findHoldPlace(saved) {
		const index = this.heightIndex;
		const row = index.indexOfKey(saved.key);
		if (row >= 0) {
			return index.offsetOf(row) + saved.offset;
		}
		const fallbacks = saved.fallbacks;
		const count = saved.fallbackCount;
		for (let slot = 0; slot < count; slot += 1) {
			const fallbackRow = index.indexOfKey(fallbacks[slot]);
			if (fallbackRow >= 0) {
				return index.offsetOf(fallbackRow) + saved.fallbackOffsets[slot];
			}
		}
		return null;
	}
	/**
	 * Write a hold now. The caller has already decided the pad cannot hold it.
	 * A box that clamps short of the place is taken back once, before the
	 * measure shift of this frame.
	 * @param {number} delta - Signed pixels the content above the anchor moved.
	 * @returns {void}
	 */
	writeHold(delta) {
		const root = this.scrollRoot;
		if (!root || !delta) {
			return;
		}
		const place = root.scrollTop + delta;
		this.moveRootBy(root, delta);
		const landed = root.scrollTop;
		if (place - landed > 1) {
			this.holdRetake = {
				generation: this.holdGeneration,
				place,
				clampedTop: landed,
				local: this.holdTarget,
			};
		}
	}
	/**
	 * Point the cut at the anchored row. Whether the pad can hold the delta
	 * is decided after the cut: the pad above the old window is shorter than
	 * a prepend by about that prepend, so a check against it always refuses
	 * near the top.
	 * @param {{local:number}} cut - Window inputs. `local` becomes the held place.
	 * @returns {void}
	 */
	prepareHold(cut) {
		this.holdShift = null;
		if (this.holdsByKey() !== true) {
			return;
		}
		const saved = this.holdAnchor;
		if (!saved) {
			return;
		}
		const target = this.findHoldPlace(saved);
		if (target === null) {
			return;
		}
		const delta = target - saved.local;
		if (delta === 0) {
			cut.local = target;
			return;
		}
		const root = this.scrollRoot;
		if (root && delta < 0 && distanceFromEnd(root) <= 1) {
			return;
		}
		cut.local = target;
		this.holdShift = delta;
		this.holdTarget = target;
	}
	/**
	 * Point a pending hold at the index after this frame's estimate fill.
	 * The fill rewrites pitches the hold counted at the fallback, including
	 * rows inside the window above the anchor. A shrink under a reader at
	 * the end does not move.
	 * @returns {void}
	 */
	refreshHoldDelta() {
		if (this.holdShift === null) {
			return;
		}
		const saved = this.holdAnchor;
		if (!saved) {
			this.holdShift = null;
			return;
		}
		const target = this.findHoldPlace(saved);
		if (target === null) {
			this.holdShift = null;
			return;
		}
		const delta = target - saved.local;
		const root = this.scrollRoot;
		if (delta === 0 || (root && delta < 0 && distanceFromEnd(root) <= 1)) {
			this.holdShift = null;
			return;
		}
		this.holdShift = delta;
		this.holdTarget = target;
	}
	/**
	 * Hold a rebuild's delta once the new band's pad is known.
	 * The delta is the index after this frame's estimate fill. While the
	 * reader moves, the pad takes it when the pad stays above zero. A reader
	 * inside the overscan of the list top leaves no such pad, and the
	 * scroller is written. At rest the scroller is written.
	 * @returns {void}
	 */
	commitHold() {
		const delta = this.holdShift;
		this.holdShift = null;
		if (!delta) {
			return;
		}
		this.holdGeneration += 1;
		this.holdRetake = null;
		if (this.readerMoving === true && this.padTop + this.padShift - delta > 0) {
			this.absorbShift(delta);
			return;
		}
		this.writeHold(delta);
	}
	/**
	 * Take a clamped hold back once the measured rows have given the box its height.
	 * A reader who moved, or a newer hold, keeps the place they have.
	 * @returns {void}
	 */
	retakeHold() {
		const pending = this.holdRetake;
		if (!pending) {
			return;
		}
		this.holdRetake = null;
		const root = this.scrollRoot;
		if (!root || pending.generation !== this.holdGeneration) {
			return;
		}
		if (Math.abs(root.scrollTop - pending.clampedTop) > 1) {
			return;
		}
		const delta = pending.place - root.scrollTop;
		if (!(delta > 1)) {
			return;
		}
		this.moveRootBy(root, delta);
		this.scheduleRecompute();
	}
	/**
	 * Ask for one queued slot. False when this frame's budget is spent.
	 * @param {number} slot - Item slot.
	 * @returns {boolean} False when the fill should stop before this slot.
	 */
	acceptEstimateSlot(slot) {
		const run = this.fillRun;
		if (run.filled > 0 && performance.now() - run.started >= ESTIMATE_FRAME_MS) {
			return false;
		}
		run.filled += 1;
		const item = run.viewItems[slot];
		if (item === undefined) {
			return true;
		}
		const itemKey = run.keyFn(item, viewKeyIndex(run.viewItems, slot));
		if (this.estimateReady(itemKey) === true) {
			return true;
		}
		this.rememberEstimate(itemKey, item);
		const change = this.commitEstimate(slot, itemKey);
		if (change && change.delta !== 0) {
			run.changed = true;
			if (change.position < run.windowStart) {
				run.above += change.delta;
			}
		}
		return true;
	}
	/**
	 * Ask for queued hints until the frame budget, nearest the window first.
	 * A pending hold moves by the index after this fill, so this call does
	 * not also shift. A later frame's fill shifts as usual.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {boolean} [shift] - False when a pending hold owns the movement.
	 * @returns {boolean} True when an indexed height changed.
	 */
	fillEstimates(viewItems, keyFn, shift) {
		const slots = this.estimateSlots;
		if (this.usesEstimateHint() !== true || slots.length === 0) {
			this.estimateFillMs = 0;
			return false;
		}
		const run = {
			started: performance.now(),
			windowStart: this.windowStart,
			filled: 0,
			above: 0,
			changed: false,
			viewItems,
			keyFn,
		};
		this.fillRun = run;
		const inside = lowerBoundSlot(slots, this.windowStart);
		const past = lowerBoundSlot(slots, this.windowEnd);
		const count = slots.length;
		let filling = true;
		let phase = 0;
		let slotIndex = inside;
		let left = inside - 1;
		let right = past;
		while (filling === true) {
			if (phase === 0) {
				if (slotIndex >= past) {
					phase = 1;
					continue;
				}
				if (this.acceptEstimateSlot(slots[slotIndex]) !== true) {
					filling = false;
					continue;
				}
				slotIndex += 1;
				continue;
			}
			if (left < 0 && right >= count) {
				filling = false;
				continue;
			}
			if (left >= 0) {
				if (this.acceptEstimateSlot(slots[left]) !== true) {
					filling = false;
					continue;
				}
				left -= 1;
			}
			if (filling === true && right < count) {
				if (this.acceptEstimateSlot(slots[right]) !== true) {
					filling = false;
					continue;
				}
				right += 1;
			}
		}
		/*
		 * The slots are ascending and unique, and the fill takes the window's
		 * run and then widens it one slot a side, so what it took is one run.
		 */
		const takenFrom = phase === 0 ? inside : left + 1;
		const takenTo = phase === 0 ? slotIndex : right;
		slots.splice(takenFrom, takenTo - takenFrom);
		if (shift !== false) {
			this.applyEstimateShift(run.above);
		}
		this.estimateFillMs = performance.now() - run.started;
		this.fillRun = null;
		if (slots.length > 0) {
			this.scheduleRecompute();
		}
		return run.changed;
	}
	/**
	 * List layout cuts through `heightIndex`. Grid and masonry do not.
	 * @returns {boolean} True for the list layout.
	 */
	usesListIndex() {
		const layout = this.config?.layout;
		return layout !== 'grid' && layout !== 'masonry';
	}
	/**
	 * A size was written. An indexed key takes `heightForKey` (a delete or a
	 * foreign width is the estimate). An unindexed key is a prune.
	 * Hold reads the reader row here, before the index moves under the scroll.
	 * @param {*} itemKey - Item key.
	 * @returns {void}
	 */
	noteSizeWrite(itemKey) {
		if (this.config?.layout === 'grid') {
			this.noteGridSize(itemKey);
			return;
		}
		if (this.usesListIndex() !== true) {
			return;
		}
		if (this.holdsByKey() === true && isNumber(this.holdSample) && this.holdAnchor?.live !== true) {
			this.captureHoldAnchor({
				local: this.holdSample,
			});
		}
		const position = this.heightIndex.indexOfKey(itemKey);
		if (position < 0) {
			return;
		}
		this.heightIndex.setHeight(position, this.heightForKey(itemKey));
	}
	/**
	 * One cell changed. The row's pitch is the tallest cell in it, read again
	 * from the size cache. A key the grid does not hold is left alone.
	 * @param {*} itemKey - Item key.
	 * @returns {void}
	 */
	noteGridSize(itemKey) {
		const slot = this.gridItems.get(itemKey);
		const stamp = this.gridStamp;
		if (slot === undefined || !stamp) {
			return;
		}
		const columns = stamp.columns;
		const row = Math.floor(slot / columns);
		const from = row * columns;
		const to = Math.min(from + columns, stamp.viewLength);
		const keys = this.gridItemKeys;
		let tallest = 0;
		for (let cell = from; cell < to; cell += 1) {
			const height = this.heightForKey(keys[cell]);
			if (height > tallest) {
				tallest = height;
			}
		}
		this.gridIndex.setHeight(row, tallest);
	}
	/**
	 * Every measured size was dropped. The next list cut rebuilds.
	 * @returns {void}
	 */
	noteSizeClear() {
		if (this.config?.layout === 'grid') {
			this.gridStale = true;
			return;
		}
		if (this.usesListIndex() !== true) {
			return;
		}
		this.indexStale = true;
	}
	/**
	 * A measured key the index does not hold is stale until the next rebuild.
	 * @param {*} itemKey - Item key.
	 * @returns {void}
	 */
	noteMeasuredKey(itemKey) {
		if (this.config?.layout === 'grid') {
			if (this.gridStale === true || !this.gridStamp) {
				return;
			}
			if (this.gridItems.has(itemKey) !== true) {
				this.gridStale = true;
			}
			return;
		}
		if (this.usesListIndex() !== true || this.indexStale === true || !this.indexStamp) {
			return;
		}
		if (this.heightIndex.indexOfKey(itemKey) < 0) {
			this.indexStale = true;
		}
	}
	/**
	 * Record a measured size. Returns true when the cache changed.
	 * @param {*} itemKey - Key of the measured row.
	 * @param {Element|null} element - The row, or null when only the cache is written.
	 * @param {number} height - Measured height, in pixels.
	 * @param {number} width - Host width the height was measured at.
	 * @returns {boolean} True when the cached size changed.
	 */
	recordSize(itemKey, element, height, width) {
		const previous = this.sizeByKey.get(itemKey);
		if (previous && previous.height === height && previous.atWidth === width) {
			if (element) {
				element[LIST_ROW_LAYOUT] = previous;
			}
			this.noteMeasuredKey(itemKey);
			return false;
		}
		const entry = {
			height,
			atWidth: width,
		};
		this.sizeByKey.set(itemKey, entry);
		this.noteMeasuredKey(itemKey);
		if (element) {
			element[LIST_ROW_LAYOUT] = entry;
		}
		return true;
	}
	/**
	 * Whether a row's box is the one it keeps. A component row lays out before
	 * its own tree has rendered: a card shows its empty media region until its
	 * first render closes it, so a tile read then is a stage taller than the
	 * tile it becomes. Such a row is read once it mounts, and the mount asks for
	 * a pass, because its resize watch may have nothing new to report by then.
	 * @param {Element} element - Mounted row.
	 * @returns {boolean} False for a component row that has not mounted.
	 */
	rowSettled(element) {
		if (!isFalse(element?.isMounted)) {
			return true;
		}
		element.lifecycle?.whenMounted?.then(this.rowMountTick);
		return false;
	}
	// A row that mounts after the list let go of its window has nothing to measure for.
	onRowMount() {
		if (this.attached) {
			this.scheduleRecompute();
		}
	}
	/**
	 * Measure one mounted row into the cache. A changed row adds its measured
	 * height, and that height minus the height its pad assumed, to `shifts`.
	 * With hold off, a row that entered inside the window adds nothing on its
	 * first measure: no pad held the pitch it would correct. With hold on, that
	 * row shifts like any other, because the index used the fallback pitch and
	 * the new rows above the anchor have to correct here. The entered mark
	 * drops either way.
	 * @param {*} itemKey - Row key.
	 * @param {Element} element - Mounted row.
	 * @param {number} width - Host width the size is measured at.
	 * @param {Array<{element: Element, delta: number, height: number}>} shifts - Collects the changes.
	 * @returns {boolean} Whether the cache changed.
	 */
	measureRow(itemKey, element, width, shifts) {
		const height = this.readRowHeight(element);
		if (!(height > 0)) {
			return false;
		}
		const assumed = this.heightForKey(itemKey);
		const entered = this.enteredKeys.delete(itemKey) && !this.sizeByKey.has(itemKey);
		if (!this.recordSize(itemKey, element, height, width)) {
			return false;
		}
		if (height !== assumed && (entered !== true || this.holdsByKey() === true)) {
			shifts.push({
				element,
				delta: height - assumed,
				height,
			});
		}
		return true;
	}
	/**
	 * Scroll the root so rows under a height change stay where the reader
	 * left them. The pad used the cached height at this width, or the
	 * estimate. Only a row above the visible top moves the content.
	 * @param {Array<{element: Element, delta: number, height: number}>} shifts - Measured height minus the height the pad assumed, for rows whose size changed.
	 * @returns {void}
	 */
	/**
	 * How far rows above the view moved the content. Reads only: the root's
	 * rect and each row's top. The scroller is moved later.
	 * @param {Array<{element: Element, delta: number, height: number}>} shifts - Measured height minus the height the pad assumed.
	 * @returns {number} Pixels to move the root. 0 when nothing above the view changed.
	 */
	shiftDelta(shifts) {
		const shiftCount = shifts.length;
		if (shiftCount === 0) {
			return 0;
		}
		// While an ancestor moves, no row is where its layout puts it, and a row top would steer the scroller by a phantom delta.
		if (this.followingMotion) {
			return 0;
		}
		if (this.adopting) {
			return 0;
		}
		const root = this.scrollRoot;
		if (!root) {
			return 0;
		}
		const documentRoot = isPageRoot(root);
		const visibleTop = documentRoot ? 0 : root.getBoundingClientRect().top + root.clientTop;
		let delta = 0;
		if (this.config.layout === 'grid') {
			delta = this.gridRowsShift(shifts, visibleTop);
		} else {
			for (let index = 0; index < shiftCount; index += 1) {
				const shift = shifts[index];
				if (this.readRowTop(shift.element) < visibleTop) {
					delta += shift.delta;
				}
			}
		}
		if (delta === 0) {
			return 0;
		}
		/*
		 * Rows above that shrank under a reader at the end: the scroller already
		 * clamped to its new end, which held the last rows. Moving again would
		 * leave the end.
		 */
		if (delta < 0 && distanceFromEnd(root) <= 1) {
			return 0;
		}
		return delta;
	}
	/**
	 * Move the scroller by a measured shift. While the reader scrolls, the pad
	 * holds it instead.
	 * @param {number} delta - Pixels the content above the view grew by.
	 * @returns {void}
	 */
	applyShift(delta) {
		if (!delta) {
			return;
		}
		if (this.absorbShift(delta)) {
			return;
		}
		const root = this.scrollRoot;
		if (!root) {
			return;
		}
		this.moveRootBy(root, delta);
	}
	holdRowsAbove(shifts) {
		this.applyShift(this.shiftDelta(shifts));
	}
	/**
	 * While the reader scrolls, take a height change above the view out of the
	 * top pad, so the rows in view stay put with no write to the scroller. The
	 * pad is above every mounted row, so only rows above the view move with it.
	 * @param {number} delta - Pixels the content above the view grew by.
	 * @returns {boolean} True when the pad held the change.
	 */
	absorbShift(delta) {
		if (!this.readerMoving || this.padTop + this.padShift - delta < 0) {
			return false;
		}
		this.padShift -= delta;
		this.applyPadding();
		return true;
	}
	/**
	 * Fold the pad's shift into the scroller: the pad returns to padTop and the
	 * scroller moves by the same pixels in the same task, so nothing on screen
	 * moves. A box at its end clamps as the pad shrinks, which already moved
	 * the scroller with the content, so only what the clamp did not take is
	 * moved: the whole shift again would leave the end. A no-op while the pad
	 * holds no shift.
	 * @returns {void}
	 */
	settleShift() {
		const shift = this.padShift;
		if (shift === 0) {
			return;
		}
		const root = this.scrollRoot;
		const before = root ? root.scrollTop : 0;
		this.padShift = 0;
		this.applyPadding();
		if (!root) {
			return;
		}
		const rest = -shift - (root.scrollTop - before);
		if (rest !== 0) {
			this.moveRootBy(root, rest);
		}
	}
	/**
	 * Move the scroll root by a height change of the list's own. The move is
	 * the list's, not the reader's, so the root's direction watch counts none
	 * of it. Read as the reader scrolling, a correction above the view marked
	 * the root active and turned an end-anchored log's prefetch away.
	 * @param {Element} root - The scroll root.
	 * @param {number} delta - Pixels to move scrollTop by.
	 * @returns {void}
	 */
	moveRootBy(root, delta) {
		const from = root.scrollTop;
		if (isPageRoot(root)) {
			globalThis.scrollBy(0, delta);
		} else {
			root.scrollTop = from + delta;
		}
		ScrollDirection.rebase(root, root.scrollTop - from);
	}
	/**
	 * How far the grid rows above the view moved the content. A row is as tall
	 * as its tallest cell and its cells share its top, so each row counts once:
	 * its tallest measured cell minus the tallest height its pad assumed. A cell
	 * that kept its height sizes its row on both sides.
	 * @param {Array<{element: Element, delta: number, height: number}>} shifts - Cells whose size changed.
	 * @param {number} visibleTop - Viewport y of the scroll root's visible top.
	 * @returns {number} Pixels to scroll the root by.
	 */
	gridRowsShift(shifts, visibleTop) {
		const rows = new Map();
		const changed = new Set();
		const shiftCount = shifts.length;
		for (let index = 0; index < shiftCount; index += 1) {
			const shift = shifts[index];
			changed.add(shift.element);
			const cellTop = this.readRowTop(shift.element);
			if (cellTop >= visibleTop) {
				continue;
			}
			const rowTop = Math.round(cellTop);
			const row = rows.get(rowTop) ?? {
				assumed: 0,
				measured: 0,
			};
			row.assumed = Math.max(row.assumed, shift.height - shift.delta);
			row.measured = Math.max(row.measured, shift.height);
			rows.set(rowTop, row);
		}
		if (rows.size === 0) {
			return 0;
		}
		/*
		 * The measure pass has not observed the rows yet. The mounted map is
		 * the same set the observers will hold, so a cell that kept its height
		 * still sizes its row.
		 */
		if (this.measureKeyMap) {
			for (const [
				itemKey,
				element,
			] of this.measureKeyMap) {
				this.includeGridCell(rows, changed, element, itemKey);
			}
		} else {
			for (const [
				element,
				itemKey,
			] of this.observedRows) {
				this.includeGridCell(rows, changed, element, itemKey);
			}
		}
		let delta = 0;
		for (const row of rows.values()) {
			delta += row.measured - row.assumed;
		}
		return delta;
	}
	/**
	 * A cell that kept its height still sizes the grid row it shares.
	 * @param {Map<number, {assumed:number, measured:number}>} rows - Rows above the view, keyed by top.
	 * @param {Set<Element>} changed - Cells whose size just changed.
	 * @param {Element} element - Mounted cell.
	 * @param {*} itemKey - Its key.
	 * @returns {void}
	 */
	includeGridCell(rows, changed, element, itemKey) {
		const row = changed.has(element) ? null : rows.get(Math.round(this.readRowTop(element)));
		if (!row) {
			return;
		}
		const height = this.heightForKey(itemKey);
		row.assumed = Math.max(row.assumed, height);
		row.measured = Math.max(row.measured, height);
	}
	/**
	 * Read every mounted row. Nothing is observed and the scroller is not
	 * moved: the write pass does both, after every list has been measured.
	 * @param {Map} [keyMap] - key → element. Defaults to the spot's map.
	 * @returns {void}
	 */
	measurePass(keyMap) {
		const rows = keyMap || this.spot?.keyMap;
		this.measureKeyMap = rows || null;
		this.measureObserved = null;
		this.measureDelta = 0;
		this.measureChanged = false;
		this.measureInline = false;
		if (!rows) {
			return;
		}
		// Same width-invalidation mechanic as the RO/resize path — one owner.
		this.checkContainerWidth();
		const width = this.containerWidth;
		const stillObserved = new Set();
		const shifts = [];
		let changed = false;
		for (const [
			itemKey,
			element,
		] of rows) {
			stillObserved.add(element);
			const layout = element[LIST_ROW_LAYOUT];
			if (layout && layout.atWidth === width && layout.height > 0) {
				// Promote element stamp into durable map if missing.
				if (!this.sizeByKey.has(itemKey)) {
					this.sizeByKey.set(itemKey, layout);
				}
				this.noteMeasuredKey(itemKey);
			} else if (this.rowSettled(element) && this.measureRow(itemKey, element, width, shifts)) {
				changed = true;
			}
		}
		this.measureObserved = stillObserved;
		this.measureDelta = this.shiftDelta(shifts);
		this.measureChanged = changed;
	}
	/**
	 * Observe the rows the measure kept, take a clamped hold back, then move
	 * the scroller by the measure. The hold lands first, so the measure is
	 * not read as the reader leaving the clamp. Tell the host, and ask for
	 * another frame when a size changed. That request lands on the next
	 * frame: this one is already running.
	 * @returns {void}
	 */
	writePass() {
		if (this.measureInline !== true) {
			const rows = this.measureKeyMap;
			const stillObserved = this.measureObserved;
			if (rows && stillObserved) {
				for (const [
					itemKey,
					element,
				] of rows) {
					this.observeRow(element, itemKey);
				}
				const observed = Array.from(this.observedRows.keys());
				const observedCount = observed.length;
				for (let index = 0; index < observedCount; index += 1) {
					const element = observed[index];
					if (!stillObserved.has(element)) {
						this.unobserveRow(element);
					}
				}
			}
		}
		this.retakeHold();
		if (this.measureInline !== true) {
			this.applyShift(this.measureDelta);
		}
		this.notifyWindow();
		if (this.measureChanged === true) {
			this.scheduleRecompute();
		}
		this.measureKeyMap = null;
		this.measureObserved = null;
		this.measureDelta = 0;
		this.measureChanged = false;
		this.measureInline = false;
	}
	notifyWindow() {
		const spot = this.spot;
		const onWindow = spot?.onVirtualWindow;
		if (typeof onWindow !== 'function') {
			return;
		}
		onWindow.call(spot.component, this.windowStart, this.windowEnd);
	}
	/**
	 * Measure and write one list. A scroll frame uses the passes across every
	 * due list instead, so a patch cannot sit between two lists' reads.
	 * @param {Map} keyMap - key → element.
	 * @returns {void}
	 */
	measureMounted(keyMap) {
		this.measurePass(keyMap);
		this.writePass();
	}
	/**
	 * Record the live height of every row in the window and leave the scroller
	 * put. A caller that just placed scrollTop from the live layout already
	 * holds every earlier size change, so the resize watch must not move the
	 * root for it again. A component row that has not mounted is recorded but
	 * not stamped: its mount reads it again, and moves the root only by what
	 * changed after the placement.
	 * @param {Map} keyMap - key → element
	 * @returns {void}
	 */
	adoptMounted(keyMap) {
		if (!keyMap) {
			return;
		}
		const width = this.containerWidth || this.readContainerWidth();
		let changed = false;
		for (const [
			itemKey,
			element,
		] of keyMap) {
			const height = this.readRowHeight(element);
			const stamped = this.rowSettled(element) ? element : null;
			if (height > 0 && this.recordSize(itemKey, stamped, height, width)) {
				changed = true;
			}
		}
		if (changed) {
			this.scheduleRecompute();
		}
	}
	observeRow(element, itemKey) {
		// Detach clears the watch. A later measure has nothing to arm.
		if (!this.rowObserver) {
			return;
		}
		if (this.observedRows.has(element)) {
			// patchList reused this element for another key — remap, stay observed.
			this.observedRows.set(element, itemKey);
			return;
		}
		this.observedRows.set(element, itemKey);
		this.rowObserver.observe(element);
	}
	unobserveRow(element) {
		if (this.rowObserver && this.observedRows.has(element)) {
			this.rowObserver.unobserve(element);
		}
		this.observedRows.delete(element);
	}
	/**
	 * Drop size entries for keys no longer in the view (removes / filter).
	 * @param {Set|Map} liveKeys - Keys still in the view.
	 */
	pruneToKeys(liveKeys) {
		this.sizeByKey.forEach((entry, itemKey) => {
			if (!liveKeys.has(itemKey)) {
				this.sizeByKey.delete(itemKey);
			}
		});
	}
	/**
	 * Mark the keys that entered the list inside the window: not in the last
	 * cut, mounted in this one. A marked key the window passes before it is
	 * measured sits in a pad from then on, and a key with a recorded size was
	 * measured, so either loses the mark. A first cut, with no last cut to
	 * compare, marks nothing.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {{start: number, end: number}} band - The window.
	 * @param {Map|PriorKeys|null} previousKeys - The last cut's keys. Added keys answer has() false.
	 * @returns {void}
	 */
	markEnteredKeys(viewItems, keyFn, band, previousKeys) {
		const entered = this.enteredKeys;
		if (!previousKeys && entered.size === 0) {
			return;
		}
		const windowKeys = new Set();
		for (let index = band.start; index < band.end; index += 1) {
			const itemKey = keyFn(viewItems[index], viewKeyIndex(viewItems, index));
			windowKeys.add(itemKey);
			if (previousKeys && !previousKeys.has(itemKey)) {
				entered.add(itemKey);
			}
		}
		entered.forEach((itemKey) => {
			if (!windowKeys.has(itemKey) || this.sizeByKey.has(itemKey)) {
				entered.delete(itemKey);
			}
		});
	}
	/**
	 * Compute window + padding for a full view array (variable height).
	 * @param {Array} viewItems - Full filtered/source view.
	 * @param {(item:*, index:number)=>*} keyFn - Absolute-index keyFn.
	 * @returns {{start:number, end:number, items:Array}} The window and the items inside it.
	 */
	recompute(viewItems, keyFn) {
		this.rangeAfterPaint = true;
		try {
			return this.recomputeNow(viewItems, keyFn);
		} finally {
			this.rangeAfterPaint = false;
			this.queueExtentRange();
		}
	}
	/**
	 * Compute window + padding for a full view array (variable height).
	 * The limit of a synthetic box waits until the rows this cut mounts are in
	 * the box. See `recompute`.
	 * @param {Array} viewItems - Full filtered/source view.
	 * @param {(item:*, index:number)=>*} keyFn - Absolute-index keyFn.
	 * @returns {{start:number, end:number, items:Array}} The mounted window.
	 */
	recomputeNow(viewItems, keyFn) {
		if (isPrinting() === true) {
			this.clearFrame();
			return this.fullWindow(viewItems);
		}
		if (this.config.layout === 'grid') {
			return this.recomputeGrid(viewItems, keyFn);
		}
		if (this.frameGeometry === null) {
			this.readPass(false);
		}
		const itemCount = viewItems.length;
		if (itemCount === 0) {
			this.windowStart = 0;
			this.windowEnd = 0;
			this.padTop = 0;
			this.padBottom = 0;
			this.pinOffset = 0;
			if (this.pinnedKey !== null) {
				this.pinnedIndex = -1;
			}
			this.sizeByKey.clear();
			this.layoutKeys = null;
			this.heightIndex.reset(0);
			this.indexStamp = null;
			this.pinMissStamp = null;
			this.enteredKeys.clear();
			this.holdAnchor = null;
			this.holdRetake = null;
			this.holdShift = null;
			this.holdSample = null;
			this.applyPadding();
			this.clearFrame();
			return {
				start: 0,
				end: 0,
				items: viewItems,
			};
		}
		/*
		 * The gap is part of every pitch. Without it the total moved by a gap
		 * whenever the mounted count changed, and a reader at the end was
		 * clamped short of it, so the wheel never passed to the page.
		 * A reuse reads the prefix. A rebuild walks the view once.
		 */
		const cut = this.windowCutArgs();
		const rowGap = cut.rowGap;
		let previousKeys = this.layoutKeys;
		let rebuilt = false;
		if (this.indexReusable(viewItems, keyFn) !== true) {
			const extended = this.extendIndex(viewItems, keyFn, rowGap);
			if (extended) {
				previousKeys = extended;
			} else {
				// extendIndex and prependIndex return before they write, so the index here is still the one this frame sampled.
				this.captureHoldAnchor(cut);
				previousKeys = this.prependIndex(viewItems, keyFn, rowGap) ?? this.rebuildIndex(viewItems, keyFn, rowGap);
				rebuilt = true;
			}
		}
		if (this.pinnedKey !== null && this.heightIndex.indexOfKey(this.pinnedKey) < 0 && rebuilt !== true && this.pinMissStamp !== this.indexStamp) {
			this.captureHoldAnchor(cut);
			previousKeys = this.rebuildIndex(viewItems, keyFn, rowGap);
			rebuilt = true;
		}
		const pinMissing = this.pinnedKey !== null && this.heightIndex.indexOfKey(this.pinnedKey) < 0;
		this.pinMissStamp = pinMissing ? this.indexStamp : null;
		this.syncPinnedIndex();
		if (rebuilt === true) {
			this.prepareHold(cut);
		}
		let band = this.cutIndexed(cut, rowGap);
		if (rebuilt !== true && this.windowKeysMatch(viewItems, keyFn, band) !== true) {
			this.captureHoldAnchor(cut);
			previousKeys = this.rebuildIndex(viewItems, keyFn, rowGap);
			this.syncPinnedIndex();
			this.prepareHold(cut);
			band = this.cutIndexed(cut, rowGap);
		}
		this.windowStart = band.start;
		this.windowEnd = band.end;
		this.padTop = band.padTop;
		this.padBottom = band.padBottom;
		/*
		 * The fill rewrites pitches the hold counted at the fallback, in the
		 * window and above it. Move once by the index after that rewrite.
		 */
		const holding = this.holdShift !== null;
		if (this.fillEstimates(viewItems, keyFn, holding !== true) === true) {
			this.refreshEstimatePads();
			band = {
				start: this.windowStart,
				end: this.windowEnd,
			};
		}
		if (holding === true) {
			this.refreshHoldDelta();
			if (this.holdShift !== null) {
				cut.local = this.holdTarget;
			} else if (this.holdAnchor) {
				cut.local = this.holdAnchor.local;
			}
			this.commitHold();
		}
		this.pinOffset = this.indexedPinOffset(band);
		this.applyPadding();
		this.markEnteredKeys(viewItems, keyFn, band, previousKeys);
		const mounted = mountWithPin(viewItems, band.start, band.end, this.pinnedIndex);
		if (this.holdsByKey() === true) {
			this.holdSample = cut.local;
		}
		if (this.holdAnchor) {
			this.holdAnchor.live = false;
		}
		this.clearFrame();
		return {
			start: band.start,
			end: band.end,
			items: mounted.items,
			sourceIndices: mounted.sourceIndices,
		};
	}
	/**
	 * The narrowest column and the gap the host's sheet asks for, in pixels.
	 * auto and normal fall back to the config. Overridable in tests.
	 * @returns {{columnWidth:number, gap:number}} The tracks.
	 */
	readTracks() {
		const element = this.spot?.element;
		const style = element && isFunction(globalThis.getComputedStyle) ? globalThis.getComputedStyle(element) : null;
		const columnWidth = Number.parseFloat(style?.columnWidth);
		const gap = Number.parseFloat(style?.columnGap);
		return {
			columnWidth: columnWidth > 0 ? columnWidth : this.config.columnWidth,
			gap: gap >= 0 ? gap : this.config.gap,
		};
	}
	/**
	 * Window whole rows. Each row is as tall as its tallest cell, and the
	 * pads include the row gap, the same way a list pad does. The column
	 * count is the same track fit masonry uses.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @returns {{start:number, end:number, items:Array}} The mounted rows.
	 */
	recomputeGrid(viewItems, keyFn) {
		if (this.frameGeometry === null) {
			this.readPass(false);
		}
		const cut = this.windowCutArgs();
		const rowGap = cut.rowGap;
		const itemCount = viewItems.length;
		const tracks = this.frameTracks;
		const columns = masonryTracks(this.containerWidth, tracks.columnWidth, tracks.gap).count;
		if (itemCount === 0) {
			this.windowStart = 0;
			this.windowEnd = 0;
			this.padTop = 0;
			this.padBottom = 0;
			this.gridIndex.reset(0, rowGap);
			this.gridStamp = null;
			this.applyPadding();
			this.clearFrame();
			return {
				start: 0,
				end: 0,
				items: viewItems.slice(0, 0),
				sourceIndices: viewWindowIndices(viewItems, 0, 0),
			};
		}
		let rebuilt = false;
		if (this.gridReusable(viewItems, keyFn, columns) !== true) {
			this.rebuildGrid(viewItems, keyFn, rowGap, columns);
			rebuilt = true;
		}
		let band = this.cutGrid(cut, rowGap);
		if (rebuilt !== true && this.gridWindowKeysMatch(viewItems, keyFn, band, columns) !== true) {
			this.rebuildGrid(viewItems, keyFn, rowGap, columns);
			band = this.cutGrid(cut, rowGap);
		}
		const itemStart = band.start * columns;
		const itemEnd = Math.min(band.end * columns, itemCount);
		this.windowStart = itemStart;
		this.windowEnd = itemEnd;
		this.padTop = band.padTop;
		this.padBottom = band.padBottom;
		if (this.fillEstimates(viewItems, keyFn) === true) {
			this.refreshEstimatePads();
		}
		this.applyPadding();
		this.clearFrame();
		return {
			start: itemStart,
			end: itemEnd,
			items: viewItems.slice(itemStart, itemEnd),
			sourceIndices: viewWindowIndices(viewItems, itemStart, itemEnd),
		};
	}
	/**
	 * Whether the stamped grid index still describes this view and column count.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {number} columns - Columns in this cut.
	 * @returns {boolean} True when a cut can reuse the row index.
	 */
	gridReusable(viewItems, keyFn, columns) {
		if (this.stampHolds(this.gridStamp, this.gridStale, viewItems, keyFn) !== true) {
			return false;
		}
		return this.gridStamp.columns === columns;
	}
	/**
	 * Walk the view once into row pitches and the item-position map.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {number} rowGap - Pixels after every row.
	 * @param {number} columns - Columns in this cut.
	 * @returns {void}
	 */
	rebuildGrid(viewItems, keyFn, rowGap, columns) {
		const itemCount = viewItems.length;
		const rowCount = Math.ceil(itemCount / columns);
		const index = this.gridIndex;
		index.reset(rowCount, rowGap);
		if (this.gridItems.size > 0) {
			this.gridItems = new Map();
		}
		const items = this.gridItems;
		const keys = this.gridItemKeys;
		keys.length = itemCount;
		const pending = [];
		for (let slot = 0; slot < itemCount; slot += 1) {
			const itemKey = keyFn(viewItems[slot], viewKeyIndex(viewItems, slot));
			keys[slot] = itemKey;
			items.set(itemKey, slot);
			const row = Math.floor(slot / columns);
			const height = this.heightForKey(itemKey);
			if (slot % columns === 0) {
				index.place(row, row, height);
			} else if (height > index.heights[row]) {
				index.setHeight(row, height);
			}
			if (this.usesEstimateHint() === true && this.estimateReady(itemKey) !== true) {
				pending.push(slot);
			}
		}
		this.estimateSlots = pending;
		this.recordGridStamp(viewItems, keyFn, columns);
	}
	/**
	 * Remember the view and the column count this grid index was built from.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {number} columns - Columns in this cut.
	 * @returns {void}
	 */
	recordGridStamp(viewItems, keyFn, columns) {
		this.gridStamp = {
			raw: this.stampedRaw(viewItems),
			view: viewItems,
			viewLength: viewItems.length,
			indices: viewItems.sourceIndices ?? null,
			keyFn,
			viewVersion: this.spot?.viewVersion ?? 0,
			width: this.containerWidth,
			estimate: this.config.estimatedHeight,
			columns,
		};
		this.gridStale = false;
		if (this.spot) {
			this.spot.resumeStale = false;
		}
	}
	/**
	 * Cut the grid index. A gap change rewrites the prefix and does not rebuild.
	 * @param {{local:number, viewportHeight:number, estimatedHeight:number, overscanPx:number}} cut - Window inputs.
	 * @param {number} rowGap - Pixels after every row.
	 * @returns {{start:number, end:number, padTop:number, padBottom:number}} The row slice and its pads.
	 */
	cutGrid(cut, rowGap) {
		this.gridIndex.setGap(rowGap);
		return cutWindow(this.gridIndex, cut.local, cut.viewportHeight, cut.estimatedHeight, cut.overscanPx);
	}
	/**
	 * Item keys in the mounted rows still sit at the positions the index stored.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {{start:number, end:number}} band - The row window.
	 * @param {number} columns - Columns in this cut.
	 * @returns {boolean} False when a mounted item moved.
	 */
	gridWindowKeysMatch(viewItems, keyFn, band, columns) {
		const items = this.gridItems;
		const start = band.start * columns;
		const end = Math.min(band.end * columns, viewItems.length);
		for (let slot = start; slot < end; slot += 1) {
			const itemKey = keyFn(viewItems[slot], viewKeyIndex(viewItems, slot));
			if (items.get(itemKey) !== slot) {
				return false;
			}
		}
		return true;
	}
	/**
	 * The slice of a height list that covers the viewport, plus the pads
	 * for what stays unmounted. A reader past the end is pinned to the tail.
	 * @param {Array<number>} heights - One pitch per row or item, gap included.
	 * @returns {{start:number, end:number, padTop:number, padBottom:number}} The slice and its pads.
	 */
	windowOver(heights) {
		const count = heights.length;
		const scratch = this.scratchIndex;
		/*
		 * The pitches already include the gap, so the scratch gap stays 0.
		 * setHeight fills slots and writes no keys, so the empty lookup is kept.
		 */
		scratch.reset(count, 0);
		for (let slot = 0; slot < count; slot += 1) {
			scratch.setHeight(slot, heights[slot]);
		}
		const cut = this.windowCutArgs();
		return cutWindow(scratch, cut.local, cut.viewportHeight, cut.estimatedHeight, cut.overscanPx);
	}
	/**
	 * Scroll position, viewport, overscan and gap the cut reads.
	 * The rows sit padShift lower than the heights put them, so the view's
	 * top is that much higher in the heights.
	 * @returns {{local:number, viewportHeight:number, estimatedHeight:number, overscanPx:number, rowGap:number}} The cut inputs.
	 */
	windowCutArgs() {
		/*
		 * No scroll root yet: the host is still detached, so the page scroll and
		 * the list box are not readable. The viewport estimate cuts the first
		 * window. The host resize watch binds the root after connect.
		 */
		if (this.frameGeometry === null) {
			this.readPass(false);
		}
		const frame = this.frameGeometry;
		const rooted = frame.rooted === true;
		const estimatedHeight = this.config.estimatedHeight;
		return {
			local: rooted ? Math.max(0, frame.scrollTop - frame.offset - this.padShift) : 0,
			viewportHeight: frame.viewport,
			estimatedHeight,
			overscanPx: this.config.overscan * estimatedHeight,
			rowGap: rooted ? frame.rowGap : 0,
		};
	}
	/**
	 * Whether a stamp still describes this view. Column count is the caller's check.
	 * @param {object|null} stamp - The build stamp.
	 * @param {boolean} stale - True when the next cut must rebuild.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @returns {boolean} True when a cut can reuse the index.
	 */
	stampHolds(stamp, stale, viewItems, keyFn) {
		if (!stamp || stale === true || this.spot?.resumeStale === true) {
			return false;
		}
		const queued = this.spot?.pendingPaths;
		if (queued && queued.length > 0) {
			return false;
		}
		if (stamp.keyFn !== keyFn || stamp.viewLength !== viewItems.length) {
			return false;
		}
		if (stamp.width !== this.containerWidth || stamp.estimate !== this.config.estimatedHeight) {
			return false;
		}
		if (stamp.viewVersion !== (this.spot?.viewVersion ?? 0)) {
			return false;
		}
		if (stamp.raw !== this.stampedRaw(viewItems)) {
			return false;
		}
		if (viewItems === stamp.view) {
			return true;
		}
		return sameSourceIndices(viewItems.sourceIndices, stamp.indices);
	}
	/**
	 * Whether the stamped list index still describes this view.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @returns {boolean} True when a cut can reuse the list index.
	 */
	indexReusable(viewItems, keyFn) {
		return this.stampHolds(this.indexStamp, this.indexStale, viewItems, keyFn);
	}
	/**
	 * Whether `scrollToIndex` may read the prefix for this view.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @returns {boolean} True when the stamp is this view.
	 */
	indexMatchesView(viewItems, keyFn) {
		const stamp = this.indexStamp;
		if (!stamp || this.indexStale === true || stamp.keyFn !== keyFn || stamp.viewLength !== viewItems.length) {
			return false;
		}
		if (viewItems === stamp.view) {
			return true;
		}
		return sameSourceIndices(viewItems.sourceIndices, stamp.indices);
	}
	/**
	 * Walk the view into the list index. The previous key map is left intact.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {number} rowGap - Pixels after every row.
	 * @returns {Map|null} The previous cut's keys.
	 */
	rebuildIndex(viewItems, keyFn, rowGap) {
		const previousKeys = this.layoutKeys;
		const index = this.heightIndex;
		const count = viewItems.length;
		index.reset(count, rowGap);
		const pending = [];
		for (let slot = 0; slot < count; slot += 1) {
			const itemKey = keyFn(viewItems[slot], viewKeyIndex(viewItems, slot));
			index.place(slot, itemKey, this.heightForKey(itemKey));
			if (this.usesEstimateHint() === true && this.estimateReady(itemKey) !== true) {
				pending.push(slot);
			}
		}
		this.estimateSlots = pending;
		this.layoutKeys = index.keyToIndex;
		this.pruneToKeys(index.keyToIndex);
		this.recordIndexStamp(viewItems, keyFn);
		return previousKeys;
	}
	/**
	 * Place only the rows past the stamp when the view grew by appending.
	 * A changed, reordered, or shorter view returns null and the caller rebuilds.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {number} rowGap - Pixels after every row.
	 * @returns {PriorKeys|null} Keys from before the append, or null when the view is not an extension.
	 */
	extendIndex(viewItems, keyFn, rowGap) {
		const stamp = this.indexStamp;
		if (!stamp?.items || this.indexStale === true || this.spot?.resumeStale === true) {
			return null;
		}
		if (stamp.keyFn !== keyFn || stamp.width !== this.containerWidth || stamp.estimate !== this.config.estimatedHeight) {
			return null;
		}
		const oldCount = stamp.viewLength;
		const nextCount = viewItems.length;
		const snapshot = stamp.items;
		if (!(nextCount > oldCount) || snapshot.length !== oldCount) {
			return null;
		}
		for (let slot = 0; slot < oldCount; slot += 1) {
			if (viewItems[slot] !== snapshot[slot]) {
				return null;
			}
		}
		const nextIndices = viewItems.sourceIndices ?? null;
		if (stamp.indices) {
			if (!nextIndices || nextIndices.length < oldCount) {
				return null;
			}
			for (let slot = 0; slot < oldCount; slot += 1) {
				if (nextIndices[slot] !== stamp.indices[slot]) {
					return null;
				}
			}
		} else if (nextIndices) {
			return null;
		}
		const index = this.heightIndex;
		index.setGap(rowGap);
		index.adoptCount(nextCount);
		if (index.dirtyFrom === Infinity || index.dirtyFrom > oldCount) {
			index.dirtyFrom = oldCount;
		}
		for (let slot = oldCount; slot < nextCount; slot += 1) {
			const itemKey = keyFn(viewItems[slot], viewKeyIndex(viewItems, slot));
			index.place(slot, itemKey, this.heightForKey(itemKey));
			if (this.usesEstimateHint() === true && this.estimateReady(itemKey) !== true) {
				this.estimateSlots.push(slot);
			}
			snapshot[slot] = viewItems[slot];
			if (stamp.indices) {
				stamp.indices[slot] = nextIndices[slot];
			}
		}
		stamp.view = viewItems;
		stamp.viewLength = nextCount;
		stamp.raw = this.stampedRaw(viewItems);
		stamp.viewVersion = this.spot?.viewVersion ?? 0;
		this.layoutKeys = index.keyToIndex;
		return new PriorKeys(index, 0, oldCount);
	}
	/**
	 * Place only the rows in front of the stamp when the view grew by prepending.
	 * Every row behind the added rows must keep its stamped key, so the rows
	 * already indexed move down without being placed again. The walk compares
	 * keys, not items: a state array reads each item through its index path,
	 * so a row that moved is a new reference. A filtered, changed or shorter
	 * view returns null before anything is written, and the caller rebuilds.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {number} rowGap - Pixels after every row.
	 * @returns {PriorKeys|null} Keys from before the prepend, or null when the view is not a prepend.
	 */
	prependIndex(viewItems, keyFn, rowGap) {
		const stamp = this.indexStamp;
		if (!stamp?.items || this.indexStale === true || this.spot?.resumeStale === true) {
			return null;
		}
		if (stamp.keyFn !== keyFn || stamp.width !== this.containerWidth || stamp.estimate !== this.config.estimatedHeight) {
			return null;
		}
		// A filtered view's raw indices move on a prepend. An unfiltered view passes the slot as the key index, so a key built from it fails the walk below.
		if (stamp.indices || viewItems.sourceIndices) {
			return null;
		}
		const index = this.heightIndex;
		const oldCount = stamp.viewLength;
		const nextCount = viewItems.length;
		if (!(nextCount > oldCount) || index.count !== oldCount) {
			return null;
		}
		const added = nextCount - oldCount;
		const keys = index.keys;
		for (let slot = 0; slot < oldCount; slot += 1) {
			const position = slot + added;
			if (keyFn(viewItems[position], position) !== keys[slot]) {
				return null;
			}
		}
		const addedKeys = new Array(added);
		const addedHeights = new Float64Array(added);
		for (let slot = 0; slot < added; slot += 1) {
			const itemKey = keyFn(viewItems[slot], slot);
			addedKeys[slot] = itemKey;
			addedHeights[slot] = this.heightForKey(itemKey);
		}
		if (index.prepend(addedKeys, addedHeights) !== true) {
			return null;
		}
		index.setGap(rowGap);
		// The added rows still waiting for a hint come first, then the waiting slots moved down, so the list stays ascending.
		const pending = [];
		if (this.usesEstimateHint() === true) {
			for (let slot = 0; slot < added; slot += 1) {
				if (this.estimateReady(addedKeys[slot]) !== true) {
					pending.push(slot);
				}
			}
		}
		const waiting = this.estimateSlots;
		const waitingCount = waiting.length;
		for (let slot = 0; slot < waitingCount; slot += 1) {
			pending.push(waiting[slot] + added);
		}
		this.estimateSlots = pending;
		this.recordIndexStamp(viewItems, keyFn);
		this.layoutKeys = index.keyToIndex;
		return new PriorKeys(index, added, nextCount);
	}
	/**
	 * The raw array when the spot can read it. A spot with no realm is a
	 * direct recompute, and the view array is the source.
	 * @param {Array} viewItems - Full view.
	 * @returns {*} The raw source, or the view.
	 */
	stampedRaw(viewItems) {
		const spot = this.spot;
		if (!isFunction(spot?.rawItems) || spot.realm == null) {
			return viewItems;
		}
		return spot.rawItems();
	}
	/**
	 * Remember the view this index was built from.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @returns {void}
	 */
	recordIndexStamp(viewItems, keyFn) {
		const raw = this.stampedRaw(viewItems);
		const indices = viewItems.sourceIndices ?? null;
		this.indexStamp = {
			raw,
			view: viewItems,
			viewLength: viewItems.length,
			items: viewItems.slice(),
			indices: indices ? indices.slice() : null,
			keyFn,
			viewVersion: this.spot?.viewVersion ?? 0,
			width: this.containerWidth,
			estimate: this.config.estimatedHeight,
		};
		this.indexStale = false;
		if (this.spot) {
			this.spot.resumeStale = false;
		}
	}
	/**
	 * Cut the list index. `rowGap` is applied first, so a gap change rewrites
	 * the prefix and does not rebuild.
	 * @param {{local:number, viewportHeight:number, estimatedHeight:number, overscanPx:number}} cut - Window inputs.
	 * @param {number} rowGap - Pixels after every row.
	 * @returns {{start:number, end:number, padTop:number, padBottom:number}} The slice and its pads.
	 */
	cutIndexed(cut, rowGap) {
		this.heightIndex.setGap(rowGap);
		return cutWindow(this.heightIndex, cut.local, cut.viewportHeight, cut.estimatedHeight, cut.overscanPx);
	}
	/**
	 * Follow a pinned key without scanning the view.
	 * @returns {void}
	 */
	syncPinnedIndex() {
		if (this.pinnedKey !== null) {
			this.pinnedIndex = this.heightIndex.indexOfKey(this.pinnedKey);
		}
	}
	/**
	 * Keys in the window, and the pinned slot, still match the index.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index key.
	 * @param {{start:number, end:number}} band - The window.
	 * @returns {boolean} False when the index would serve a stale row.
	 */
	windowKeysMatch(viewItems, keyFn, band) {
		const keys = this.heightIndex.keys;
		const end = band.end;
		for (let slot = band.start; slot < end; slot += 1) {
			if (keyFn(viewItems[slot], viewKeyIndex(viewItems, slot)) !== keys[slot]) {
				return false;
			}
		}
		const pin = this.pinnedIndex;
		if (pin >= 0 && (pin < band.start || pin >= end) && pin < viewItems.length) {
			if (keyFn(viewItems[pin], viewKeyIndex(viewItems, pin)) !== keys[pin]) {
				return false;
			}
		}
		return true;
	}
	/**
	 * Pixels from the window's first row to the pinned row. Prefix subtraction
	 * stays within 1e-4 of summing the pitches between them.
	 * @param {{start:number, end:number}} band - The window.
	 * @returns {number} Pixels; 0 when nothing is pinned outside the window.
	 */
	indexedPinOffset(band) {
		const pin = this.pinnedIndex;
		const index = this.heightIndex;
		if (!(pin >= 0) || pin >= index.count || (pin >= band.start && pin < band.end)) {
			return 0;
		}
		return index.offsetOf(pin) - index.offsetOf(band.start);
	}
	/**
	 * Full-list dry run. The window is the entire list and both pads are zero.
	 * @returns {{start:number, end:number, items:Array, sourceIndices:Array}} The window over every item.
	 */
	fullWindow(viewItems) {
		this.settleShift();
		const itemCount = viewItems.length;
		this.windowStart = 0;
		this.windowEnd = itemCount;
		this.padTop = 0;
		this.padBottom = 0;
		this.applyPadding();
		return {
			start: 0,
			end: itemCount,
			items: viewItems,
			sourceIndices: viewWindowIndices(viewItems, 0, itemCount),
		};
	}
	applyPadding() {
		const padStart = this.padTop + this.padShift;
		/*
		 * The pad cannot go below zero, and at the first row a positive shift is
		 * a gap over the list: the scroller takes the shift there instead.
		 */
		if (this.padShift !== 0 && (padStart < 0 || (this.windowStart === 0 && this.padShift > 0))) {
			this.settleShift();
			return;
		}
		const written = this.padsToWrite(padStart, this.padBottom);
		/*
		 * The pads land before the box is told what it holds. setExtent reads the
		 * scroll length, and a limit measured against the previous pads clamps a
		 * reader at the end there for good.
		 */
		if (written.padStart !== this.appliedPadTop || written.padEnd !== this.appliedPadBottom) {
			const element = this.spot?.element;
			if (element?.style) {
				element.style.paddingBlockStart = written.padStart ? `${written.padStart}px` : '';
				element.style.paddingBlockEnd = written.padEnd ? `${written.padEnd}px` : '';
				this.appliedPadTop = written.padStart;
				this.appliedPadBottom = written.padEnd;
			}
		}
		if (this.extentHolder()) {
			this.syncExtent();
		} else {
			this.releaseExtent();
		}
		if (this.rangeAfterPaint === true) {
			this.queueExtentRange();
		}
	}
	/**
	 * Read the box's limit once the rows for this cut are mounted.
	 * A cut hands the box its extent before those rows exist. Reading the
	 * limit then clamps a reader at the end by the rows that mount next.
	 * @returns {void}
	 */
	queueExtentRange() {
		if (this.extentRangeQueued === true) {
			return;
		}
		const engine = this.extentEngine;
		if (!engine || engine.extentOwner !== this) {
			return;
		}
		this.extentRangeQueued = true;
		queueMicrotask(this.extentRangeTick);
	}
	/**
	 * The queued limit check. The rows are in the box.
	 * @returns {void}
	 */
	onExtentRange() {
		this.extentRangeQueued = false;
		const engine = this.extentEngine;
		if (!engine || engine.extentOwner !== this || engine.removed === true) {
			return;
		}
		engine.keepInRange(engine.axisY);
	}
	/**
	 * The synthetic box this list may hold pads on.
	 * The indexed total has to pass the gate, the root has to scroll the block
	 * axis in script, and no other list may already own that box.
	 * @returns {SyntheticScroll|null} The engine, or null when the pads clamp.
	 */
	extentHolder() {
		const index = this.heightIndex;
		if (!index || !(index.total() > EXTENT_GATE_PX)) {
			return null;
		}
		const root = this.scrollRoot;
		if (!root || scrollsSynthetically(root, 'y') !== true) {
			return null;
		}
		const engine = SyntheticScroll.of(root);
		if (!engine || (engine.extentOwner && engine.extentOwner !== this)) {
			return null;
		}
		return engine;
	}
	/**
	 * Split each logical pad into the part the host lays out and the part the
	 * box holds, or clamp both when this list does not hold the box.
	 * @param {number} padStart - padding-block-start the logical pad asks for.
	 * @param {number} padEnd - padding-block-end the logical pad asks for.
	 * @returns {{padStart:number, padEnd:number}} The pads to write.
	 */
	padsToWrite(padStart, padEnd) {
		const engine = this.extentHolder();
		if (!engine) {
			return this.clampPads(padStart, padEnd);
		}
		engine.extentOwner = this;
		this.extentEngine = engine;
		const heldTop = heldPad(padStart, this.heldTop);
		const heldBottom = heldPad(padEnd, this.heldBottom);
		this.heldTop = heldTop;
		this.heldBottom = heldBottom;
		return {
			padStart: padStart - heldTop,
			padEnd: padEnd - heldBottom,
		};
	}
	/**
	 * Give the box the pixels this list is holding back.
	 * The host already shows the pads this extent pairs with.
	 * @returns {void}
	 */
	syncExtent() {
		const engine = this.extentEngine;
		if (!engine || engine.extentOwner !== this) {
			return;
		}
		engine.setExtent(this.heldTop, this.heldBottom, this.rangeAfterPaint === true);
	}
	/**
	 * Give the box back the extent this list held.
	 * The host's pads are already the layout this release measures.
	 * @returns {void}
	 */
	releaseExtent() {
		const engine = this.extentEngine;
		this.heldTop = 0;
		this.heldBottom = 0;
		this.extentEngine = null;
		if (!engine || engine.extentOwner !== this) {
			return;
		}
		engine.extentOwner = null;
		engine.setExtent(0, 0);
	}
	/**
	 * The layout clamp, probed once per page the first time a list passes the gate.
	 * A test replaces this. Lists under the gate never call it.
	 * @returns {number} Pixels. Zero when the document cannot be measured.
	 */
	readLayoutClamp() {
		if (probedLayoutClamp > 0) {
			return probedLayoutClamp;
		}
		const doc = this.spot?.element?.ownerDocument ?? globalThis.document;
		if (!isFunction(doc?.createElement)) {
			return 0;
		}
		const reported = measureLayoutClamp(doc);
		if (reported > 0) {
			probedLayoutClamp = reported;
		}
		return probedLayoutClamp;
	}
	/**
	 * Keep the written pads, plus the mounted rows, at or under the layout clamp.
	 * padBottom gives up space first. A list under the gate is returned unchanged
	 * and does not probe.
	 * @param {number} padStart - padding-block-start about to be written.
	 * @param {number} padEnd - padding-block-end about to be written.
	 * @returns {{padStart:number, padEnd:number}} The pads to write.
	 */
	clampPads(padStart, padEnd) {
		const index = this.heightIndex;
		if (!index || !(index.total() > EXTENT_GATE_PX)) {
			return {
				padStart,
				padEnd,
			};
		}
		const limit = this.readLayoutClamp();
		let windowHeight = 0;
		if (this.windowEnd > this.windowStart) {
			windowHeight = index.offsetOf(this.windowEnd) - index.offsetOf(this.windowStart);
		}
		const extent = padStart + windowHeight + padEnd;
		if (!(limit > 0) || extent <= limit) {
			return {
				padStart,
				padEnd,
			};
		}
		this.warnExtent(index.total(), limit);
		let nextEnd = padEnd;
		let nextStart = padStart;
		const over = extent - limit;
		if (nextEnd > 0) {
			const take = nextEnd > over ? over : nextEnd;
			nextEnd -= take;
		}
		const stillOver = nextStart + windowHeight + nextEnd - limit;
		if (stillOver > 0 && nextStart > 0) {
			nextStart = nextStart > stillOver ? nextStart - stillOver : 0;
		}
		return {
			padStart: nextStart,
			padEnd: nextEnd,
		};
	}
	/**
	 * One warning per controller. Later frames still clamp.
	 * @param {number} total - Indexed extent.
	 * @param {number} limit - The probed clamp.
	 * @returns {void}
	 */
	warnExtent(total, limit) {
		if (this.extentWarned === true) {
			return;
		}
		this.extentWarned = true;
		defaultLogger.warn('list', extentWarning(total, limit));
	}
	clearPadding() {
		this.padShift = 0;
		const element = this.spot?.element;
		if (element?.style) {
			element.style.paddingBlockStart = '';
			element.style.paddingBlockEnd = '';
			this.appliedPadTop = 0;
			this.appliedPadBottom = 0;
		}
		this.releaseExtent();
	}
	/**
	 * Keep `index` mounted across window moves. Pass a negative or
	 * non-finite value to release. Pads stay on the scroll window.
	 * @param {number} index - Absolute source index, or -1 to unpin.
	 * @returns {void}
	 */
	pinIndex(index) {
		const next = Number.isFinite(index) && index >= 0 ? index : -1;
		if (next === this.pinnedIndex && this.pinnedKey === null) {
			return;
		}
		this.pinnedKey = null;
		this.pinnedIndex = next;
		this.scheduleRecompute();
	}
	/**
	 * Keep the row whose key is `itemKey` mounted across window moves and item
	 * changes: each window cut finds its index again. It replaces an index pin.
	 * null releases the pin, an index pin as well.
	 * @param {*} itemKey - keyFn result of the row, or null to unpin.
	 * @returns {void}
	 */
	pinKey(itemKey) {
		const next = itemKey ?? null;
		if (next === this.pinnedKey && (next !== null || this.pinnedIndex === -1)) {
			return;
		}
		this.pinnedKey = next;
		this.pinnedIndex = -1;
		this.scheduleRecompute();
	}
	/**
	 * Scroll so absolute index is near the top of the viewport.
	 * @param {number} absoluteIndex - Source index.
	 * @param {Array} [viewItems] - When provided with keyFn, uses measured heights.
	 * @param {Function} [keyFn] - Absolute-index key function. With viewItems, measured heights are used.
	 */
	scrollToIndex(absoluteIndex, viewItems, keyFn) {
		const root = this.scrollRoot || this.resolveScrollRoot();
		if (!root) {
			return;
		}
		// The target is read from the heights, which put the rows where they sit once the pad holds no shift.
		this.settleShift();
		const listOffset = this.readListOffset();
		const rowGap = this.readRowGap();
		let offset = 0;
		if (viewItems && keyFn) {
			const limit = Math.min(Math.max(0, absoluteIndex), viewItems.length);
			if (this.indexMatchesView(viewItems, keyFn) && this.heightIndex.gap === rowGap) {
				this.heightIndex.flush();
				offset = this.heightIndex.offsetOf(limit);
			} else {
				for (let index = 0; index < limit; index++) {
					offset += this.heightForKey(keyFn(viewItems[index], viewKeyIndex(viewItems, index))) + rowGap;
				}
			}
		} else {
			offset = Math.max(0, absoluteIndex) * (this.config.estimatedHeight + rowGap);
		}
		const target = listOffset + offset;
		if (isPageRoot(root)) {
			globalThis.scrollTo(0, target);
		} else {
			root.scrollTop = target;
		}
	}
}
