/**
 * <i0-component name="date-input" tag="ui-date-input" version="1.0.3">
 *
 * NAME: date-input
 * TAG: ui-date-input
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-date-input — A date field that uses the browser's own date picker.
 * It is a ui-input preset pinned to native type=date. ISO `YYYY-MM-DD`.
 * min/max clamp on commit. Emits date-input:change { value }. A date
 * reports '' for text that is not a real day, as the native date input
 * does.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-date-input
 *   .state.value=${this.state.day}
 *   @date-input:change=${this.handleDay}></ui-date-input>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // date-input:change detail.data is value.
 * static state = {
 *   day: '2026-08-30',
 * };
 * handleDay(domEvent) {
 *   this.state.day = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * date-input:input { value:string }
 * date-input:change { value:string }
 * date-input:focus
 * date-input:blur
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { isString, parseIsoDate } from 'uwc';
import { UIInput } from 'uwc/input/index.js';
/**
 * Clamp an ISO date onto [min, max] when those bounds parse.
 * @param {string} value - ISO date.
 * @param {string} min - Inclusive lower bound.
 * @param {string} max - Inclusive upper bound.
 * @returns {string} Clamped ISO date, or the original when unparsable.
 */
export function clampIsoDate(value, min, max) {
	if (!isString(value) || value.length < 10) {
		return value;
	}
	const stamp = parseIsoDate(value);
	if (!Number.isFinite(stamp.getTime())) {
		return value;
	}
	if (isString(min) && min.length >= 10) {
		const minStamp = parseIsoDate(min);
		if (Number.isFinite(minStamp.getTime()) && stamp < minStamp) {
			return min.slice(0, 10);
		}
	}
	if (isString(max) && max.length >= 10) {
		const maxStamp = parseIsoDate(max);
		if (Number.isFinite(maxStamp.getTime()) && stamp > maxStamp) {
			return max.slice(0, 10);
		}
	}
	return value.slice(0, 10);
}
export class UIDateInput extends UIInput {
	static url = import.meta.url;
	static styles = {
		dateInput: './index.css',
	};
	static state = {
		/* eslint-disable-next-line no-restricted-syntax -- native input type attr */
		type: 'date',
		feature: 'date-input',
	};
	handleChange(domEvent) {
		const field = domEvent.target;
		const next = clampIsoDate(field.value, this.state.min, this.state.max);
		if (next !== field.value) {
			field.value = next;
		}
		if (this.state.value !== next) {
			this.state.value = next;
		}
		super.handleChange(domEvent);
	}
}
customElements.define('ui-date-input', UIDateInput);
