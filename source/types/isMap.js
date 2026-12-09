/**
 * Checks if the value is a Map. Subclasses of Map are included.
 *
 * @function isMap
 * @category type
 * @param {*} source - Object to be checked.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isMap, assert } from '@universalweb/acid';
 * assert(isMap(new Map()), true);
 * assert([new Map(), null].filter(isMap).length, 1);
 *
 * @example
 * import { isMap, assert } from '@universalweb/acid';
 * class TagMap extends Map {}
 * assert(isMap(new TagMap()), true);
 * assert(isMap({ constructor: Map }), false);
 */
export function isMap(source) {
	return source instanceof Map;
}
