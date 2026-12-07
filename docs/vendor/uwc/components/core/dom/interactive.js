/*
	interactive — whether an element takes a press or the keys of its own.
	A press or a key that lands on such an element belongs to it, so a surface
	around it reads this before it acts on the press itself: a pressable table
	row leaves a press on a link in a cell to the link, a row walk leaves a key
	typed into a field to the field, and a pointer follower changes shape over
	one. The caller keeps the policy: which part of an event's path it reads,
	and what a disabled control means to it.
	Author: Thomas Marchi
	Date: 2026-11-18
*/
// The tags that take a press of their own. A link takes one only with an href.
const CONTROL_TAGS = new Set([
	'A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY', 'LABEL',
]);
const INTERACTIVE_ROLES = new Set([
	'button',
	'checkbox',
	'combobox',
	'link',
	'menuitem',
	'menuitemcheckbox',
	'menuitemradio',
	'option',
	'radio',
	'slider',
	'spinbutton',
	'switch',
	'tab',
	'treeitem',
]);
/**
 * True for a native control: a link with an href, a button, a form field or
 * its label, or a summary.
 * @param {Element} element - The element to read.
 * @returns {boolean} True when the element is one.
 */
export function isNativeInteractive(element) {
	if (!CONTROL_TAGS.has(element?.tagName)) {
		return false;
	}
	return element.tagName !== 'A' || element.hasAttribute('href');
}
/**
 * True for an element that takes a press of its own: a native control, an
 * interactive ARIA role, or a tabindex of 0 or more.
 * @param {Element} element - The element to read.
 * @returns {boolean} True when the element is one.
 */
export function isInteractive(element) {
	if (CONTROL_TAGS.has(element.tagName)) {
		return isNativeInteractive(element);
	}
	if (INTERACTIVE_ROLES.has(element.getAttribute('role'))) {
		return true;
	}
	const tabIndex = element.getAttribute('tabindex');
	return tabIndex !== null && Number(tabIndex) >= 0;
}
