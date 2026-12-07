/*
 * Masonry list window controller — leaf (no template.js / list.js import).
 *
 * The window of a list whose rows are packed in columns of one width
 * (core/layout/masonry.js). It is the list window controller with another
 * layout: the size cache, the row and host observers, the scroll root and the
 * pin are inherited. What changes is where a row sits and how tall the list
 * is.
 *   - The list host is as tall as its tallest column: an inline
 *     min-block-size, which a flex parent cannot shrink the way it shrinks a
 *     block-size. It takes no padding.
 *   - Each mounted row is absolutely positioned in its column, with logical
 *     insets, so a right-to-left page needs nothing more. The host must be a
 *     positioned box.
 *   - The mounted rows are still one contiguous range, because a packed row's
 *     top never decreases with its index.
 *
 * The packing is kept between frames. A scroll frame only asks which rows
 * cross the view. The rows are packed again when the items change, a measured
 * height changes, or the columns change.
 *
 * The columns come from readTracks on the list window: the host's computed
 * column-width and column-gap, so an owner sizes them in its sheet with any
 * length. The host's rows are all out of flow, so those two properties lay
 * nothing out there.
 *
 * Layout reads go through overridable methods so happy-dom tests can stub.
 *
 * Module: core/template/listMasonry
 * Author: Universal Web
 * Date: 2026-10-12
 */
