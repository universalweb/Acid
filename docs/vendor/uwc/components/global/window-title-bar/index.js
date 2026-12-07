/**
 * <i0-component name="window-title-bar" tag="ui-window-title-bar" version="1.12.0">
 *
 * NAME: window-title-bar
 * TAG: ui-window-title-bar
 * VERSION: 1.12.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The head of a dialog or window: a heading and the window controls on
 * one bar, with start, center and end regions for your own content. The
 * controls sit on one side and keep their width. The heading aligns
 * start, center or end, and the heading slot takes a heading of the
 * owner's own in its place. wrap lets a long heading read whole, and
 * the bar grows from its one-line height. Fullscreen, minimize,
 * maximize and close are built only while their flags are on, and size
 * sm draws them compact, for a panel's band. A minimized bar is the
 * window's chip, with only the heading and the controls. movable makes
 * the bar the window's move handle.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-window-title-bar .state.heading=${'Atlas'} .state.showClose=${true}
 *   @window-title-bar:close=${this.handleClose}></ui-window-title-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * window-title-bar:fullscreen { fullscreen }
 * window-title-bar:minimize { minimized }
 * window-title-bar:maximize { maximized }
 * window-title-bar:close
 * window-title-bar:move-key { key:string, shiftKey }
 * window-title-bar:grab
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-25
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/close-button/index.js';
import 'uwc/history-buttons/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/maximize-button/index.js';
import 'uwc/region-bar/index.js';
import {
	focusPanel, isSlotFilled, syncSlotPresence, WebComponent,
} from 'uwc';
import { relayBoardKey } from 'uwc/core/board/relayKey.js';
const ALIGNS = new Set([
	'start',
	'center',
	'end',
]);
const CAPS = new Set([
	'start',
	'end',
	'both',
]);
// Each control's flag and ref, from the outermost in.
const CONTROLS_OUTSIDE_IN = [
	['showClose', 'close_button'],
	['showMaximize', 'maximize_button'],
	['showMinimize', 'minimize_button'],
	['showFullscreen', 'fullscreen_button'],
];
/*
 * `<ui-window-title-bar>` — the dialog head. Composes `<ui-region-bar>`, whose
 * start, center and end regions are public slots. The window controls sit on
 * ONE side (`side` start | end), first or last in that region, and keep their
 * width when the heading shares it: the heading is what a narrow bar cuts.
 * The heading aligns start, center or end; it follows a region's own content
 * at the start and leads it at the center and the end. The cell slot takes a
 * cell that fills the bar's height from its start edge, such as a status cell.
 *
 * The bar draws fullscreen, minimize, maximize and close by flag, with close
 * outermost, and emits window-title-bar:* for each press. Each control is
 * built the first time its flag turns on, so a bar with none builds none. The
 * owner keeps the window state and writes back what the controls show. The
 * default slot takes controls of the owner's own, inside them. size sm draws
 * the controls compact, for a panel's band. A minimized bar is the window's
 * chip: the regions' own content steps out, and the heading and the controls
 * stay.
 *
 * The heading slot takes a heading of the owner's own (an icon, a title and a
 * subtitle) in the place of the heading text. It gives way like the text, and
 * the bar adds no face, inset or clip to it.
 *
 * movable makes the bar the window's move handle: the move cursor, and a
 * visually hidden handle after the controls whose keys the bar reports as
 * window-title-bar:move-key and whose press as window-title-bar:grab. The
 * owner moves the window.
 *
 *   <ui-window-title-bar .state.heading=${'Settings'} .state.align=${'start'}
 *     .state.showClose=${true} @window-title-bar:close=${this.handleClose}>
 *     <ui-badge slot="start" .state.label=${'Beta'}></ui-badge>
 *   </ui-window-title-bar>
 *
 * Author: Universal Web
 * Date: 2026-08-21
 */
