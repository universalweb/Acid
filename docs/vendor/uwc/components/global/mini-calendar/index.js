/**
 * <i0-component name="mini-calendar" tag="ui-mini-calendar" version="1.1.3">
 *
 * NAME: mini-calendar
 * TAG: ui-mini-calendar
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A compact month grid. A press picks that day, and a second press on
 * the same day clears it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-mini-calendar
 *   .state.viewYear=${2026}
 *   .state.viewMonth=${9}
 *   .state.value=${this.state.day}
 *   @calendar:change=${this.handleChange}></ui-mini-calendar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // calendar:change detail.data is value.
 * // Month is 0 through 11, so 9 is October.
 * static state = {
 *   day: '2026-10-13',
 * };
 * handleChange(domEvent) {
 *   this.state.day = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * calendar:change { value:string }
 * calendar:range-change { from:string, to:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UICalendar } from 'uwc/calendar/index.js';
export class UIMiniCalendar extends UICalendar {
	static url = import.meta.url;
	static state = {
		density: 'compact',
	};
}
customElements.define('ui-mini-calendar', UIMiniCalendar);
