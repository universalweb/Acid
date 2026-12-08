const unsafeKeys = new Set([
	'__proto__',
	'constructor',
	'prototype',
]);
/**
 * Checks if a property key can reach a prototype when written through, which allows prototype pollution.
 *
 * @function isUnsafeKey
 * @category utility
 * @type {Function}
 * @param {*} key - Property key to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isUnsafeKey, assert } from '@universalweb/acid';
 * assert(isUnsafeKey('__proto__'), true);
 * assert(isUnsafeKey('constructor'), true);
 * assert(isUnsafeKey('prototype'), true);
 * assert(isUnsafeKey(['__proto__']), true);
 * assert(isUnsafeKey('name'), false);
 */
export function isUnsafeKey(key) {
	// Property access stringifies its key, so ['__proto__'] reaches the same slot as '__proto__'.
	return unsafeKeys.has(String(key));
}
