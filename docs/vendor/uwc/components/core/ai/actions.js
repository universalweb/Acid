/*
 * actions.js — DOM-like verbs on the element a user would use.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { closestFlat, flatChildren, walkFlat } from '../dom/flatTree.js';
import {
	isArray, isElement, isFunction, isString,
} from '../utilities.js';
import { invalidParams } from './errors.js';
import { settle } from './settle.js';
import { locate } from './view/read.js';
import { targetElement } from './view/resolve.js';
import {
	firstNativeControl,
	flagsOf,
	isContentEditable,
	isNativeControl,
	isPruned,
	kindOf,
	nameOf,
	roleOf,
} from './view/semantics.js';
import { roleWord } from './view/tree.js';
const GATED_ACTIONS = new Set([
	'check',
	'click',
	'fill',
	'press',
	'select',
	'submit',
	'uncheck',
]);
const TEXTLESS_INPUT = new Set([
	'button',
	'checkbox',
	'file',
	'hidden',
	'image',
	'radio',
	'reset',
	'submit',
]);
export const ACTION_VERBS = [
	'click',
	'fill',
	'select',
	'check',
	'uncheck',
	'focus',
	'blur',
	'scroll',
	'submit',
	'press',
];
/**
 * Run one verb on `target`, then wait until the page can show the result.
 * The address in the result is absolute, from the document body, and names the target, not the acting element.
 * @param {Element|string} target - Element or address.
 * @param {string} action - `click`, `fill`, `select`, `check`, `uncheck`, `focus`, `blur`, `scroll`, `submit`, `press`.
 * @param {string|string[]} [value] - Verb argument.
 * @returns {Promise<{ok: true, address: string|null, $?: string}>} Where the target is after the page has rendered.
 * @throws {{code: number, message: string}} Unknown verb, a verb that does not apply, or a value of the wrong shape.
 */
export async function act(target, action, value) {
	const element = targetElement(target);
	const acting = actingElement(element);
	if (action === 'fill' && !isString(value)) {
		throw invalidParams('fill needs a string value');
	}
	if (action === 'press' && !isString(value)) {
		throw invalidParams('press needs a key name');
	}
	if (action === 'select' && !wantedValues(value)) {
		throw invalidParams('select needs an option label or value');
	}
	if (GATED_ACTIONS.has(action) && (flagged(element, 'disabled') || flagged(acting, 'disabled'))) {
		throw invalidParams(`${action} does not apply to disabled ${elementWord(element)}`);
	}
	if (action === 'fill' && (flagged(element, 'readonly') || flagged(acting, 'readonly'))) {
		throw invalidParams(`fill does not apply to readonly ${elementWord(element)}`);
	}
	switch (action) {
		case 'click': {
			acting.click();
			break;
		}
		case 'fill': {
			fill(element, acting, value);
			break;
		}
		case 'select': {
			selectValue(element, acting, value);
			break;
		}
		case 'check': {
			setChecked(element, acting, true);
			break;
		}
		case 'uncheck': {
			setChecked(element, acting, false);
			break;
		}
		case 'focus': {
			acting.focus();
			break;
		}
		case 'blur': {
			acting.blur();
			break;
		}
		case 'scroll': {
			element.scrollIntoView({
				block: 'center',
				inline: 'nearest',
			});
			break;
		}
		case 'submit': {
			submitForm(element, acting);
			break;
		}
		case 'press': {
			pressKey(acting, value);
			break;
		}
		default: {
			refuse(element, action);
		}
	}
	await settle();
	return {
		ok: true,
		...locate(element),
	};
}
function flagged(element, flag) {
	return flagsOf(element).includes(flag);
}
function elementWord(element) {
	const role = roleOf(element);
	return roleWord(element, role, nameOf(element, role));
}
function refuse(element, action) {
	throw invalidParams(`${action} does not apply to ${elementWord(element)}`);
}
function carriesControlRole(element) {
	if (element.isWebComponent === true) {
		return false;
	}
	return kindOf(roleOf(element)) === 'control';
}
function renderedRoot(element) {
	if (element.isWebComponent !== true) {
		return null;
	}
	const children = flatChildren(element);
	const count = children.length;
	for (let index = 0; index < count; index++) {
		const child = children[index];
		if (isElement(child) && isPruned(child) === false) {
			return child;
		}
	}
	return null;
}
function actingElement(element) {
	if (isNativeControl(element) || isContentEditable(element)) {
		return element;
	}
	if (carriesControlRole(element)) {
		return element;
	}
	const native = firstNativeControl(element);
	if (native) {
		return native;
	}
	const rendered = renderedRoot(element);
	if (rendered) {
		return rendered;
	}
	return element;
}
function fill(element, acting, value) {
	if (isFillable(acting)) {
		acting.focus();
		writeText(acting, value);
		dispatchInput(acting);
		dispatchChange(acting);
		return;
	}
	if (formAssociatedFill(element)) {
		element.value = value;
		dispatchInput(element);
		dispatchChange(element);
		return;
	}
	refuse(element, 'fill');
}
/*
 * A form control's host is filled through its own value. A host that only
 * holds a value (ui-inplace: its editor holds the edit, and a fill would
 * skip the save) is refused, so the caller opens it and fills the editor.
 */
function formAssociatedFill(element) {
	if (element.isWebComponent !== true) {
		return false;
	}
	if (!isFunction(element.isFormControl) || element.isFormControl() !== true) {
		return false;
	}
	return firstNativeControl(element) === null;
}
function isFillable(element) {
	if (element.localName === 'textarea') {
		return true;
	}
	if (element.localName === 'input') {
		return TEXTLESS_INPUT.has(element.type) === false;
	}
	return isContentEditable(element);
}
/*
 * The prototype setter writes the control's own value. An own setter on the
 * instance is left alone; listeners read the native value back.
 */
