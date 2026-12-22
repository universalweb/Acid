import { isNodeShape, isRealmInstance, objectBrand } from './domKind.js';
import { isDomElement } from './isDomElement.js';
const DOCUMENT_FRAGMENT_NODE = 11;
/**
 * True for a ShadowRoot. A plain document fragment has no element host, so it is not one.
 * A missing ShadowRoot global does not throw.
 *
 * @function isShadowRoot
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is a shadow root.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isShadowRoot } = await import(pathToFileURL(path.resolve('source/browser/isShadowRoot.js')).href);
 * const element = { nodeType: 1, nodeName: 'DIV', tagName: 'DIV' };
 * assert(isShadowRoot({
 * 	nodeType: 11,
 * 	nodeName: '#document-fragment',
 * 	host: element,
 * }), true);
 * assert(isShadowRoot({ nodeType: 11, nodeName: '#document-fragment' }), false);
 * assert(isShadowRoot({ [Symbol.toStringTag]: 'ShadowRoot' }), true);
 * assert(isShadowRoot(element), false);
 * assert(isShadowRoot(null), false);
 */
export function isShadowRoot(source) {
	if (isRealmInstance(source, 'ShadowRoot') || objectBrand(source) === '[object ShadowRoot]') {
		return true;
	}
	// A shadow root is a document fragment that points at an element host.
	if (isNodeShape(source) === false || source.nodeType !== DOCUMENT_FRAGMENT_NODE) {
		return false;
	}
	return isDomElement(source.host);
}
