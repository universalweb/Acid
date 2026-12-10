import { isNodeShape, isRealmInstance } from './domKind.js';
/**
 * True for any DOM Node: element, text, comment, document, fragment, or attribute.
 * A collection is not a node. A numeric nodeType without a string nodeName is not a node.
 *
 * @function isDomNode
 * @category browser
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - True when `source` is a node.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { isDomNode } = await import(pathToFileURL(path.resolve('source/browser/isDomNode.js')).href);
 * assert(isDomNode({ nodeType: 1, nodeName: 'DIV', tagName: 'DIV' }), true);
 * assert(isDomNode({ nodeType: 3, nodeName: '#text' }), true);
 * assert(isDomNode({ nodeType: 9, nodeName: '#document' }), true);
 * assert(isDomNode({ nodeType: 11, nodeName: '#document-fragment' }), true);
 * assert(isDomNode({ nodeType: 1 }), false);
 * assert(isDomNode({ nodeType: NaN, nodeName: 'X' }), false);
 * assert(isDomNode({ nodeType: 0, nodeName: 'X' }), false);
 * assert(isDomNode({ nodeType: 99, nodeName: 'X' }), false);
 * assert(isDomNode({ nodeType: 1.5, nodeName: 'X' }), false);
 * assert(isDomNode({ nodeType: '1', nodeName: 'DIV' }), false);
 * assert(isDomNode({
 * 	nodeType: 1,
 * 	nodeName: { constructor: String },
 * 	tagName: 'DIV',
 * }), false);
 * assert(isDomNode({
 * 	length: 0,
 * 	[Symbol.toStringTag]: 'NodeList',
 * }), false);
 * assert(isDomNode(null), false);
 * assert(isDomNode(1), false);
 */
export function isDomNode(source) {
	return isRealmInstance(source, 'Node') || isNodeShape(source);
}
