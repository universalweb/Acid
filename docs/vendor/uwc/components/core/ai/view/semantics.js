/*
 * semantics.js — role, name, flags and values for one flat-tree element.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { findFlat, flatChildren, flatParent } from '../../dom/flatTree.js';
import {
	isElement,
	isFunction,
	isNull,
	isString,
	isUndefined,
} from '../../utilities.js';
const NAME_CAP = 80;
const PRUNED_TAGS = new Set([
	'base',
	'head',
	'link',
	'meta',
	'noscript',
	'script',
	'style',
	'template',
	'title',
]);
const CONTROL_ROLES = new Set([
	'button',
	'checkbox',
	'combobox',
	'link',
	'menuitem',
	'menuitemcheckbox',
	'menuitemradio',
	'option',
	'radio',
	'searchbox',
	'slider',
	'spinbutton',
	'switch',
	'tab',
	'textbox',
	'treeitem',
]);
const LANDMARKS = new Set([
	'article',
	'aside',
	'dialog',
	'footer',
	'header',
	'main',
	'nav',
	'search',
	'table',
]);
const HEADING_TAGS = new Set([
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
]);
const VALUE_ROLES = new Set([
	'combobox',
	'searchbox',
	'slider',
	'spinbutton',
	'textbox',
]);
/**
 * Collapse whitespace to single spaces and trim.
 * @param {*} value - Candidate text.
 * @returns {string} Condensed text, or empty.
 */
export function condenseText(value) {
	if (!isString(value)) {
		return '';
	}
	return value.replace(/\s+/g, ' ').trim();
}
/**
 * Condense, then cap. The ellipsis counts toward `max`.
 * @param {*} value - Candidate text.
 * @param {number} max - Maximum length.
 * @returns {string} Capped text.
 */
export function clipText(value, max) {
	const condensed = condenseText(value);
	if (condensed.length <= max) {
		return condensed;
	}
	if (max <= 1) {
		return '…';
	}
	return `${condensed.slice(0, max - 1)}…`;
}
function attribute(element, key) {
	const raw = element.getAttribute(key);
	if (!isString(raw)) {
		return '';
	}
	return raw;
}
function explicitRole(element) {
	const raw = attribute(element, 'role').trim();
	if (!raw) {
		return '';
	}
	const parts = raw.split(/\s+/);
	return parts[0];
}
function hiddenByVisibility(element) {
	if (element.checkVisibility({
		visibilityProperty: true,
	}) !== false) {
		return false;
	}
	return getComputedStyle(element).display !== 'contents';
}
/**
 * Whether this element and its subtree are left out of the view.
 * @param {Element} element - Candidate element.
 * @returns {boolean} True when the element is pruned.
 */
export function isPruned(element) {
	if (!isElement(element)) {
		return false;
	}
	const tag = element.localName;
	if (PRUNED_TAGS.has(tag)) {
		return true;
	}
	if (element.hasAttribute('hidden')) {
		return true;
	}
	if (attribute(element, 'aria-hidden') === 'true') {
		return true;
	}
	if (element.inert === true) {
		return true;
	}
	if (hiddenByVisibility(element)) {
		return true;
	}
	if (tag === 'input' && element.type === 'hidden') {
		return true;
	}
	if (tag === 'hr') {
		return true;
	}
	if (tag === 'img') {
		const alt = condenseText(attribute(element, 'alt'));
		const aria = condenseText(attribute(element, 'aria-label'));
		if (!alt && !aria) {
			return true;
		}
	}
	if (tag === 'svg' && !condenseText(attribute(element, 'aria-label'))) {
		return true;
	}
	/*
	 * presentation and none drop the element's own semantics. Its children
	 * stay in the tree. A separator is the element that is left out.
	 */
	const token = explicitRole(element);
	if (token === 'separator') {
		return true;
	}
	return false;
}
function inputRole(element) {
	const inputType = element.type || 'text';
	if (inputType === 'button' || inputType === 'submit' || inputType === 'reset' || inputType === 'image') {
		return 'button';
	}
	if (inputType === 'checkbox') {
		return 'checkbox';
	}
	if (inputType === 'radio') {
		return 'radio';
	}
	if (inputType === 'range') {
		return 'slider';
	}
	if (inputType === 'number') {
		return 'spinbutton';
	}
	if (inputType === 'search') {
		return 'searchbox';
	}
	return 'textbox';
}
/**
 * Whether the element edits its own text. Empty, `true`, or `plaintext-only`.
 * @param {Element} element - Candidate element.
 * @returns {boolean} True when contenteditable is an editing value.
 */
