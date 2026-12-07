/**
 * <i0-component name="tabs" tag="ui-tabs" version="2.4.0">
 *
 * NAME: tabs
 * TAG: ui-tabs
 * VERSION: 2.4.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A row of tabs: press one to pick it from any number of options, and
 * the strip scrolls when they do not fit. The strip is the track of a
 * ui-scroll-area, which scrolls it on its axis and fades the edges that
 * overflow. navStyle float, the default, lays the arrows over the strip
 * as that area's overlay arrows: a frosted disc, a 10% wash of the text
 * colour over a 3px blur. They come and go without moving anything, and
 * a step lands clear of them. The arrow is sm, or xs on a sized strip
 * or status blocks. fixed holds a track beside the frame: an idle arrow
 * fades and shrinks out while its track closes, so the outline and fill
 * glide, and the first show lands still. A fixed strip sets the area's
 * arrowsBeside. PageUp and PageDown select the first and last enabled
 * tab. ui-ternary-state is the 3-key preset on this component. CYCLE
 * (hidden pointer walk) is ui-checkbox cycle, not a missing tabs mode.
 * size sm and xs are forwarded onto each tab button so the button size
 * rules apply. frame false is the open style: no outline, rule or fill
 * round the strip, only the tabs and the indicator. An icon-only pill
 * tab (item display icon) is a circle, and the indicator on it is that
 * same circle. That strip is as wide as its circles. A strip with a
 * word stays the full width of its box.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tabs
 *   .state.contentMode=${'remote'}
 *   .state.items=${this.state.items}
 *   .state.activeIndex=${this.state.active}
 *   @tabs:change=${this.handleChange}></ui-tabs>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tabs:change detail.data is id, previousId, collapsed.
 * // tabs:hover detail.data is id.
 * // tabs:toggle detail.data is id. It can be cancelled, and a cancelled toggle keeps the tab open.
 * // Remote draws no panel. The parent keeps the selected id.
 * static state = {
 *   active: 'profile',
 *   items: [
 *     {
 *       id: 'profile',
 *       label: 'Profile',
 *     },
 *     {
 *       id: 'plan',
 *       label: 'Plan',
 *     },
 *   ],
 * };
 * handleChange(domEvent) {
 *   this.state.active = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tabs:change { id:string, previousId:string, collapsed }
 * tabs:hover { id:string }
 * tabs:toggle { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-scroll-area
 * ui-arrow-button
 * ui-tab-button
 * ui-tracker
 * ui-ternary-state
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-24
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/arrow-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/scroll-area/index.js';
import {
	handFocus,
	inlineIsRtl,
	isString,
	isTrue,
	MovingIndicator,
	nextFrame,
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	pointerHovers,
	rafCoalesce,
	rafCoalesceCancel,
	ResizeWatch,
	settlePanelOut,
	WebComponent,
	wheelTrackOn,
	wrapEnabledIndex,
} from 'uwc';
import { faceDisplay } from 'uwc/button/index.js';
import { FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import { UITabButton } from 'uwc/tab-button/index.js';
/**
 * `<ui-tabs>` — strip + optional slotted content. Pill is the default look.
 * `contentMode:'remote'` skips the content pane; selection is announced only
 * (`tabs:change`, plus `${channel}:change` when `channel` is set) so a sibling
 * can `delegate` and write its own state.
 * PICK machine for arbitrary N: every option stays visible; click selects one.
 * `ui-ternary-state` is the 3-key preset (positive/negative/neutral, pill,
 * toggleActive) on this component — there is no separate arbitrary-state tag.
 * CYCLE (one control, click advances a hidden pointer) is ui-checkbox
 * `cycle:'binary'|'tri'|'quad'`, not this.
 * The strip is the track of a ui-scroll-area. The area scrolls it, fades the
 * edges that overflow, says which edges can still scroll and brings a tab
 * into view. Over a float strip the area's own arrows float on its edges. A
 * fixed strip places its own two beside the frame and decides when they show.
 *
 * Usage (owned):
 *   <ui-tabs .state=${{ items: SECTIONS, activeIndex: 'profile' }}
 *            @tabs:change=${this.handleTabChange}>
 *     <section slot="profile">…</section>
 *   </ui-tabs>
 *
 * Usage (remote):
 *   <ui-tabs .state.contentMode=${'remote'} .state.channel=${'preview-nav'}
 *            .state.items=${cats} .state.activeIndex=${filter}></ui-tabs>
 *   this.delegate('preview-nav:change', this.onNav);
 */
function normalizeJoin(join) {
	if (join === 'attached') {
		return 'attached';
	}
	return 'detached';
}
// A float navStyle and the shape of its arrow's disc. fixed is not one; anything unknown is float-circle.
const FLOAT_SHAPES = new Map([
	['float', 'circle'],
	['default', 'circle'],
	['float-circle', 'circle'],
	['float-rounded', 'rounded'],
	['float-square', 'square'],
	['float-open', 'open'],
]);
// Sub-pixel room a fit lets pass, so a strip that fits exactly never folds on rounding.
const FIT_SLACK = 0.5;
/**
 * The tabs that fold into the More menu, by index. When every tab fits the
 * strip, none fold. Otherwise the tabs that must show keep their place, the
 * longest run of the others from the first tab that fits beside the More
 * button stays, and the rest fold. A tab that must show is shown even when it
 * does not fit on its own.
 * @param {number[]} sizes - Each tab's size along the strip, in order.
 * @param {number} limit - The room for tabs with no More button.
 * @param {number} limitWithMore - The room for tabs beside the More button.
 * @param {number} gap - The space between two tabs.
 * @param {Set<number>} mustShow - The indices that never fold.
 * @returns {number[]} The folded indices, in order.
 */