function writeText(acting, value) {
	if (isContentEditable(acting) && isNativeControl(acting) === false) {
		acting.textContent = value;
		return;
	}
	const prototype = Object.getPrototypeOf(acting);
	const described = Object.getOwnPropertyDescriptor(prototype, 'value');
	if (described && isFunction(described.set)) {
		Reflect.set(prototype, 'value', value, acting);
		return;
	}
	acting.value = value;
}
function dispatchInput(element) {
	element.dispatchEvent(new InputEvent('input', {
		bubbles: true,
		composed: true,
	}));
}
function dispatchChange(element) {
	element.dispatchEvent(new Event('change', {
		bubbles: true,
	}));
}
function selectValue(element, acting, value) {
	const wanted = wantedValues(value);
	if (!wanted) {
		throw invalidParams('select needs an option label or value');
	}
	if (acting.localName === 'select') {
		chooseSelect(acting, wanted);
		return;
	}
	const box = listboxElement(element, acting);
	if (!box) {
		refuse(element, 'select');
		return;
	}
	clickOptions(box, wanted);
}
function listboxElement(element, acting) {
	if (roleOf(element) === 'listbox') {
		return element;
	}
	if (roleOf(acting) === 'listbox') {
		return acting;
	}
	return null;
}
function wantedValues(value) {
	if (isString(value)) {
		return [value];
	}
	if (!isArray(value) || value.length === 0) {
		return null;
	}
	const count = value.length;
	const copy = new Array(count);
	for (let index = 0; index < count; index++) {
		if (!isString(value[index])) {
			return null;
		}
		copy[index] = value[index];
	}
	return copy;
}
function sameText(left, right) {
	return left.trim().toLowerCase() === right.trim().toLowerCase();
}
function optionValueOf(option) {
	return String(option.value ?? '');
}
function optionLabelOf(option) {
	if (isString(option.label) && option.label.length > 0) {
		return option.label;
	}
	return String(option.textContent ?? '');
}
function sameOption(option, text) {
	return sameText(optionValueOf(option), text) || sameText(optionLabelOf(option), text);
}
function entryMatches(entries, text) {
	const count = entries.length;
	for (let index = 0; index < count; index++) {
		if (sameOption(entries[index], text)) {
			return true;
		}
	}
	return false;
}
function missedValue(entries, wanted) {
	const count = wanted.length;
	for (let index = 0; index < count; index++) {
		if (!entryMatches(entries, wanted[index])) {
			return wanted[index];
		}
	}
	return null;
}
function optionMatches(option, wanted) {
	const count = wanted.length;
	for (let index = 0; index < count; index++) {
		if (sameOption(option, wanted[index])) {
			return true;
		}
	}
	return false;
}
function chooseSelect(acting, wanted) {
	const options = acting.options;
	const missed = missedValue(options, wanted);
	if (isString(missed)) {
		throw invalidParams(`select found no option "${missed}"`);
	}
	const count = options.length;
	for (let index = 0; index < count; index++) {
		const option = options[index];
		const hit = optionMatches(option, wanted);
		if (acting.multiple === true) {
			option.selected = hit;
		} else if (hit) {
			option.selected = true;
		}
	}
	dispatchInput(acting);
	dispatchChange(acting);
}
function listboxOptions(box) {
	const options = [];
	walkFlat(box, (node) => {
		if (!isElement(node)) {
			return;
		}
		if (isPruned(node)) {
			return false;
		}
		if (roleOf(node) === 'option') {
			options.push(node);
		}
	});
	return options;
}
function clickOptions(box, wanted) {
	const options = listboxOptions(box);
	const missed = missedValue(options, wanted);
	if (isString(missed)) {
		throw invalidParams(`select found no option "${missed}"`);
	}
	const count = options.length;
	for (let index = 0; index < count; index++) {
		if (optionMatches(options[index], wanted)) {
			options[index].click();
		}
	}
}
function isToggleRole(role) {
	return role === 'checkbox' || role === 'radio' || role === 'switch';
}
function toggleElement(element, acting) {
	if (isToggleRole(roleOf(acting))) {
		return acting;
	}
	if (isToggleRole(roleOf(element))) {
		return element;
	}
	return null;
}
function setChecked(element, acting, shouldCheck) {
	const verb = shouldCheck ? 'check' : 'uncheck';
	const toggle = toggleElement(element, acting);
	if (!toggle) {
		refuse(element, verb);
		return;
	}
	if (shouldCheck === false && roleOf(toggle) === 'radio') {
		refuse(element, 'uncheck');
		return;
	}
	const on = toggle.checked === true || toggle.getAttribute('aria-checked') === 'true';
	if (on === shouldCheck) {
		return;
	}
	acting.click();
}
function submitForm(element, acting) {
	const form = acting.form ?? formAncestor(acting);
	if (!form) {
		refuse(element, 'submit');
		return;
	}
	form.requestSubmit();
}
function isFormNode(node) {
	return isElement(node) && node.localName === 'form';
}
function formAncestor(element) {
	return closestFlat(element, isFormNode);
}
function pressKey(acting, value) {
	acting.focus();
	const init = {
		key: value,
		bubbles: true,
		composed: true,
		cancelable: true,
	};
	acting.dispatchEvent(new KeyboardEvent('keydown', init));
	acting.dispatchEvent(new KeyboardEvent('keyup', init));
}
