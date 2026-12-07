/**
 * <i0-component name="usage-table" tag="ui-usage-table" version="1.1.3">
 *
 * NAME: usage-table
 * TAG: ui-usage-table
 * CATEGORY: base>data>metrics
 * TAGS: usage, breakdown, progress, meter, share, context, quota, storage, budget, capacity
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A table of how a whole is used. Each part is a row with its amount
 * and share, the title area totals them against limit, and a meter
 * fills to the used share.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-usage-table
 *   .state.heading=${this.state.heading}
 *   .state.limit=${this.state.limit}
 *   .state.valueHeading=${this.state.valueHeading}
 *   .state.items=${this.state.parts}
 *   @usage-table:select=${this.handlePart}></ui-usage-table>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // detail.data: { id, item, index, free } — item is your part, null for the free row
 * static state = {
 *   heading: 'Context',
 *   limit: 200000,
 *   valueHeading: 'Tokens',
 *   picked: '',
 *   parts: [
 *     { id: 'system', label: 'System prompt', icon: 'scroll-text', tone: 'info', value: 3100 },
 *     { id: 'tools', label: 'Tool definitions', icon: 'wrench', tone: 'accent', value: 11800 },
 *     { id: 'messages', label: 'Messages', icon: 'messages-square', tone: 'success', value: 30300 },
 *   ],
 * };
 * handlePart(domEvent) {
 *   this.state.picked = domEvent.detail.data.item?.label ?? 'Free space';
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * usage-table:select { id:string|null, item:object|null, index:number, free }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-table
 * ui-progress-bar
 * ui-meter-group
 * ui-ai-usage
 * ui-ai-prompt
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/progress/index.js';
import 'uwc/table/index.js';
import {
	isArray,
	isFunction,
	isObject,
	isSlotFilled,
	isString,
	WebComponent,
} from 'uwc';
import { formatCompactNumber } from 'uwc/core/format/number.js';
import { TONE_CYCLE } from 'uwc/meter-group/index.js';
/*
 * A title-area part that is off takes a slot name ui-table does not have. It is
 * neither painted nor counted as caption content, and it stays mounted, so the
 * bar eases from its last value when it returns.
 */
const CAPTION_SLOT = 'caption';
const UNSLOTTED = 'unslotted';
// The free row's list key. A part keeps the caller's id; this key never leaves the component.
const FREE_KEY = 'usage-table-free';
// A part's amount: a finite number above zero, else 0.
function partValue(item) {
	const value = Number(item?.value);
	if (!Number.isFinite(value) || value <= 0) {
		return 0;
	}
	return value;
}
function limitValue(limit) {
	const value = Number(limit);
	if (!Number.isFinite(value) || value <= 0) {
		return 0;
	}
	return value;
}
// The share text. A part above zero never reads 0%, and one short of the whole never reads 100%.
export function shareText(percent) {
	if (percent <= 0) {
		return '0%';
	}
	if (percent < 0.5) {
		return '<1%';
	}
	if (percent >= 99.5 && percent < 100) {
		return '>99%';
	}
	return `${Math.round(percent)}%`;
}
function percentOf(value, whole) {
	if (whole <= 0) {
		return 0;
	}
	return (value / whole) * 100;
}
function barPercent(percent) {
	return Math.min(100, Math.max(0, percent));
}
/**
 * How much of a whole the parts use: the meter's reading, and the one
 * ui-ai-prompt's usage ring shows.
 * @param {Array<object>} items - The parts. Each counts its value, as a row does.
 * @param {number} limit - The whole. One that is not above zero leaves the share at 0.
 * @returns {{ used: number, limit: number, percent: number }} The parts' total, the whole, and the used share held to 0..100.
 */
export function usageShare(items, limit) {
	const parts = isArray(items) ? items : [];
	let used = 0;
	const count = parts.length;
	for (let index = 0; index < count; index += 1) {
		if (isObject(parts[index])) {
			used += partValue(parts[index]);
		}
	}
	const whole = limitValue(limit);
	return {
		used,
		limit: whole,
		percent: barPercent(percentOf(used, whole)),
	};
}
// A part's tone follows ui-icon, which names the quiet tone muted. A fill reads the tone map in util-surface.css, which names it neutral.
function fillTone(tone) {
	if (tone === 'muted' || tone === 'subtle') {
		return 'neutral';
	}
	return tone;
}
function iconTone(tone) {
	if (tone === 'neutral') {
		return 'muted';
	}
	return tone;
}
function byValueDescending(first, second) {
	return second.value - first.value;
}
function byValueAscending(first, second) {
	return first.value - second.value;
}
/*
 * The share cell when share is bar: a hairline bar at the part's share, then
 * the share text. The bar repeats the text, so it is hidden from assistive
 * technology. ui-table renders it as a renderCell class with the row as item.
 */
