/**
 * <i0-component name="range-calendar" tag="ui-range-calendar" version="1.1.3">
 *
 * NAME: range-calendar
 * TAG: ui-range-calendar
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-range-calendar — a ui-calendar preset in range mode. Click a start
 * day then an end day; the span between fills. Emits
 * calendar:range-change { from, to }. All grid + nav logic inherited
 * from UICalendar.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-range-calendar
 *   .state.rangeStart=${this.state.from}
 *   .state.rangeEnd=${this.state.to}
 *   @calendar:range-change=${this.handleSpan}></ui-range-calendar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // calendar:range-change detail.data is from, to.
 * static state = {
 *   from: '',
 *   to: '',
 * };
 * handleSpan(domEvent) {
 *   this.state.from = domEvent.detail.data.from;
 *   this.state.to = domEvent.detail.data.to;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * calendar:range-change { from:string, to:string }
 * calendar:change { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UICalendar } from 'uwc/calendar/index.js';
export class UIRangeCalendar extends UICalendar {
	static url = import.meta.url;
	static state = {
		selectMode: 'range',
	};
}
customElements.define('ui-range-calendar', UIRangeCalendar);
