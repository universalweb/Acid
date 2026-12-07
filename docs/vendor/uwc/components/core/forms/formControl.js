/*
	formControl.js — one host value and one form association for a control.
	Subclasses override the hooks. The mechanics stay here.
	Author: TM-UWC-i0
	Date: 2026-10-05
*/
import { readHostAttr } from '../attrs/attrs.js';
import {
	isArray,
	isBoolean,
	isNull,
	isNumber,
	isPlainObject,
	isString,
	isUndefined,
} from '../utilities.js';
import { isSubmitKey, submitImplicitly } from './implicitSubmission.js';
import {
	bindValidityNote,
	checkWithoutNote,
	hideValidityNote,
	unbindValidityNote,
} from './validityNote.js';
import { ValueControl, valueText } from './valueControl.js';
const MISSING_MESSAGE = 'Please fill out this field.';
const VALUE_ATTRIBUTE = 'value';
/*
 * Host attributes that mirror a declared state key. One list for the
 * observer and the seed. `value` is not here: it is the reset default.
 */
const REFLECTED_ATTRIBUTES = [
	'name',
	'required',
	'readonly',
	'type',
	'min',
	'max',
	'step',
	'minlength',
	'maxlength',
	'pattern',
	'placeholder',
	'autocomplete',
	'inputmode',
	'accept',
	'multiple',
];
const REFLECTED_ATTRIBUTE_SET = new Set(REFLECTED_ATTRIBUTES);
/* What FormControl observes beyond the attrs channel: the reflected names and value. */
const OBSERVED_FORM_ATTRIBUTES = REFLECTED_ATTRIBUTES.concat(VALUE_ATTRIBUTE);
/**
 * True on the connect generation that may still record a reset snapshot.
 * The same test as mayCaptureReset, without writing resetGeneration.
 * @param {object} component - The connecting host.
 * @returns {boolean} True while this generation may still capture.
 */
export function firstResetGeneration(component) {
	if (component.resetGeneration != null && component.resetGeneration !== component.connectGeneration) {
		return false;
	}
	return true;
}
/**
 * The merged state default for a key. Null when the class does not declare it.
 * A declared null stays `{ value: null }`.
 * @param {FormControl} component - The control.
 * @param {string} key - The state key.
 * @returns {{value: *}|null} The default, or null when the key is absent.
 */
export function stateDefaultOf(component, key) {
	const plan = component.constructor.ensureStateFoldPlan();
	const index = plan.keys.indexOf(key);
	if (index < 0) {
		return null;
	}
	return {
		value: plan.values[index],
	};
}
/**
 * Same model. Array entries compare with ===, and so does anything else.
 * @param {*} left - One model.
 * @param {*} right - The other model.
 * @returns {boolean} True when the two are the same model.
 */
function sameModel(left, right) {
	if (isArray(left) && isArray(right)) {
		const count = left.length;
		if (count !== right.length) {
			return false;
		}
		for (let index = 0; index < count; index += 1) {
			if (left[index] !== right[index]) {
				return false;
			}
		}
		return true;
	}
	return left === right;
}
/**
 * A reset copy. An array is sliced. Anything else is returned as it is.
 * @param {*} value - The model.
 * @returns {*} The copy.
 */
function copyModel(value) {
	if (isArray(value)) {
		return value.slice();
	}
	return value;
}
/**
 * Observed names, base first, with no duplicates.
 * @param {string[]} baseNames - The superclass list.
 * @param {string[]} extras - Names to append.
 * @returns {string[]} The combined list.
 */
export function mergeObserved(baseNames, extras) {
	const seen = new Set();
	const names = [];
	appendObserved(names, seen, baseNames);
	appendObserved(names, seen, extras);
	return names;
}
/**
 * Append attribute names that are not already in the list.
 * @param {string[]} names - The list being built.
 * @param {Set<string>} seen - Names already added.
 * @param {string[]} extras - The names to consider.
 * @returns {void}
 */
