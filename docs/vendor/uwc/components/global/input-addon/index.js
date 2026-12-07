/**
 * <i0-component name="input-addon" tag="ui-input-addon" version="1.1.2">
 *
 * NAME: input-addon
 * TAG: ui-input-addon
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-input-addon — One side of an input group: fixed words, an icon, or
 * a menu that picks what the field means, such as a currency. With
 * items it is a menu that picks one value or a set; with none it is the
 * words and the icon, so one addon swaps between the two by its state
 * alone. It pads itself in every face, its menu fills the group's
 * height with no corner or frost of its own, and a pick never changes
 * its width.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-input-group>
 *   <ui-input
 *     .state.value=${this.state.amount}
 *     .state.placeholder=${'0.00'}
 *     .state.inputmode=${'decimal'}
 *     .state.aria.label=${'Amount'}
 *     @input:input=${this.handleAmount}></ui-input>
 *   <ui-input-addon slot="trailing"
 *     .state.items=${this.state.currencies}
 *     .state.value=${this.state.currency}
 *     .state.aria.label=${'Currency'}
 *     @input-addon:change=${this.handleCurrency}></ui-input-addon>
 * </ui-input-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // input:input detail.data is value. input-addon:change detail.data is { value, item }.
 * static state = {
 *   amount: '',
 *   currency: 'usd',
 *   currencies: [
 *     {
 *       label: 'USD',
 *       value: 'usd',
 *       icon: 'dollar-sign',
 *     },
 *     {
 *       label: 'EUR',
 *       value: 'eur',
 *       icon: 'euro',
 *     },
 *   ],
 * };
 * handleAmount(domEvent) {
 *   this.state.amount = domEvent.detail.data.value;
 * }
 * handleCurrency(domEvent) {
 *   this.state.currency = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * input-addon:change { value:string, item:object, values:string[], items:object[] }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-input-group
 * ui-menu
 * ui-input
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/menu/index.js';
import { FormControl, isArray } from 'uwc';
/*
	One addon of a ui-input-group: words, an icon, or a menu. With items it is
	a ui-menu, a single pick or a set, whose events carry the input-addon
	prefix, so the parent hears input-addon:change once and no menu:* event
	leaves the addon. iconFace draws that menu as its icon. Without items it is
	the words and the icon. The addon pads itself in every face, so the group
	drops its cell padding for it, and the group's --menu-trigger-hit sets the
	menu's height to the field's. A named addon is a form control: its pick, or
	one entry per value of its set, is submitted under its name, and the group
	reads the same entries for its parameters.
*/
export class UIInputAddon extends FormControl {
	static url = import.meta.url;
	static styles = {
		inputAddon: './index.css',
	};
	static state = {
		text: '',
		icon: '',
		items: [],
		value: '',
		// single picks one value; multiple toggles a set of values.
		selection: 'single',
		// The set a multiple addon holds.
		values: [],
		// The menu is drawn as its icon, with the pick count on a badge for a set.
		iconFace: false,
		placeholder: 'Select…',
		disabled: false,
		aria: {
			label: '',
		},
	};
	onConnect() {
		super.onConnect();
		this.observe('values', this.syncFormControl);
	}
	isMultiple() {
		return this.state.selection === 'multiple';
	}
	readValue() {
		return this.isMultiple() ? this.state.values : this.state.value;
	}
	writeValue(next) {
		if (this.isMultiple()) {
			this.state.values = isArray(next) ? next.slice() : [];
			return;
		}
		this.state.value = next ?? '';
	}
	// The menu writes its own pick on a change; keeping this one in step means a re-render never puts the old pick back.
	handleChange(domEvent) {
		const data = domEvent.detail.data;
		if (this.isMultiple()) {
			this.state.values = isArray(data.values) ? data.values.slice() : [];
			return;
		}
		this.state.value = data.value;
	}
	// A leading menu opens from its start edge, a trailing one from its end, so the panel stays over the field.
	menuAlign() {
		if (this.slot === 'leading') {
			return 'start';
		}
		return 'end';
	}
	/*
		The menu's keys are read through these refs, each in its own binding, so
		a pick or a new placeholder patches the menu and never builds it again.
	*/
	menuItems() {
		return this.state.items;
	}
	menuValue() {
		return this.state.value;
	}
	menuValues() {
		return this.state.values;
	}
	menuSelection() {
		return this.isMultiple() ? 'multiple' : 'single';
	}
	menuIconFace() {
		return this.state.iconFace === true;
	}
	menuIcon() {
		return this.state.icon;
	}
	menuPlaceholder() {
		return this.state.placeholder;
	}
	menuDisabled() {
		return this.state.disabled;
	}
	menuAria() {
		return this.state.aria;
	}
	menuFace() {
		if (this.state.items.length === 0) {
			return '';
		}
		return this.htmlElement`
			<ui-menu class="input-addon-menu"
				?data-icon-face=${this.menuIconFace}
				.state.feature=${'input-addon'}
				.state.selection=${this.menuSelection}
				.state.iconFace=${this.menuIconFace}
				.state.icon=${this.menuIcon}
				.state.variant=${'text'}
				.state.sizing=${'fixed'}
				.state.align=${this.menuAlign}
				.state.items=${this.menuItems}
				.state.value=${this.menuValue}
				.state.values=${this.menuValues}
				.state.placeholder=${this.menuPlaceholder}
				.state.disabled=${this.menuDisabled}
				.state.aria=${this.menuAria}
				@input-addon:change=${this.handleChange}></ui-menu>
		`;
	}
	wordsFace() {
		if (this.state.items.length > 0) {
			return '';
		}
		return this.htmlElement`
			<span class="input-addon-words" data-direction="row" data-align="center" data-gap="xs">
				${this.iconPart}
				${this.textPart}
			</span>
		`;
	}
	// The glyph is in the DOM only while the addon has an icon.
	iconPart() {
		if (this.state.icon === '') {
			return '';
		}
		return this.htmlElement`<ui-icon class="input-addon-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
	// The words are in the DOM only while the addon has text.
	textPart() {
		if (this.state.text === '') {
			return '';
		}
		return this.htmlElement`<span class="input-addon-text">${this.state.text}</span>`;
	}
	render() {
		this.html`${this.menuFace}${this.wordsFace}`;
	}
}
customElements.define('ui-input-addon', UIInputAddon);