export class UIUsageShare extends WebComponent {
	static url = import.meta.url;
	static styles = {
		usageShare: './share.css',
	};
	static state = {
		text: '',
		item: null,
	};
	sharePercent() {
		return this.state.item?.sharePercent ?? 0;
	}
	shareTone() {
		return this.state.item?.fillTone || 'accent';
	}
	render() {
		this.html`
			<span class="usage-share" data-direction="row" data-align="center" data-justify="end" data-gap="sm">
				<ui-progress-bar
					class="usage-share-bar"
					aria-hidden="true"
					.state.value=${this.sharePercent}
					.state.size=${'xs'}
					.state.tone=${this.shareTone}
					.state.showValue=${false}></ui-progress-bar>
				<span class="usage-share-text">${this.state.text}</span>
			</span>
		`;
	}
}
customElements.define('ui-usage-share', UIUsageShare);
export class UIUsageTable extends WebComponent {
	static url = import.meta.url;
	static styles = {
		usageTable: './index.css',
	};
	static state = {
		heading: '',
		// Parts: { id, label, value, icon?, tone? }. value is a number in the unit formatValue prints.
		items: [],
		// The whole the parts fill. 0 measures each share against the sum and hides the bar.
		limit: 0,
		labelHeading: 'Part',
		valueHeading: 'Amount',
		shareHeading: 'Share',
		// text | bar | none
		share: 'text',
		// bar | segments | none
		meter: 'bar',
		meterSize: 'sm',
		tone: 'accent',
		// '' keeps the tone. heat warms the bar as it fills.
		ramp: '',
		// Screen-reader attributes for the meter. An empty label reads "<heading> used".
		meterAria: {},
		showTotal: true,
		// A last row for what limit leaves over. It is never a segment: the empty track is the free share.
		showFree: true,
		freeLabel: 'Free space',
		freeIcon: 'circle-dashed',
		// none keeps the given order. desc and asc order the parts by value. The free row stays last.
		sort: 'none',
		density: 'sm',
		emptyMessage: 'Nothing used yet.',
		// (value) => string. null prints the compact form: 4.5K.
		formatValue: null,
		// Derived by syncColumns and syncUsage.
		columns: [],
		rows: [],
		segments: [],
		segmentMax: 0,
		hasLimit: false,
		totalText: '',
		totalShown: false,
		usedPercent: 0,
		over: false,
		meterName: {},
		// True while the caption slot holds the caller's content.
		callerFilled: false,
	};
	/*
	 * What each row stands for, by row index: the caller's item and its index
	 * in items, or the free row. Rebuilt with the rows.
	 */
	rowSources = [];
	onConnect() {
		super.onConnect();
		this.observe([
			'labelHeading',
			'valueHeading',
			'shareHeading',
			'share',
		], this.syncColumns);
		this.observe([
			'items',
			'limit',
			'heading',
			'meter',
			'tone',
			'meterAria',
			'showTotal',
			'showFree',
			'freeLabel',
			'freeIcon',
			'sort',
			'formatValue',
		], this.syncUsage);
		this.syncColumns();
		this.syncUsage();
	}
	onRendered() {
		this.syncCaller();
	}
	syncCaller() {
		const filled = isSlotFilled(this.refs.caption);
		if (filled !== this.state.callerFilled) {
			this.state.callerFilled = filled;
		}
	}
	formatAmount(value) {
		const format = this.state.formatValue;
		if (isFunction(format)) {
			return String(format(value) ?? '');
		}
		return formatCompactNumber(value);
	}
	meterLabel() {
		const heading = this.state.heading;
		if (isString(heading) && heading !== '') {
			return `${heading} used`;
		}
		return 'Used';
	}
	syncColumns() {
		const columns = [
			{
				key: 'label',
				label: this.state.labelHeading,
				iconKey: 'icon',
				iconToneKey: 'iconTone',
			},
			{
				key: 'amount',
				label: this.state.valueHeading,
				align: 'end',
			},
		];
		const share = this.state.share;
		if (share === 'text' || share === 'bar') {
			columns.push({
				key: 'share',
				label: this.state.shareHeading,
				align: 'end',
				renderCell: share === 'bar' ? UIUsageShare : null,
			});
		}
		this.state.columns = columns;
	}
	// The parts in display order, each with its amount and its index in items.
	readParts() {
		const items = isArray(this.state.items) ? this.state.items : [];
		const parts = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (isObject(item)) {
				parts.push({
					item,
					index,
					value: partValue(item),
				});
			}
		}
		if (this.state.sort === 'desc') {
			parts.sort(byValueDescending);
		} else if (this.state.sort === 'asc') {
			parts.sort(byValueAscending);
		}
		return parts;
	}
	/*
	 * One pass derives everything the template shows, written in one
	 * assignState. rows is a new array every time: ui-table repaints its rows
	 * only for a new array or a new length, and a value tick keeps the length.
	 */
	syncUsage() {
		const parts = this.readParts();
		const partCount = parts.length;
		const reading = usageShare(this.state.items, this.state.limit);
		const used = reading.used;
		const limit = reading.limit;
		const whole = limit > 0 ? limit : used;
		const segmented = this.state.meter === 'segments';
		const rows = [];
		const segments = [];
		const sources = [];
		for (let partIndex = 0; partIndex < partCount; partIndex += 1) {
			const part = parts[partIndex];
			const item = part.item;
			let tone = isString(item.tone) ? item.tone : '';
			if (tone === '' && segmented) {
				tone = TONE_CYCLE[partIndex % TONE_CYCLE.length];
			}
			const percent = percentOf(part.value, whole);
			const row = {
				id: item.id ?? String(part.index),
				label: String(item.label ?? ''),
				icon: isString(item.icon) ? item.icon : '',
				iconTone: iconTone(tone),
				amount: this.formatAmount(part.value),
				share: shareText(percent),
				sharePercent: barPercent(percent),
				fillTone: fillTone(tone) || this.state.tone,
			};
			rows.push(row);
			sources.push({
				id: item.id ?? null,
				item,
				index: part.index,
				free: false,
			});
			segments.push({
				id: row.id,
				label: row.label,
				value: part.value,
				tone: row.fillTone,
				tooltip: `${row.label} · ${row.amount} (${row.share})`,
			});
		}
		const free = limit - used;
		if (this.state.showFree && limit > 0 && free > 0) {
			const percent = percentOf(free, whole);
			rows.push({
				id: FREE_KEY,
				label: String(this.state.freeLabel ?? ''),
				icon: isString(this.state.freeIcon) ? this.state.freeIcon : '',
				iconTone: 'muted',
				amount: this.formatAmount(free),
				share: shareText(percent),
				sharePercent: barPercent(percent),
				fillTone: 'neutral',
			});
			sources.push({
				id: null,
				item: null,
				index: -1,
				free: true,
			});
		}
		const usedText = this.formatAmount(used);
		const aria = isObject(this.state.meterAria) ? this.state.meterAria : {};
		this.rowSources = sources;
		this.assignState({
			rows,
			segments: segmented ? segments : [],
			segmentMax: whole,
			hasLimit: limit > 0,
			totalText: limit > 0 ? `${usedText} of ${this.formatAmount(limit)}` : usedText,
			totalShown: this.state.showTotal !== false && (limit > 0 || used > 0),
			usedPercent: reading.percent,
			over: limit > 0 && used > limit,
			meterName: {
				...aria,
				label: aria.label || this.meterLabel(),
			},
		});
	}
	// The total and the caller's caption content share one group at the end of the title row.
	endSlot() {
		return this.state.totalShown || this.state.callerFilled ? CAPTION_SLOT : UNSLOTTED;
	}
	barSlot() {
		return this.state.meter === 'bar' && this.state.hasLimit ? CAPTION_SLOT : UNSLOTTED;
	}
	segmentsSlot() {
		return this.state.meter === 'segments' && this.state.segments.length > 0 ? CAPTION_SLOT : UNSLOTTED;
	}
	selectRow(source) {
		this.emit('usage-table:select', {
			id: source.id,
			item: source.item,
			index: source.index,
			free: source.free,
		});
	}
	// The table's own row event stops here; the caller hears usage-table:select with its item.
	handleRowClick(domEvent) {
		domEvent.stopPropagation();
		const source = this.rowSources[Number(domEvent.detail?.data?.index)];
		if (source) {
			this.selectRow(source);
		}
	}
	// Segments follow the parts in row order. A second press on a segment clears it: index -1, no item.
	handleSegmentSelect(domEvent) {
		domEvent.stopPropagation();
		const index = Number(domEvent.detail?.data?.index);
		const source = this.rowSources[index];
		if (source) {
			this.selectRow(source);
			return;
		}
		this.selectRow({
			id: null,
			item: null,
			index: -1,
			free: false,
		});
	}
	// The total beside the caption slot; the slot stays in the tree, so a caller's caption still reaches it.
	totalPart() {
		if (!this.state.totalShown) {
			return '';
		}
		return this.htmlElement`<span class="usage-table-total" ?data-over=${this.state.over}>${this.state.totalText}</span>`;
	}
	render() {
		this.html`
			<ui-table
				class="usage-table"
				.state.heading=${this.state.heading}
				.state.density=${this.state.density}
				.state.columns=${this.state.columns}
				.state.items=${this.state.rows}
				.state.emptyMessage=${this.state.emptyMessage}
				@table:row-click=${this.handleRowClick}>
				<span class="usage-table-end" slot=${this.endSlot} data-direction="row" data-wrap data-align="center" data-gap="sm">
					<slot name="caption" #caption @slotchange=${this.syncCaller}></slot>
					${this.totalPart}
				</span>
				<ui-progress-bar
					class="usage-table-bar"
					slot=${this.barSlot}
					data-basis="full"
					.state.value=${this.state.usedPercent}
					.state.size=${this.state.meterSize}
					.state.tone=${this.state.tone}
					.state.ramp=${this.state.ramp}
					.state.showValue=${false}
					.state.aria=${this.state.meterName}></ui-progress-bar>
				<ui-meter-group
					class="usage-table-segments"
					slot=${this.segmentsSlot}
					data-basis="full"
					.state.items=${this.state.segments}
					.state.max=${this.state.segmentMax}
					.state.showLegend=${false}
					.state.aria=${this.state.meterName}
					@meter-group:select=${this.handleSegmentSelect}></ui-meter-group>
			</ui-table>
		`;
	}
}
customElements.define('ui-usage-table', UIUsageTable);
