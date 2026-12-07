/*
	checkableControl.js — one boolean flag for a form control.
	checkedKey names it. Checkbox and toggle are the two policies.
	Author: TM-UWC-i0
	Date: 2026-10-05
*/
import {
	hasAnyKey, isArray, isPlainObject, isTrue, noValue,
} from '../utilities.js';
import {
	firstResetGeneration, FormControl, mergeObserved, stateDefaultOf,
} from './formControl.js';
/*
 * A missing token submits "on". utilities isEmpty trims strings and treats
 * nullish as present, so it cannot decide this.
 */
function emptySubmissionToken(token) {
	if (noValue(token) || token === '') {
		return true;
	}
	if (isArray(token)) {
		return token.length === 0;
	}
	if (isPlainObject(token)) {
		return hasAnyKey(token) === false;
	}
	return false;
}
/**
 * Submission follows one flag. The token stays state.value.
 * A second copy of this mechanic on a control is the thing this class replaces.
 */
export class CheckableControl extends FormControl {
	static checkedKey = 'checked';
	/**
	 * The form attributes, plus this class's flag attribute.
	 * `this` is the subclass, so checkedKey is pressed or selected when that class says so.
	 * @returns {string[]} The observed attribute names.
	 */
	static get observedAttributes() {
		return mergeObserved(super.observedAttributes, [this.checkedKey]);
	}
	/**
	 * Both the submission and the reset snapshot read the same key.
	 * @returns {boolean} Whether the flag is set.
	 */
	flagOn() {
		return isTrue(this.state[this.constructor.checkedKey]);
	}
	/**
	 * Reflected keys and the value default, then this flag when its attribute is set
	 * and the flag still holds the class default.
	 * @returns {void}
	 */
	seedFormAttributes() {
		super.seedFormAttributes();
		if (firstResetGeneration(this) !== true) {
			return;
		}
		const flagKey = this.constructor.checkedKey;
		if (this.hasAttribute(flagKey) !== true) {
			return;
		}
		const declared = stateDefaultOf(this, flagKey);
		if (!declared || this.state[flagKey] !== declared.value) {
			return;
		}
		this.state[flagKey] = true;
	}
	/**
	 * Value is the token and follows the attribute on every change.
	 * The flag attribute is the default, and it applies only after the seed.
	 * @param {string} attributeName - The attribute that changed.
	 * @returns {void}
	 */
	applyFormAttribute(attributeName) {
		if (attributeName === 'value') {
			/* A removed value attribute puts the class token back, as a native checkbox reads on. */
			this.writeValue(this.getAttribute('value') ?? stateDefaultOf(this, 'value')?.value ?? '');
			return;
		}
		const flagKey = this.constructor.checkedKey;
		if (attributeName === flagKey) {
			if (this.formSeeded === true) {
				this.applyDefaultFlag(this.hasAttribute(flagKey));
			}
			return;
		}
		super.applyFormAttribute(attributeName);
	}
	/**
	 * A new default for the flag. A clean control takes it live.
	 * A dirty control only moves the snapshot reset writes back.
	 * @param {boolean} flag - The next default.
	 * @returns {void}
	 */
	applyDefaultFlag(flag) {
		if (this.flagOn() === (this.resetValue === true)) {
			this.state[this.constructor.checkedKey] = flag;
		}
		this.resetValue = flag;
	}
	/**
	 * The flag, before the first capture as well as after it.
	 * @returns {boolean} The default flag.
	 */
	get defaultChecked() {
		if (this.resetValue === undefined) {
			return this.flagOn();
		}
		return this.resetValue === true;
	}
	/**
	 * Set the default flag.
	 * @param {*} next - True sets the default flag.
	 */
	set defaultChecked(next) {
		this.applyDefaultFlag(Boolean(next));
	}
	/**
	 * The token. This is not the flag.
	 * @returns {*} The current token.
	 */
	get defaultValue() {
		return this.readValue();
	}
	/**
	 * Replace the token.
	 * @param {*} next - The next token.
	 */
	set defaultValue(next) {
		this.writeValue(next);
	}
	/**
	 * The checkable flag named by checkedKey.
	 * A bare `.checked=` writes that key and coerces with Boolean.
	 * @returns {*} The flag as state holds it.
	 */
	get checked() {
		return this.state[this.constructor.checkedKey];
	}
	/**
	 * Set the flag. Boolean('') is false, and Boolean('false') is true.
	 * @param {*} value - The next flag.
	 */
	set checked(value) {
		this.state[this.constructor.checkedKey] = Boolean(value);
	}
	/**
	 * The flag is not in the base watch list. Connect adds it.
	 * @returns {void}
	 */
	onConnect() {
		super.onConnect();
		this.observe(this.constructor.checkedKey, this.syncFormControl);
	}
	/**
	 * The token while the flag is set. An empty token submits on.
	 * @returns {string|null} The submission value.
	 */
	formValue() {
		if (this.flagOn() === true) {
			const token = this.state.value;
			if (emptySubmissionToken(token)) {
				return 'on';
			}
			return String(token);
		}
		return null;
	}
	/**
	 * Filled while the flag is set. The token does not decide it.
	 * @returns {boolean} Whether the flag is set.
	 */
	isFilled() {
		return this.flagOn();
	}
	/**
	 * Reset restores the flag, not the token.
	 * @returns {boolean} The flag.
	 */
	formState() {
		return this.flagOn();
	}
	/**
	 * A platform restore is the string true or false.
	 * @param {*} state - The snapshot or the platform string.
	 * @returns {void}
	 */
	restoreFormState(state) {
		this.state[this.constructor.checkedKey] = isTrue(state) || state === 'true';
	}
	/**
	 * Chrome's wording for a required checkbox.
	 * @returns {string} The valueMissing message.
	 */
	missingMessage() {
		return 'Please check this box if you want to proceed.';
	}
	/**
	 * The note points at the face, not the label row.
	 * @returns {Element} The face, or the host when the face is not drawn yet.
	 */
	validityNoteAnchor() {
		return this.refs?.face ?? this;
	}
}
