/*
	valueControl.js — the one value accessor for a component that holds a value.
	FormControl extends it to join a form. A plain holder extends it alone.
	Author: TM-UWC-i0
	Date: 2026-11-20
*/
import { WebComponent } from '../base.js';
import { isIsoDay } from '../time/format.js';
import {
	isArray,
	isBoolean,
	isFile,
	isFiniteNumber,
	isNumber,
	isString,
	noValue,
} from '../utilities.js';
/**
 * The text of one model. A list joins its entries with a comma.
 * A plain object is empty. This is not el.value.
 * @param {*} value - The model, a FormData, or one entry of either.
 * @returns {string} The text, or empty when the value has none.
 */
export function valueText(value) {
	if (noValue(value)) {
		return '';
	}
	if (isString(value)) {
		return value;
	}
	if (isNumber(value)) {
		return isFiniteNumber(value) ? String(value) : '';
	}
	if (isBoolean(value)) {
		return String(value);
	}
	if (isFile(value)) {
		return value.name;
	}
	if (isArray(value)) {
		return joinText(value);
	}
	if (typeof FormData === 'function' && value instanceof FormData) {
		return joinText(Array.from(value.values()));
	}
	return '';
}
/**
 * Each entry's text, joined with a comma.
 * @param {Array} entries - The entries.
 * @returns {string} The joined text.
 */
function joinText(entries) {
	const parts = [];
	const count = entries.length;
	for (let index = 0; index < count; index += 1) {
		parts.push(valueText(entries[index]));
	}
	return parts.join(',');
}
/**
 * A component that holds a value. el.value is the model: a string, a number,
 * an array, an object or a File list, never a stringified copy. A write is
 * silent: no input or change event. A subclass overrides readValue and
 * writeValue, never its own value accessor. FormControl extends this class
 * to join a form.
 */
export class ValueControl extends WebComponent {
	static state = {
		value: '',
	};
	/**
	 * The model. A multiple control returns its whole set.
	 * @returns {*} The current value.
	 */
	readValue() {
		return this.state.value;
	}
	/**
	 * Replace the model. No input or change event.
	 * @param {*} next - The next value.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.value = next;
	}
	get value() {
		return this.readValue();
	}
	set value(next) {
		this.writeValue(next);
	}
	/**
	 * The native kind of this model. A number model is 'number'.
	 * A subclass overrides this and returns 'number', 'date', or ''.
	 * @returns {string} 'number', 'date', or ''.
	 */
	valueKind() {
		if (isNumber(this.readValue())) {
			return 'number';
		}
		return '';
	}
	/**
	 * The model as text. el.value is left as it is.
	 * @returns {string} The text form of the model.
	 */
	stringValue() {
		return valueText(this.readValue());
	}
	/**
	 * The model as a number. A date kind is UTC midnight in milliseconds.
	 * An empty or unreadable model is NaN.
	 * @returns {number} The number, or NaN.
	 */
	numberValue() {
		const held = this.readValue();
		if (isNumber(held)) {
			return isFiniteNumber(held) ? held : Number.NaN;
		}
		const kind = this.valueKind();
		if (kind === 'number' && isString(held)) {
			const text = held.trim();
			if (text === '') {
				return Number.NaN;
			}
			const parsed = Number(text);
			return isFiniteNumber(parsed) ? parsed : Number.NaN;
		}
		if (kind === 'date' && isIsoDay(held)) {
			return Date.parse(held);
		}
		return Number.NaN;
	}
	/**
	 * The model as text.
	 * @returns {string} stringValue().
	 */
	get valueAsString() {
		return this.stringValue();
	}
	/**
	 * The model as a number, or NaN when it has none.
	 * @returns {number} numberValue().
	 */
	get valueAsNumber() {
		return this.numberValue();
	}
	/**
	 * The model as a Date at UTC midnight, the same instant a native date input gives.
	 * Null unless the kind is date and the model is one real ISO day.
	 * @returns {Date|null} UTC midnight, or null.
	 */
	get valueAsDate() {
		const held = this.readValue();
		if (this.valueKind() !== 'date' || isIsoDay(held) !== true) {
			return null;
		}
		return new Date(held);
	}
}
