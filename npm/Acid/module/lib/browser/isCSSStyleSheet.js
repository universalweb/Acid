import { isRealmInstance, objectBrand } from './domKind.js';
/**
 * True for a CSSStyleSheet. A missing CSSStyleSheet global does not throw.
 *
 * @function isCSSStyleSheet
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is a CSS style sheet.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isCSSStyleSheet } = await import(pathToFileURL(path.resolve('source/browser/isCSSStyleSheet.js')).href);
 * assert(isCSSStyleSheet({ [Symbol.toStringTag]: 'CSSStyleSheet' }), true);
 * assert(isCSSStyleSheet({}), false);
 * assert(isCSSStyleSheet(null), false);
 * assert(isCSSStyleSheet({ nodeType: 1, nodeName: 'STYLE', tagName: 'STYLE' }), false);
 */
export function isCSSStyleSheet(source) {
	return isRealmInstance(source, 'CSSStyleSheet') || objectBrand(source) === '[object CSSStyleSheet]';
}
