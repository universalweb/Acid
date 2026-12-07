/**
 * <i0-component name="filter-bar-item" tag="ui-filter-bar-item" version="1.7.2">
 *
 * NAME: filter-bar-item
 * TAG: ui-filter-bar-item
 * VERSION: 1.7.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-filter-bar-item — one filter-bar descriptor row. Delegates to a
 * shipped control by `type` (search / select / combobox / toggle /
 * date-range / multi-select). Select type mounts ui-menu and prepends
 * an ordinary item { label: allText, value: '' } (default All) so the
 * blank row stays after a pick. An empty allText prepends nothing. The
 * row field stays label.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-filter-bar-item
 *   .state.key=${'status'}
 *   .state.type=${'select'}
 *   .state.label=${'Status'}
 *   .state.options=${this.state.options}
 *   @filter-bar-item:change=${this.handleFilter}></ui-filter-bar-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // filter-bar-item:change detail.data is key, value.
 * // A multi-select value is { values, match }. A range value is { from, to }.
 * static state = {
 *   options: [
 *     {
 *       value: 'open',
 *       label: 'Open',
 *     },
 *     {
 *       value: 'closed',
 *       label: 'Closed',
 *     },
 *   ],
 *   picked: '',
 * };
 * handleFilter(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * filter-bar-item:change { key:string, value:string|object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/combobox/index.js';
import 'uwc/date-input/index.js';
import 'uwc/menu/index.js';
import 'uwc/multi-select/index.js';
import 'uwc/search-input/index.js';
import 'uwc/text/index.js';
import 'uwc/toggle-group/index.js';
import {
	isArray, isMultiValueFilter, isPlainObject, isTrue, selectionMatchMode, WebComponent,
} from 'uwc';
/* Shared empty selection — a fresh [] per render would be a new identity every
   pass and churn the child's state assignment for no reason. */
