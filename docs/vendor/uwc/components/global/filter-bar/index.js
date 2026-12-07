/**
 * <i0-component name="filter-bar" tag="ui-filter-bar" version="2.2.6">
 *
 * NAME: filter-bar
 * TAG: ui-filter-bar
 * VERSION: 2.2.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-filter-bar — A bar of filter controls that narrows a list to what
 * matches. It is a composition shell that turns descriptor filters into
 * a composite criteria object for ui-collection.filterArg. Layout +
 * composite state only. Each descriptor mounts a shipped control.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-filter-bar
 *   .state.filters=${this.state.filters}
 *   @filter-bar:change=${this.handleFilters}></ui-filter-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // filter-bar:change detail.data is value, the criteria keyed by each filter.
 * static state = {
 *   filters: [
 *     {
 *       key: 'q',
 *       type: 'search',
 *       label: 'Search',
 *     },
 *     {
 *       key: 'tags',
 *       type: 'multi-select',
 *       label: 'Tags',
 *       options: [
 *         {
 *           value: 'layout',
 *           label: 'Layout',
 *         },
 *         {
 *           value: 'forms',
 *           label: 'Forms',
 *         },
 *       ],
 *       value: [],
 *       matchToggle: true,
 *     },
 *   ],
 *   value: {},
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
 * ui-filter-grid
 * ui-filter-toggle-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import {
	FormControl, hasValue, isArray, isMultiValueFilter, isPlainObject, isString, selectionMatchMode,
} from 'uwc';
import { parseJson } from 'uwc/core/ai/transports/jsonRpcChannel.js';
import { UIFilterBarItem } from 'uwc/filter-bar-item/index.js';
export class UIFilterBar extends FormControl {
	static url = import.meta.url;
	static styles = {
		filterBar: './index.css',
	};
	static state = {
		filters: [],
		// The criteria the bar starts from, copied on every connect. el.value reads and writes the live criteria.
		value: {},
		collapsible: false,
		size: 'md',
		/*
		 * Defaults for every multi-value filter. A descriptor that sets one
		 * keeps its own. selectAll draws Select all: a toggle strip's lead
		 * rail, and a multi-select's first panel row, which reads Clear all
		 * once every option is picked. clearable draws the filter's own clear:
		 * the strip's trail rail, and the multi-select's clear segment.
		 */
		selectAll: true,
		clearable: true,
		// A Clear all button ends the bar and empties every filter in one change.
		clearAll: true,
		clearAllText: 'Clear all',
		// Runtime. True while any filter holds a value; Clear all is disabled until then.
		filtered: false,
	};
	onConnect() {
		// FormControl's connect records the reset snapshot and publishes the value, so the seed comes first.
		const seed = this.state.value;
		this.liveValue = isPlainObject(seed) ? {
			...seed,
		} : {};
		super.onConnect();
		this.on('filter-bar-item:change', this.handleItemChange);
		this.observe([
			'filters',
			'size',
			'collapsible',
			'selectAll',
			'clearable',
			'disabled',
			'formDisabled',
		], this.syncFilterFlags);
		this.syncFilterFlags();
	}
	syncHostFlags() {
		this.toggleAttribute('data-collapsible', this.state.collapsible === true);
	}
	reapplyRows() {
		this.list('filters')?.reapplyRowState();
	}
	/*
	 * extra and size are the bar's paint. value stays on the filter item
	 * because it is that field's own data. selectAll and clearable are the
	 * bar's defaults, so a descriptor's own key wins. A disabled bar, or a
	 * disabled fieldset around it, disables every filter, and a descriptor
	 * can still disable its own. A subclass adds its own row defaults here;
	 * they win over the descriptor's keys.
	 */
	rowState(item, index) {
		return {
			extra: index > 0,
			size: this.state.size || 'md',
			selectAll: item.selectAll ?? this.state.selectAll,
			clearable: item.clearable ?? this.state.clearable,
			disabled: this.controlDisabled() || item.disabled === true,
		};
	}
	/* A filter as its row sees it: the row state over the descriptor. */
	rowFilter(item, index) {
		return {
			...item,
			...this.rowState(item, index),
		};
	}
	/*
	 * The layout vocabulary lays the bar out as one wrapping row.
	 * ui-filter-grid overrides these four to lay it out as a grid.
	 */
	rowDirection() {
		return 'row';
	}
	rowAlign() {
		return 'center';
	}
	isFlow() {
		return true;
	}
	isGrid() {
		return false;
	}
	rowStyle() {
		return '';
	}
	rowGap() {
		if (this.showsLabels()) {
			return 'md';
		}
		return 'xs';
	}
	/* A filter that shows its label beside its control needs the wider gap, or the next label runs into it. */
	showsLabels() {
		const series = this.state.filters;
		if (!isArray(series)) {
			return false;
		}
		const count = series.length;
		for (let index = 0; index < count; index += 1) {
			if (series[index]?.showLabel === true) {
				return true;
			}
		}
		return false;
	}
	/*
	 * The live value is a plain field, so filtered mirrors it into state where
	 * it changes, Clear all's disabled binding follows a pick, and the form
	 * value is published again.
	 */
	syncFilterFlags() {
		this.writeLiveValues();
		this.state.filtered = this.hasFilterValue();
		this.syncHostFlags();
		this.reapplyRows();
		this.syncFormControl();
	}
	writeLiveValues() {
		const series = this.state.filters;
		if (!isArray(series)) {
			return;
		}
		const count = series.length;
		for (let index = 0; index < count; index += 1) {
			const item = series[index];
			if (!item || !isPlainObject(item)) {
				continue;
			}
			const current = this.liveValue[item.key];
			if (current === undefined) {
				continue;
			}
			if (isMultiValueFilter(this.rowFilter(item, index))) {
				this.writeSelection(item, current);
				continue;
			}
			if (item.value !== current) {
				item.value = current;
			}
		}
	}
	/*
	 * A multi-value criterion is { values, match }. The descriptor keeps them
	 * apart: its control reads value as the selected array.
	 */
	writeSelection(item, criterion) {
		if (!isPlainObject(criterion)) {
			return;
		}
		const values = isArray(criterion.values) ? criterion.values : [];
		if (item.value !== values) {
			item.value = values;
		}
		const match = selectionMatchMode(criterion.match);
		if (item.match !== match) {
			item.match = match;
		}
	}
	emitValue() {
		this.emit('filter-bar:change', {
			value: {
				...this.liveValue,
			},
		});
	}
	writeKey(key, value) {
		this.liveValue = {
			...this.liveValue,
			[key]: value,
		};
		this.syncFilterFlags();
		this.emitValue();
	}
	handleItemChange(domEvent) {
		const data = domEvent.detail?.data;
		if (!data || !data.key) {
			return;
		}
		this.writeKey(data.key, data.value);
	}
	/**
	 * Whether any filter holds a value Clear all would empty. writeLiveValues
	 * has already copied the live value onto each descriptor.
	 * @returns {boolean} True while text, a pick, a set or a range end is set.
	 */
	hasFilterValue() {
		const series = this.state.filters;
		if (!isArray(series)) {
			return false;
		}
		const count = series.length;
		for (let index = 0; index < count; index += 1) {
			const item = series[index];
			if (isPlainObject(item) && holdsFilterValue(item.value)) {
				return true;
			}
		}
		return false;
	}
	/**
	 * A filter's criterion in the shape its kind reports: { values, match } for
	 * a multi-value kind, { from, to } for a date range, or the text.
	 * @param {object} item - Filter descriptor.
	 * @param {number} index - Its place in the bar.
	 * @param {*} [value] - The filter's value. Left out, the criterion is empty.
	 * @returns {string|object} The criterion.
	 */
	criterionOf(item, index, value) {
		const row = this.rowFilter(item, index);
		if (isMultiValueFilter(row)) {
			return {
				values: isArray(value) ? value : [],
				match: selectionMatchMode(item.match),
			};
		}
		if (row.type === 'date-range') {
			return {
				from: value?.from || '',
				to: value?.to || '',
			};
		}
		return value ?? '';
	}
	/**
	 * A filter's empty value: no picks with its match mode kept, a range
	 * with no ends, or ''.
	 * @param {object} item - Filter descriptor.
	 * @param {number} index - Its place in the bar.
	 * @returns {string|object} The value that shows the whole list.
	 */
	emptyValue(item, index) {
		return this.criterionOf(item, index);
	}
	/**
	 * Every filter's criterion, keyed by filter.
	 * @param {boolean} withValues - True reads each descriptor's value. False gives every filter's empty value.
	 * @returns {object} The criteria.
	 */
	descriptorCriteria(withValues) {
		const criteria = {};
		const series = this.state.filters;
		if (!isArray(series)) {
			return criteria;
		}
		const count = series.length;
		for (let index = 0; index < count; index += 1) {
			const item = series[index];
			if (isPlainObject(item) && item.key) {
				criteria[item.key] = this.criterionOf(item, index, withValues === true ? item.value : undefined);
			}
		}
		return criteria;
	}
	/**
	 * Empty every filter and report the criteria once.
	 * @returns {void}
	 */
	clearFilters() {
		if (!isArray(this.state.filters)) {
			return;
		}
		this.liveValue = {
			...this.liveValue,
			...this.descriptorCriteria(false),
		};
		this.syncFilterFlags();
		this.emitValue();
	}
	/**
	 * The criteria the controls show, keyed by filter: each live criterion, and
	 * the descriptor's own value for a filter that has not changed.
	 * @returns {object} The criteria.
	 */
	readValue() {
		return {
			...this.descriptorCriteria(true),
			...this.liveValue,
		};
	}
	/**
	 * Replace the criteria from code, a form reset or a restore. A filter the
	 * criteria leave out goes empty. No filter-bar:change.
	 * @param {object|null} next - Criteria keyed by filter.
	 * @returns {void}
	 */
	writeValue(next) {
		this.liveValue = {
			...this.descriptorCriteria(false),
			...(isPlainObject(next) ? next : {}),
		};
		this.syncFilterFlags();
	}
	/**
	 * Any filter holds a value Clear all would empty.
	 * @returns {boolean} Whether the bar narrows the list.
	 */
	isFilled() {
		return this.hasFilterValue();
	}
	/**
	 * The criteria as JSON. One text is the reset snapshot, the browser's
	 * restore state and the submission, so a reset always writes fresh objects.
	 * @returns {string} The criteria text.
	 */
	formState() {
		return JSON.stringify(this.readValue());
	}
	/**
	 * The criteria's JSON under the bar's name. Nothing while no filter holds a value.
	 * @returns {string|null} The submission value.
	 */
	formValue() {
		if (this.isFilled() !== true) {
			return null;
		}
		return this.formState();
	}
	/**
	 * Write back the reset snapshot or the browser's restore, both the
	 * criteria's JSON. No filter-bar:change.
	 * @param {string|null} state - The criteria text.
	 * @returns {void}
	 */
	restoreFormState(state) {
		this.writeValue(isString(state) ? parseJson(state, 'ui-filter-bar') : null);
	}
	handleClearAll() {
		this.clearFilters();
	}
	// Clear all waits for a filter that holds a value, and stays off while the bar is disabled.
	clearAllDisabled() {
		return this.state.filtered !== true || this.controlDisabled();
	}
	clearAllControl() {
		if (this.state.clearAll !== true) {
			return '';
		}
		return this.htmlElement`
			<ui-button class="fb-clear-all"
				.state.text=${this.state.clearAllText}
				.state.leadicon=${'filter-x'}
				.state.variant=${'ghost'}
				.state.tone=${'muted'}
				.state.size=${this.state.size || 'md'}
				.state.disabled=${this.clearAllDisabled}
				@button:click=${this.handleClearAll}></ui-button>
		`;
	}
	handleMore() {
		this.toggleAttribute('data-more', !this.hasAttribute('data-more'));
	}
	// The More button is in the DOM only while the bar is collapsible. The sheet still hides it above the container width.
	moreControl() {
		if (this.state.collapsible !== true) {
			return '';
		}
		return this.htmlElement`
			<div class="fb-more">
				<ui-button
					.state.text=${'More'}
					.state.variant=${'ghost'}
					.state.size=${'sm'}
					@button:click=${this.handleMore}></ui-button>
			</div>
		`;
	}
	filterKey(item) {
		return item.key;
	}
	render() {
		this.html`
			<div class="fb-row" data-direction=${this.rowDirection} ?data-wrap=${this.isFlow} data-align=${this.rowAlign} ?data-grid=${this.isGrid} data-gap=${this.rowGap} style=${this.rowStyle}>
				${this.list('filters', UIFilterBarItem, {
					keyFn: this.filterKey,
					rowState: this.rowState,
				})}
				${this.moreControl}
				${this.clearAllControl}
			</div>
		`;
	}
}
/*
 * Whether a descriptor value narrows the list: text, a pick, a picked set, or
 * either end of a range.
 */
function holdsFilterValue(value) {
	if (isArray(value)) {
		return value.length > 0;
	}
	if (isPlainObject(value)) {
		return Boolean(value.from || value.to);
	}
	return value !== '' && hasValue(value);
}
customElements.define('ui-filter-bar', UIFilterBar);
