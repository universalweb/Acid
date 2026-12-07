/*
 * ui-component-builder-control — one ui-component-builder control as an
 * inspector row: its label beside a drop-down, a text field, a number stepper
 * or a switch that fills the rest of the row. The hint and the reason the
 * control is off fold open under the control, one in as the other goes, so
 * the rows round it move instead of jumping. An off control is disabled. A
 * change emits component-builder-control:change { key, value }.
 * Author: Universal Web
 * Date: 2026-11-21
 */
import 'uwc/field/index.js';
import 'uwc/input/index.js';
import 'uwc/number-stepper/index.js';
import 'uwc/select/index.js';
import 'uwc/switch/index.js';
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { isFiniteNumber, isTrue } from 'uwc/core/utilities.js';
import { wordsValue } from './rows.js';
export class UIComponentBuilderControl extends WebComponent {
	static url = import.meta.url;
	static styles = {
		componentBuilderControl: './control.css',
	};
	static state = {
		id: '',
		key: '',
		label: '',
		// select, text, number or switch.
		control: 'select',
		// A select's values, in order. Its items carry each value's place, and a pick commits the value at that place, so a number stays a number and true stays a boolean.
		values: [],
		items: [],
		value: '',
		// A select's picked place, as its items name it.
		selected: '',
		placeholder: '',
		// A text field's members, when its row's type joins a number or text with null: its words write the member they are. null writes the words.
		accepts: null,
		min: null,
		max: null,
		step: 1,
		// What the control does, shown under it while it is on.
		hint: '',
		// Why the control is off, shown under it in the hint's place.
		reason: '',
		off: false,
		// The reason's words, kept while its note folds away after the control turns back on.
		shownReason: '',
	};
	onConnect() {
		super.onConnect();
		this.observe('reason', this.keepReason);
		this.keepReason();
	}
	keepReason() {
		if (this.state.reason !== '') {
			this.state.shownReason = this.state.reason;
		}
	}
	hintShown() {
		return this.state.off !== true && this.state.hint !== '';
	}
	hintHidden() {
		return !this.hintShown();
	}
	reasonHidden() {
		return this.state.off !== true;
	}
	selectPart() {
		if (this.state.control !== 'select') {
			return '';
		}
		return this.htmlElement`<ui-select
			.state.items=${this.state.items}
			.state.size=${'sm'}
			.state.fullwidth=${true}
			.state.value=${this.state.selected}
			.state.disabled=${this.state.off}
			@select:change=${this.handleSelect}></ui-select>`;
	}
	textPart() {
		if (this.state.control !== 'text') {
			return '';
		}
		return this.htmlElement`<ui-input
			.state.value=${this.textValue}
			.state.placeholder=${this.state.placeholder}
			.state.size=${'sm'}
			.state.disabled=${this.state.off}
			@input:input=${this.handleText}></ui-input>`;
	}
	numberPart() {
		if (this.state.control !== 'number') {
			return '';
		}
		return this.htmlElement`<ui-number-stepper
			.state.value=${this.numberValue}
			.state.min=${this.state.min}
			.state.max=${this.state.max}
			.state.step=${this.state.step}
			.state.size=${'sm'}
			.state.disabled=${this.state.off}
			@number-stepper:change=${this.handleNumber}></ui-number-stepper>`;
	}
	switchPart() {
		if (this.state.control !== 'switch') {
			return '';
		}
		return this.htmlElement`<ui-switch
			.state.checked=${isTrue(this.state.value)}
			.state.size=${'sm'}
			.state.disabled=${this.state.off}
			@switch:change=${this.handleSwitch}></ui-switch>`;
	}
	// The value as words: a number as its digits, and null or nothing as an empty field.
	textValue() {
		return String(this.state.value ?? '');
	}
	// A value that is not a number shows as 0.
	numberValue() {
		return isFiniteNumber(this.state.value) ? this.state.value : 0;
	}
	commit(value) {
		this.emit('component-builder-control:change', {
			key: this.state.key,
			value,
		});
	}
	handleSelect(domEvent) {
		domEvent.stopPropagation();
		const place = Number(domEvent.detail?.data?.value);
		if (Number.isInteger(place) && place >= 0 && place < this.state.values.length) {
			this.commit(this.state.values[place]);
		}
	}
	handleText(domEvent) {
		domEvent.stopPropagation();
		const value = wordsValue(String(domEvent.detail?.data?.value ?? ''), this.state.accepts);
		if (value !== undefined) {
			this.commit(value);
		}
	}
	handleNumber(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value;
		if (isFiniteNumber(value)) {
			this.commit(value);
		}
	}
	handleSwitch(domEvent) {
		domEvent.stopPropagation();
		this.commit(domEvent.detail?.data?.checked === true);
	}
	render() {
		this.html`
			<div class="component-builder-row" ?data-off=${this.state.off}>
				<ui-field class="component-builder-field" .state.label=${this.state.label} .state.inline=${true} .state.size=${'sm'}>
					${this.selectPart}
					${this.textPart}
					${this.numberPart}
					${this.switchPart}
				</ui-field>
				<div class="component-builder-note" data-collapse data-collapse-fade ?data-open=${this.hintShown} ?inert=${this.hintHidden}>
					<div data-collapse-inner>
						<ui-text .state.variant=${'caption'} .state.tone=${'muted'}>${this.state.hint}</ui-text>
					</div>
				</div>
				<div class="component-builder-note" data-note="reason" data-collapse data-collapse-fade ?data-open=${this.state.off} ?inert=${this.reasonHidden}>
					<div data-collapse-inner>
						<ui-text .state.variant=${'caption'} .state.tone=${'warning'}>${this.state.shownReason}</ui-text>
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-component-builder-control', UIComponentBuilderControl);