export function isContentEditable(element) {
	const state = element.getAttribute('contenteditable');
	return state === '' || state === 'true' || state === 'plaintext-only';
}
function labelledByText(element) {
	const raw = attribute(element, 'aria-labelledby');
	if (!raw) {
		return '';
	}
	const ids = raw.split(/\s+/);
	const root = element.getRootNode();
	const parts = [];
	const count = ids.length;
	for (let index = 0; index < count; index++) {
		const id = ids[index];
		if (!id || !root || !isFunction(root.getElementById)) {
			continue;
		}
		const referenced = root.getElementById(id);
		if (!referenced) {
			continue;
		}
		parts.push(referenced.textContent || '');
	}
	return condenseText(parts.join(' '));
}
function textExcluding(node, skip) {
	if (node === skip) {
		return '';
	}
	if (node.nodeType === 3) {
		return node.data || '';
	}
	if (node.nodeType !== 1) {
		return '';
	}
	let combined = '';
	const kids = node.childNodes;
	const count = kids.length;
	for (let index = 0; index < count; index++) {
		combined = `${combined}${textExcluding(kids[index], skip)}`;
	}
	return combined;
}
function labelsText(element) {
	const labels = element.labels;
	if (!labels || labels.length === 0) {
		return '';
	}
	const parts = [];
	const count = labels.length;
	for (let index = 0; index < count; index++) {
		parts.push(textExcluding(labels[index], element));
	}
	return condenseText(parts.join(' '));
}
function hasLabels(element) {
	const tag = element.localName;
	return tag === 'button' || tag === 'input' || tag === 'meter' || tag === 'output' || tag === 'progress' || tag === 'select' || tag === 'textarea';
}
function firstByTag(element, tag) {
	const kids = element.children;
	const count = kids.length;
	for (let index = 0; index < count; index++) {
		if (kids[index].localName === tag) {
			return condenseText(kids[index].textContent || '');
		}
	}
	return '';
}
function controlNativeName(element) {
	const fromLabels = labelsText(element);
	if (fromLabels) {
		return fromLabels;
	}
	const titled = condenseText(attribute(element, 'title'));
	if (titled) {
		return titled;
	}
	return condenseText(attribute(element, 'placeholder'));
}
function nativeName(element) {
	const tag = element.localName;
	if (tag === 'img' || tag === 'area') {
		return condenseText(attribute(element, 'alt'));
	}
	if (tag === 'input' && element.type === 'image') {
		return condenseText(attribute(element, 'alt'));
	}
	if (tag === 'input' && (element.type === 'submit' || element.type === 'reset' || element.type === 'button')) {
		const fromValue = condenseText(element.value || '');
		if (fromValue) {
			return fromValue;
		}
	}
	if (tag === 'fieldset') {
		return firstByTag(element, 'legend');
	}
	if (tag === 'table') {
		return firstByTag(element, 'caption');
	}
	if (tag === 'figure') {
		return firstByTag(element, 'figcaption');
	}
	if (hasLabels(element)) {
		return controlNativeName(element);
	}
	return '';
}
/**
 * Name from `aria-labelledby` or `aria-label` only.
 * Container rule (b) uses this and ignores title, native text and content.
 * @param {Element} element - Candidate element.
 * @returns {string} The authoring name, or empty.
 */
export function ariaNameOf(element) {
	if (!isElement(element)) {
		return '';
	}
	const labelled = labelledByText(element);
	if (labelled) {
		return labelled;
	}
	return condenseText(attribute(element, 'aria-label'));
}
function nameWithoutContent(element) {
	const authored = ariaNameOf(element);
	if (authored) {
		return authored;
	}
	const native = nativeName(element);
	if (native) {
		return native;
	}
	return condenseText(attribute(element, 'title'));
}
/**
 * Heading level word. A heading tag uses itself. `role="heading"` uses
 * `aria-level`, and anything outside 1–6 is `h2`.
 * @param {Element} element - A heading element.
 * @returns {string} `h1` … `h6`.
 */
export function headingWord(element) {
	const tag = element.localName;
	if (HEADING_TAGS.has(tag)) {
		return tag;
	}
	const level = Number.parseInt(attribute(element, 'aria-level'), 10);
	if (level >= 1 && level <= 6) {
		return `h${level}`;
	}
	return 'h2';
}
/**
 * Implicit or explicit role token. `presentation` and `none` read as generic
 * so the children are visited.
 * @param {Element} element - Candidate element.
 * @returns {string} A role token.
 */