const EMPTY_VALUES = Object.freeze([]);
/* Panel search reads the row label and the stored value. One array for every render. */
const SELECT_FILTER_FIELDS = Object.freeze([
	'label',
	'value',
]);
export class UIFilterBarItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		filterBarItem: './index.css',
	};
	static state = {
		key: '',
		label: '',
		/* eslint-disable-next-line no-restricted-syntax -- descriptor kind, plan-8 */
		type: 'search',
		options: [],
		value: '',
		placeholder: '',
		size: 'md',
		extra: false,
		/* The filter takes a whole line of the bar. Mirrored to host data-wide. */
		wide: false,
		/*
		 * The control spans the item instead of hugging its words. The bar sets
		 * it for the grid layout, where every filter is a cell. Mirrored to host
		 * data-fill.
		 */
		fill: false,
		/*
		 * The label shows beside the control. ui-filter-toggle-bar sets it, so
		 * each strip says what it filters.
		 */
		showLabel: false,
		/*
		 * `multi-select` only, forwarded to ui-multi-select. auto shows the chips
		 * while they fit on one line and selectedItemsText once they would wrap.
		 * null always shows every chip. A count past the number collapses the
		 * face to selectedItemsText; 0 collapses any pick.
		 */
		maxSelectedLabels: 'auto',
		selectedItemsText: '{0} items selected',
		/*
		 * `toggle` only — ui-toggle-group already supports multi-selection
		 * (`multiple` + `values[]`); this forwards it so a filter can hold several
		 * choices at once instead of replacing the previous one. In multi mode the
		 * descriptor's `value` IS the array. `overflow` forwards onto the group.
		 */
		multiple: false,
		/*
		 * Select all: a multiple toggle strip's lead rail, and a multi-select's
		 * first panel row, which reads Clear all once every option is picked. A
		 * single strip, a select and a combobox have none.
		 */
		selectAll: true,
		/*
		 * The filter's own clear: a multiple toggle strip's trail rail, and the
		 * clear segment at the end of a select, a combobox or a multi-select.
		 */
		clearable: true,
		overflow: 'auto',
		/*
		 * null is the control's own default. A select draws no panel
		 * search. A multi-select draws one. An explicit boolean wins.
		 */
		filterable: null,
		disabled: false,
		allText: 'All',
		/* Select only. True draws ui-menu's native face. */
		native: false,
		/*
		 * Multi-value kinds only. 'any' keeps a row with at least one selected
		 * value, 'all' only a row with every one. matchToggle lets the user pick.
		 */
		match: 'any',
		matchToggle: false,
		matchLabel: 'Match',
		matchAnyText: 'Any',
		matchAllText: 'All',
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'extra',
			'type',
			'wide',
			'fill',
		], this.syncHostFlags, {
			immediate: true,
		});
	}
	/**
	 * Host flags for the row. The observer writes all of them on any change.
	 * @returns {void} Nothing.
	 */
	syncHostFlags() {
		this.toggleAttribute('data-extra', this.state.extra === true);
		this.toggleAttribute('data-wide', this.state.wide === true);
		this.toggleAttribute('data-fill', this.state.fill === true);
		this.dataset.kind = this.state.type || 'search';
	}
	isMultiValue() {
		return isMultiValueFilter(this.state);
	}
	handleValue(domEvent) {
		const data = domEvent.detail?.data;
		/* Multi mode reports the whole active set, with the match mode beside it. */
		if (this.isMultiValue()) {
			this.emitSelection(this.resolveMultiValue(data), this.state.match);
			return;
		}
		this.emit('filter-bar-item:change', {
			key: this.state.key,
			value: data?.value ?? '',
		});
	}
	resolveMultiValue(data) {
		return isArray(data?.values) ? data.values : EMPTY_VALUES;
	}
	emitSelection(values, match) {
		this.emit('filter-bar-item:change', {
			key: this.state.key,
			value: {
				values,
				match: selectionMatchMode(match),
			},
		});
	}
	// The Any/All toggle keeps the selection and changes only the mode.
	handleMatch(domEvent) {
		this.emitSelection(this.multiSelectValues(), domEvent.detail?.data?.value);
	}
	handleFrom(domEvent) {
		this.emitRange('from', domEvent.detail?.data?.value ?? '');
	}
	handleTo(domEvent) {
		this.emitRange('to', domEvent.detail?.data?.value ?? '');
	}
	emitRange(side, next) {
		const current = this.state.value;
		const range = {
			from: '',
			to: '',
		};
		if (isPlainObject(current)) {
			range.from = current.from || '';
			range.to = current.to || '';
		}
		if (side === 'from') {
			range.from = next;
		} else {
			range.to = next;
		}
		this.emit('filter-bar-item:change', {
			key: this.state.key,
			value: range,
		});
	}
	rangeFrom() {
		const current = this.state.value;
		if (isPlainObject(current)) {
			return current.from || '';
		}
		return '';
	}
	rangeTo() {
		const current = this.state.value;
		if (isPlainObject(current)) {
			return current.to || '';
		}
		return '';
	}
	renderControl() {
		const kind = this.state.type;
		if (kind === 'select') {
			return this.renderSelect();
		}
		if (kind === 'combobox') {
			return this.renderCombobox();
		}
		if (kind === 'toggle') {
			return this.renderToggle();
		}
		if (kind === 'date-range') {
			return this.renderDateRange();
		}
		if (kind === 'multi-select') {
			return this.renderMultiSelect();
		}
		return this.renderSearch();
	}
	renderSearch() {
		return this.htmlElement`
			<ui-search-input
				.state.value=${this.state.value || ''}
				.state.placeholder=${this.state.placeholder || this.state.label || ''}
				.state.size=${this.state.size || 'md'}
				.state.debounce=${0}
				.state.disabled=${isTrue(this.state.disabled)}
				@search-input:input=${this.handleValue}></ui-search-input>
		`;
	}
	/*
	 * The blank row is an ordinary item. The array is cached on the
	 * options identity and the label, so a re-render does not hand the
	 * select a new array. An empty label prepends nothing.
	 */
	selectItems() {
		const options = isArray(this.state.options) ? this.state.options : EMPTY_VALUES;
		const label = this.state.allText || '';
		if (!label) {
			return options;
		}
		if (this.selectItemsSource === options && this.selectItemsText === label && this.selectItemsCache) {
			return this.selectItemsCache;
		}
		const rows = [
			{
				label,
				value: '',
			},
		];
		const count = options.length;
		for (let index = 0; index < count; index += 1) {
			rows.push(options[index]);
		}
		this.selectItemsSource = options;
		this.selectItemsText = label;
		this.selectItemsCache = rows;
		return rows;
	}
	renderSelect() {
		return this.htmlElement`
			<ui-menu
				.state.selection=${'single'}
				.state.feature=${'filter-select'}
				.state.items=${this.selectItems}
				.state.value=${this.state.value || ''}
				.state.text=${this.state.label || ''}
				.state.placeholder=${this.state.placeholder || this.state.label || ''}
				.state.size=${this.state.size || 'md'}
				.state.disabled=${isTrue(this.state.disabled)}
				.state.native=${this.state.native === true}
				.state.fullwidth=${this.state.fill === true}
				.state.showClear=${this.state.clearable === true}
				.state.filter=${this.state.filterable === true}
				.state.filterFields=${SELECT_FILTER_FIELDS}
				@filter-select:change=${this.handleValue}></ui-menu>
		`;
	}
	renderCombobox() {
		return this.htmlElement`
			<ui-combobox
				.state.items=${this.state.options}
				.state.value=${this.state.value || ''}
				.state.placeholder=${this.state.placeholder || this.state.label || ''}
				.state.showClear=${this.state.clearable === true}
				.state.disabled=${isTrue(this.state.disabled)}
				@combobox:change=${this.handleValue}></ui-combobox>
		`;
	}
	renderToggle() {
		return this.htmlElement`
			<ui-toggle-group
				.state.items=${this.state.options}
				.state.multiple=${this.state.multiple === true}
				.state.values=${this.toggleValues()}
				.state.value=${this.toggleValue()}
				.state.size=${this.state.size || 'md'}
				.state.selectAll=${this.state.selectAll === true}
				.state.clearable=${this.state.clearable === true}
				.state.overflow=${this.state.overflow || 'auto'}
				.state.disabled=${isTrue(this.state.disabled)}
				.state.aria.label=${this.state.label || ''}
				@toggle-group:change=${this.handleValue}></ui-toggle-group>
		`;
	}
	/* Multi mode drives `values[]`; single mode drives `value`. Each returns the
	   empty shape for the other so a mode flip cannot carry stale selection. */
	toggleValues() {
		if (this.state.multiple !== true) {
			return EMPTY_VALUES;
		}
		return isArray(this.state.value) ? this.state.value : EMPTY_VALUES;
	}
	toggleValue() {
		if (this.state.multiple === true) {
			return '';
		}
		return this.state.value || '';
	}
	multiSelectValues() {
		return isArray(this.state.value) ? this.state.value : EMPTY_VALUES;
	}
	renderMultiSelect() {
		return this.htmlElement`
			<ui-multi-select
				.state.items=${this.state.options}
				.state.values=${this.multiSelectValues()}
				.state.filter=${this.state.filterable !== false}
				.state.placeholder=${this.state.placeholder || this.state.label || ''}
				.state.maxSelectedLabels=${this.state.maxSelectedLabels}
				.state.selectedItemsText=${this.state.selectedItemsText}
				.state.showToggleAll=${this.state.selectAll === true}
				.state.showClear=${this.state.clearable === true}
				.state.disabled=${isTrue(this.state.disabled)}
				@multi-select:change=${this.handleValue}></ui-multi-select>
		`;
	}
	showsMatchToggle() {
		return this.isMultiValue() && this.state.matchToggle === true;
	}
	showsLabel() {
		return this.state.showLabel === true && Boolean(this.state.label);
	}
	// A row only when a label or the match toggle sits beside the control; otherwise the control keeps its own layout.
	itemDirection() {
		return this.showsLabel() || this.showsMatchToggle() ? 'row' : null;
	}
	renderLabel() {
		if (!this.showsLabel()) {
			return '';
		}
		return this.htmlElement`
			<ui-text
				class="filter-bar-item-label"
				.state.variant=${'overline'}
				.state.tone=${'muted'}
				.state.text=${this.state.label}></ui-text>
		`;
	}
	/* Cached on the two words, so a re-render hands the toggle the same array. */
	matchItems() {
		const anyText = this.state.matchAnyText || 'Any';
		const allText = this.state.matchAllText || 'All';
		if (this.matchItemsCache && this.matchItemsAny === anyText && this.matchItemsAll === allText) {
			return this.matchItemsCache;
		}
		this.matchItemsAny = anyText;
		this.matchItemsAll = allText;
		this.matchItemsCache = [
			{
				label: anyText,
				value: 'any',
			},
			{
				label: allText,
				value: 'all',
			},
		];
		return this.matchItemsCache;
	}
	renderMatchToggle() {
		if (!this.showsMatchToggle()) {
			return '';
		}
		return this.htmlElement`
			<ui-toggle-group
				class="filter-bar-item-match"
				.state.items=${this.matchItems}
				.state.value=${selectionMatchMode(this.state.match)}
				.state.size=${this.state.size || 'md'}
				.state.disabled=${isTrue(this.state.disabled)}
				.state.aria.label=${this.state.matchLabel || 'Match'}
				@toggle-group:change=${this.handleMatch}></ui-toggle-group>
		`;
	}
	renderDateRange() {
		return this.htmlElement`
			<div class="filter-bar-item-range" data-direction="row" data-align="center" data-gap="xs">
				<ui-date-input
					.state.value=${this.rangeFrom}
					.state.size=${this.state.size || 'md'}
					.state.disabled=${isTrue(this.state.disabled)}
					@date-input:change=${this.handleFrom}></ui-date-input>
				<ui-date-input
					.state.value=${this.rangeTo}
					.state.size=${this.state.size || 'md'}
					.state.disabled=${isTrue(this.state.disabled)}
					@date-input:change=${this.handleTo}></ui-date-input>
			</div>
		`;
	}
	render() {
		this.html`
			<div class="filter-bar-item" data-kind=${this.state.type} data-direction=${this.itemDirection} data-align="center" data-gap="xs">
				${this.renderLabel}
				${this.renderControl}
				${this.renderMatchToggle}
			</div>
		`;
	}
}
customElements.define('ui-filter-bar-item', UIFilterBarItem);
