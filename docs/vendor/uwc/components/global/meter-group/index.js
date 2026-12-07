/**
 * <i0-component name="meter-group" tag="ui-meter-group" version="1.1.9">
 *
 * NAME: meter-group
 * TAG: ui-meter-group
 * VERSION: 1.1.9
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A row of meters that share one track, or one rail each. A segment
 * press selects that item.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-meter-group
 *   .state.items=${this.state.parts}
 *   @meter-group:select=${this.handleSelect}></ui-meter-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // meter-group:select detail.data is id, item, index.
 * // A press writes active on the item. activeIndex is stored and nothing reads it.
 * static state = {
 *   parts: [
 *     {
 *       id: 'used',
 *       label: 'Used',
 *       value: 40,
 *     },
 *     {
 *       id: 'free',
 *       label: 'Free',
 *       value: 60,
 *     },
 *   ],
 *   picked: '',
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * meter-group:select { id:string, item:object, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-usage-table
 * ui-bar-list
 * ui-progress-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-25
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	clamp,
	composeAria,
	hasValue,
	isArray,
	isTrue,
	WebComponent,
} from 'uwc';
const METER_OWNED_ARIA = [
	'valuemin',
	'valuemax',
	'valuenow',
];
function meterItemKey(item, index) {
	return String(item?.id ?? item?.label ?? index);
}
// The tone an item without one takes, by its index. Exported so a table that lists the same items paints them the same.
export const TONE_CYCLE = [
	'accent',
	'success',
	'warning',
	'info',
	'danger',
];
const LABEL_POSITIONS = new Set([
	'top',
	'bottom',
	'start',
	'end',
]);
function numericValue(value) {
	const parsed = Number(value);
	if (!Number.isFinite(parsed)) {
		return 0;
	}
	return parsed;
}
export class UIMeterGroup extends WebComponent {
	static url = import.meta.url;
	static styles = {
		meterGroup: './index.css',
	};
	static state = {
		items: [],
		min: 0,
		max: 100,
		// horizontal | vertical
		orientation: 'horizontal',
		// horizontal | vertical
		labelOrientation: 'horizontal',
		// top | bottom | start | end — legend vs track
		labelPosition: 'bottom',
		// multiple (shared track) | linear (one rail per item)
		variant: 'multiple',
		showLegend: true,
		// Legend mark: icon (when item.icon is set) vs color circle.
		showIcon: false,
		animated: true,
		activeIndex: null,
		aria: {},
		tooltip: '',
	};
	onConnect() {
		this.observe(['items'], this.syncItemDefaults);
		this.observe([
			'showIcon',
			'orientation',
			'labelPosition',
			'labelOrientation',
			'variant',
		], this.retouchLightRows);
		this.syncItemDefaults();
	}
	/*
	 * The bars grow in the first time the group shows, so a group inside a
	 * closed panel or below the fold forces no reflow while the page loads, and
	 * plays when it is seen.
	 */
	onVisible() {
		if (this.state.animated !== false) {
			this.animateIn();
		}
	}
	/* Stamp missing tone once so light rows never need the list index. */
	syncItemDefaults() {
		const items = this.state.items;
		if (!isArray(items)) {
			return;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (!item) {
				continue;
			}
			if (!hasValue(item.tone) || item.tone === '') {
				item.tone = TONE_CYCLE[index % TONE_CYCLE.length];
			}
		}
	}
	range() {
		const minRaw = Number(this.state.min);
		const maxRaw = Number(this.state.max);
		const min = Number.isFinite(minRaw) ? minRaw : 0;
		const max = Number.isFinite(maxRaw) ? maxRaw : 100;
		return {
			min,
			max: max > min ? max : min + 1,
		};
	}
	span() {
		const {
			min,
			max,
		} = this.range();
		return max - min;
	}
	totalValue() {
		const items = this.state.items;
		if (!isArray(items)) {
			return 0;
		}
		let sum = 0;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			sum += numericValue(items[index]?.value);
		}
		return sum;
	}
	itemShare(item) {
		return clamp(numericValue(item?.value) / this.span(), 0, 1);
	}
	itemPercent(item) {
		return Math.round(this.itemShare(item) * 100);
	}
	itemTone(item) {
		if (hasValue(item?.tone) && item.tone !== '') {
			return item.tone;
		}
		return 'accent';
	}
	itemTip(item) {
		if (hasValue(item?.tooltip) && item.tooltip !== '') {
			return item.tooltip;
		}
		const label = item?.label || '';
		return `${label} (${this.itemPercent(item)}%)`;
	}
	orientationFlag() {
		return this.state.orientation === 'vertical' ? 'vertical' : 'horizontal';
	}
	labelOrientationFlag() {
		return this.state.labelOrientation === 'vertical' ? 'vertical' : 'horizontal';
	}
	labelPositionFlag() {
		const raw = this.state.labelPosition;
		if (raw === 'block-start' || raw === 'top') {
			return 'top';
		}
		if (raw === 'block-end' || raw === 'bottom') {
			return 'bottom';
		}
		if (raw === 'left' || raw === 'start') {
			return 'start';
		}
		if (raw === 'right' || raw === 'end') {
			return 'end';
		}
		if (LABEL_POSITIONS.has(raw)) {
			return raw;
		}
		return 'bottom';
	}
	variantFlag() {
		return this.state.variant === 'linear' ? 'linear' : 'multiple';
	}
	/*
	 * The swatch and the icon stay hidden attributes (keep:light): they sit in the
	 * legend and linear row functions, which take no part, and both flip together
	 * on showIcon for the row's own item.
	 */
	swatchHidden(item) {
		return isTrue(this.state.showIcon) && Boolean(item?.icon);
	}
	iconHidden(item) {
		return !(isTrue(this.state.showIcon) && item?.icon);
	}
	hideLegend() {
		if (this.variantFlag() === 'linear') {
			return true;
		}
		return this.state.showLegend === false;
	}
	groupDirection() {
		if (this.variantFlag() === 'linear') {
			return 'column';
		}
		const position = this.labelPositionFlag();
		if (position === 'start' || position === 'end') {
			return 'row';
		}
		return 'column';
	}
	groupAlign() {
		const position = this.labelPositionFlag();
		if (position === 'start' || position === 'end') {
			return 'center';
		}
		return null;
	}
	trackDirection() {
		return this.orientationFlag() === 'vertical' ? 'column' : 'row';
	}
	legendDirection() {
		if (this.labelOrientationFlag() === 'vertical' || this.orientationFlag() === 'vertical') {
			return 'column';
		}
		return 'row';
	}
	legendAlign() {
		return this.legendDirection() === 'column' ? 'start' : 'center';
	}
	legendWrap() {
		return this.legendDirection() !== 'column';
	}
	linearDirection() {
		const position = this.labelPositionFlag();
		if (position === 'top' || position === 'bottom') {
			return 'column';
		}
		return 'row';
	}
	linearAlign() {
		const position = this.labelPositionFlag();
		if (position === 'top' || position === 'bottom') {
			return 'stretch';
		}
		return 'center';
	}
	retouchLightRows() {
		const items = this.state.items;
		if (!isArray(items)) {
			return;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			this.stateBus?.notify(`items.${index}.icon`);
		}
	}
	itemFromTarget(target) {
		const items = this.state.items;
		if (!isArray(items) || !target) {
			return null;
		}
		const needle = target.dataset?.id;
		if (!hasValue(needle) || needle === '') {
			return null;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const entry = items[index];
			if (this.itemId(entry, index) === String(needle)) {
				return entry;
			}
		}
		return null;
	}
	itemId(item, index) {
		if (!item) {
			return String(index);
		}
		if (hasValue(item.id) && item.id !== '') {
			return String(item.id);
		}
		if (hasValue(item.label) && item.label !== '') {
			return String(item.label);
		}
		return String(index);
	}
	// @engram i0://engram/atom/cpxalpik2etgn534xxig5dzkuv — match by id, stamp source
	handleSegmentClick(domEvent, item) {
		const items = this.state.items;
		const resolved = item || this.itemFromTarget(domEvent.currentTarget);
		if (!isArray(items) || !resolved) {
			return;
		}
		const selectedId = this.itemId(resolved, -1);
		const count = items.length;
		let index = -1;
		let source = resolved;
		/*
		 * `resolved` can be a stale row from an earlier render, so the live entry
		 * is located by id rather than trusted from the click.
		 */
		for (let itemIndex = 0; itemIndex < count; itemIndex += 1) {
			const entry = items[itemIndex];
			if (entry && this.itemId(entry, itemIndex) === selectedId) {
				index = itemIndex;
				source = entry;
				break;
			}
		}
		/* A second click on the live segment clears it, rather than re-selecting. */
		const deselect = isTrue(source.active);
		const changedIndexes = [];
		for (let itemIndex = 0; itemIndex < count; itemIndex += 1) {
			const entry = items[itemIndex];
			if (!entry) {
				continue;
			}
			const isActive = !deselect && entry === source;
			if (entry.active !== isActive) {
				entry.active = isActive;
				changedIndexes.push(itemIndex);
			}
		}
		/*
		 * The rows belong to the caller's array, so a deep write never reaches
		 * the state proxy — it traps `state.items = …`, not `items[i].active`.
		 * Notify each flipped index as `items.N.active` so ListSpot's multiPath
		 * drain patches `data-active` on the EXISTING node (transform / fill
		 * can ease). A top-level `items` notify skips same-ref light rows; a
		 * key that folds `active` remounts the row and the CSS never sees a
		 * from-state. Reassigning `state.items` would fight the parent's
		 * carrier binding and lag a click behind.
		 */
		const changedCount = changedIndexes.length;
		for (let notifyIndex = 0; notifyIndex < changedCount; notifyIndex += 1) {
			this.stateBus?.notify(`items.${changedIndexes[notifyIndex]}.active`);
		}
		this.state.activeIndex = deselect ? null : source.id ?? index;
		this.emit('meter-group:select', {
			id: deselect ? null : source.id,
			item: deselect ? null : source,
			index: deselect ? -1 : index,
		});
	}
	/* Light row — share is a plain value from (item, group). */
	segmentRow(item) {
		return this.partial`
			<button type="button" class="meter-group-seg"
				data-tone=${this.itemTone(item)}
				data-id=${item?.id ?? item?.label ?? ''}
				?data-active=${isTrue(item?.active)}
				style=${item?.color ? `background:${item.color};--meter-group-share:${this.itemShare(item)}` : `--meter-group-share:${this.itemShare(item)}`}
				tooltip=${this.itemTip(item)}
				aria-label=${this.itemTip(item)}
				@click=${this.handleSegmentClick}></button>`;
	}
	legendRow(item) {
		return this.partial`
			<button type="button" class="meter-group-leg"
				data-tone=${this.itemTone(item)}
				data-id=${item?.id ?? item?.label ?? ''}
				?data-active=${isTrue(item?.active)}
				tooltip=${this.itemTip(item)}
				@click=${this.handleSegmentClick}>
				<span class="meter-group-swatch" ?hidden=${this.swatchHidden(item)} style=${item?.color ? `background:${item.color}` : ''}></span>
				<ui-icon class="meter-group-icon" ?hidden=${this.iconHidden(item)} .state.name=${item?.icon || ''} .state.size=${'xs'}></ui-icon>
				<span class="meter-group-leg-label">${item?.label || ''}</span>
				<span class="meter-group-leg-detail">${this.itemPercent(item)}%</span>
			</button>`;
	}
	linearRow(item) {
		return this.partial`
			<div class="meter-group-linear"
				data-direction=${this.linearDirection()}
				data-align=${this.linearAlign()}
				data-gap=${'sm'}>
				<span class="meter-group-linear-copy">
					<span class="meter-group-swatch" ?hidden=${this.swatchHidden(item)} style=${item?.color ? `background:${item.color}` : ''}></span>
					<ui-icon class="meter-group-icon" ?hidden=${this.iconHidden(item)} .state.name=${item?.icon || ''} .state.size=${'xs'}></ui-icon>
					<span class="meter-group-leg-label">${item?.label || ''}</span>
					<span class="meter-group-leg-detail">${this.itemPercent(item)}%</span>
				</span>
				<div class="meter-group-track" data-direction=${this.trackDirection()}>
					<button type="button" class="meter-group-seg"
						data-tone=${this.itemTone(item)}
						data-id=${item?.id ?? item?.label ?? ''}
						?data-active=${isTrue(item?.active)}
						style=${item?.color ? `background:${item.color};--meter-group-share:${this.itemShare(item)}` : `--meter-group-share:${this.itemShare(item)}`}
						tooltip=${this.itemTip(item)}
						aria-label=${this.itemTip(item)}
						@click=${this.handleSegmentClick}></button>
				</div>
			</div>`;
	}
	rangeMin() {
		return this.range().min;
	}
	rangeMax() {
		return this.range().max;
	}
	meterNow() {
		const bounds = this.range();
		return Math.round(clamp(this.totalValue(), bounds.min, bounds.max));
	}
	/**
	 * The name defaults to Meter. The value keys stay owned.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		return composeAria({
			label: 'Meter',
			valuemin: this.rangeMin(),
			valuemax: this.rangeMax(),
			valuenow: this.meterNow(),
		}, this.state.aria, METER_OWNED_ARIA);
	}
	bodyMarkup() {
		if (this.variantFlag() === 'linear') {
			return this.htmlElement`
				<div class="meter-group-linear-list">
					${this.list('items', this.linearRow, meterItemKey)}
				</div>
			`;
		}
		return this.htmlElement`
			<div class="meter-group-track" data-direction=${this.trackDirection} tooltip=${this.state.tooltip}>
				${this.list('items', this.segmentRow, meterItemKey)}
			</div>
		`;
	}
	legendPart() {
		if (this.hideLegend()) {
			return '';
		}
		return this.htmlElement`
			<div class="meter-group-legend"
				data-direction=${this.legendDirection}
				data-align=${this.legendAlign}
				?data-wrap=${this.legendWrap}
				data-row-gap=${'sm'}
				data-column-gap=${'md'}>
				${this.list('items', this.legendRow, meterItemKey)}
			</div>
		`;
	}
	render() {
		this.html`
			<div class="meter-group"
				data-orientation=${this.orientationFlag}
				data-labels=${this.labelOrientationFlag}
				data-label-position=${this.labelPositionFlag}
				data-variant=${this.variantFlag}
				data-direction=${this.groupDirection}
				data-align=${this.groupAlign}
				data-gap=${'sm'}
				?data-animated=${this.state.animated !== false}
				?data-show-icon=${this.state.showIcon}
				role="meter"
				aria=${this.ariaAttributes}>
				${this.bodyMarkup}
				${this.legendPart}
			</div>
		`;
	}
}
customElements.define('ui-meter-group', UIMeterGroup);