export function roleOf(element) {
	const token = explicitRole(element);
	if (token === 'presentation' || token === 'none') {
		return 'generic';
	}
	if (token) {
		return token;
	}
	const tag = element.localName;
	if ((tag === 'a' || tag === 'area') && element.hasAttribute('href')) {
		return 'link';
	}
	if (tag === 'button' || tag === 'summary') {
		return 'button';
	}
	if (tag === 'input') {
		return inputRole(element);
	}
	if (tag === 'textarea' || isContentEditable(element)) {
		return 'textbox';
	}
	if (tag === 'select') {
		if (element.multiple === true || Number(element.size) > 1) {
			return 'listbox';
		}
		return 'combobox';
	}
	if (tag === 'option') {
		return 'option';
	}
	if (tag === 'img') {
		return 'img';
	}
	if (HEADING_TAGS.has(tag)) {
		return 'heading';
	}
	if (LANDMARKS.has(tag)) {
		return tag;
	}
	if (tag === 'form') {
		return nameWithoutContent(element) ? 'form' : 'generic';
	}
	if (tag === 'section') {
		return nameWithoutContent(element) ? 'region' : 'generic';
	}
	if (tag === 'ul' || tag === 'ol' || tag === 'menu') {
		return 'list';
	}
	if (tag === 'li') {
		return 'listitem';
	}
	if (tag === 'tr') {
		return 'row';
	}
	if (tag === 'td') {
		return 'cell';
	}
	if (tag === 'th') {
		return attribute(element, 'scope') === 'row' ? 'rowheader' : 'columnheader';
	}
	if (tag === 'details' || tag === 'fieldset') {
		return 'group';
	}
	if (tag === 'progress') {
		return 'progressbar';
	}
	if (tag === 'meter') {
		return 'meter';
	}
	if (tag === 'output') {
		return 'status';
	}
	return 'generic';
}
/**
 * Kind for a role token. A native select is forced to `control` by the builder.
 * @param {string} role - Role token.
 * @returns {string} `control`, `heading`, `image` or `container`.
 */
export function kindOf(role) {
	if (role === 'heading') {
		return 'heading';
	}
	if (role === 'img') {
		return 'image';
	}
	if (CONTROL_ROLES.has(role)) {
		return 'control';
	}
	return 'container';
}
function isControlElement(element) {
	if (!isElement(element)) {
		return false;
	}
	if (isNativeControl(element)) {
		return true;
	}
	return kindOf(roleOf(element)) === 'control';
}
function appendContent(node, parts, skipControls) {
	if (node.nodeType === 3) {
		parts.push(node.data || '');
		return;
	}
	if (node.nodeType !== 1 || isPruned(node)) {
		return;
	}
	if (node.localName === 'br') {
		parts.push(' ');
		return;
	}
	if (skipControls === true && isControlElement(node)) {
		return;
	}
	const aria = condenseText(attribute(node, 'aria-label'));
	if (aria) {
		parts.push(aria);
		return;
	}
	const alt = condenseText(attribute(node, 'alt'));
	const image = node.localName === 'img' || node.localName === 'area' || (node.localName === 'input' && node.type === 'image');
	if (alt && image) {
		parts.push(alt);
		return;
	}
	const listed = flatChildren(node);
	const count = listed.length;
	for (let index = 0; index < count; index++) {
		appendContent(listed[index], parts, skipControls);
	}
}
function contentName(element, skipControls) {
	const parts = [];
	const listed = flatChildren(element);
	const count = listed.length;
	for (let index = 0; index < count; index++) {
		appendContent(listed[index], parts, skipControls);
	}
	return condenseText(parts.join(''));
}
function holdsValue(element, role) {
	if (element.localName === 'select' || element.localName === 'textarea' || isContentEditable(element)) {
		return true;
	}
	return VALUE_ROLES.has(role);
}
function usesContentName(element, role) {
	if (role === 'heading') {
		return true;
	}
	if (holdsValue(element, role)) {
		return false;
	}
	return kindOf(role) === 'control';
}
/**
 * Accessible name. Content names a heading and a control that holds no value.
 * @param {Element} element - Candidate element.
 * @param {string} role - Role from `roleOf`.
 * @returns {string} Name capped at 80 characters.
 */