export function foldTabs(sizes, limit, limitWithMore, gap, mustShow) {
	const count = sizes.length;
	let total = gap * Math.max(0, count - 1);
	for (let index = 0; index < count; index += 1) {
		total += sizes[index];
	}
	if (total <= limit + FIT_SLACK) {
		return [];
	}
	let used = 0;
	let shown = 0;
	for (const index of mustShow) {
		used += sizes[index];
		shown += 1;
	}
	const folded = [];
	let fitting = true;
	for (let index = 0; index < count; index += 1) {
		if (mustShow.has(index)) {
			continue;
		}
		const next = used + sizes[index];
		if (fitting && next + (gap * shown) <= limitWithMore + FIT_SLACK) {
			used = next;
			shown += 1;
			continue;
		}
		fitting = false;
		folded.push(index);
	}
	return folded;
}
// Whether two id lists hold the same ids in the same order.
function sameIds(first, second) {
	const count = first.length;
	if (count !== second.length) {
		return false;
	}
	for (let index = 0; index < count; index += 1) {
		if (first[index] !== second[index]) {
			return false;
		}
	}
	return true;
}
export class UITabs extends WebComponent {
	static url = import.meta.url;
	static styles = {
		tabs: './index.css',
	};
	/*
	 * Tracker sets this presence attribute on the host. Observing it is what
	 * reapplies the flag onto each button when the guide turns on or off.
	 */
	static attrs = {
		'data-time-guide': false,
	};
	static state = {
		items: [],
		activeIndex: '',
		orientation: 'horizontal',
		transition: 'fade',
		slideAxis: 'auto',
		/*
		 * How the indicator moves between tabs. slide moves it as one box.
		 * stretch moves its two edges apart: the edge it travels toward leads
		 * and the other catches up, the way the pinch switch's thumb moves.
		 */
		indicatorMotion: 'slide',
		variant: 'pill',
		join: 'detached',
		stripBorder: false,
		/*
		 * false is the open style: the strip draws no frame, so no outline,
		 * rule, fill or corner, only the tabs and the indicator. A pill strip
		 * also drops the inset that kept its tabs off the outline.
		 */
		frame: true,
		contentMode: 'owned',
		toggleActive: false,
		channel: '',
		/*
		 * True: a horizontal wheel or a trackpad swipe over the tabs steps to the
		 * tab beside, once per gesture, and stops at the first and the last. A box
		 * inside that can still scroll that way, the strip or a panel's own,
		 * scrolls first. False listens for no wheel at all.
		 */
		wheel: false,
		/*
		 * Underline / start-edge active bar on the sliding indicator.
		 * `null` = on for generic and line, off for pill and blocks.
		 * Explicit true or false overrides any variant.
		 */
		bar: null,
		/*
		 * Strip corner cap: '' (variant default) · 'start' (block-start
		 * rounded, block-end square) · 'end' (the inverse).
		 */
		cap: '',
		/*
		 * '' | sm | xs. Empty keeps each variant's own box. sm and xs are
		 * written onto each tab button so the button size rules apply.
		 */
		size: '',
		/*
		 * auto hides both until an edge overflows, then keeps both boxes
		 * and conceals the idle one. always shows both and disables the
		 * idle one. none draws neither.
		 */
		navigators: 'auto',
		/* nearest moves only to reveal the active tab. center parks it mid-window. */
		scrollAlign: 'nearest',
		/*
		 * Where the arrows sit. float, the default (default names it too),
		 * lays them over the strip's edges, so nothing changes size when one
		 * comes or goes. Its disc is float-circle (the same as float),
		 * float-rounded, float-square, or float-open: no disc, a chevron with
		 * a shadow. fixed gives each arrow a track of its own beside the
		 * strip, which opens and closes with the arrow, so the frame glides.
		 * Anything else is float.
		 */
		navStyle: 'float',
		canScrollStart: false,
		canScrollEnd: false,
		// Derived: true once the first edges have painted, so a fixed strip's arrows first show without motion.
		navMotion: false,
		/*
		 * What the strip does with tabs that do not fit. scroll, the default,
		 * scrolls them. menu folds them into a More menu at the strip's end: the
		 * open tab stays in the strip, and a pick from the menu opens that tab.
		 * Status blocks and a time-guide strip always scroll.
		 */
		overflow: 'scroll',
		// The More button's tooltip and accessible name.
		moreLabel: 'More tabs',
		// Derived: the ids of the tabs in the More menu, written only when they change.
		foldedIds: [],
	};
	switching = false;
	pendingId = '';
	hoveredId = '';
	/*
	 * True while a mouse or a pen rests on a blocks strip. The block that had
	 * the open size when the pointer came in (heldSizeId) keeps it, and the
	 * strip does not scroll to the open block, so nothing moves under the
	 * pointer. Both settle when it leaves.
	 */
	sizeHeld = false;
	heldSizeId = '';
	stripObserver = null;
	pendingFocusId = '';
	indicatorController = null;
	// The two frames before navMotion is armed are in flight.
	navMotionPending = false;
	/*
	 * True after this strip has put sm or xs on its buttons. Release reads
	 * it to put those buttons back on sm. The bit stays here so a shared
	 * items array is not written.
	 */
	appliedStripSize = false;
	// The wheel's track while wheel is on, else null.
	wheelStepper = null;
	// The tab a switch is moving to. It keeps its place in the strip until the switch lands, so focus can reach it.
	showingId = '';
	onConnect() {
		this.observeAsync('activeIndex', this.onActiveIndexChange);
		this.observeAsync('items', this.onItemsChange);
		this.observeAsync([
			'orientation',
			'variant',
			'contentMode',
			'join',
			'bar',
			'cap',
			'size',
			'navStyle',
			'frame',
			'overflow',
		], this.onStripLayoutChange);
		this.observeAttr('data-time-guide', this.onTimeGuideChange);
		this.observe('wheel', this.syncWheel);
		this.syncHostAttrs();
	}
	beforeRender() {
		this.syncHostAttrs();
		this.noteStripSize();
	}
	noteStripSize() {
		if (this.sizeAttr()) {
			this.appliedStripSize = true;
		}
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
		if (!this.sizeAttr()) {
			this.appliedStripSize = false;
		}
	}
	barEnabled() {
		if (this.state.bar === true) {
			return true;
		}
		if (this.state.bar === false) {
			return false;
		}
		const kind = this.variantName();
		return kind === 'generic' || kind === 'line';
	}
	// An unset variant is the pill.
	variantName() {
		return this.state.variant || 'pill';
	}
	// open when frame is false, else framed.
	frameName() {
		return this.state.frame === false ? 'open' : 'framed';
	}
	/**
	 * Returns sm or xs. Anything else is omitted so the strip keeps its own metrics.
	 * @returns {string} The host size token, or an empty string when size is unset.
	 */
	sizeAttr() {
		if (this.state.size === 'sm' || this.state.size === 'xs') {
			return this.state.size;
		}
		return '';
	}
	syncHostAttrs() {
		this.dataset.variant = this.variantName();
		this.dataset.content = this.state.contentMode || 'owned';
		this.dataset.orientation = this.state.orientation || 'horizontal';
		this.dataset.join = normalizeJoin(this.state.join);
		this.dataset.frame = this.frameName();
		this.toggleAttribute('data-indicator-bar', this.barEnabled());
		const cap = this.state.cap;
		if (cap === 'start' || cap === 'end') {
			this.dataset.endCap = cap;
		} else {
			this.removeAttribute('data-end-cap');
		}
		const size = this.sizeAttr();
		if (size) {
			this.dataset.size = size;
		} else {
			this.removeAttribute('data-size');
		}
		this.toggleAttribute('data-icon-strip', this.iconStrip());
	}
	/*
	 * Every face is a lone glyph. One word anywhere keeps the full-width strip,
	 * and so does a strip that folds into a More menu.
	 */
	iconStrip() {
		if (this.variantName() !== 'pill' || this.menuOverflow()) {
			return false;
		}
		const items = this.state.items;
		if (!Array.isArray(items) || items.length === 0) {
			return false;
		}
		for (let index = 0; index < items.length; index += 1) {
			const item = items[index];
			if (faceDisplay(item?.display, item?.icon, item?.label) !== 'icon') {
				return false;
			}
		}
		return true;
	}
	onActiveIndexChange(next, prev) {
		if (prev !== next) {
			this.reapplyRows();
			this.placeIndicator(this.fitStrip(), false);
			this.scrollActiveIntoView();
			this.syncTabAria();
		}
	}
	onItemsChange() {
		this.reapplyRows();
		this.placeIndicator(this.fitStrip(), false);
		this.armStripWatch();
		this.refs.area?.syncStripEdges();
		this.syncTabAria();
	}
	onStripLayoutChange() {
		this.syncHostAttrs();
		this.noteStripSize();
		this.reapplyRows();
		this.placeIndicator(this.fitStrip(), true);
		this.refs.area?.syncStripEdges();
	}
	// A time-guide strip always scrolls, so the flag ends a fold or lets one start.
	onTimeGuideChange() {
		this.reapplyRows();
		this.refold();
	}
	onStripResize() {
		// Navigators paint before this callback. The last alignment is the
		// position to restore, so it is read before anything moves the strip.
		const area = this.refs.area;
		const aligned = area?.stillAligned() === true;
		// A new fold moves the shown tabs, so the indicator lands on the open tab at once.
		const refolded = this.fitStrip();
		this.placeIndicator(refolded, this.indicatorPrimed !== true || refolded);
		this.indicatorPrimed = true;
		if (aligned) {
			this.scrollActiveIntoView('instant');
		}
		// A tab that changes size can move an edge with the strip's own box unchanged.
		area?.syncStripEdges();
	}
	isRemote() {
		return this.state.contentMode === 'remote';
	}
	/*
	 * Mark the pane only when the slot actually has assigned nodes. CSS cannot
	 * see slot assignment — `:empty` is defeated by the slot element itself, so
	 * a strip-only ui-tabs (the preview rail, a remote-mode tracker) would
	 * otherwise render an empty bordered box under its tabs.
	 */
	handleContentSlotChange(domEvent) {
		const slot = domEvent?.target;
		const filled = Boolean(slot?.assignedNodes({
			flatten: true,
		}).length);
		// The slot's own pane, in the DOM or not: a slot that leaves with remote mode reports its empty assignment here.
		slot?.parentElement?.toggleAttribute('data-filled', filled);
	}
	onMount() {
		// The indicator engine needs its element — present now, after the first
		// render. Create it before seeding `active` below: that seed trips the
		// `active` observer straight into `syncIndicator`. A retained reconnect
		// mounts again on the same indicator; a second engine would orphan the
		// first one's frame.
		if (!this.indicatorController) {
			this.indicatorController = MovingIndicator.create(this.refs.indicator, {
				prefix: 'indicator',
			});
		}
		if (!this.state.toggleActive && !this.state.activeIndex && this.state.items?.length) {
			this.state.activeIndex = this.state.items[0].id;
		}
		// Default activeIndex is chosen here, after the first paint. Reapply
		// so those buttons hear it. Later changes go through the observer.
		this.reapplyRows();
		// `syncIndicator` reads layout. Resync whenever the strip's size
		// changes — covers the "tabs mounted inside a not-yet-shown <dialog>"
		// case where the first rAF still reports zero size.
		this.armStripWatch();
		requestAnimationFrame(() => {
			this.syncIndicator(true);
		});
		this.scrollActiveIntoView('instant');
		this.syncWheel();
	}
	onDisconnect() {
		rafCoalesceCancel(this);
		this.stripObserver?.disconnect();
		this.stripObserver = null;
		this.indicatorPrimed = false;
		this.indicatorController?.destroy();
		this.indicatorController = null;
		this.switching = false;
		this.pendingId = '';
		this.showingId = '';
		this.pendingFocusId = '';
		this.hoveredId = '';
		this.sizeHeld = false;
		this.heldSizeId = '';
	}
	onRendered() {
		this.syncTabAria();
	}
	/**
	 * The roving tab stop for one item. The active id wins. With no active
	 * id, the first non-empty item is the stop.
	 * @param {Array} items - Strip items.
	 * @param {number} index - Source index.
	 * @param {string} activeIndex - Selected item id.
	 * @returns {boolean} Whether this item holds the tab stop.
	 */
	static tabStopAt(items, index, activeIndex) {
		const item = items?.[index];
		if (!item) {
			return false;
		}
		if (item.id === activeIndex) {
			return true;
		}
		if (activeIndex || UITabs.itemEnabled(item) !== true) {
			return false;
		}
		for (let scan = 0; scan < index; scan += 1) {
			if (UITabs.itemEnabled(items[scan]) === true) {
				return false;
			}
		}
		return true;
	}
	/**
	 * A tab the keyboard and the click path may activate.
	 * Empty, disabled, and loading rows are not.
	 * @param {object} item - One items entry.
	 * @returns {boolean} True when the row can become active.
	 */
	static itemEnabled(item) {
		if (!item || item.empty === true || item.disabled === true || item.loading === true) {
			return false;
		}
		return true;
	}
	/*
	 * Presentation flags for one button. The list merges them into the row
	 * and does not write the source item, so two strips can share one array.
	 * Release puts a size this strip applied back on sm. A caller size on a
	 * strip that never applied one stays.
	 * Variant, orientation, join and the time-guide flag use the same values
	 * syncHostAttrs and the tracker write on this host. The button paints
	 * them on its own host.
	 */
	rowState(item, index) {
		const activeIndex = this.state.activeIndex;
		const flags = {
			active: item?.id === activeIndex,
			sized: this.variantName() === 'blocks' && Boolean(item?.id) && item.id === this.sizedTabId(),
			tabStop: UITabs.tabStopAt(this.state.items, index, activeIndex),
			stripSized: false,
			stripVariant: this.variantName(),
			stripOrientation: this.state.orientation || 'horizontal',
			stripJoin: normalizeJoin(this.state.join),
			timeGuide: this.hasAttribute('data-time-guide'),
			folded: Boolean(item?.id) && this.foldedList().includes(item.id),
		};
		const stripSize = this.sizeAttr();
		if (stripSize) {
			flags.size = stripSize;
			flags.stripSized = true;
			return flags;
		}
		if (this.appliedStripSize === true) {
			flags.size = 'sm';
		}
		return flags;
	}
	syncIndicator(skipTransition = false) {
		const controller = this.indicatorController;
		if (!controller) {
			return;
		}
		// `moveTo` measures the button and writes both axes; the orientation
		// CSS picks the pair it honours. A falsy active button hides it.
		const activeBtn = this.findChild('ui-tab-button', UITabs.isActiveFilledButton);
		// The icon pill's indicator is the measured square. The attribute has
		// to be on before the move, or one frame still fills the strip.
		this.toggleAttribute('data-icon-pill', this.variantName() === 'pill' && activeBtn?.displayMode() === 'icon');
		controller.moveTo(activeBtn, skipTransition, this.indicatorFit());
	}
	/*
	 * A pill covers its whole tab. It lands unrounded: a rounded pixel shows
	 * as a pill off its glyph, and on an icon tab (a square) as an oval
	 * instead of a circle.
	 */
	indicatorFit() {
		if (this.variantName() === 'pill') {
			return 'exact';
		}
		return 'box';
	}
	static isActiveFilledButton(button) {
		return button.state.active === true && button.state.empty !== true;
	}
	emitChange(id, previousId, collapsed) {
		const payload = {
			id,
			previousId,
			collapsed,
		};
		this.emit('tabs:change', payload);
		const channel = this.state.channel;
		if (isString(channel) && channel) {
			this.emit(`${channel}:change`, payload);
		}
	}
	// The block with the open size: the open one, or the one a resting pointer holds.
	sizedTabId() {
		return this.sizeHeld === true ? this.heldSizeId : this.state.activeIndex;
	}
	collapseActive() {
		const previousId = this.state.activeIndex;
		if (!previousId) {
			return;
		}
		this.state.activeIndex = '';
		this.reapplyRows();
		this.syncIndicator(true);
		this.emitChange('', previousId, true);
	}
	// Resolve the slide axis: an explicit `slideAxis` wins, else follow the strip
	// orientation (horizontal → x = left/right, vertical → y = up/down).
	resolveSlideAxis() {
		const axis = this.state.slideAxis || 'auto';
		if (axis === 'x' || axis === 'y' || axis === 'diagonal') {
			return axis;
		}
		return this.state.orientation === 'vertical' ? 'y' : 'x';
	}
	async setActive(id) {
		if (!id) {
			return;
		}
		if (this.switching) {
			this.pendingId = id;
			this.refold();
			return;
		}
		if (id === this.state.activeIndex) {
			return;
		}
		const previousId = this.state.activeIndex;
		const items = this.state.items ?? [];
		const nextItem = items.find(UITabs.itemHasId, {
			id,
		});
		if (UITabs.itemEnabled(nextItem) !== true) {
			return;
		}
		const prevIndex = items.findIndex(UITabs.itemMatchesPrevious, {
			previousId,
		});
		const nextIndex = items.findIndex(UITabs.itemHasId, {
			id,
		});
		const direction = nextIndex < prevIndex ? -1 : 1;
		this.showingId = id;
		this.refold();
		this.switching = true;
		const content = this.contentBox();
		const remote = this.isRemote();
		const swapFrames = panelSwitchFrames({
			mode: this.state.transition,
			direction,
			axis: this.resolveSlideAxis(),
		});
		let outgoing = null;
		if (!remote && content && previousId) {
			outgoing = playPanelOut(content, swapFrames);
			const finished = await settlePanelOut(outgoing);
			if (finished !== true) {
				outgoing = null;
			}
		}
		this.state.activeIndex = id;
		this.emitChange(id, previousId, false);
		if (remote) {
			this.finishSwitch();
			return;
		}
		requestAnimationFrame(() => {
			outgoing?.cancel();
			playPanelIn(content, swapFrames);
			this.finishSwitch();
		});
	}
	/*
	 * A queued tab that starts the next switch keeps its place in the strip, so
	 * a tab with focus is never folded between two switches.
	 */
	finishSwitch() {
		this.switching = false;
		const queued = this.pendingId;
		this.pendingId = '';
		if (queued && queued !== this.state.activeIndex) {
			this.setActive(queued);
		}
		if (this.switching !== true) {
			this.showingId = '';
			this.refold();
		}
	}
	static itemHasId(tab) {
		return tab.id === this.id;
	}
	static itemMatchesPrevious(tab) {
		return tab.id === this.previousId;
	}
	static itemMatchesActive(tab) {
		return tab.id === this.state.activeIndex;
	}
	handleTabSelect(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id) {
			return;
		}
		if (this.state.toggleActive === true && id === this.state.activeIndex) {
			// The owner may keep the tab open, as a tab it opened on a hover is picked by the press.
			const proceed = this.emit('tabs:toggle', {
				id,
			}, {
				cancelable: true,
			});
			if (proceed !== false) {
				this.collapseActive();
			}
			return;
		}
		this.setActive(id);
	}
	handleTabHover(domEvent) {
		const tabId = domEvent.detail?.data?.id || '';
		if (!tabId || tabId === this.hoveredId) {
			return;
		}
		this.hoveredId = tabId;
		this.emit('tabs:hover', {
			id: tabId,
		});
	}
	handleStripEnter(domEvent) {
		if (this.variantName() !== 'blocks' || pointerHovers(domEvent) !== true) {
			return;
		}
		this.sizeHeld = true;
		this.heldSizeId = this.state.activeIndex;
	}
	handleStripLeave() {
		this.hoveredId = '';
		if (this.sizeHeld !== true) {
			return;
		}
		this.sizeHeld = false;
		this.heldSizeId = '';
		this.reapplyRows();
		this.syncIndicator();
		this.scrollActiveIntoView();
	}
	handleKey(domEvent) {
		if (domEvent.key === 'Escape') {
			if (isTrue(this.state.toggleActive) && this.state.activeIndex) {
				domEvent.preventDefault();
				this.collapseActive();
			}
			return;
		}
		if (domEvent.key === 'Home' || domEvent.key === 'PageUp') {
			domEvent.preventDefault();
			this.activateEdge(-1);
			return;
		}
		if (domEvent.key === 'End' || domEvent.key === 'PageDown') {
			domEvent.preventDefault();
			this.activateEdge(1);
			return;
		}
		const isVertical = this.state.orientation === 'vertical';
		let delta = 0;
		if (isVertical) {
			if (domEvent.key === 'ArrowDown') {
				delta = 1;
			} else if (domEvent.key === 'ArrowUp') {
				delta = -1;
			}
		} else if (domEvent.key === 'ArrowRight') {
			delta = 1;
		} else if (domEvent.key === 'ArrowLeft') {
			delta = -1;
		}
		if (!delta) {
			return;
		}
		domEvent.preventDefault();
		const items = this.state.items;
		const itemCount = items.length;
		const currentIndex = items.findIndex(UITabs.itemMatchesActive, this);
		const nextIndex = wrapEnabledIndex(currentIndex, delta, itemCount, this.tabFilled, this);
		if (nextIndex < 0) {
			return;
		}
		this.activateAt(nextIndex);
	}
	tabFilled(index) {
		return UITabs.itemEnabled(this.state.items[index]) === true;
	}
	/*
	 * The wheel's track lives only while wheel is on: a wheel listener holds the
	 * page's scroll until it answers, so tabs without the option keep none. A
	 * full re-render builds a new frame, so a track on the old one is rebuilt.
	 */
	syncWheel() {
		this.wheelStepper = wheelTrackOn(this, this.wheelStepper, this.state.wheel === true ? this.refs.tabs : null, {
			axis: 'x',
			follow: false,
			yieldWheel: true,
			canStep: this.canWheelStep,
			onSettle: this.handleWheelStep,
		});
	}
	/**
	 * The tab a wheel step reaches: the next enabled tab that way in reading
	 * order, so a wheel to the right goes back on a right-to-left strip. With no
	 * tab open (toggleActive) a step comes in from the end it moves away from.
	 * @param {number} step - The wheel's step: 1 toward the right, -1 toward the left.
	 * @returns {number} The tab's index, or -1 past the first or the last.
	 */
	wheelTarget(step) {
		const items = this.state.items ?? [];
		const count = items.length;
		const delta = inlineIsRtl(this) ? -step : step;
		let index = items.findIndex(UITabs.itemMatchesActive, this);
		if (index < 0) {
			index = delta > 0 ? -1 : count;
		}
		for (index += delta; index >= 0 && index < count; index += delta) {
			if (this.tabFilled(index) === true) {
				return index;
			}
		}
		return -1;
	}
	canWheelStep(step) {
		return this.wheelTarget(step) >= 0;
	}
	handleWheelStep(step) {
		if (step === 0) {
			return;
		}
		const index = this.wheelTarget(step);
		if (index >= 0) {
			this.setActive(this.state.items[index].id);
		}
	}
	activateAt(index) {
		const nextTab = this.state.items?.[index];
		if (UITabs.itemEnabled(nextTab) !== true) {
			return;
		}
		this.setActive(nextTab.id);
		this.queueTabFocus(nextTab.id);
	}
	activateEdge(direction) {
		const items = this.state.items ?? [];
		const itemCount = items.length;
		if (direction > 0) {
			for (let index = itemCount - 1; index >= 0; index -= 1) {
				if (this.tabFilled(index) === true) {
					this.activateAt(index);
					return;
				}
			}
			return;
		}
		for (let index = 0; index < itemCount; index += 1) {
			if (this.tabFilled(index) === true) {
				this.activateAt(index);
				return;
			}
		}
	}
	queueTabFocus(id) {
		this.pendingFocusId = id;
		rafCoalesce(this, this.focusPendingTab);
	}
	focusPendingTab() {
		this.tabButtonFor(this.pendingFocusId)?.focus(FOCUS_IN_PLACE);
		this.scrollActiveIntoView();
	}
	// The strip's button for one tab id, or null.
	tabButtonFor(id) {
		const blocks = this.stripBlocks();
		const blockCount = blocks.length;
		for (let index = 0; index < blockCount; index += 1) {
			if (blocks[index].state.id === id) {
				return blocks[index];
			}
		}
		return null;
	}
	/**
	 * Focus the strip: the tab that holds the Tab stop, the active one or else
	 * the first a press can pick, as a Tab into the strip would.
	 * @param {FocusOptions} [options] - Handed to the tab, as a native focus() takes them.
	 * @returns {void}
	 */
	focus(options) {
		this.findChild('ui-tab-button', UITabs.holdsTabStop)?.focus(options);
	}
	static holdsTabStop(button) {
		return button.state.tabStop === true;
	}
	scrollActiveIntoView(behavior) {
		// A resting pointer holds the strip still. The pointer's leave brings the open block into view. A strip that folds never scrolls.
		if (this.sizeHeld === true || this.menuOverflow()) {
			return;
		}
		const active = this.findChild('ui-tab-button', UITabs.isActiveFilledButton);
		if (!active) {
			return;
		}
		this.refs.area?.scrollToItem(active, this.state.scrollAlign === 'center' ? 'center' : 'nearest', behavior);
	}
	stripDirection() {
		return this.state.orientation === 'vertical' ? 'column' : 'row';
	}
	// Also the orientation of the area that scrolls the strip.
	tablistOrientation() {
		return this.state.orientation === 'vertical' ? 'vertical' : 'horizontal';
	}
	// The way each navigator steps: up and down a vertical strip, else back and on.
	navStartDirection() {
		return this.state.orientation === 'vertical' ? 'up' : 'start';
	}
	navEndDirection() {
		return this.state.orientation === 'vertical' ? 'down' : 'end';
	}
	// With no navigators the scrollbar is the way to scroll, so the area draws it. A strip that folds has nothing to scroll.
	stripScrollbar() {
		if (this.menuOverflow()) {
			return 'none';
		}
		return this.state.navigators === 'none' ? 'thin' : 'none';
	}
	// A strip that folds shows every tab it keeps whole, so no edge fades.
	stripFade() {
		return this.menuOverflow() ? 'none' : 'both';
	}
	/*
	 * overflow menu folds the tabs that do not fit into the More menu. Status
	 * blocks and a time-guide strip share the strip out, and the open block
	 * changes size, so they keep scrolling.
	 */
	menuOverflow() {
		return this.state.overflow === 'menu' && this.variantName() !== 'blocks' && this.attrs['data-time-guide'] !== true;
	}
	overflowAttr() {
		return this.menuOverflow() ? 'menu' : 'scroll';
	}
	// Blocks round the outer tabs drawn whole. No other variant reads the marks.
	marksEdges() {
		return this.state.variant === 'blocks';
	}
	navFixed() {
		return this.state.navStyle === 'fixed';
	}
	// fixed or float, for the sheet.
	navPlace() {
		return this.navFixed() ? 'fixed' : 'float';
	}
	// circle, rounded, square or open: the disc of a float strip's arrows.
	navShape() {
		return FLOAT_SHAPES.get(this.state.navStyle) ?? 'circle';
	}
	/*
	 * A float strip's arrows are the area's own, laid over its edges. auto
	 * fades an arrow out at its edge, always disables it there, and none
	 * draws neither. A fixed strip draws its own, so the area draws none.
	 */
	areaArrows() {
		if (this.navFixed() || this.state.navigators === 'none' || this.menuOverflow()) {
			return 'none';
		}
		return this.state.navigators === 'always' ? 'always' : 'auto';
	}
	// A small strip takes the small arrow, so the disc stays inside the frame: a sized strip, or status blocks, whose faces pad thin.
	areaArrowSize() {
		return this.sizeAttr() || this.variantName() === 'blocks' ? 'xs' : 'sm';
	}
	// The cells beside the frame are a fixed strip's arrows. none draws neither, and neither does a strip that folds.
	hideOwnNav() {
		return !this.navFixed() || this.state.navigators === 'none' || this.menuOverflow();
	}
	/**
	 * The start arrow, or null while the cells are out of the DOM.
	 * @returns {HTMLElement|null} The ui-arrow-button.
	 */
	navStartBox() {
		return this.hideOwnNav() ? null : this.refs.nav_start ?? null;
	}
	/**
	 * The end arrow, or null while the cells are out of the DOM.
	 * @returns {HTMLElement|null} The ui-arrow-button.
	 */
	navEndBox() {
		return this.hideOwnNav() ? null : this.refs.nav_end ?? null;
	}
	/**
	 * The pane, or null in remote mode, where the host's own content is the page's.
	 * @returns {HTMLElement|null} The tabpanel.
	 */
	contentBox() {
		return this.isRemote() ? null : this.refs.content ?? null;
	}
	navStartPart() {
		if (this.hideOwnNav()) {
			return '';
		}
		return this.htmlElement`
			<span class="tab-nav" part="nav-start" data-edge="start" data-direction="row" data-align="center" data-justify="center"
				?data-idle=${this.navIdleStart} ?inert=${this.navIdleStart}>
				<ui-arrow-button #nav_start
					.state.direction=${this.navStartDirection}
					.state.size=${'xs'}
					.state.circle=${false}
					.state.disabled=${this.navDisabledStart}
					.state.tooltip=${'Previous tabs'}
					@arrow-button:step=${this.handleNavStep}></ui-arrow-button>
			</span>
		`;
	}
	navEndPart() {
		if (this.hideOwnNav()) {
			return '';
		}
		return this.htmlElement`
			<span class="tab-nav" part="nav-end" data-edge="end" data-direction="row" data-align="center" data-justify="center"
				?data-idle=${this.navIdleEnd} ?inert=${this.navIdleEnd}>
				<ui-arrow-button #nav_end
					.state.direction=${this.navEndDirection}
					.state.size=${'xs'}
					.state.circle=${false}
					.state.disabled=${this.navDisabledEnd}
					.state.tooltip=${'Next tabs'}
					@arrow-button:step=${this.handleNavStep}></ui-arrow-button>
			</span>
		`;
	}
	contentPart() {
		if (this.isRemote()) {
			return '';
		}
		return this.htmlElement`
			<div class="tab-content" #content role="tabpanel" tabindex="0">
				<slot name=${this.state.activeIndex || ''} @slotchange=${this.handleContentSlotChange}></slot>
			</div>
		`;
	}
	/*
	 * auto: an arrow whose edge cannot scroll is idle. It fades and shrinks
	 * out, then its track closes, so the frame takes the room back over the
	 * same motion; it comes back the other way. always keeps both and
	 * disables the idle one.
	 */
	navIdle(canScroll) {
		return this.state.navigators !== 'always' && canScroll !== true;
	}
	navDisabled(canScroll) {
		if (this.state.navigators !== 'always') {
			return false;
		}
		return canScroll !== true;
	}
	navIdleStart() {
		return this.navIdle(this.state.canScrollStart);
	}
	navIdleEnd() {
		return this.navIdle(this.state.canScrollEnd);
	}
	navDisabledStart() {
		return this.navDisabled(this.state.canScrollStart);
	}
	navDisabledEnd() {
		return this.navDisabled(this.state.canScrollEnd);
	}
	navigatorsAttr() {
		if (this.state.navigators === 'none' || this.state.navigators === 'always') {
			return this.state.navigators;
		}
		return 'auto';
	}
	armStripWatch() {
		const strip = this.refs.strip;
		if (!strip) {
			return;
		}
		if (this.stripObserver) {
			this.stripObserver.disconnect();
		} else {
			this.stripObserver = new ResizeWatch(this, 'onStripResize');
		}
		// The frame is what a fixed strip's arrows narrow. The strip is as wide
		// as its tabs and does not change.
		this.stripObserver.observe(this.refs.area);
		this.stripObserver.observe(strip);
		this.stripObserver.observe(this);
		const blocks = this.stripBlocks();
		const blockCount = blocks.length;
		for (let index = 0; index < blockCount; index += 1) {
			this.stripObserver.observe(blocks[index]);
		}
		if (this.refs.more?.isConnected === true) {
			this.stripObserver.observe(this.refs.more);
		}
	}
	/**
	 * Fold the tabs that do not fit into the More menu, and unfold every tab
	 * when the strip does not fold. The room is the frame's, which no fold
	 * changes: a folded tab stays in the strip's flow, after the shown ones, so
	 * the strip keeps the size of every tab whatever folds.
	 * @returns {boolean} True when the folded tabs changed.
	 */
	fitStrip() {
		if (this.menuOverflow() !== true) {
			return this.writeFolded([]);
		}
		const area = this.refs.area;
		const strip = this.refs.strip;
		const blocks = this.stripBlocks();
		const vertical = this.state.orientation === 'vertical';
		const room = vertical ? area?.clientHeight : area?.clientWidth;
		// A frame that is not laid out, as in a dialog not yet shown, keeps the last fold.
		if (!strip || !(room > 0) || blocks.length === 0) {
			return false;
		}
		const sheet = getComputedStyle(strip);
		const padStart = Number.parseFloat(vertical ? sheet.paddingBlockStart : sheet.paddingInlineStart) || 0;
		const padEnd = Number.parseFloat(vertical ? sheet.paddingBlockEnd : sheet.paddingInlineEnd) || 0;
		const gap = Number.parseFloat(vertical ? sheet.rowGap : sheet.columnGap) || 0;
		const sizes = [];
		const blockCount = blocks.length;
		for (let index = 0; index < blockCount; index += 1) {
			const box = blocks[index].getBoundingClientRect();
			sizes.push(vertical ? box.height : box.width);
		}
		const limit = room - padStart - padEnd;
		const besideMore = this.roomBesideMore(strip, padStart, limit, blocks[0]) - gap;
		const folded = foldTabs(sizes, limit, besideMore, gap, this.mustShowIndices(blocks));
		const ids = [];
		const foldCount = folded.length;
		for (let index = 0; index < foldCount; index += 1) {
			ids.push(blocks[folded[index]].state.id);
		}
		return this.writeFolded(ids);
	}
	/*
	 * The room the shown tabs keep beside the More button: up to where its cell
	 * starts once it is drawn. Before that the button is taken as square, a
	 * tab's thickness across.
	 */
	roomBesideMore(strip, padStart, limit, firstBlock) {
		const more = this.refs.more;
		if (more?.isConnected !== true) {
			return limit - firstBlock.getBoundingClientRect().height;
		}
		const moreBox = more.getBoundingClientRect();
		const stripBox = strip.getBoundingClientRect();
		if (this.state.orientation === 'vertical') {
			return moreBox.top - stripBox.top - padStart;
		}
		if (inlineIsRtl(this)) {
			return stripBox.right - padStart - moreBox.right;
		}
		return moreBox.left - stripBox.left - padStart;
	}
	/*
	 * The tabs that never fold, by index: the open one and the one that holds
	 * the Tab stop, so the strip always keeps one, a tab a switch is moving to
	 * or waits for, and the tab with focus, which a fold would blur. They are
	 * read from state: a row's own flags lag a switch until its rows reapply.
	 */
	mustShowIndices(blocks) {
		const ids = new Set([
			this.state.activeIndex,
			this.tabStopId(),
			this.showingId,
			this.pendingId,
			this.focusedTabId(),
		]);
		ids.delete('');
		const must = new Set();
		const blockCount = blocks.length;
		for (let index = 0; index < blockCount; index += 1) {
			if (ids.has(blocks[index].state.id)) {
				must.add(index);
			}
		}
		return must;
	}
	// The id of the tab that holds the Tab stop: the open one, else the first a press can pick.
	tabStopId() {
		const items = this.state.items ?? [];
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			if (UITabs.tabStopAt(items, index, this.state.activeIndex) === true) {
				return items[index].id;
			}
		}
		return '';
	}
	// The id of the tab with focus, or an empty string.
	focusedTabId() {
		const focused = this.shadowRoot?.activeElement;
		return focused?.localName === 'ui-tab-button' ? focused.state.id : '';
	}
	// Focus that moves to another tab frees the one it left to fold.
	handleStripFocus() {
		if (this.menuOverflow()) {
			this.refold();
		}
	}
	// The folded ids. A whole-state replace can leave the key out.
	foldedList() {
		return this.state.foldedIds ?? [];
	}
	writeFolded(ids) {
		const current = this.foldedList();
		if (sameIds(current, ids)) {
			return false;
		}
		const firstFold = current.length === 0;
		this.state.foldedIds = ids;
		this.reapplyRows();
		if (firstFold) {
			this.watchMore();
		}
		return true;
	}
	// Fit again for a tab that must now show, and keep the indicator on the open tab's new box.
	refold() {
		if (this.fitStrip() === true) {
			this.placeIndicator(true, true);
		}
	}
	/*
	 * A new fold reaches each tab's host when its row flushes, a microtask
	 * later, so the indicator measures the open tab once that has landed.
	 */
	async placeIndicator(refolded, skipTransition) {
		if (refolded === true) {
			await Promise.resolve();
			if (this.isDisconnected) {
				return;
			}
		}
		this.syncIndicator(skipTransition);
	}
	// Where the More cell starts moves the fold, so the strip's watch takes the cell once it is drawn.
	async watchMore() {
		await this.nextFrame();
		const more = this.refs.more;
		if (more?.isConnected === true) {
			this.stripObserver?.observe(more);
		}
	}
	/*
	 * The More cell, in the strip only while a tab is folded. It lies over the
	 * frame's end, outside the tablist, so its button is not a tab.
	 */
	morePart() {
		if (this.foldedList().length === 0) {
			return '';
		}
		return this.htmlElement`
			<div class="tab-more" #more data-direction="row" data-align="center" data-justify="center">
				<ui-menu
					.state.icon=${'ellipsis'}
					.state.text=${this.state.moreLabel}
					.state.tooltip=${this.state.moreLabel}
					.state.size=${this.moreSize}
					.state.align=${'end'}
					.state.items=${this.moreItems}
					@menu:select=${this.handleMoreSelect}></ui-menu>
			</div>
		`;
	}
	// The More button is sm, or xs on a sized strip.
	moreSize() {
		return this.sizeAttr() ? 'xs' : 'sm';
	}
	// The folded tabs in strip order, as the More menu's rows. A row's second line is the words its tab's badge says.
	moreItems() {
		const folded = this.foldedList();
		const items = this.state.items ?? [];
		const rows = [];
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index += 1) {
			const item = items[index];
			if (!item?.id || !folded.includes(item.id)) {
				continue;
			}
			rows.push({
				label: item.label || item.id,
				value: item.id,
				icon: item.icon || '',
				disabled: UITabs.itemEnabled(item) !== true,
				description: this.tabButtonFor(item.id)?.badgeWords() || '',
			});
		}
		return rows;
	}
	/*
	 * A pick opens that tab as an arrow key would. Focus moves onto it on the
	 * next frame, once the tab has unfolded and after the menu has put focus
	 * back on its button.
	 */
	handleMoreSelect(domEvent) {
		domEvent.stopPropagation();
		const index = (this.state.items ?? []).findIndex(UITabs.itemHasId, {
			id: domEvent.detail?.data?.value,
		});
		if (index >= 0) {
			this.activateAt(index);
		}
	}
	stripBlocks() {
		const strip = this.refs.strip;
		if (!strip) {
			return [];
		}
		const nodes = strip.children;
		const nodeCount = nodes.length;
		const blocks = [];
		for (let index = 0; index < nodeCount; index += 1) {
			const node = nodes[index];
			if (node.tagName === 'UI-TAB-BUTTON') {
				blocks.push(node);
			}
		}
		return blocks;
	}
	/*
	 * The area reports the edges that can still scroll, on both axes. The
	 * strip keeps the pair of its own axis. A navigator whose edge was just
	 * reached is about to be hidden or disabled, so its focus goes to the
	 * one that scrolls back while it still can be read.
	 */
	handleStripEdges(domEvent) {
		const edges = domEvent.detail?.data;
		if (!edges) {
			return;
		}
		this.armNavMotion();
		const vertical = this.state.orientation === 'vertical';
		const canScrollStart = (vertical ? edges.canScrollBlockStart : edges.canScrollInlineStart) === true;
		const canScrollEnd = (vertical ? edges.canScrollBlockEnd : edges.canScrollInlineEnd) === true;
		const state = this.state;
		if (state.canScrollStart === canScrollStart && state.canScrollEnd === canScrollEnd) {
			return;
		}
		if (state.canScrollStart && !canScrollStart) {
			handFocus(this.navStartBox(), this.navEndBox());
		}
		if (state.canScrollEnd && !canScrollEnd) {
			handFocus(this.navEndBox(), this.navStartBox());
		}
		this.assignState({
			canScrollStart,
			canScrollEnd,
		});
	}
	/*
	 * The first edges a strip reads are where it rests, so a fixed strip's
	 * arrows land there at once. Motion is armed two frames later, after
	 * that state has painted: armed in the same frame, the first show would
	 * still play.
	 */
	async armNavMotion() {
		if (this.state.navMotion === true || this.navMotionPending === true) {
			return;
		}
		this.navMotionPending = true;
		await nextFrame();
		await nextFrame();
		this.navMotionPending = false;
		if (this.isDisconnected) {
			return;
		}
		this.state.navMotion = true;
	}
	// A navigator's own event stops here: the strip answers with one view of the area.
	handleNavStep(domEvent) {
		domEvent.stopPropagation();
		const direction = domEvent.detail?.data?.direction;
		this.refs.area?.stepBy(direction === 'down' || direction === 'end' ? 1 : -1, '', true);
	}
	/*
	 * aria-controls lives on the inner button: this panel is in an
	 * ancestor shadow, so the element reference crosses that boundary.
	 * The panel's name is the tab-button host. The host shares this
	 * shadow with the panel; the inner button does not, and naming it
	 * reads back empty.
	 */
	syncTabAria() {
		const panel = this.contentBox();
		const buttons = this.findComponents('ui-tab-button');
		const buttonCount = buttons.length;
		for (let index = 0; index < buttonCount; index += 1) {
			const native = buttons[index].refs?.button;
			if (!native) {
				continue;
			}
			native.ariaControlsElements = panel ? [panel] : [];
		}
		if (!panel) {
			return;
		}
		if (!this.state.activeIndex) {
			panel.ariaLabelledByElements = [];
			return;
		}
		const active = this.findChild('ui-tab-button', UITabs.isActiveFilledButton);
		panel.ariaLabelledByElements = active ? [active] : [];
	}
	render() {
		this.html`
			<div class="tabs" #tabs
				data-orientation=${this.state.orientation || 'horizontal'}
				data-transition=${this.state.transition || 'fade'}
				data-indicator-motion=${this.state.indicatorMotion === 'stretch' ? 'stretch' : 'slide'}
				data-variant=${this.variantName}
				data-frame=${this.frameName}
				data-join=${normalizeJoin(this.state.join)}
				data-content=${this.state.contentMode || 'owned'}
				data-navigators=${this.navigatorsAttr}
				data-nav-place=${this.navPlace}
				?data-nav-motion=${this.state.navMotion}
				data-size=${this.sizeAttr}
				data-overflow=${this.overflowAttr}
				?data-indicator-bar=${this.barEnabled}>
				${this.navStartPart}
				<ui-scroll-area class="tab-frame" #area
					?data-strip-border=${this.state.stripBorder}
					.state.orientation=${this.tablistOrientation}
					.state.maxHeight=${''}
					.state.fade=${this.stripFade}
					.state.adaptiveFade=${true}
					.state.scrollbar=${this.stripScrollbar}
					.state.itemSelector=${'ui-tab-button'}
					.state.reportEdges=${true}
					.state.arrowsBeside=${this.navFixed}
					.state.edgeMarks=${this.marksEdges}
					.state.arrows=${this.areaArrows}
					.state.arrowPlacement=${'overlay'}
					.state.arrowSize=${this.areaArrowSize}
					.state.arrowShape=${this.navShape}
					.state.arrowLabels.start=${'Previous tabs'}
					.state.arrowLabels.end=${'Next tabs'}
					.state.arrowLabels.up=${'Previous tabs'}
					.state.arrowLabels.down=${'Next tabs'}
					@scroll-area:edges=${this.handleStripEdges}>
					<div class="tab-strip"
						data-direction=${this.stripDirection}
						role="tablist"
						aria-orientation=${this.tablistOrientation}
						@tab-button:select=${this.handleTabSelect}
						@tab-button:hover=${this.handleTabHover}
						@keydown=${this.handleKey}
						@focusin=${this.handleStripFocus}
						@pointerenter=${this.handleStripEnter}
						@pointerleave=${this.handleStripLeave}
						#strip>
						<div class="tab-indicator" #indicator></div>
						${this.list('items', UITabButton, {
							rowState: this.rowState,
						})}
					</div>
				</ui-scroll-area>
				${this.morePart}
				${this.navEndPart}
				${this.contentPart}
			</div>
		`;
	}
}
customElements.define('ui-tabs', UITabs);
