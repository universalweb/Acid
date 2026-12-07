/*
	implicitSubmission.js — Enter in a text field submits the field's form.
	A native text field does this through the browser. A control whose field
	sits in its own shadow root is not that field's form owner, so the
	browser never sees the form; the control runs the same rules here.
	Author: TM-UWC-i0
	Date: 2026-11-15
*/
import { isFunction } from '../utilities.js';
/*
 * The input types Enter submits from. The same types count against a form
 * with no submit button: it submits on Enter only while it holds one of them.
 */
const TEXT_FIELD_TYPES = new Set([
	'text',
	'search',
	'tel',
	'url',
	'email',
	'password',
	'date',
	'month',
	'week',
	'time',
	'datetime-local',
	'number',
]);
/*
 * Safari ends an input-method composition with an Enter keydown whose
 * isComposing is already false. Its keyCode, 229, still marks it.
 */
const COMPOSITION_KEY_CODE = 229;
/**
 * Whether an input type is one Enter submits from.
 * @param {string} type - A native input type.
 * @returns {boolean} True for a text-like type.
 */
export function isTextFieldType(type) {
	return TEXT_FIELD_TYPES.has(type);
}
function isSubmitButton(element) {
	if (element.localName === 'button') {
		return element.type === 'submit';
	}
	if (element.localName === 'input') {
		return element.type === 'submit' || element.type === 'image';
	}
	return false;
}
/*
 * A native text input, or a control of ours that answers for its own field.
 */
function isTextField(element) {
	if (element.localName === 'input') {
		return TEXT_FIELD_TYPES.has(element.type);
	}
	return isFunction(element.blocksImplicitSubmission) && element.blocksImplicitSubmission() === true;
}
/*
 * The form a field submits. A ui-input that a wrapper composes as its field
 * (the wrapper's nestedControl) has no form of its own: the wrapper owns it.
 * A control inside any other component's shadow root submits nothing, so a
 * search box in a menu's panel never submits the form around the menu.
 */
function owningForm(control) {
	if (control.form) {
		return control.form;
	}
	const host = control.getRootNode()?.host;
	if (host && isFunction(host.nestedControl) && host.nestedControl() === control) {
		return owningForm(host);
	}
	return null;
}
/**
 * The browser's implicit submission for a control's form. The form's first
 * submit button is clicked, unless it is disabled. A form with no submit
 * button submits only while it holds a single text field. requestSubmit runs
 * the form's constraint validation, so an invalid field reports as it does
 * on a button press.
 * @param {HTMLElement} control - The control whose field took the Enter.
 * @returns {boolean} Whether a submission started.
 */
export function submitImplicitly(control) {
	const form = owningForm(control);
	if (!form) {
		return false;
	}
	const elements = form.elements;
	const elementCount = elements.length;
	let defaultButton = null;
	let fieldCount = 0;
	for (let index = 0; index < elementCount; index += 1) {
		const element = elements[index];
		if (defaultButton === null && isSubmitButton(element)) {
			defaultButton = element;
		} else if (isTextField(element)) {
			fieldCount += 1;
		}
	}
	if (defaultButton) {
		if (defaultButton.matches(':disabled')) {
			return false;
		}
		defaultButton.click();
		return true;
	}
	if (fieldCount > 1) {
		return false;
	}
	form.requestSubmit();
	return true;
}
/**
 * Whether a keydown is an Enter that submits. An Enter that confirms an
 * input-method composition is not one, and neither is a key a listener has
 * already cancelled.
 * @param {KeyboardEvent} domEvent - The keydown.
 * @returns {boolean} True for a submitting Enter.
 */
export function isSubmitKey(domEvent) {
	if (domEvent.key !== 'Enter' || domEvent.defaultPrevented) {
		return false;
	}
	return domEvent.isComposing !== true && domEvent.keyCode !== COMPOSITION_KEY_CODE;
}