export function nameOf(element, role) {
	const authored = ariaNameOf(element);
	if (authored) {
		return clipText(authored, NAME_CAP);
	}
	const native = nativeName(element);
	if (native) {
		return clipText(native, NAME_CAP);
	}
	if (usesContentName(element, role)) {
		const content = contentName(element);
		if (content) {
			return clipText(content, NAME_CAP);
		}
	}
	return clipText(attribute(element, 'title'), NAME_CAP);
}
/**
 * Name of a control that lists the controls inside it. Authoring name first,
 * otherwise its own text with each nested control's subtree left out.
 * @param {Element} element - The control.
 * @returns {string} Name capped at 80 characters.
 */
export function nameAsideControls(element) {
	const authored = ariaNameOf(element);
	if (authored) {
		return clipText(authored, NAME_CAP);
	}
	return clipText(contentName(element, true), NAME_CAP);
}
function firstLegend(fieldset) {
	const listed = flatChildren(fieldset);
	const count = listed.length;
	for (let index = 0; index < count; index++) {
		const child = listed[index];
		if (child.nodeType === 1 && child.localName === 'legend') {
			return child;
		}
	}
	return null;
}
/*
 * A disabled fieldset does not disable controls in its first legend.
 * The walk keeps going so an outer disabled fieldset still counts.
 */
function insideLegend(element, legend, fieldset) {
	let current = element;
	while (current) {
		if (current === legend) {
			return true;
		}
		if (current === fieldset) {
			return false;
		}
		current = flatParent(current);
	}
	return false;
}
/*
 * A disabled fieldset disables form controls. A link inside it stays enabled.
 */
function isFieldsetControl(element) {
	const tag = element.localName;
	if (tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'fieldset') {
		return true;
	}
	return element.isWebComponent === true && element.constructor?.formAssociated === true;
}
function disabledByFieldset(element) {
	if (!isFieldsetControl(element)) {
		return false;
	}
	return insideDisabledFieldset(element);
}
function insideDisabledFieldset(element) {
	let current = flatParent(element);
	while (current) {
		if (current.nodeType === 1 && current.localName === 'fieldset' && current.disabled === true) {
			const legend = firstLegend(current);
			if (!legend || !insideLegend(element, legend, current)) {
				return true;
			}
		}
		current = flatParent(current);
	}
	return false;
}
function disclosureFlag(element) {
	if (element.localName === 'summary') {
		const details = element.parentElement;
		if (details && details.localName === 'details' && details.open === true) {
			return 'expanded';
		}
		return 'collapsed';
	}
	const expanded = attribute(element, 'aria-expanded');
	if (expanded === 'true') {
		return 'expanded';
	}
	if (expanded === 'false') {
		return 'collapsed';
	}
	return '';
}
/**
 * State flags in spec order.
 * @param {Element} element - Candidate element.
 * @param {string} role - Role from `roleOf`. Unused; kept for the builder signature.
 * @returns {string[]} Flags.
 */
