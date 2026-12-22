import { isString } from '../types/isString.js';
/**
 * A string is queried against the document. Any other value is returned as it is.
 *
 * @function resolveTarget
 * @category browser
 * @param {*} target - A selector, or a value that passes through.
 * @returns {*} - The queried element, null when a selector matches nothing, or `target` when it is not a string.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { resolveTarget } = await import(pathToFileURL(path.resolve('source/browser/resolveTarget.js')).href);
 * const passed = { tagName: 'DIV' };
 * assert(resolveTarget(null), null);
 * assert(resolveTarget(1), 1);
 * assert(resolveTarget(passed), passed);
 * let failed = false;
 * try {
 * 	resolveTarget('body');
 * } catch (error) {
 * 	failed = error.name === 'ReferenceError';
 * }
 * assert(failed, true);
 */
export function resolveTarget(target) {
	if (isString(target)) {
		return document.querySelector(target);
	}
	return target;
}
