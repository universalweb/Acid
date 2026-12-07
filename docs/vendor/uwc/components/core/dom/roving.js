import { clamp } from '../utilities.js';
/**
 * Circular index walk used by roving tabindex.
 * Starts one step off currentIndex and returns the first index whose
 * predicate is true. A full miss returns -1. The modulo matches the
 * tabs walk, including a currentIndex of -1.
 * @param {number} currentIndex - Index to step away from.
 * @param {number} delta - +1 or -1. Zero returns -1.
 * @param {number} itemCount - Length of the walk.
 * @param {Function} isEnabled - Called as isEnabled.call(owner, index). Must return true.
 * @param {object} [owner] - Receiver for isEnabled.
 * @returns {number} Enabled index, or -1.
 */
export function wrapEnabledIndex(currentIndex, delta, itemCount, isEnabled, owner) {
	if (!itemCount || !delta) {
		return -1;
	}
	let nextIndex = (currentIndex + delta + itemCount) % itemCount;
	for (let step = 0; step < itemCount; step += 1) {
		if (isEnabled.call(owner, nextIndex) === true) {
			return nextIndex;
		}
		nextIndex = (nextIndex + delta + itemCount) % itemCount;
	}
	return -1;
}
/**
 * The stop delta places away from current in a list of enabled stops. With no
 * current stop (current not in the list), forward enters at the first stop
 * and backward at the last; wrapEnabledIndex instead follows the tabs walk.
 * A walk past an end wraps when wrap is true and stops at that end otherwise.
 * @param {number[]} stops - Enabled indexes, in order.
 * @param {number} current - The index the cursor is on.
 * @param {number} delta - How many stops to move. Negative moves back.
 * @param {boolean} wrap - Whether a walk past an end comes round.
 * @returns {number} The index of the next stop, or -1 when there are none.
 */
export function nextStop(stops, current, delta, wrap) {
	const count = stops.length;
	if (count === 0) {
		return -1;
	}
	const position = stops.indexOf(current);
	if (position === -1) {
		return delta > 0 ? stops[0] : stops[count - 1];
	}
	if (wrap === true) {
		return stops[(((position + delta) % count) + count) % count];
	}
	return stops[clamp(position + delta, 0, count - 1)];
}
/**
 * Focus an element that takes the keys but never shows focus: a container
 * that routes keys for roving, such as a menu panel, or the handle a
 * pointer press hands the keys to, such as ui-panel's. focusVisible false
 * keeps it off :focus-visible, where util-focus drops box-shadow and would
 * take a panel's elevation, and where a handle's outline would show on a click.
 * @param {HTMLElement} panel - The element to focus.
 * @returns {void}
 */
export function focusPanel(panel) {
	panel.focus({
		preventScroll: true,
		focusVisible: false,
	});
}
