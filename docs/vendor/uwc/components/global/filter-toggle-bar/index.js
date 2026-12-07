/**
 * <i0-component name="filter-toggle-bar" tag="ui-filter-toggle-bar" version="1.1.1">
 *
 * NAME: filter-toggle-bar
 * TAG: ui-filter-toggle-bar
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-filter-toggle-bar — ui-filter-bar whose filters are toggle strips.
 * A descriptor is a toggle unless it names another kind, and each strip
 * shows its label beside it. A strip that does not fit its line moves
 * to the next one instead of scrolling its options away. The value and
 * the events are the bar's. It joins forms like ui-filter-bar.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-filter-toggle-bar
 *   .state.multiple=${this.state.multiple}
 *   .state.selectAll=${this.state.selectAll}
 *   .state.clearable=${this.state.clearable}
 *   .state.showLabels=${this.state.showLabels}
 *   .state.filters=${this.state.filters}
 *   @filter-bar:change=${this.handleFilters}></ui-filter-toggle-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // filter-bar:change detail.data is value. A strip reports { values, match }.
 * static state = {
 *   multiple: true,
 *   selectAll: true,
 *   clearable: true,
 *   showLabels: true,
 *   filters: [
 *     {
 *       key: 'status',
 *       label: 'Status',
 *       value: [],
 *     },
 *   ],
 * };
 * handleFilters(domEvent) {
 *   this.state.value = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * filter-bar:change { value:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-filter-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIFilterBar } from 'uwc/filter-bar/index.js';
/*
 * ui-filter-bar whose filters are toggle strips. A descriptor is a toggle
 * unless it names another kind, and each strip shows its label beside it.
 * The bar's defaults below apply to every strip, as ui-filter-bar's
 * selectAll and clearable do; a descriptor that sets one of them keeps its
 * own. The value and the events are the bar's.
 */
export class UIFilterToggleBar extends UIFilterBar {
	static url = import.meta.url;
	static styles = {
		filterToggleBar: './index.css',
	};
	static state = {
		/* A strip picks several values, reported as { values, match }. */
		multiple: true,
		overflow: 'auto',
		showLabels: true,
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'multiple',
			'overflow',
			'showLabels',
		], this.syncFilterFlags);
	}
	/* Row state wins over the descriptor, so each default yields to a key the descriptor sets. */
	rowState(item, index) {
		return {
			...super.rowState(item, index),
			/* eslint-disable-next-line no-restricted-syntax -- descriptor kind */
			type: item.type || 'toggle',
			multiple: item.multiple ?? this.state.multiple,
			overflow: item.overflow || this.state.overflow,
			showLabel: item.showLabel ?? this.state.showLabels,
		};
	}
	/* Labelled strips stand further apart than plain filters. */
	rowGap() {
		return 'md';
	}
}
customElements.define('ui-filter-toggle-bar', UIFilterToggleBar);
