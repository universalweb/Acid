/**
 * Checks if the event's key is Enter.
 *
 * @function isEnter
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {Object} eventObject - Object to be checked.
 * @returns {Boolean} - Returns true if the key property of the event is 'Enter'.
 *
 * @example
 * import { isEnter, assert } from '@universalweb/acid';
 * assert(isEnter({ key: 'Enter' }), true);
 * assert(isEnter({ key: 'Escape' }), false);
 */
export function isEnter(eventObject) {
	return eventObject.key === 'Enter';
}

