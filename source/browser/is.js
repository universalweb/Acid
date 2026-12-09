import { isNumber } from '../types/isNumber.js';
/**
 * Checks whether `source` has a numeric nodeType.
 *
 * @function isDom
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when nodeType is a number.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from '@universalweb/acid';
 * const { isDom } = await import(pathToFileURL(path.resolve('source/browser/is.js')).href);
 * assert(isDom({ nodeType: 1 }), true);
 * assert(isDom({ nodeType: 9 }), true);
 * assert(isDom({ length: 0 }), false);
 * assert(isDom({}), false);
 * assert(isDom(1), false);
 * assert(isDom('a'), false);
 */
export function isDom(source) {
	return isNumber(source?.nodeType);
}
/**
 * Checks if the value is a HTMLCollection.
 *
 * @function isHTMLCollection
 * @category browser
 * @ignoreTest
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isHTMLCollection, assert } from '@universalweb/acid';
 * document.body.innerHTML = '<div class="test"></div>';
 * assert(isHTMLCollection(document.getElementsByClassName('test')), true);
 */
export function isHTMLCollection(source) {
	return source?.constructor === HTMLCollection;
}
/**
 * Checks if the value is a NodeList.
 *
 * @function isNodeList
 * @category browser
 * @ignoreTest
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isNodeList, assert } from '@universalweb/acid';
 * document.body.innerHTML = '<div class="test"></div>';
 * assert(isNodeList(document.querySelectorAll('.test')), true);
 */
export function isNodeList(source) {
	return source?.constructor === NodeList;
}
