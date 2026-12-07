/**
 * <i0-component name="toggle-group" tag="ui-toggle-group" version="2.0.8">
 *
 * NAME: toggle-group
 * TAG: ui-toggle-group
 * VERSION: 2.0.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-toggle-group — a segmented single/multi selector (1H · 24H · 7D
 * …). Binds `items` straight off state via `list()` — items pass
 * through as-is; each <ui-toggle-option> owns its render from its own
 * fields + defaults. The select-all rail is named selectAllText
 * (default All) and the clear rail clearText (default Clear).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-toggle-group
 *   .state.value=${this.state.mode}
 *   .state.items=${this.state.modes}
 *   @toggle-group:change=${this.handleMode}></ui-toggle-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // toggle-group:change detail.data is value, values, source.
 * // Each item is one ui-toggle-option. The group draws the rows.
 * static state = {
 *   mode: 'on',
 *   modes: [
 *     {
 *       value: 'off',
 *       label: 'Off',
 *     },
 *     {
 *       value: 'on',
 *       label: 'On',
 *     },
 *   ],
 * };
 * handleMode(domEvent) {
 *   this.state.mode = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * toggle-group:change { value:string|null, values:array, source:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	clipsInline, FormControl, MovingIndicator, ResizeWatch,
} from 'uwc';
import { activeRowButton } from 'uwc/core/forms/formControl.js';
import { isArray } from 'uwc/core/utilities.js';
import { UIToggleOption } from 'uwc/toggle-option/index.js';
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
const OVERFLOWS = new Set([
	'auto',
	'scroll',
	'wrap',
]);
const SURFACES = new Set([
	'glass',
	'solid',
]);
export class UIToggleGroup extends FormControl {
	static url = import.meta.url;
	static styles = {
		rail: '../../core/dom/rail.css',
		toggleGroup: './index.css',
	};
	static state = {
		items: [],
		values: [],
		multiple: false,
		size: 'md',
		selectAll: false,
		selectAllIcon: {
			name: 'list-checks',
			size: 'sm',
		},
		selectAllText: 'All',
		clearable: false,
		clearIcon: {
			name: 'filter-x',
			size: 'sm',
		},
		clearText: 'Clear',
		overflow: 'auto',
		/*
		 * How the pill moves between options. stretch, the default, moves its
		 * two edges apart: the edge it travels toward leads and the other
		 * catches up, the way the pinch switch's thumb moves. slide moves it as
		 * one box.
		 */
		indicatorMotion: 'stretch',
		// The rail's fill. glass lets the page show through, blurred. solid is the panel colour all the way, for a rail over a picture or a tinted page.
		surface: 'glass',
		// Screen-reader attributes on the group; aria.label names it.
		aria: {},
	};
	indicatorController = null;
	stripObserver = null;
	isActive(value) {
		if (this.state.multiple === true) {
			return isArray(this.state.values) && this.state.values.indexOf(value) !== -1;
		}
		return this.state.value === value;
	}
	onConnect() {
		super.onConnect();
		/*
		 * Selection stays on value and values. Active is paint on the option,
		 * so two groups can share one items array.
		 */
		this.observe([
			'value',
			'values',
			'items',
			'multiple',
			'size',
			'overflow',
		], this.onSelectionChange);
		this.observe([
			'values',
			'multiple',
		], this.syncFormControl);
		this.observe([
			'disabled',
			'formDisabled',
		], this.reapplyRows);
	}
	/**
	 * Single returns the value. Multiple returns the values array.
	 * @returns {*|Array} The model.
	 */
	readValue() {
		if (this.state.multiple === true) {
			const values = this.state.values;
			return isArray(values) ? values : [];
		}
		return this.state.value;
	}
	/**
	 * Silent. A press still emits through handleSelect.
	 * @param {*} next - The next model.
	 * @returns {void}
	 */
	writeValue(next) {
		if (this.state.multiple === true) {
			this.state.values = isArray(next) ? next.slice() : [];
			return;
		}
		if (next === null || next === undefined) {
			this.state.value = '';
			return;
		}
		this.state.value = next;
	}
	/**
	 * The pressed option, or the first option.
	 * @returns {HTMLButtonElement|null} The button a bubble can focus.
	 */
	validityAnchor() {
		return activeRowButton(this, 'ui-toggle-option');
	}
	onMount() {
		super.onMount();
		/*
		 * Same indicator and strip across a retained reconnect. A second
		 * engine and a second observer would watch the nodes the first
		 * ones still own until disconnect nulls them.
		 */
		if (!this.indicatorController) {
			this.indicatorController = MovingIndicator.create(this.refs.indicator, {
				prefix: 'toggle-group-indicator',
			});
		}
		const strip = this.refs.scroll;
		if (strip && !this.stripObserver) {
			this.stripObserver = new ResizeWatch(this, 'onStripResize');
			this.stripObserver.observe(strip);
		}
		this.syncIndicator(true);
		this.syncOverflow();
	}
	onRendered() {
		this.syncOverflow();
	}
	onStripResize() {
		this.syncIndicator(this.indicatorPrimed !== true);
		this.indicatorPrimed = true;
		this.syncOverflow();
	}
	onDisconnect() {
		this.stripObserver?.disconnect();
		this.stripObserver = null;
		this.indicatorPrimed = false;
		this.indicatorController?.destroy();
		this.indicatorController = null;
	}
	onSelectionChange() {
		this.reapplyRows();
		this.syncIndicator();
		this.syncOverflow();
	}
	syncOverflow() {
		const scroller = this.refs.scroll;
		if (!scroller) {
			return;
		}
		const overflowing = this.state.overflow !== 'wrap' && clipsInline(scroller, 1);
		/*
		 * Fade is the class, not a data-* hook. uwc.util-scroll-fade is in the
		 * shadow manifest, so `.scroll-fade-inline` resolves inside this root —
		 * moduleParity.test.js pins that. An attribute would paint nothing.
		 */
		scroller.classList.toggle('scroll-fade-inline', overflowing);
	}
	syncIndicator(skipTransition = false) {
		const controller = this.indicatorController;
		if (!controller) {
			return;
		}
		if (this.state.multiple === true) {
			controller.hide();
			return;
		}
		controller.moveTo(this.selectedOption(), skipTransition);
	}
	/*
	 * The indicator follows the selected value. The option active flag is
	 * paint and is not the selection.
	 */
	selectedOption() {
		const selected = this.state.value;
		return this.findComponent('ui-toggle-option', (option) => {
			return option.state?.value === selected;
		}) ?? null;
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	/*
	 * Paint for one option. The list merges it and does not write the item.
	 * A disabled group, or a disabled fieldset around it, disables every
	 * option, and an item can still disable its own.
	 */
	rowState(item) {
		return {
			active: this.isActive(item?.value),
			disabled: this.controlDisabled() || item?.disabled === true,
		};
	}
	allSelected() {
		const items = this.state.items;
		if (!isArray(items) || items.length === 0) {
			return false;
		}
		const selected = isArray(this.state.values) ? this.state.values : [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (selected.indexOf(items[index]?.value) === -1) {
				return false;
			}
		}
		return true;
	}
	allPressed() {
		return this.allSelected() ? 'true' : 'false';
	}
	allOptionValues() {
		const items = this.state.items;
		const next = [];
		if (!isArray(items)) {
			return next;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			next.push(items[index]?.value);
		}
		return next;
	}
	hideSelectAll() {
		return this.state.multiple !== true || this.state.selectAll !== true;
	}
	hideClearAll() {
		return this.state.multiple !== true || this.state.clearable !== true;
	}
	emitChange(source, clicked) {
		const multi = this.state.multiple === true;
		this.emit('toggle-group:change', {
			value: multi ? clicked : this.state.value,
			values: multi ? this.state.values : [this.state.value],
			source,
		});
	}
	handleSelectAll() {
		if (this.controlDisabled() === true) {
			return;
		}
		if (this.allSelected()) {
			this.state.values = [];
		} else {
			this.state.values = this.allOptionValues();
		}
		this.emitChange('select-all', null);
	}
	handleClearAll() {
		if (this.controlDisabled() === true) {
			return;
		}
		this.state.values = [];
		this.emitChange('clear', null);
	}
	handleSelect(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const value = domEvent.detail?.data?.value;
		if (value === undefined) {
			return;
		}
		if (this.state.multiple === true) {
			const next = new Set(isArray(this.state.values) ? this.state.values : []);
			if (next.has(value)) {
				next.delete(value);
			} else {
				next.add(value);
			}
			this.state.values = Array.from(next);
		} else {
			this.state.value = value;
		}
		this.emitChange('option', value);
	}
	selectAllPart() {
		if (this.hideSelectAll()) {
			return '';
		}
		return this.htmlElement`<button
			class="toggle-group-rail toggle-group-rail-lead"
			type="button"
			?disabled=${this.controlDisabled}
			aria-label=${this.state.selectAllText || 'All'}
			aria-pressed=${this.allPressed}
			?data-active=${this.allSelected}
			@click=${this.handleSelectAll}>
			<ui-icon .state=${this.state.selectAllIcon}></ui-icon>
		</button>`;
	}
	clearAllPart() {
		if (this.hideClearAll()) {
			return '';
		}
		return this.htmlElement`<button
			class="toggle-group-rail toggle-group-rail-trail"
			type="button"
			?disabled=${this.controlDisabled}
			aria-label=${this.state.clearText || 'Clear'}
			@click=${this.handleClearAll}>
			<ui-icon .state=${this.state.clearIcon}></ui-icon>
		</button>`;
	}
	render() {
		this.html`
			<div
				class="rail-shell toggle-group"
				#group
				data-size=${SIZES.has(this.state.size) ? this.state.size : 'md'}
				?data-multiple=${this.state.multiple === true}
				data-overflow=${OVERFLOWS.has(this.state.overflow) ? this.state.overflow : 'auto'}
				data-indicator-motion=${this.state.indicatorMotion === 'slide' ? 'slide' : 'stretch'}
				data-surface=${SURFACES.has(this.state.surface) ? this.state.surface : 'glass'}
				?data-disabled=${this.controlDisabled}
				role="group"
				aria=${this.state.aria}
				@toggle-group:select=${this.handleSelect}>
				${this.selectAllPart}
				<div class="toggle-group-scroll" #scroll>
					<div class="toggle-group-indicator" #indicator></div>
					${this.list('items', UIToggleOption, {
						keyFn: this.optionKey,
						rowState: this.rowState,
					})}
				</div>
				${this.clearAllPart}
			</div>
		`;
	}
	optionKey(item) {
		return item.value;
	}
}
customElements.define('ui-toggle-group', UIToggleGroup);
