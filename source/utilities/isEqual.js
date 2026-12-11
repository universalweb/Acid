import { everyArray } from '../arrays/every.js';
import { comparePair } from '../internal/comparePairs.js';
import { keys } from '../objects/keys.js';
import { getType } from '../types/getType.js';
import { hasValue } from '../types/hasValue.js';
import { isArray } from '../types/isArray.js';
import { isBuffer } from '../types/isBuffer.js';
import { isDate } from '../types/isDate.js';
import { isMap } from '../types/isMap.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { isPrimitive } from '../types/isPrimitive.js';
import { isRegex } from '../types/isRegex.js';
import { isSet } from '../types/isSet.js';
import { isTypedArray } from '../types/isTypedArray.js';
import { noValue } from '../types/noValue.js';
import { equalLeaf } from './equalLeaf.js';
import { propertyMatch } from './propertyMatch.js';
function isEqualToTargetItem(item, index, source, sourceLength, target) {
	return isEqual(item, target[index]);
}
function arrayItemsMatch(source, target) {
	return everyArray(source, isEqualToTargetItem, target);
}
// Typed-array elements and bytes are numbers or bigints, so the leaf is the whole compare; equalLeaf keeps NaN equal to NaN.
function numericItemsMatch(source, target) {
	const itemCount = source.length;
	for (let index = 0; index < itemCount; index++) {
		if (equalLeaf(source[index], target[index]) === false) {
			return false;
		}
	}
	return true;
}
// The kinds are the exact constructors; SharedArrayBuffer is looked up lazily because a bare reference throws where it is not exposed.
function isBinaryContainer(source) {
	const kind = getType(source);
	if (kind === ArrayBuffer) {
		return true;
	}
	if (hasValue(globalThis.SharedArrayBuffer) && kind === globalThis.SharedArrayBuffer) {
		return true;
	}
	return ArrayBuffer.isView(source) && !isTypedArray(source);
}
function getByteWindow(container) {
	if (ArrayBuffer.isView(container)) {
		return new Uint8Array(container.buffer, container.byteOffset, container.byteLength);
	}
	return new Uint8Array(container);
}
// Lengths are compared first, so two empty (or detached) containers are equal before any window is built.
function isEqualBinary(source, target) {
	const byteLength = source.byteLength;
	if (byteLength !== target.byteLength) {
		return false;
	}
	if (!byteLength) {
		return true;
	}
	return numericItemsMatch(getByteWindow(source), getByteWindow(target));
}
function isEqualMap(source, target) {
	if (isMap(target) === false || source.size !== target.size) {
		return false;
	}
	for (const [
		key,
		value,
	] of source) {
		if (target.has(key) === false || isEqual(value, target.get(key)) === false) {
			return false;
		}
	}
	return true;
}
function collectObjectItems(source) {
	const objectItems = [];
	for (const item of source) {
		if (isPrimitive(item) === false) {
			objectItems.push(item);
		}
	}
	return objectItems;
}
function objectItemsPair(sourceObjects, targetObjects) {
	const objectCount = targetObjects.length;
	const used = new Array(objectCount);
	for (let sourceIndex = 0; sourceIndex < objectCount; sourceIndex++) {
		const item = sourceObjects[sourceIndex];
		let matched = false;
		for (let index = 0; index < objectCount; index++) {
			if (used[index]) {
				continue;
			}
			if (isEqual(item, targetObjects[index])) {
				used[index] = true;
				matched = true;
				break;
			}
		}
		if (matched === false) {
			return false;
		}
	}
	return true;
}
/*
	A primitive is isEqual only to the identical primitive (=== or both NaN: SameValueZero, the rule Set.has uses), so primitives are
	matched with target.has. With equal sizes, all source primitives present and equal object counts, the primitives match exactly
	and only the object items need the pairwise deep compare.
*/
function isEqualSet(source, target) {
	if (isSet(target) === false || source.size !== target.size) {
		return false;
	}
	const sourceObjects = [];
	for (const item of source) {
		if (isPrimitive(item)) {
			if (target.has(item) === false) {
				return false;
			}
		} else {
			sourceObjects.push(item);
		}
	}
	const targetObjects = collectObjectItems(target);
	if (sourceObjects.length !== targetObjects.length) {
		return false;
	}
	return objectItemsPair(sourceObjects, targetObjects);
}
/**
 * Performs a deep comparison between two values.
 * Arrays equal only arrays, and a typed array equals only a typed array of the same type.
 * Supports plain objects, arrays, maps, sets, typed arrays, buffers, ArrayBuffers, SharedArrayBuffers, DataViews, dates, and regexes.
 * Binary data is compared byte by byte and only against the same kind: a Buffer, a typed array, an ArrayBuffer and a DataView never equal each other.
 * A cyclic structure is safe: a pair of containers met again while it is still being compared counts as equal.
 *
 * @function isEqual
 * @type {Function}
 * @category utility
 * @param {*} source - Source value.
 * @param {*} target - Value to be compared.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * assert(isEqual({a: [1, 2, 3]}, {a: [1, 2, 3]}), true);
 * assert(isEqual([1, 2], [1, 2, 3]), false);
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * assert(isEqual([], []), true);
 * assert(isEqual({}, {}), true);
 * assert(isEqual({ a: [] }, { a: [] }), true);
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * assert(isEqual(new ArrayBuffer(2), new ArrayBuffer(2)), true);
 * assert(isEqual(new Uint8Array([1, 2]).buffer, new Uint8Array([1, 3]).buffer), false);
 * assert(isEqual(new ArrayBuffer(2), new ArrayBuffer(3)), false);
 * assert(isEqual(new DataView(new Uint8Array([9, 1, 2]).buffer, 1), new DataView(new Uint8Array([1, 2]).buffer)), true);
 * assert(isEqual(new ArrayBuffer(1), new DataView(new ArrayBuffer(1))), false);
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * assert(isEqual(Buffer.from('a'), new Uint8Array([97])), false);
 * assert(isEqual(new Uint8Array([97]), Buffer.from('a')), false);
 * assert(isEqual(Buffer.from('a'), Buffer.from('a')), true);
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * assert(isEqual(new Uint8Array([1]), new Int8Array([1])), false);
 * assert(isEqual(new Uint8Array([1]), [1]), false);
 * assert(isEqual([1], { 0: 1, length: 1 }), false);
 * assert(isEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2])), true);
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * assert(isEqual(NaN, NaN), true);
 * assert(isEqual([NaN], [NaN]), true);
 * assert(isEqual(new Float64Array([NaN]), new Float64Array([NaN])), true);
 * assert(isEqual(NaN, 0), false);
 * assert(isEqual(new Set([1]), new Set([1])), true);
 * assert(isEqual(new Set([1]), new Set([1, 2])), false);
 * assert(isEqual(new Map([['a', 1]]), new Map([['a', 1]])), true);
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * const cyclicSource = {};
 * cyclicSource.self = cyclicSource;
 * const cyclicTarget = {};
 * cyclicTarget.self = cyclicTarget;
 * assert(isEqual(cyclicSource, cyclicTarget), true);
 * assert(isEqual(cyclicSource, { self: {} }), false);
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * assert(isEqual(new Set([1, 'a', {x: 1}]), new Set([{x: 1}, 'a', 1])), true);
 * assert(isEqual(new Set([1, {x: 1}]), new Set([1, {x: 2}])), false);
 * assert(isEqual(new Set([NaN]), new Set([NaN])), true);
 * assert(isEqual(new Set([1, {x: 1}]), new Set([2, {x: 1}])), false);
 * assert(isEqual(new Float64Array([NaN, 1]), new Float64Array([NaN, 1])), true);
 * assert(isEqual(new Float64Array([0]), new Float64Array([-0])), true);
 * assert(isEqual(new BigInt64Array([1n]), new BigInt64Array([1n])), true);
 */