import { isPrinting } from '../environment/print.js';
import { masonryTracks, masonryWindow, packMasonry } from '../layout/masonry.js';
import { viewKeyIndex } from './listView.js';
import {
	isPageRoot, LIST_ROW_LAYOUT, ListVirtualController, mountWithPin,
} from './listVirtual.js';
export class MasonryVirtualController extends ListVirtualController {
	/** The full view from the last recompute, for the size hint. */
	viewItems = null;
	/** Its keys, in order. */
	viewKeys = [];
	/** Where every row of the view sits. */
	packing = packMasonry([], 1, 0);
	/** Column width of the packing, in pixels. */
	columnWidth = 0;
	packingDirty = true;
	/** @type {{columnWidth:number, gap:number}|null} what the host's sheet asks for */
	tracks = null;
	tracksDirty = true;
	/** True when this frame did not change the rows, so the keys stay. */
	scrollOnly = false;
	/** Last minimum block size written to the host; -1 is none. */
	appliedHeight = -1;
	static is(value) {
		return value instanceof MasonryVirtualController;
	}
	attach() {
		super.attach();
		this.tracksDirty = true;
		this.packingDirty = true;
	}
	/**
	 * Each column places its own rows, so one height change moves only the
	 * rows under it in that column. One scroll cannot hold every column.
	 * @returns {void}
	 */
	holdRowsAbove() {
		// The next pack places the rows.
	}
	handleEvent(domEvent) {
		if (domEvent.type === 'resize') {
			this.tracksDirty = true;
		}
		super.handleEvent(domEvent);
	}
	onHostResizeEntries() {
		this.tracksDirty = true;
		super.onHostResizeEntries();
	}
	checkContainerWidth() {
		const changed = super.checkContainerWidth();
		if (changed) {
			this.tracksDirty = true;
			this.packingDirty = true;
		}
		return changed;
	}
	recordSize(itemKey, element, height, width) {
		const changed = super.recordSize(itemKey, element, height, width);
		if (changed) {
			this.packingDirty = true;
		}
		return changed;
	}
	/**
	 * A flush changed the rows, so this frame reads the keys again. A window
	 * frame only moved, and keeps the keys it has.
	 * @param {boolean} dataChanged - True when a flush queued this list.
	 * @returns {void}
	 */
	beginFrame(dataChanged) {
		this.scrollOnly = dataChanged !== true;
	}
	endFrame() {
		this.scrollOnly = false;
		super.endFrame();
	}
	/**
	 * Stays windowed while printing, so the frame still samples.
	 * @returns {boolean} Always true: print still takes a sample.
	 */
	readsWhilePrinting() {
		return true;
	}
	/**
	 * The window is the scroll view, so the sample asks the viewport methods
	 * before a root is bound.
	 * @returns {boolean} Always true.
	 */
	readsHostGeometry() {
		return true;
	}
	/**
	 * Sample the tracks with the other geometry. The packing reads the sample
	 * and does not ask the host again.
	 * @param {boolean} fromWindow - True when a scroll frame asked.
	 * @returns {void}
	 */
	readPass(fromWindow) {
		const missingWidth = this.containerWidth === 0;
		super.readPass(fromWindow);
		if (missingWidth && this.containerWidth !== 0) {
			this.packingDirty = true;
		}
		if (isPrinting() === true) {
			return;
		}
		this.captureTracks();
	}
	/**
	 * The host's column width and gap, read once per frame.
	 * @returns {{columnWidth:number, gap:number}} The tracks.
	 */
	captureTracks() {
		if (!this.tracksDirty && this.tracks) {
			return this.tracks;
		}
		const next = this.readTracks();
		const previous = this.tracks;
		if (!previous || previous.columnWidth !== next.columnWidth || previous.gap !== next.gap) {
			this.packingDirty = true;
		}
		this.tracks = next;
		this.tracksDirty = false;
		return next;
	}
	/**
	 * Read every key again. Only a refresh the data asked for needs it.
	 * @param {Array} viewItems - Full view.
	 * @param {Function} keyFn - Absolute-index keyFn.
	 * @returns {void}
	 */
	readKeys(viewItems, keyFn) {
		const itemCount = viewItems.length;
		const keys = new Array(itemCount);
		const liveKeys = new Set();
		for (let index = 0; index < itemCount; index += 1) {
			const itemKey = keyFn(viewItems[index], viewKeyIndex(viewItems, index));
			keys[index] = itemKey;
			liveKeys.add(itemKey);
		}
		this.viewKeys = keys;
		this.pruneToKeys(liveKeys);
		this.packingDirty = true;
	}
	/**
	 * Height of one row of the view: its measure at this width, else the
	 * owner's size hint, else the seed.
	 * @param {number} index - View index.
	 * @returns {number} Pixels.
	 */
	rowHeight(index) {
		const entry = this.sizeByKey.get(this.viewKeys[index]);
		if (entry && entry.atWidth === this.containerWidth) {
			return entry.height;
		}
		const estimate = this.config.estimate;
		if (estimate) {
			const hint = estimate.call(this.spot?.component, this.viewItems?.[index], this.columnWidth);
			if (hint > 0) {
				return hint;
			}
		}
		return this.config.estimatedHeight;
	}
	/**
	 * The packing for the current rows, sizes and columns. Packed again only
	 * when one of those changed.
	 * @returns {object} The packing (core/layout/masonry.js packMasonry).
	 */
	currentPacking() {
		this.captureTracks();
		if (!this.packingDirty) {
			return this.packing;
		}
		const shape = masonryTracks(this.containerWidth, this.tracks.columnWidth, this.tracks.gap);
		this.columnWidth = shape.width;
		const rowCount = this.viewKeys.length;
		const heights = new Array(rowCount);
		for (let index = 0; index < rowCount; index += 1) {
			heights[index] = this.rowHeight(index);
		}
		this.packing = packMasonry(heights, shape.count, this.tracks.gap);
		this.packingDirty = false;
		return this.packing;
	}
	/**
	 * Window for a full view array: the rows that cross the scroll view.
	 * @param {Array} viewItems - Full filtered/source view.
	 * @param {(item:*, index:number)=>*} keyFn - Absolute-index keyFn.
	 * @returns {{start:number, end:number, items:Array, sourceIndices:number[]|null}} The mount.
	 */
	recompute(viewItems, keyFn) {
		if (this.frameGeometry === null) {
			this.readPass(false);
		}
		const frame = this.frameGeometry;
		const itemCount = viewItems.length;
		this.viewItems = viewItems;
		if (!this.scrollOnly || itemCount !== this.viewKeys.length) {
			this.readKeys(viewItems, keyFn);
		}
		if (this.pinnedKey !== null) {
			this.pinnedIndex = this.viewKeys.indexOf(this.pinnedKey);
		}
		const packing = this.currentPacking();
		if (itemCount === 0) {
			this.windowStart = 0;
			this.windowEnd = 0;
			this.applyPadding();
			this.clearFrame();
			return {
				start: 0,
				end: 0,
				items: viewItems,
			};
		}
		const overscanPx = this.config.overscan * this.config.estimatedHeight;
		const viewHeight = frame.viewport;
		const scrollTop = frame.scrollTop;
		const offset = frame.offset;
		const viewDepth = Math.max(viewHeight, this.config.estimatedHeight);
		const local = Math.max(0, scrollTop - offset);
		const range = masonryWindow(packing, local - overscanPx, local + viewDepth + overscanPx);
		this.windowStart = range.start;
		this.windowEnd = range.end;
		this.applyPadding();
		const mounted = mountWithPin(viewItems, range.start, range.end, this.pinnedIndex);
		this.clearFrame();
		return {
			start: range.start,
			end: range.end,
			items: mounted.items,
			sourceIndices: mounted.sourceIndices,
		};
	}
	/*
	 * The host is as tall as its tallest column, and takes no padding. Its rows
	 * are out of flow, so nothing else gives it a height. The minimum is what
	 * is written: a host that is a flex item would be shrunk below a plain
	 * block-size, and the scroll range would then end at the last mounted row.
	 */
	applyPadding() {
		const totalHeight = this.packing.totalHeight;
		if (totalHeight === this.appliedHeight) {
			return;
		}
		const element = this.spot?.element;
		if (!element?.style) {
			return;
		}
		element.style.minBlockSize = totalHeight > 0 ? `${totalHeight}px` : '';
		this.appliedHeight = totalHeight;
	}
	clearPadding() {
		const element = this.spot?.element;
		if (element?.style) {
			element.style.minBlockSize = '';
		}
		this.appliedHeight = -1;
	}
	/**
	 * Give a row its column's width before it is measured. A row out of flow
	 * with no width shrinks to its content, and its height would be cached wrong.
	 * @param {HTMLElement} element - Mounted row root.
	 * @returns {void}
	 */
	sizeRow(element) {
		const style = element.style;
		if (!style) {
			return;
		}
		if (style.position !== 'absolute') {
			style.position = 'absolute';
		}
		const inlineSize = `${this.columnWidth}px`;
		if (style.inlineSize !== inlineSize) {
			style.inlineSize = inlineSize;
		}
	}
	/**
	 * Put every mounted row where the packing has it.
	 * @param {Map} keyMap - key → element.
	 * @param {object} packing - The current packing.
	 * @returns {void}
	 */
	placeRows(keyMap, packing) {
		const keys = this.viewKeys;
		const indexByKey = new Map();
		for (let index = this.windowStart; index < this.windowEnd; index += 1) {
			indexByKey.set(keys[index], index);
		}
		const pin = this.pinnedIndex;
		if (pin >= 0 && pin < keys.length) {
			indexByKey.set(keys[pin], pin);
		}
		const stride = this.columnWidth + packing.gap;
		for (const [
			itemKey,
			element,
		] of keyMap) {
			const index = indexByKey.get(itemKey);
			const style = element.style;
			if (index === undefined || !style) {
				continue;
			}
			const blockStart = `${packing.tops[index]}px`;
			const inlineStart = `${packing.columns[index] * stride}px`;
			if (style.insetBlockStart !== blockStart) {
				style.insetBlockStart = blockStart;
			}
			if (style.insetInlineStart !== inlineStart) {
				style.insetInlineStart = inlineStart;
			}
		}
	}
	/*
	 * Widths are written before heights are read, and positions after, so the
	 * measure cannot join the shared write pass. The frame still reads every
	 * list before any of these writes. A size change asks for the next frame
	 * from the write pass.
	 */
	measurePass(keyMap) {
		const rows = keyMap || this.spot?.keyMap;
		this.measureInline = true;
		this.measureChanged = false;
		if (!rows) {
			return;
		}
		this.checkContainerWidth();
		let packing = this.currentPacking();
		for (const element of rows.values()) {
			this.sizeRow(element);
		}
		const width = this.containerWidth;
		const stillObserved = new Set();
		let changed = false;
		for (const [
			itemKey,
			element,
		] of rows) {
			stillObserved.add(element);
			const layout = element[LIST_ROW_LAYOUT];
			if (layout && layout.atWidth === width && layout.height > 0) {
				if (!this.sizeByKey.has(itemKey)) {
					this.sizeByKey.set(itemKey, layout);
					this.packingDirty = true;
					changed = true;
				}
			} else {
				const height = this.readRowHeight(element);
				if (height > 0 && this.recordSize(itemKey, element, height, width)) {
					changed = true;
				}
			}
			this.observeRow(element, itemKey);
		}
		const observed = Array.from(this.observedRows.keys());
		const observedCount = observed.length;
		for (let index = 0; index < observedCount; index += 1) {
			if (!stillObserved.has(observed[index])) {
				this.unobserveRow(observed[index]);
			}
		}
		if (changed) {
			packing = this.currentPacking();
			this.applyPadding();
		}
		this.measureChanged = changed;
		this.placeRows(rows, packing);
	}
	/**
	 * Scroll so a row's top is at the top of the viewport.
	 * @param {number} absoluteIndex - Source index.
	 * @returns {void}
	 */
	scrollToIndex(absoluteIndex) {
		const root = this.scrollRoot || this.resolveScrollRoot();
		if (!root) {
			return;
		}
		const tops = this.currentPacking().tops;
		const rowCount = tops.length;
		const index = Math.min(Math.max(0, absoluteIndex), rowCount - 1);
		const target = this.readListOffset() + (rowCount > 0 ? tops[index] : 0);
		if (isPageRoot(root)) {
			globalThis.scrollTo(0, target);
		} else {
			root.scrollTop = target;
		}
	}
}
