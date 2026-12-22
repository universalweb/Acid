import { isRealmInstance } from './domKind.js';
import { isDomElement } from './isDomElement.js';
const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';
/**
 * True for an HTML element. SVG and MathML elements are not HTML elements.
 * A missing HTMLElement global does not throw.
 *
 * @function isHTMLElement
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is an HTML element.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isHTMLElement } = await import(pathToFileURL(path.resolve('source/browser/isHTMLElement.js')).href);
 * assert(isHTMLElement({
 * 	nodeType: 1,
 * 	nodeName: 'DIV',
 * 	tagName: 'DIV',
 * 	namespaceURI: 'http://www.w3.org/1999/xhtml',
 * }), true);
 * assert(isHTMLElement({
 * 	nodeType: 1,
 * 	nodeName: 'svg',
 * 	tagName: 'svg',
 * 	namespaceURI: 'http://www.w3.org/2000/svg',
 * }), false);
 * assert(isHTMLElement({ nodeType: 1, nodeName: 'DIV', tagName: 'DIV' }), false);
 * assert(isHTMLElement(null), false);
 */
export function isHTMLElement(source) {
	if (isRealmInstance(source, 'HTMLElement')) {
		return true;
	}
	return isDomElement(source) && source.namespaceURI === HTML_NAMESPACE;
}