export function isEqual(source, target) {
	if (equalLeaf(source, target)) {
		return true;
	}
	if (noValue(source) || noValue(target)) {
		return false;
	}
	if (typeof source !== typeof target) {
		return false;
	}
	if (isBuffer(source) || isBuffer(target)) {
		return isBuffer(source) && isBuffer(target) && source.equals(target);
	}
	if (isDate(source)) {
		return isDate(target) && source.getTime() === target.getTime();
	}
	if (isRegex(source)) {
		return isRegex(target) && source.source === target.source && source.flags === target.flags;
	}
	if (isBinaryContainer(source)) {
		return getType(source) === getType(target) && isEqualBinary(source, target);
	}
	if (isTypedArray(source)) {
		return getType(source) === getType(target) && source.length === target.length && numericItemsMatch(source, target);
	}
	if (isArray(source)) {
		return isArray(target) && source.length === target.length && comparePair(source, target, arrayItemsMatch);
	}
	if (isPlainObject(source)) {
		if (!isPlainObject(target)) {
			return false;
		}
		const sourceKeys = keys(source);
		if (sourceKeys.length !== keys(target).length) {
			return false;
		}
		return comparePair(source, target, propertyMatch, sourceKeys);
	}
	if (isMap(source)) {
		return comparePair(source, target, isEqualMap);
	}
	if (isSet(source)) {
		return comparePair(source, target, isEqualSet);
	}
	return false;
}
