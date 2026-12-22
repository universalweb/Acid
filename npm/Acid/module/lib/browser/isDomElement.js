import { isElementShape, isRealmInstance } from './domKind.js';
/**
 * True for an Element, including SVG and MathML.
 * Text, documents, fragments, and collections are not elements.
 *
 * @function isDomElement
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is an element.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isDomElement } = await import(pathToFileURL(path.resolve('source/browser/isDomElement.js')).href);
 * const { isDomNode } = await import(pathToFileURL(path.resolve('source/browser/isDomNode.js')).href);
 * assert(isDomElement({ nodeType: 1, nodeName: 'DIV', tagName: 'DIV' }), true);
 * assert(isDomElement({ nodeType: 1, nodeName: 'svg', localName: 'svg' }), true);
 * const missingName = { nodeType: 1, tagName: 'DIV' };
 * assert(isDomNode(missingName), false);
 * assert(isDomElement(missingName), false);
 * assert(isDomElement({ nodeType: 1, localName: 'div' }), false);
 * assert(isDomElement({ nodeType: 3, nodeName: '#text' }), false);
 * assert(isDomElement({ nodeType: 9, nodeName: '#document' }), false);
 * assert(isDomElement({ nodeType: 11, nodeName: '#document-fragment' }), false);
 * assert(isDomElement({ nodeType: 1 }), false);
 * assert(isDomElement({ nodeType: '1', tagName: 'DIV' }), false);
 * assert(isDomElement(null), false);
 */
export function isDomElement(source) {
	return isRealmInstance(source, 'Element') || isElementShape(source);
}
