import { isDomElement } from './isDomElement.js';
/**
 * Deprecated name for `isDomElement`.
 *
 * @deprecated Use isDomElement.
 * @function isElement
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is an element.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isElement } = await import(pathToFileURL(path.resolve('source/browser/isElement.js')).href);
 * assert(isElement({ nodeType: 1, nodeName: 'DIV', tagName: 'DIV' }), true);
 * assert(isElement({ nodeType: 3, nodeName: '#text' }), false);
 * assert(isElement(null), false);
 */
export function isElement(source) {
	return isDomElement(source);
}
