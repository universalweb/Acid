/*
 * tabbable.js — the elements Tab reaches inside a box, in the order it reaches
 * them. The walk follows the flat tree: it enters open shadow roots and walks
 * a slot's assigned nodes, so a control inside a nested component, or light
 * DOM slotted into one, is found where it renders. A hidden, inert or
 * aria-hidden element hides everything under it. FocusTrap cycles through
 * these; a tile that hands focus into its content moves to the first.
 * Author: Universal Web
 * Date: 2026-11-06
 */
import { isElement } from '../utilities.js';
import { walkFlat } from './flatTree.js';
function isBlocked(node) {
	if (!isElement(node)) {
		return true;
	}
	if (node.hasAttribute('hidden') || node.inert === true) {
		return true;
	}
	if (node.getAttribute('aria-hidden') === 'true') {
		return true;
	}
	return false;
}
/**
 * Whether Tab stops on an element: a native control that is not disabled, a
 * link with an href, editable text, or any element with a tabindex of 0 or
 * more. A tabindex of -1 takes focus from script only, so Tab passes it.
 * @param {Element} node - The element to ask.
 * @returns {boolean} True when Tab stops on it.
 */
export function isTabbable(node) {
	if (!isElement(node) || isBlocked(node)) {
		return false;
	}
	if (node.hasAttribute('disabled') || node.disabled === true) {
		return false;
	}
	const tabIndexAttr = node.getAttribute('tabindex');
	if (tabIndexAttr === '-1') {
		return false;
	}
	const tagName = node.localName;
	if (tagName === 'a') {
		return node.hasAttribute('href') === true;
	}
	if (tagName === 'button' || tagName === 'select' || tagName === 'textarea') {
		return true;
	}
	if (tagName === 'input') {
		return node.type !== 'hidden';
	}
	if (tagName === 'iframe' || tagName === 'object' || tagName === 'embed') {
		return true;
	}
	if (tagName === 'audio' || tagName === 'video') {
		return node.hasAttribute('controls') === true;
	}
	if (tagName === 'summary') {
		return true;
	}
	if (node.isContentEditable === true) {
		return true;
	}
	if (tabIndexAttr !== null) {
		const tabIndex = Number(tabIndexAttr);
		return Number.isFinite(tabIndex) && tabIndex >= 0;
	}
	return false;
}
/*
 * Returning false skips the subtree. A blocked element hides its focusables,
 * and a non-element has none under it.
 */
function visitFocusable(node, results) {
	if (!isElement(node) || isBlocked(node)) {
		return false;
	}
	if (isTabbable(node)) {
		results.push(node);
	}
	return true;
}
/**
 * Every element Tab stops on inside a box, in flat-tree order. The box itself
 * is not one of them.
 * @param {Element|null} root - The box to walk.
 * @returns {Array<Element>} The tabbable elements; none for a missing box.
 */
export function collectFocusables(root) {
	const results = [];
	if (!root) {
		return results;
	}
	walkFlat(root, (node) => {
		return visitFocusable(node, results);
	});
	return results;
}