function appendObserved(names, seen, extras) {
	const count = extras.length;
	for (let index = 0; index < count; index += 1) {
		const extra = extras[index];
		if (seen.has(extra)) {
			continue;
		}
		seen.add(extra);
		names.push(extra);
	}
}
/**
 * The author flag or the form flag. Every host its form can disable reads
 * this one test: FormControl, and ui-inplace, which submits nothing.
 * @param {object} state - The host state, with disabled and formDisabled.
 * @returns {boolean} True when either flag is set.
 */
export function controlDisabledState(state) {
	return state?.disabled === true || state?.formDisabled === true;
}
/**
 * The button a validity note focuses in a picker drawn as rows: the
 * active row's, else the first row's. Rows come from the registry.
 * @param {WebComponent} host - The picker.
 * @param {string} tag - The row tag.
 * @returns {HTMLButtonElement|null} The button, or null with no rows.
 */
export function activeRowButton(host, tag) {
	const rows = host.findComponents(tag);
	const count = rows.length;
	if (count === 0) {
		return null;
	}
	for (let index = 0; index < count; index += 1) {
		const row = rows[index];
		if (row.state.active === true) {
			return row.refs?.button ?? null;
		}
	}
	return rows[0].refs?.button ?? null;
}
/**
 * Whether this connect may record the reset snapshot. The first connect
 * generation records, and may record again, so a host can seed and then
 * capture. A later connect, such as a move, keeps the first snapshot.
 * FormControl and ui-inplace gate their snapshot on it.
 * @param {object} component - The connecting host. Its resetGeneration is written here.
 * @returns {boolean} True while the first connect generation runs.
 */
export function mayCaptureReset(component) {
	if (firstResetGeneration(component) !== true) {
		return false;
	}
	component.resetGeneration = component.connectGeneration;
	return true;
}
/*
 * These land on the native input through the template. The observer
 * fires before that patch, so validity has to be read again afterwards.
 * value lands the same way: a write from code while the native input holds
 * focus is not copied in by hand, so its validity waits for the patch.
 */
const CONSTRAINT_KEYS = [
	'value',
	'required',
	'readonly',
	'type',
	'pattern',
	'minlength',
	'maxlength',
	'min',
	'max',
	'step',
	'disabled',
];
/**
 * A form control. el.value is the model, held by ValueControl. data-filled
 * mirrors isFilled(). A named control publishes through ElementInternals.
 */
