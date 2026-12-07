/**
 * <i0-component name="event-calendar" tag="ui-event-calendar" version="1.0.4">
 *
 * NAME: event-calendar
 * TAG: ui-event-calendar
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A month grid that draws event chips inside each day. A press picks
 * that day.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-event-calendar
 *   .state.viewYear=${2026}
 *   .state.viewMonth=${9}
 *   .state.value=${this.state.day}
 *   @calendar:change=${this.handleChange}></ui-event-calendar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // calendar:change detail.data is value.
 * // Month is 0 through 11, so 9 is October. A second press on the picked day clears it.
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
export class UIEventCalendar extends UICalendar {
	static url = import.meta.url;
	static state = {
		showEvents: true,
	};
}
customElements.define('ui-event-calendar', UIEventCalendar);