export function flagsOf(element, role) {
	const flags = [];
	const disabled = element.hasAttribute('disabled') || attribute(element, 'aria-disabled') === 'true' || disabledByFieldset(element);
	if (disabled) {
		flags.push('disabled');
	}
	if (element.indeterminate === true || attribute(element, 'aria-checked') === 'mixed') {
		flags.push('mixed');
	} else if (element.checked === true || attribute(element, 'aria-checked') === 'true') {
		flags.push('checked');
	}
	if (attribute(element, 'aria-selected') === 'true' || (element.localName === 'option' && element.selected === true)) {
		flags.push('selected');
	}
	if (attribute(element, 'aria-pressed') === 'true') {
		flags.push('pressed');
	}
	const disclosure = disclosureFlag(element);
	if (disclosure) {
		flags.push(disclosure);
	}
	if (element.hasAttribute('aria-current') && attribute(element, 'aria-current') !== 'false') {
		flags.push('current');
	}
	if (element.hasAttribute('required') || element.required === true || attribute(element, 'aria-required') === 'true') {
		flags.push('required');
	}
	if (element.hasAttribute('readonly') || element.readOnly === true || attribute(element, 'aria-readonly') === 'true') {
		flags.push('readonly');
	}
	if (attribute(element, 'aria-invalid') === 'true') {
		flags.push('invalid');
	}
	if (attribute(element, 'aria-busy') === 'true') {
		flags.push('busy');
	}
	return flags;
}
function rangeNumbers(element) {
	if (element.localName === 'progress') {
		return {
			min: '0',
			max: String(element.max),
			current: element.hasAttribute('value') ? String(element.value) : '',
		};
	}
	if (element.localName === 'meter') {
		return {
			min: String(element.min),
			max: String(element.max),
			current: String(element.value),
		};
	}
	if (element.localName === 'input') {
		return {
			min: String(element.min),
			max: String(element.max),
			current: String(element.value),
		};
	}
	const text = condenseText(attribute(element, 'aria-valuetext'));
	const now = attribute(element, 'aria-valuenow');
	return {
		min: attribute(element, 'aria-valuemin'),
		max: attribute(element, 'aria-valuemax'),
		current: text || now,
	};
}
function rangeValue(element) {
	const numbers = rangeNumbers(element);
	if (!numbers.current) {
		return '';
	}
	if (!numbers.min && !numbers.max) {
		return numbers.current;
	}
	return `${numbers.current} (${numbers.min}–${numbers.max})`;
}
function selectValue(element) {
	const chosen = element.selectedOptions;
	if (!chosen) {
		return '';
	}
	const parts = [];
	const count = chosen.length;
	for (let index = 0; index < count; index++) {
		const label = condenseText(chosen[index].label || chosen[index].textContent || '');
		if (label) {
			parts.push(label);
		}
	}
	return parts.join(', ');
}
/**
 * First native control under `element` that is not pruned. `element` itself is not tested.
 * @param {Element} element - Root of the search.
 * @returns {Element|null} The control, or null.
 */
export function firstNativeControl(element) {
	return findFlat(element, isNativeControl, isPruned);
}
/**
 * First control inside `element` that is not pruned. Native or by role.
 * `element` itself is not tested, and one `findFlat` walk does the search.
 * @param {Element} element - Root of the search.
 * @returns {Element|null} The control, or null.
 */
export function firstInnerControl(element) {
	return findFlat(element, isControlElement, isPruned);
}
function containsNativeControl(element) {
	return firstNativeControl(element) !== null;
}
/**
 * Detail-mode value. A password contributes `•••` only when it holds a value.
 * @param {Element} element - Candidate element.
 * @param {string} role - Role from `roleOf`.
 * @returns {string} Value text, or empty when the element has none.
 */
function readValue(element, role) {
	if (!isElement(element)) {
		return '';
	}
	if (element.localName === 'input' && element.type === 'password') {
		if (!isString(element.value) || element.value.length === 0) {
			return '';
		}
		return '•••';
	}
	if (role === 'slider' || role === 'progressbar' || role === 'meter') {
		return rangeValue(element);
	}
	if (element.localName === 'select') {
		return selectValue(element);
	}
	if (role === 'textbox' || role === 'searchbox' || role === 'spinbutton' || role === 'combobox') {
		return condenseText(String(element.value ?? ''));
	}
	const formAssociated = element.isWebComponent === true && element.constructor?.formAssociated === true;
	if (formAssociated && !containsNativeControl(element)) {
		if (isUndefined(element.value) || isNull(element.value)) {
			return '';
		}
		return condenseText(String(element.value));
	}
	return '';
}
/**
 * Select options as `[a|b|c]`, at most 20, then `|+N`.
 * @param {Element} element - A select, or anything else.
 * @returns {string} Bracketed options, or empty.
 */
export function optionsOf(element) {
	if (!isElement(element) || element.localName !== 'select' || !element.options) {
		return '';
	}
	const options = element.options;
	const count = options.length;
	if (count === 0) {
		return '';
	}
	const shown = count > 20 ? 20 : count;
	const parts = [];
	for (let index = 0; index < shown; index++) {
		parts.push(condenseText(options[index].label || options[index].textContent || ''));
	}
	if (count > 20) {
		parts.push(`+${count - 20}`);
	}
	return `[${parts.join('|')}]`;
}
/**
 * Native controls whose subtree is a value, not more nodes.
 * @param {Element} element - Candidate element.
 * @returns {boolean} True for button, textarea, select, summary and non-hidden input.
 */
export function isNativeControl(element) {
	if (!isElement(element)) {
		return false;
	}
	const tag = element.localName;
	if (tag === 'button' || tag === 'textarea' || tag === 'select' || tag === 'summary') {
		return true;
	}
	return tag === 'input' && element.type !== 'hidden';
}
export { readValue as valueOf };
