/**
 * <i0-component name="scroll-indicator" tag="ui-scroll-indicator" version="1.0.3">
 *
 * NAME: scroll-indicator
 * TAG: ui-scroll-indicator
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Floating indicator of the active scroll direction in a container.
 * Presentation only — direction comes from ScrollDirection.watch.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <div style="position:relative;overflow:auto;max-block-size:12rem">
 *   <ui-scroll-indicator @scroll-indicator:change=${this.handleScroll}></ui-scroll-indicator>
 *   <p>The first note sits above the fold.</p>
 *   <p>The second note is the one a short pane still holds.</p>
 *   <p>The third note is what the pane scrolls to.</p>
 * </div>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // scroll-indicator:change detail.data is vertical, horizontal, active.
 * // The indicator watches the nearest ancestor that scrolls.
 * static state = {
 *   active: false,
 * };
 * handleScroll(domEvent) {
 *   this.state.active = domEvent.detail.data.active;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * scroll-indicator:change { vertical:string|null, horizontal:string|null, active }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	ScrollDirection,
	WebComponent,
} from 'uwc';
const POSITIONS = new Set([
	'top-start',
	'top-end',
	'bottom-start',
	'bottom-end',
	'center',
]);
const AXES = new Set([
	'both',
	'x',
	'y',
]);
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
const TONES = new Set([
	'default',
	'accent',
	'muted',
]);
/**
 * Floating compass of active scroll direction. Owns presentation only.
 * @tag ui-scroll-indicator
 */
export class UIScrollIndicator extends WebComponent {
	static url = import.meta.url;
	static styles = {
		scrollIndicator: './index.css',
	};
	static state = {
		axis: 'both',
		position: 'bottom-end',
		size: 'md',
		tone: 'default',
		hideWhenIdle: true,
		scroller: 'nearest',
		vertical: null,
		horizontal: null,
		active: false,
	};
	directionWatch = null;
	lastVertical = null;
	lastHorizontal = null;
	lastActive = false;
	shownVertical = null;
	shownHorizontal = null;
	shownActive = false;
	onConnect() {
		this.observe([
			'position',
			'size',
			'tone',
			'hideWhenIdle',
			'vertical',
			'horizontal',
			'active',
		], this.syncHost);
		this.observe('axis', this.onAxisChange);
		this.observe('scroller', this.rewatch);
		this.syncHost();
		this.rewatch();
	}
	onDisconnect() {
		this.directionWatch?.detach();
		this.directionWatch = null;
	}
	/**
	 * Copy presentation dims onto the host as data-* attributes.
	 * @returns {void}
	 */
	syncHost() {
		this.dataset.position = POSITIONS.has(this.state.position) ? this.state.position : 'bottom-end';
		this.dataset.size = SIZES.has(this.state.size) ? this.state.size : 'md';
		this.dataset.tone = TONES.has(this.state.tone) ? this.state.tone : 'default';
		this.dataset.axis = AXES.has(this.state.axis) ? this.state.axis : 'both';
		this.dataset.hideIdle = this.state.hideWhenIdle === false ? 'false' : 'true';
		this.dataset.active = this.shownActive ? 'true' : 'false';
		if (this.shownVertical) {
			this.dataset.vertical = this.shownVertical;
		} else {
			this.removeAttribute('data-vertical');
		}
		if (this.shownHorizontal) {
			this.dataset.horizontal = this.shownHorizontal;
		} else {
			this.removeAttribute('data-horizontal');
		}
		this.setAttribute('role', 'status');
		this.setAttribute('aria-live', 'polite');
		this.setAttribute('aria-label', this.directionLabel());
	}
	/**
	 * Re-filter a stored snapshot when axis changes.
	 * @returns {void}
	 */
	onAxisChange() {
		this.applySnapshot();
		this.syncHost();
	}
	/**
	 * Subscribe again to ScrollDirection for the current scroller option.
	 * @returns {void}
	 */
	rewatch() {
		this.directionWatch?.detach();
		this.directionWatch = ScrollDirection.watch(this, {
			scroller: this.state.scroller || 'nearest',
			onChange: this.onDirectionChange,
		});
	}
	/**
	 * Presentation sink for a ScrollDirection snapshot. No scroll math.
	 * @param {object} snapshot - `{ vertical, horizontal, active, scroller }`.
	 * @returns {void}
	 */
	onDirectionChange(snapshot) {
		this.lastVertical = snapshot.vertical;
		this.lastHorizontal = snapshot.horizontal;
		this.lastActive = snapshot.active === true;
		this.applySnapshot();
	}
	/**
	 * Project the last snapshot through the axis filter into state.
	 * @returns {void}
	 */
	applySnapshot() {
		const axis = AXES.has(this.state.axis) ? this.state.axis : 'both';
		const vertical = axis === 'x' ? null : this.lastVertical;
		const horizontal = axis === 'y' ? null : this.lastHorizontal;
		const active = this.lastActive;
		this.shownVertical = vertical;
		this.shownHorizontal = horizontal;
		this.shownActive = active;
		this.assignState({
			vertical,
			horizontal,
			active,
		});
		this.syncHost();
		this.emit('scroll-indicator:change', {
			vertical,
			horizontal,
			active,
		});
	}
	/**
	 * Leave the vertical arrows out when axis is x.
	 * @returns {boolean} True when the up/down icons must not show.
	 */
	hideVertical() {
		return this.state.axis === 'x';
	}
	/**
	 * Leave the horizontal arrows out when axis is y.
	 * @returns {boolean} True when the left/right icons must not show.
	 */
	hideHorizontal() {
		return this.state.axis === 'y';
	}
	/**
	 * Accessible summary of the current direction.
	 * @returns {string} Idle or scrolling label.
	 */
	directionLabel() {
		if (!this.shownActive) {
			return 'Scroll idle';
		}
		let label = 'Scrolling';
		if (this.shownVertical) {
			label = `${label} ${this.shownVertical}`;
		}
		if (this.shownHorizontal) {
			label = `${label} ${this.shownHorizontal}`;
		}
		return label;
	}
	upPart() {
		if (this.hideVertical()) {
			return '';
		}
		return this.htmlElement`<ui-icon data-dir="up" .state.name=${'arrow-up'} .state.size=${this.state.size}></ui-icon>`;
	}
	downPart() {
		if (this.hideVertical()) {
			return '';
		}
		return this.htmlElement`<ui-icon data-dir="down" .state.name=${'arrow-down'} .state.size=${this.state.size}></ui-icon>`;
	}
	leftPart() {
		if (this.hideHorizontal()) {
			return '';
		}
		return this.htmlElement`<ui-icon data-dir="left" .state.name=${'arrow-left'} .state.size=${this.state.size}></ui-icon>`;
	}
	rightPart() {
		if (this.hideHorizontal()) {
			return '';
		}
		return this.htmlElement`<ui-icon data-dir="right" .state.name=${'arrow-right'} .state.size=${this.state.size}></ui-icon>`;
	}
	render() {
		this.html`
			<div class="compass" aria-hidden="true">
				${this.upPart}
				${this.downPart}
				${this.leftPart}
				${this.rightPart}
			</div>
		`;
	}
}
customElements.define('ui-scroll-indicator', UIScrollIndicator);
