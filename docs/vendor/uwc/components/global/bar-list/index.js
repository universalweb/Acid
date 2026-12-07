/**
 * <i0-component name="bar-list" tag="ui-bar-list" version="1.3.0">
 *
 * NAME: bar-list
 * TAG: ui-bar-list
 * VERSION: 1.3.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-bar-list — a list of horizontal bars. Each row is a label, a bar
 * sized against the largest value, and the value at the end. Rows keep
 * the order given. A row with an href is a link. A row color, a #hex or
 * a chart series colour, paints that bar. Any other value leaves the
 * list tone.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-bar-list .state.items=${[
 *     { label: '5 stars', value: 212, color: '#e65100' },
 *     { label: '4 stars', value: 96 },
 *     { label: '3 stars', value: 31 },
 *   ]} .state.tone=${'accent'}></ui-bar-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIBarList } from './index.js';
 *   const list = new UIBarList({
 *     items: [{ label: 'Search', value: 9410, href: '#search' }, { label: 'Direct', value: 6120 }],
 *   });
 *   document.body.append(list);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-meter-group
 * ui-progress-bar
 * ui-rating
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-02
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { componentPartial, isString, WebComponent } from 'uwc';
import { formatMeasure } from 'uwc/core/format/number.js';
const TONES = new Set([
	'accent',
	'success',
	'warning',
	'danger',
	'info',
	'neutral',
]);
/* A row colour is a #hex or one chart-series token. Anything else is the list tone. */
const HEX_FILL = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SERIES_FILL = /^var\(--chart-series-[1-8], oklch\(0\.655 [\d.]+ \d+\)\)$/;
/**
 * The bar fill a row may set. Empty leaves the list tone.
 * @param {*} color - The row's color.
 * @returns {string} A safe CSS color, or ''.
 */
function barFill(color) {
	if (!isString(color)) {
		return '';
	}
	if (HEX_FILL.test(color) || SERIES_FILL.test(color)) {
		return color;
	}
	return '';
}
// East Asian wide and fullwidth forms, and pictographs: two columns each in a monospace face.
const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]|\p{Extended_Pictographic}/gu;
/**
 * The value at the end of a row, in one of the house measure formats.
 * @param {*} value - The row's value.
 * @param {string} format - number, compact, cost or percent. Any other word is number.
 * @returns {string} The words, or '' when the value is not a number.
 */
function formatValue(value, format) {
	return formatMeasure(Number(value), format);
}
/*
 * The label's width in monospace columns. The sheet compares it to the bar
 * in ch, so the label is placed without measuring the DOM.
 */
function labelColumns(label) {
	const text = String(label ?? '');
	const wide = text.match(WIDE);
	return Array.from(text).length + (wide ? wide.length : 0);
}
/**
 * The row's inline style: bar share, label columns, and a fill when the row has one.
 * @param {object} item - One list item.
 * @param {number} share - The bar's percent of the track.
 * @returns {string} The style.
 */
function rowStyle(item, share) {
	const columns = labelColumns(item?.label);
	const fill = barFill(item?.color);
	if (fill) {
		return `--bar-list-share:${share}%;--bar-list-label-columns:${columns};--bar-list-fill:${fill}`;
	}
	return `--bar-list-share:${share}%;--bar-list-label-columns:${columns}`;
}
export class UIBarList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		barList: './index.css',
	};
	static state = {
		items: [],
		tone: 'accent',
		format: '',
	};
	get toneClass() {
		return TONES.has(this.state.tone) ? this.state.tone : 'accent';
	}
	/* Bars are group-relative — every row needs the largest value to scale to.
	   The row fn reads this off the component (`this` in a light row), so the
	   width stays a pure function of the item + the group, no per-row enrichment. */
	get barScale() {
		const items = this.state.items;
		let max = 0;
		if (Array.isArray(items)) {
			for (let index = 0; index < items.length; index += 1) {
				const value = Number(items[index]?.value);
				if (Number.isFinite(value) && value > max) {
					max = value;
				}
			}
		}
		return max || 1;
	}
	/* Partial row — items pass through as-is and the label/href are auto-escaped. A partial,
	   not a light row: tooltip= is a behavior. The sheet cuts a label longer than its room,
	   so each label carries its whole text as its tooltip. A row with an href is a link. The
	   row carries the bar's share of the track and the label's width in columns; the sheet
		slides the bar to that share and places the label from them. */
	barRow(item) {
		const pct = Math.max(2, Math.round(((Number(item?.value) || 0) / this.barScale) * 100));
		const value = formatValue(item?.value, this.state.format);
		const style = rowStyle(item, pct);
		return item && item.href ? componentPartial`<li class="bar-list-row" data-direction="row" data-align="center" data-gap="md" style=${style}><div class="bar-list-track" data-direction="row" data-align="center"><span class="bar-list-lane"><span class="bar-list-bar"></span></span><a class="bar-list-label bar-list-link truncate" href=${item.href} tooltip=${item?.label}>${item?.label}</a></div><span class="bar-list-value">${value}</span></li>` : componentPartial`<li class="bar-list-row" data-direction="row" data-align="center" data-gap="md" style=${style}><div class="bar-list-track" data-direction="row" data-align="center"><span class="bar-list-lane"><span class="bar-list-bar"></span></span><span class="bar-list-label truncate" tooltip=${item?.label}>${item?.label}</span></div><span class="bar-list-value">${value}</span></li>`;
	}
	render() {
		this.html`
			<ol class="bar-list" data-direction="column" data-gap="sm" data-tone=${this.toneClass}>
				${this.list('items', this.barRow)}
			</ol>
		`;
	}
}
customElements.define('ui-bar-list', UIBarList);
