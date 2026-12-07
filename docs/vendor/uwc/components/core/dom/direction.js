/**
 * Inline direction of an element, and the logical side a side word names.
 * The nearest dir attribute wins. Computed direction is the fallback
 * when no ancestor sets dir.
 */
import { isElement } from '../utilities.js';
// The physical side words a caller may still write, and the logical side each one names.
const LOGICAL_SIDES = new Map([
	[
		'left',
		'start',
	],
	[
		'right',
		'end',
	],
	[
		'top',
		'block-start',
	],
	[
		'bottom',
		'block-end',
	],
]);
/**
 * The logical side a side word names. left and right are the inline start
 * and end, and top and bottom the block start and end, so a right-to-left
 * page turns left and right with its script. Any other word comes back as
 * it was: the caller decides which sides it takes.
 * @param {string} side - A side word, physical or logical.
 * @returns {string} The logical side, or the word as it was.
 */
export function logicalSide(side) {
	return LOGICAL_SIDES.get(side) ?? side;
}
/**
 * True when the element's inline axis is right-to-left.
 * @param {Element|null} element - Element to read.
 * @returns {boolean} True when direction is rtl.
 */
export function inlineIsRtl(element) {
	if (!isElement(element)) {
		return false;
	}
	let current = element;
	while (current) {
		const dirAttr = current.getAttribute?.('dir');
		if (dirAttr === 'rtl') {
			return true;
		}
		if (dirAttr === 'ltr') {
			return false;
		}
		current = current.parentNode || current.host;
	}
	return getComputedStyle(element).direction === 'rtl';
}
