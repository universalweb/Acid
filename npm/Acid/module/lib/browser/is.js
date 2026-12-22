import { isRealmInstance, objectBrand } from './domKind.js';
import { isDomNode } from './isDomNode.js';
/**
 * True for a DOM node, a NodeList, or an HTMLCollection.
 * A numeric nodeType alone is not enough, and this does not throw where the DOM is absent.
 *
 * @function isDom
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True for a node or a node collection.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isDom } = await import(pathToFileURL(path.resolve('source/browser/is.js')).href);
 * assert(isDom({ nodeType: 1, nodeName: 'DIV', tagName: 'DIV' }), true);
 * assert(isDom({ nodeType: 3, nodeName: '#text' }), true);
 * assert(isDom({ nodeType: 9, nodeName: '#document' }), true);
 * assert(isDom({ nodeType: 11, nodeName: '#document-fragment' }), true);
 * assert(isDom({ nodeType: 1 }), false);
 * assert(isDom({ nodeType: 9 }), false);
 * assert(isDom({ nodeType: NaN, nodeName: 'X' }), false);
 * assert(isDom({ nodeType: 0, nodeName: 'X' }), false);
 * assert(isDom({ nodeType: 99, nodeName: 'X' }), false);
 * assert(isDom({ nodeType: 1.5, nodeName: 'X' }), false);
 * assert(isDom({ nodeType: '1', nodeName: 'DIV', tagName: 'DIV' }), false);
 * assert(isDom({ length: 0 }), false);
 * assert(isDom({}), false);
 * assert(isDom(null), false);
 * assert(isDom(1), false);
 * assert(isDom('a'), false);
 * assert(isDom({
 * 	length: 0,
 * 	item() {
 * 		return null;
 * 	},
 * 	[Symbol.toStringTag]: 'NodeList',
 * }), true);
 * assert(isDom({
 * 	length: 0,
 * 	item() {
 * 		return null;
 * 	},
 * 	namedItem() {
 * 		return null;
 * 	},
 * 	[Symbol.toStringTag]: 'HTMLCollection',
 * }), true);
 * assert(isDom({
 * 	length: 0,
 * 	item() {
 * 		return null;
 * 	},
 * }), false);
 */
export function isDom(source) {
	return isDomNode(source) || isNodeList(source) || isHTMLCollection(source);
}
/**
 * True for an HTMLCollection, including one from another realm.
 * A missing HTMLCollection global returns false.
 *
 * @function isHTMLCollection
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is an HTMLCollection.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isHTMLCollection } = await import(pathToFileURL(path.resolve('source/browser/is.js')).href);
 * assert(isHTMLCollection(null), false);
 * assert(isHTMLCollection({ length: 0 }), false);
 * assert(isHTMLCollection({
 * 	length: 0,
 * 	item() {
 * 		return null;
 * 	},
 * 	namedItem() {
 * 		return null;
 * 	},
 * }), false);
 * assert(isHTMLCollection({
 * 	length: 1,
 * 	item() {
 * 		return null;
 * 	},
 * 	namedItem() {
 * 		return null;
 * 	},
 * 	[Symbol.toStringTag]: 'HTMLCollection',
 * }), true);
 * assert(isHTMLCollection({
 * 	length: 0,
 * 	[Symbol.toStringTag]: 'NodeList',
 * }), false);
 */
export function isHTMLCollection(source) {
	return isRealmInstance(source, 'HTMLCollection') || objectBrand(source) === '[object HTMLCollection]';
}
/**
 * True for a NodeList, including one from another realm.
 * A missing NodeList global returns false.
 *
 * @function isNodeList
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is a NodeList.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isNodeList } = await import(pathToFileURL(path.resolve('source/browser/is.js')).href);
 * assert(isNodeList(null), false);
 * assert(isNodeList({ length: 0 }), false);
 * assert(isNodeList({
 * 	length: 0,
 * 	item() {
 * 		return null;
 * 	},
 * }), false);
 * assert(isNodeList({
 * 	length: 0,
 * 	item() {
 * 		return null;
 * 	},
 * 	[Symbol.toStringTag]: 'NodeList',
 * }), true);
 * assert(isNodeList({ nodeType: 1, nodeName: 'DIV', tagName: 'DIV' }), false);
 */
export function isNodeList(source) {
	return isRealmInstance(source, 'NodeList') || objectBrand(source) === '[object NodeList]';
}