export class UIWindowTitleBar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		windowTitleBar: './index.css',
	};
	static state = {
		heading: '',
		side: 'end',
		// start, center or end. Empty puts the heading opposite the controls.
		align: '',
		// The older word for align, read while align is empty: center, or opposite.
		place: 'opposite',
		// The round corners: start (the top of a window), end, or both, a bar that floats on its own with its hairline all round. Anything else is square.
		cap: 'start',
		// The heading wraps onto more lines and the bar grows with it, for a title that must read whole. Off, a long title is cut.
		wrap: false,
		/*
		 * glass frosts the bar, so content can scroll under it. clear paints no
		 * fill, frost or drop of its own, so the bar sits on its frame's fill.
		 * A state key, always written .state.style: a bare .style= is the
		 * inline style.
		 */
		style: 'glass',
		// md, a dialog's head, or sm: the compact controls of a panel's band (the xs face, the sm close), at that size on a narrow screen too.
		size: 'md',
		showFullscreen: false,
		showMinimize: false,
		showMaximize: false,
		showClose: false,
		// Back and Forward through the app's history, ahead of the other controls at the end and after them at the start. A button with nowhere to go is disabled.
		showNavigation: false,
		// The words of the two buttons by key (back, forward), over their defaults.
		navigationWords: {},
		/*
		 * What the controls show. The owner writes them as its window changes.
		 * A minimized bar is the window's chip: the regions' own content steps
		 * out, and the heading and the controls stay.
		 */
		fullscreen: false,
		minimized: false,
		maximized: false,
		closeLabel: 'Close',
		closeIcon: 'x',
		// The bar is the window's move handle. The owner moves the window from the press and the keys.
		movable: false,
		// The move handle's name, and how its keys move the window. The owner moves it, so the owner says how.
		moveLabel: 'Move window',
		moveHint: '',
	};
	onConnect() {
		this.observe([
			'side', 'align', 'place', 'cap', 'wrap', 'style', 'size', 'movable',
		], this.syncLayout);
		this.syncLayout();
		this.observe('minimized', this.syncRegionSlots);
		this.observe('heading', this.syncHeading);
		this.observe([
			'showFullscreen', 'showMinimize', 'showMaximize', 'showClose', 'showNavigation',
		], this.syncControls);
	}
	onRendered() {
		this.syncCellSlot();
		this.syncRegionSlots();
		this.syncHeading();
		this.syncControls();
	}
	// The controls group shows while it holds a control, a flag's or the owner's own; empty, it takes no room and no gap beside the region's content.
	syncControls() {
		let shown = isSlotFilled(this.refs.controls_slot) || this.state.showNavigation === true;
		const count = CONTROLS_OUTSIDE_IN.length;
		for (let index = 0; index < count && !shown; index++) {
			shown = this.state[CONTROLS_OUTSIDE_IN[index][0]] === true;
		}
		syncSlotPresence(this, null, this.refs.controls, null, shown);
	}
	// The heading shows while there is heading text or a heading slotted in.
	syncHeading() {
		const heading = this.state.heading;
		const shown = (typeof heading === 'string' && heading.length > 0) || isSlotFilled(this.refs.heading_slot);
		syncSlotPresence(this, null, this.refs.heading, null, shown);
	}
	// A cell (a status cell) fills the bar's height from its start edge; its wrapper shows only while the slot holds one.
	syncCellSlot() {
		syncSlotPresence(this, this.refs.cell_slot, this.refs.cell, 'data-has-cell');
	}
	// The start and center regions' own content steps out of a minimized chip.
	syncRegionSlots() {
		this.syncStartSlot();
		this.syncCenterSlot();
	}
	// The start region's own content leads from the heading's text edge; its wrapper shows only while the slot holds some and the bar is not a minimized chip.
	syncStartSlot() {
		const shown = this.state.minimized !== true && isSlotFilled(this.refs.start_slot);
		syncSlotPresence(this, null, this.refs.start, 'data-has-start', shown);
	}
	// Content in the center region takes the middle of the bar, wherever the heading sits, while the bar is not a minimized chip.
	syncCenterSlot() {
		const centered = this.state.minimized !== true && isSlotFilled(this.refs.center_slot);
		syncSlotPresence(this, null, null, 'data-has-center', centered);
	}
	// A minimized bar keeps only the heading and the controls.
	regionsHidden() {
		return this.state.minimized === true;
	}
	/*
	 * `cap` is reflected to the HOST and styled there — it is deliberately NOT
	 * forwarded to the composed <ui-region-bar>. Passing it made ui-region-bar draw its own
	 * corner inside the host's, so the same curve was computed in three places
	 * and only agreed by coincidence.
	 */
	syncLayout() {
		this.dataset.side = this.controlsSlotName();
		this.dataset.align = this.headingAlign();
		const cap = this.state.cap || 'start';
		if (CAPS.has(cap)) {
			this.dataset.endCap = cap;
		} else {
			this.removeAttribute('data-end-cap');
		}
		// Not data-wrap: that name is the layout vocabulary's flex-wrap.
		this.toggleAttribute('data-heading-wrap', this.state.wrap === true);
		this.dataset.style = this.state.style === 'clear' ? 'clear' : 'glass';
		this.dataset.size = this.compact() ? 'sm' : 'md';
		this.toggleAttribute('data-movable', this.state.movable === true);
	}
	compact() {
		return this.state.size === 'sm';
	}
	// Fullscreen, minimize and maximize: the xs face in a compact bar, the sm face (on the strip's hit) in a dialog's.
	controlSize() {
		return this.compact() ? 'xs' : 'sm';
	}
	// Back and Forward lead the group at the end and trail it at the start, away from the edge close holds.
	navigationOrder() {
		return this.state.side === 'start' ? 'last' : 'first';
	}
	closeSize() {
		return this.compact() ? 'sm' : 'md';
	}
	controlsSlotName() {
		return this.state.side === 'start' ? 'start' : 'end';
	}
	// The controls are the outermost item of their region.
	controlsOrder() {
		return this.state.side === 'start' ? 'first' : 'last';
	}
	// The region the heading sits in; its name is the alignment.
	headingAlign() {
		const align = this.state.align;
		if (ALIGNS.has(align)) {
			return align;
		}
		if (this.state.place === 'center') {
			return 'center';
		}
		return this.state.side === 'start' ? 'end' : 'start';
	}
	// After the start region's own content; ahead of the center's and the end's.
	headingOrder() {
		return this.headingAlign() === 'start' ? '1' : 'first';
	}
	// Close is the outermost control: last at the end, first at the start, where fullscreen takes the inner end.
	closeOrder() {
		return this.state.side === 'start' ? '1' : '4';
	}
	fullscreenOrder() {
		return this.state.side === 'start' ? '4' : '1';
	}
	minimizeLabel() {
		return this.state.minimized === true ? 'Restore' : 'Minimize';
	}
	// The hint is the handle's description only while there is one.
	moveHintId() {
		return this.state.moveHint ? 'title-bar-move-hint' : '';
	}
	/*
	 * The handle only reports a key. The owner moves the window and claims the
	 * keys it moves by, so a key it leaves (Escape, Tab) keeps its default.
	 */
	handleMoveKey(domEvent) {
		relayBoardKey(this, domEvent, 'window-title-bar:move-key', {
			key: domEvent.key,
			shiftKey: domEvent.shiftKey === true,
		});
	}
	// Space, Enter or an assistive press clicks the handle with no pointer count: an owner that lifts the window to move it lifts it here.
	handleMoveClick(domEvent) {
		if (domEvent.detail !== 0) {
			return;
		}
		this.emit('window-title-bar:grab', {});
	}
	/**
	 * Focus the move handle without a ring, so the keys move the window
	 * straight after a press. An owner whose own press claims the pointer, and
	 * so focuses nothing, calls it.
	 * @returns {boolean} False while the bar is not movable.
	 */
	focusMoveHandle() {
		const handle = this.refs.move_handle;
		if (this.state.movable !== true || !handle) {
			return false;
		}
		focusPanel(handle);
		return true;
	}
	/*
	 * A control only asks. The bar stops the control's own event and emits its
	 * own with the state the press asks for; the owner changes the window and
	 * writes back what the controls show.
	 */
	handleFullscreen(domEvent) {
		domEvent.stopPropagation();
		this.emit('window-title-bar:fullscreen', {
			fullscreen: domEvent.detail?.data?.maximized === true,
		});
	}
	handleMinimize(domEvent) {
		domEvent.stopPropagation();
		this.emit('window-title-bar:minimize', {
			minimized: this.state.minimized !== true,
		});
	}
	handleMaximize(domEvent) {
		domEvent.stopPropagation();
		this.emit('window-title-bar:maximize', {
			maximized: domEvent.detail?.data?.maximized === true,
		});
	}
	handleClose(domEvent) {
		domEvent.stopPropagation();
		this.emit('window-title-bar:close', {});
	}
	/**
	 * Focus the outermost control that shows: close, else maximize, minimize,
	 * then fullscreen. An owner whose content takes no focus hands it here.
	 * @param {FocusOptions} [options] - Passed to the control's focus().
	 * @returns {boolean} False when no control shows, so the owner focuses something else.
	 */
	focusControl(options) {
		const count = CONTROLS_OUTSIDE_IN.length;
		for (let index = 0; index < count; index++) {
			const [
				flag,
				refName,
			] = CONTROLS_OUTSIDE_IN[index];
			const control = this.refs[refName];
			if (this.state[flag] === true && control) {
				control.focus(options);
				return true;
			}
		}
		return false;
	}
	/*
	 * Each control is created the first time its flag turns on, so a bar with
	 * none builds none; the framework keeps one, out of the DOM, while its flag
	 * is off again. Each has its own literal, because htmlElement caches one
	 * element per call site.
	 */
	renderNavigation() {
		if (this.state.showNavigation !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-history-buttons #history_buttons class="title-bar-control" data-order=${this.navigationOrder}
				.state.size=${this.controlSize}
				.state.words=${this.state.navigationWords}></ui-history-buttons>`;
	}
	renderFullscreen() {
		if (this.state.showFullscreen !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-maximize-button #fullscreen_button class="title-bar-control" data-order=${this.fullscreenOrder}
				.state.kind=${'fullscreen'}
				.state.size=${this.controlSize}
				.state.iconSize=${'sm'}
				.state.maximized=${this.state.fullscreen === true}
				@maximize-button:toggle=${this.handleFullscreen}></ui-maximize-button>`;
	}
	renderMinimize() {
		if (this.state.showMinimize !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-icon-button #minimize_button class="title-bar-control" data-order="2"
				.state.icon=${'minus'}
				.state.size=${this.controlSize}
				.state.iconSize=${'sm'}
				.state.tooltip=${this.minimizeLabel}
				@icon-button:click=${this.handleMinimize}></ui-icon-button>`;
	}
	renderMaximize() {
		if (this.state.showMaximize !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-maximize-button #maximize_button class="title-bar-control" data-order="3"
				.state.size=${this.controlSize}
				.state.iconSize=${'sm'}
				.state.maximized=${this.state.maximized === true}
				@maximize-button:toggle=${this.handleMaximize}></ui-maximize-button>`;
	}
	renderClose() {
		if (this.state.showClose !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-close-button #close_button class="title-bar-close" data-order=${this.closeOrder}
				.state.size=${this.closeSize}
				.state.aria.label=${this.state.closeLabel}
				.state.icon=${this.state.closeIcon}
				@close-button:click=${this.handleClose}></ui-close-button>`;
	}
	// Beside the controls group, in its region and after it in the tab order. Visually hidden, it takes no room there.
	renderMoveHandle() {
		if (this.state.movable !== true) {
			return '';
		}
		return this.htmlElement`
			<button #move_handle class="title-bar-move visually-hidden" type="button" slot=${this.controlsSlotName}
				aria-roledescription="move handle"
				aria-label=${this.state.moveLabel}
				aria-describedby=${this.moveHintId}
				@click=${this.handleMoveClick}
				@keydown=${this.handleMoveKey}></button>`;
	}
	// A minimized bar keeps only the heading and the controls, so the end region's content steps out of the tree.
	endPart() {
		if (this.regionsHidden()) {
			return '';
		}
		return this.htmlElement`<slot name="end" slot="end"></slot>`;
	}
	/*
	 * Tree order is the tab order, and CSS order only moves what is drawn. The
	 * end region's own content comes before the controls in the tree, as it
	 * sits inside them at the end, and the start region's after them, as the
	 * controls lead the start. The heading text is the heading slot's fallback.
	 * The center slot keeps ?hidden (keep:ref): the minimized observer runs
	 * syncCenterSlot, which reads that slot's fill, before the patch pass could
	 * put a removed slot back, so the slot has to stay in the tree.
	 */
	render() {
		this.html`
			<ui-region-bar class="title-bar" .state.orientation=${'horizontal'}>
				${this.endPart}
				<div #cell class="title-bar-cell" slot="start" data-order="first" data-direction="row" data-align="stretch" data-align-self="stretch" hidden>
					<slot name="cell" #cell_slot @slotchange=${this.syncCellSlot}></slot>
				</div>
				<div #controls class="title-bar-controls" slot=${this.controlsSlotName} data-order=${this.controlsOrder} data-direction="row" data-align="center" data-flex="none" hidden>
					<slot #controls_slot @slotchange=${this.syncControls}></slot>
					${this.renderNavigation}
					${this.renderFullscreen}
					${this.renderMinimize}
					${this.renderMaximize}
					${this.renderClose}
				</div>
				${this.renderMoveHandle}
				<div #start class="title-bar-start" slot="start" data-direction="row" data-align="center" data-flex="none" hidden>
					<slot name="start" #start_slot @slotchange=${this.syncStartSlot}></slot>
				</div>
				<slot name="center" slot="center" #center_slot ?hidden=${this.regionsHidden} @slotchange=${this.syncCenterSlot}></slot>
				<span #heading class="title-bar-heading" slot=${this.headingAlign} data-order=${this.headingOrder} hidden><slot name="heading" #heading_slot @slotchange=${this.syncHeading}><span class="title-bar-heading-text">${this.state.heading}</span></slot></span>
			</ui-region-bar>
			<span id="title-bar-move-hint" hidden>${this.state.moveHint}</span>
		`;
	}
}
customElements.define('ui-window-title-bar', UIWindowTitleBar);