export class FormControl extends ValueControl {
	static formAssociated = true;
	/**
	 * The attrs channel, the reflected form attributes, and value.
	 * `this` is the subclass the browser asked, so a descendant's attrs join the list.
	 * @returns {string[]} The observed attribute names.
	 */
	static get observedAttributes() {
		return mergeObserved(super.observedAttributes, OBSERVED_FORM_ATTRIBUTES);
	}
	static state = {
		name: '',
		required: false,
		disabled: false,
		// Set by the form, not the author. The control is blocked when either flag is set; clearing this one leaves disabled alone.
		formDisabled: false,
	};
	/* True after seedFormAttributes, so a later value attribute is a new default. */
	formSeeded = false;
	/* setCustomValidity message. Empty means no custom error. */
	customValidityMessage = '';
	/**
	 * Internals exist before connect, so the host getters never read null.
	 * @returns {void}
	 */
	onInit() {
		if (this.formInternals) {
			return;
		}
		this.formInternals = this.attachInternals();
	}
	/**
	 * What setFormValue submits. An empty model submits null.
	 * A set submits one FormData entry per value.
	 * @returns {string|FormData|null} The submission value.
	 */
	formValue() {
		const value = this.readValue();
		if (isArray(value)) {
			return this.formList(value);
		}
		if (this.isFilled() !== true) {
			return null;
		}
		return String(value);
	}
	/**
	 * The text the control would submit. An empty submission is ''.
	 * A set joins its entries with a comma.
	 * @returns {string} The submitted text.
	 */
	stringValue() {
		return valueText(this.formValue());
	}
	/**
	 * NaN while the control is empty, so an unrated rating is NaN and a slider at 0 is 0.
	 * @returns {number} The number, or NaN.
	 */
	numberValue() {
		if (this.isFilled() !== true) {
			return Number.NaN;
		}
		return super.numberValue();
	}
	/**
	 * One entry per value under the control's name.
	 * @param {Array} values - The set.
	 * @returns {FormData|null} Null when the set is empty.
	 */
	formList(values) {
		const count = values.length;
		if (count === 0) {
			return null;
		}
		const data = new FormData();
		const formName = this.state.name ? String(this.state.name) : '';
		for (let index = 0; index < count; index += 1) {
			const entry = values[index];
			data.append(formName, entry === null || entry === undefined ? '' : String(entry));
		}
		return data;
	}
	/**
	 * A non-empty string, a non-empty array, or a finite number.
	 * Zero is filled. Booleans, null, and NaN are not.
	 * @returns {boolean} Whether the model counts as filled.
	 */
	isFilled() {
		const value = this.readValue();
		if (isNumber(value)) {
			return Number.isFinite(value);
		}
		if (isString(value)) {
			return value !== '';
		}
		if (isArray(value)) {
			return value.length > 0;
		}
		return false;
	}
	/**
	 * False opts a host out of publish, reset, restore, and the disabled flag.
	 * @returns {boolean} Whether this host joins a form.
	 */
	isFormControl() {
		return true;
	}
	/**
	 * Required and empty.
	 * @returns {boolean} Whether validity is valueMissing.
	 */
	missingValue() {
		return this.state.required === true && this.isFilled() !== true;
	}
	/**
	 * The valueMissing message.
	 * @returns {string} The message.
	 */
	missingMessage() {
		return MISSING_MESSAGE;
	}
	/**
	 * The ui-input a wrapper composes. It sits in this shadow tree, so the
	 * outer form never owns it, and its report is this control's validity.
	 * A wrapper returns it from a ref. A leaf control composes none.
	 * @returns {FormControl|null} The inner input, or null.
	 */
	nestedControl() {
		return null;
	}
	/**
	 * Whether this control is a text field of its form, the way a native text
	 * input is: a form with no submit button submits on Enter only while it
	 * holds one. A wrapper answers for the ui-input it composes. A control
	 * with a text field of its own overrides this.
	 * @returns {boolean} False for a control with no text field.
	 */
	blocksImplicitSubmission() {
		const nested = this.nestedControl();
		if (nested && nested !== this && typeof nested.blocksImplicitSubmission === 'function') {
			return nested.blocksImplicitSubmission();
		}
		return false;
	}
	/**
	 * Enter in this control's own text field, from the field's keydown. The
	 * field sits in the shadow root, so the browser never submits its form.
	 * A page may cancel the key, as on a native field, so the submission
	 * waits until the event has reached every listener, and runs only if none
	 * cancelled it.
	 * @param {KeyboardEvent} domEvent - The keydown.
	 * @returns {void}
	 */
	submitOnEnter(domEvent) {
		if (isSubmitKey(domEvent) !== true) {
			return;
		}
		this.enterKeydown = domEvent;
		(this.enterSubmit ??= this.createTimeout(FormControl.onEnterSettled, 0)).run();
	}
	/**
	 * The Enter has reached every listener. A cancelled one submits nothing.
	 * @param {FormControl} component - The control whose field took the Enter.
	 * @returns {void}
	 */
	static onEnterSettled(component) {
		const domEvent = component.enterKeydown;
		component.enterKeydown = null;
		if (!domEvent || domEvent.defaultPrevented) {
			return;
		}
		submitImplicitly(component);
	}
	/**
	 * The constraint report. Null when the control is valid.
	 * A wrapper returns the inner input's report.
	 * @returns {{flags: object, message: string}|null} The report.
	 */
	validityFlags() {
		const nested = this.nestedControl();
		if (nested && typeof nested.validityFlags === 'function' && nested !== this) {
			return nested.validityFlags();
		}
		if (this.missingValue() !== true) {
			return null;
		}
		return {
			flags: {
				valueMissing: true,
			},
			message: this.missingMessage(),
		};
	}
	/**
	 * The focusable element a validation bubble anchors to.
	 * A wrapper anchors to the inner native input.
	 * @returns {Element|null} The anchor, or null before the face exists.
	 */
	validityAnchor() {
		const nested = this.nestedControl();
		if (nested && nested !== this && typeof nested.validityAnchor === 'function') {
			return nested.validityAnchor();
		}
		return null;
	}
	/**
	 * The author flag or the form flag.
	 * @returns {boolean} True when the control is blocked.
	 */
	controlDisabled() {
		return controlDisabledState(this.state);
	}
	/**
	 * Record the reset snapshot for this connect generation.
	 * The same generation may record again, so a menu can seed and
	 * then capture. A later connect is a new generation and returns.
	 * @returns {void}
	 */
	captureResetValue() {
		if (mayCaptureReset(this) !== true) {
			return;
		}
		this.rememberResetValue();
	}
	/**
	 * The snapshot reset writes back. An array is copied.
	 * A checkable control returns its flag, not the submit token.
	 * @returns {*} The in-memory model.
	 */
	formState() {
		const value = this.readValue();
		if (isArray(value)) {
			return value.slice();
		}
		return value;
	}
	/**
	 * Write a snapshot or a platform restore back. No input or change event.
	 * A FormData state is an array's entries.
	 * @param {*} state - The snapshot, or the value passed to setFormValue.
	 * @returns {void}
	 */
	restoreFormState(state) {
		if (state instanceof FormData) {
			this.writeValue(state.getAll(this.state.name));
			return;
		}
		this.writeValue(state);
	}
	/**
	 * The second setFormValue argument. A boolean becomes 'true' or 'false'.
	 * An array becomes FormData. A plain object is not a platform value,
	 * so formValue stands in for it.
	 * @param {*} state - The in-memory snapshot.
	 * @returns {string|FormData|null} The platform state.
	 */
	serializeState(state) {
		if (isArray(state)) {
			return this.formList(state);
		}
		if (isNull(state) || isUndefined(state)) {
			return null;
		}
		if (isBoolean(state)) {
			return state ? 'true' : 'false';
		}
		if (isPlainObject(state)) {
			return this.formValue();
		}
		return String(state);
	}
	/**
	 * The model formResetCallback writes back.
	 * @returns {void}
	 */
	rememberResetValue() {
		this.resetValue = this.formState();
		this.defaultModel = copyModel(this.readValue());
	}
	/**
	 * A reflected attribute, or value once the control has been seeded.
	 * A checkable control overrides this.
	 * @param {string} attributeName - The attribute that changed.
	 * @returns {void}
	 */
	applyFormAttribute(attributeName) {
		if (REFLECTED_ATTRIBUTE_SET.has(attributeName)) {
			this.applyReflectedAttribute(attributeName);
			return;
		}
		if (attributeName === VALUE_ATTRIBUTE && this.formSeeded === true) {
			this.applyDefaultValue(this.getAttribute(VALUE_ATTRIBUTE) ?? '');
		}
	}
	/**
	 * Write a reflected attribute into state when this class declares the key.
	 * A number that does not parse is left alone. A removed attribute restores the class default.
	 * @param {string} key - The attribute and state key.
	 * @returns {void}
	 */
	applyReflectedAttribute(key) {
		const declared = stateDefaultOf(this, key);
		if (!declared) {
			return;
		}
		const fallback = declared.value;
		const next = readHostAttr(this, key, fallback);
		if (isNumber(fallback) && Number.isFinite(next) !== true) {
			return;
		}
		if (this.state[key] === next) {
			return;
		}
		this.state[key] = next;
	}
	/**
	 * The value attribute is a new default. A clean control takes it live.
	 * A dirty control keeps what the user entered and only moves the reset target.
	 * @param {*} next - The next default, in the model's own type when the setter passes one.
	 * @returns {void}
	 */
	applyDefaultValue(next) {
		/* No snapshot yet means nothing was entered, so the control is clean. */
		if (isUndefined(this.defaultModel) !== true && sameModel(this.readValue(), this.defaultModel) !== true) {
			this.defaultModel = copyModel(next);
			this.resetValue = copyModel(next);
			return;
		}
		this.writeValue(next);
		this.rememberResetValue();
	}
	/**
	 * Copy author attributes into state before the first reset snapshot.
	 * Reflected keys are read on every connect. The value default is read once.
	 * @returns {void}
	 */
	seedFormAttributes() {
		const reflectedCount = REFLECTED_ATTRIBUTES.length;
		for (let index = 0; index < reflectedCount; index += 1) {
			const key = REFLECTED_ATTRIBUTES[index];
			if (this.hasAttribute(key)) {
				this.applyReflectedAttribute(key);
			}
		}
		if (firstResetGeneration(this) === true && this.hasAttribute(VALUE_ATTRIBUTE) && isArray(this.readValue()) !== true) {
			const declared = stateDefaultOf(this, VALUE_ATTRIBUTE);
			if (declared && sameModel(this.readValue(), declared.value)) {
				this.writeValue(this.getAttribute(VALUE_ATTRIBUTE) ?? '');
			}
		}
		this.formSeeded = true;
	}
	/**
	 * An author attribute, or a later change, including one that arrived before connect.
	 * @param {string} attributeName - The attribute that changed.
	 * @param {string|null} oldValue - The previous value.
	 * @param {string|null} newValue - The next value.
	 * @returns {void}
	 */
	attributeChangedCallback(attributeName, oldValue, newValue) {
		super.attributeChangedCallback(attributeName, oldValue, newValue);
		if (oldValue === newValue) {
			return;
		}
		this.applyFormAttribute(attributeName);
	}
	onConnect() {
		this.seedFormAttributes();
		this.captureResetValue();
		this.observe([
			'value',
			'name',
			'required',
			'readonly',
			'disabled',
			'formDisabled',
		], this.syncFormControl);
		this.observe(CONSTRAINT_KEYS, this.scheduleConstraintSync);
		this.syncFormControl();
		bindValidityNote(this);
	}
	onDisconnect() {
		unbindValidityNote(this);
	}
	/**
	 * The element the validity note points at. A control with a smaller face
	 * overrides this. validityAnchor() is where focus lands; this is what the
	 * eye looks for.
	 * @returns {Element} The note's anchor.
	 */
	validityNoteAnchor() {
		return this;
	}
	/**
	 * The constraint observer runs before the template patch, and a patch
	 * pass does not call onRendered. The timeout follows the nested
	 * input's microtask, then reads the native flags.
	 * @returns {void}
	 */
	scheduleConstraintSync() {
		(this.constraintSync ??= this.createTimeout(FormControl.onConstraintSync, 0)).run();
	}
	/**
	 * Re-read validity after the native input has the new attributes.
	 * A wrapper owns the outer form, so the inner input refreshes it.
	 * @param {FormControl} component - The control whose constraint changed.
	 * @returns {void}
	 */
	static onConstraintSync(component) {
		if (component.isConnected !== true) {
			return;
		}
		component.syncFormControl();
		const host = component.getRootNode()?.host;
		if (!host || host === component || typeof host.syncFormControl !== 'function') {
			return;
		}
		host.syncFormControl();
	}
	/**
	 * The face exists after the first render, so the anchor can be published.
	 * @returns {void}
	 */
	onMount() {
		this.syncFormControl();
	}
	/**
	 * Mirror name, required, and readonly onto the host.
	 * Each write is skipped when the attribute already matches, so the callback does not loop.
	 * readonly is mirrored only when this class declares that key.
	 * @returns {void}
	 */
	reflectHostAttributes() {
		const formName = this.state.name;
		if (formName) {
			const shown = String(formName);
			if (this.getAttribute('name') !== shown) {
				this.setAttribute('name', shown);
			}
		} else if (this.hasAttribute('name')) {
			this.removeAttribute('name');
		}
		const requiredOn = this.state.required === true;
		if (this.hasAttribute('required') !== requiredOn) {
			this.toggleAttribute('required', requiredOn);
		}
		if (stateDefaultOf(this, 'readonly')) {
			const frozen = this.state.readonly === true;
			if (this.hasAttribute('readonly') !== frozen) {
				this.toggleAttribute('readonly', frozen);
			}
		}
	}
	/**
	 * Publish data-filled, the host attributes, the submission value, and validity.
	 * A host that is not a form control leaves with no entry and no validity.
	 * @returns {void}
	 */
	syncFormControl() {
		this.toggleAttribute('data-filled', this.isFilled() === true);
		this.reflectHostAttributes();
		const internals = this.formInternals;
		if (!internals) {
			return;
		}
		if (this.isFormControl() !== true) {
			internals.setFormValue(null);
			this.clearValidity(internals);
			return;
		}
		const formName = this.state.name;
		/*
		 * Validity applies with or without a name. The name gates only the
		 * submission. The browser already omits a fieldset-disabled face.
		 * The author flag does not, so a disabled control publishes null
		 * and publishes again when that flag clears. A removed name
		 * publishes null: a FormData value keeps its own entry names.
		 * The restore state is a string, a File, a FormData, or null.
		 * An array's restore state is its FormData. A boolean is
		 * 'true' or 'false', because the platform would stringify it
		 * as an object otherwise.
		 */
		if (!formName || this.state.disabled === true) {
			internals.setFormValue(null);
		} else {
			const submitted = this.formValue();
			internals.setFormValue(submitted, this.serializeState(this.formState()));
		}
		this.syncValidity(internals);
	}
	/**
	 * Drop the constraint report and the note.
	 * @param {ElementInternals} internals - The attached internals.
	 * @returns {void}
	 */
	clearValidity(internals) {
		internals.setValidity({});
		hideValidityNote(this);
	}
	/**
	 * A disabled control is barred from constraint validation.
	 * The anchor is omitted until the face can take focus.
	 * @param {ElementInternals} internals - The attached internals.
	 * @returns {void}
	 */
	syncValidity(internals) {
		if (this.controlDisabled() === true) {
			this.clearValidity(internals);
			return;
		}
		const report = this.validityFlags();
		const customMessage = this.customValidityMessage;
		if (customMessage) {
			const flags = {
				...report?.flags,
				customError: true,
			};
			const customAnchor = this.validityAnchor();
			if (customAnchor) {
				internals.setValidity(flags, customMessage, customAnchor);
				return;
			}
			internals.setValidity(flags, customMessage);
			return;
		}
		if (!report) {
			// Validity lands here, after the change event, so the note clears with it.
			this.clearValidity(internals);
			return;
		}
		const anchor = this.validityAnchor();
		if (anchor) {
			internals.setValidity(report.flags, report.message, anchor);
			return;
		}
		internals.setValidity(report.flags, report.message);
	}
	/**
	 * Restore the connect-time model and drop the validity note. No input or
	 * change event.
	 * @returns {void}
	 */
	formResetCallback() {
		if (this.isFormControl() !== true) {
			return;
		}
		// A reset starts the form over, so the note from the last check goes with it.
		hideValidityNote(this);
		this.restoreFormState(this.resetValue);
	}
	/**
	 * The form's disabled flag. It does not write the author's disabled.
	 * @param {boolean} disabled - True when the form disables this control.
	 * @returns {void}
	 */
	formDisabledCallback(disabled) {
		if (this.isFormControl() !== true) {
			return;
		}
		this.state.formDisabled = disabled === true;
	}
	/**
	 * Restore a saved model. A FormData state is an array's entries.
	 * No input or change event.
	 * @param {*|FormData|null} state - The value passed to setFormValue.
	 * @returns {void}
	 */
	formStateRestoreCallback(state) {
		if (this.isFormControl() !== true) {
			return;
		}
		this.restoreFormState(state);
	}
	get form() {
		return this.formInternals?.form ?? null;
	}
	get validity() {
		return this.formInternals?.validity ?? null;
	}
	get validationMessage() {
		return this.formInternals?.validationMessage ?? '';
	}
	get willValidate() {
		return this.formInternals?.willValidate === true;
	}
	get labels() {
		return this.formInternals?.labels ?? null;
	}
	/**
	 * The submission name.
	 * @returns {string} The name, or empty when unset.
	 */
	get name() {
		return this.state.name ?? '';
	}
	/**
	 * Set the submission name. Nullish clears it.
	 * @param {string|null|undefined} next - The next name.
	 */
	set name(next) {
		this.state.name = next == null ? '' : String(next);
	}
	/**
	 * Whether the control is required.
	 * @returns {boolean} True when required.
	 */
	get required() {
		return this.state.required === true;
	}
	/**
	 * Set whether the control is required.
	 * @param {*} next - True marks the control required.
	 */
	set required(next) {
		this.state.required = Boolean(next);
	}
	/**
	 * The read-only flag. A class that declares readonly uses that key.
	 * Any other class uses the readonly attribute alone.
	 * @returns {boolean} True when the control is read-only.
	 */
	get readOnly() {
		if (stateDefaultOf(this, 'readonly')) {
			return this.state.readonly === true;
		}
		return this.hasAttribute('readonly');
	}
	/**
	 * Set whether the control is read-only.
	 * @param {*} next - True marks the control read-only.
	 */
	set readOnly(next) {
		const frozen = Boolean(next);
		if (stateDefaultOf(this, 'readonly')) {
			this.state.readonly = frozen;
			return;
		}
		this.toggleAttribute('readonly', frozen);
	}
	/**
	 * The disabled attribute. The platform applies it: formDisabledCallback,
	 * omission from the submission, and :disabled.
	 * @returns {boolean} True when the attribute is set.
	 */
	get disabled() {
		return this.hasAttribute('disabled');
	}
	/**
	 * Set the disabled attribute. The platform applies the result.
	 * @param {*} next - True sets the attribute.
	 */
	set disabled(next) {
		this.toggleAttribute('disabled', Boolean(next));
	}
	/**
	 * The reset default, in the same shape as el.value.
	 * @returns {*} A copy of the default model.
	 */
	get defaultValue() {
		/* A declared null default (tri-state) is a default, so only undefined falls back. */
		if (isUndefined(this.defaultModel)) {
			return copyModel(this.readValue());
		}
		return copyModel(this.defaultModel);
	}
	/**
	 * Set the reset default. A clean control also takes it live.
	 * @param {*} next - The next default.
	 */
	set defaultValue(next) {
		this.applyDefaultValue(next);
	}
	/**
	 * A custom validation message. An empty message clears the custom error.
	 * @param {string|null|undefined} message - The message, or empty to clear it.
	 * @returns {void}
	 */
	setCustomValidity(message) {
		this.customValidityMessage = message == null ? '' : String(message);
		this.syncFormControl();
	}
	/**
	 * Check whether the control is valid. Like a native check it reports
	 * nothing: invalid still fires, and no note shows.
	 * @returns {boolean} Whether the control passes.
	 */
	checkValidity() {
		if (!this.formInternals || typeof this.formInternals.checkValidity !== 'function') {
			return this.missingValue() !== true;
		}
		return checkWithoutNote(this.formInternals);
	}
	/**
	 * Report whether the control is valid.
	 * @returns {boolean} Whether the control passes.
	 */
	reportValidity() {
		if (!this.formInternals || typeof this.formInternals.reportValidity !== 'function') {
			return this.missingValue() !== true;
		}
		return this.formInternals.reportValidity();
	}
}
