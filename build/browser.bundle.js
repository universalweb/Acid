(function(global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ?  factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory((global.$ = {})));
})(this, function(exports) {
Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
// source/internal/chunkSize.js
/**
	* Normalizes a chunk size: truncated to an integer, and anything below 1 (NaN and a missing size included) counts as 1.
	*
	* @param {*} size - Requested chunk size.
	* @returns {Number} - A whole chunk size of at least 1.
	*/
	function chunkSize(size) {
		const wholeSize = Math.trunc(size);
		return wholeSize >= 1 ? wholeSize : 1;
	}

// source/types/isNull.js
/**
	* Checks if the value is null.
	*
	* @function isNull
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNull, assert } from 'Acid';
	* assert(isNull(null), true);
	*/
	function isNull(source) {
		return source === null;
	}

// source/types/isUndefined.js
/**
	* Checks if the value is undefined.
	*
	* @function isUndefined
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isUndefined, assert } from 'Acid';
	* assert(isUndefined(undefined), true);
	*/
	function isUndefined(source) {
		return source === void 0;
	}

// source/types/hasValue.js
/**
	* Checks if the value is not null or undefined.
	*
	* @function hasValue
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { hasValue, assert } from 'Acid';
	* assert(hasValue(1), true);
	*/
	function hasValue(source) {
		return !isUndefined(source) && !isNull(source);
	}

// source/types/noValue.js
/**
	* Checks if an object is null or undefined.
	*
	* @function noValue
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { noValue, assert } from 'Acid';
	* assert(noValue(null), true);
	* assert(noValue(undefined), true);
	* assert(noValue(1), false);
	* assert(noValue(0), false);
	*/
	function noValue(source) {
		return !hasValue(source);
	}

// source/arrays/chunk.js
/**
	* Chunks an array according to a user defined number.
	* Holes are skipped, so each chunk holds size kept items. A size below 1 counts as 1 and a fractional size is truncated.
	*
	* @function chunk
	* @category array
	* @type {Function}
	* @param {Array} array - Array to be chunked.
	* @param {Number} size - Number which determines the size of each chunk.
	* @returns {Array} - A chunked version of the source array.
	*
	* @example
	* import { chunk, assert } from 'Acid';
	* assert(chunk([1,2,3], 1), [[1],[2],[3]]);
	*
	* @example
	* import { chunk, assert } from 'Acid';
	* assert(chunk([, 1, 2], 2), [[1, 2]]);
	* assert(chunk([1, , 2, 3], 2), [[1, 2], [3]]);
	* assert(chunk([1, 2, 3], 0), [[1], [2], [3]]);
	* assert(chunk([1, 2, 3], 2.5), [[1, 2], [3]]);
	* assert(chunk(null), []);
	*/
	function chunk(array, size = 1) {
		const chunked = [];
		if (noValue(array)) return chunked;
		const itemsPerChunk = chunkSize(size);
		const arrayLength = array.length;
		let keptCount = 0;
		let currentChunk;
		for (let index = 0; index < arrayLength; index++) {
			if (!(index in array)) continue;
			if (keptCount % itemsPerChunk === 0) {
				currentChunk = [];
				chunked.push(currentChunk);
			}
			currentChunk.push(array[index]);
			keptCount++;
		}
		return chunked;
	}

// source/arrays/clear.js
/**
	* Clears the values out of an array.
	*
	* @function clearArray
	* @category array
	* @type {Function}
	* @param {Array} source - Takes an array to be emptied.
	* @returns {Array} - The originally given array.
	*
	* @example
	* import { clearArray, assert } from 'Acid';
	* assert(clearArray([1,'B', 'Cat']), []);
	*/
	function clearArray(source) {
		source.length = 0;
		return source;
	}

// source/arrays/clone.js
/**
	* Clone an array (uses .slice()) and assign the source arrays values to the new array.
	*
	* @function cloneArray
	* @category array
	* @type {Function}
	* @param {Array} source - The array to be quick cloned.
	* @returns {Array} - The newly cloned array with assigned items.
	*
	* @example
	* import { cloneArray, assert } from 'Acid';
	* assert(cloneArray([1,'B', 'Cat']), [1, 'B', 'Cat']);
	*/
	function cloneArray(source) {
		return source.slice();
	}

// source/utilities/returnValue.js
/**
	* A simple function which returns the value it's given.
	*
	* @function returnValue
	* @category utility
	* @param {*} source - The source object.
	* @returns {source} The source object.
	*/
	function returnValue(source) {
		return source;
	}

// source/arrays/compactMap.js
/**
	* Iterates through the calling array and creates an array with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling array.
	*
	* @function compactMapArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
	* @param {Array = []} results - Array that will be used to assign results. Default value is a new empty array.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array} - An array with mapped properties that are not null or undefined.
	*
	* @example
	* import { compactMapArray, assert } from 'Acid';
	* assert(compactMapArray([null, 2, 3], (item) => {
	*   return item;
	* }), [2, 3]);
	*
	* @example
	* import { compactMapArray, assert } from 'Acid';
	* assert(compactMapArray([1], (item, index, results, arrayOriginal, arrayLength, additionalArg) => {
	* 	return additionalArg;
	* }, [], undefined, 'extra'), ['extra']);
	*
	* @example
	* import { compactMapArray, assert } from 'Acid';
	* function addBase(item) {
	* 	return item + this.base;
	* }
	* assert(compactMapArray([1, 2], addBase, [], { base: 10 }), [11, 12]);
	* assert(compactMapArray(null, addBase), []);
	*/
	function compactMapArray(source, iteratee = returnValue, results = [], thisCall, additionalArg) {
		if (!source) return results;
		const arrayLength = source.length;
		if (hasValue(thisCall)) for (let index = 0; index < arrayLength; index++) {
			const returned = iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) results.push(returned);
		}
		else for (let index = 0; index < arrayLength; index++) {
			const returned = iteratee(source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) results.push(returned);
		}
		return results;
	}

// source/arrays/compactMapAsync.js
/**
	* Asynchronously iterates through the calling array and creates an array with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling array.
	*
	* @function compactMapAsyncArray
	* @type {Function}
	* @category array
	* @async
	* @param {Array} source - Array to be compacted.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
	* @param {Array = []} results - Array that will be used to assign results. Default value is a new empty array.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array} - Array values after being put through an iterator.
	*
	* @example
	* import { compactMapAsyncArray, assert } from 'Acid';
	* assert(await compactMapAsyncArray([1, 2, 3, null], async (item) => item), [1, 2, 3]);
	*
	* @example
	* import { compactMapAsyncArray, assert } from 'Acid';
	* assert(await compactMapAsyncArray([1, 2], async (item, index, results, arrayOriginal, arrayLength) => {
	* 	return arrayOriginal[index] + arrayLength;
	* }), [3, 4]);
	*
	* @example
	* import { compactMapAsyncArray, assert } from 'Acid';
	* async function returnExtra(item, index, results, source, arrayLength, additionalArg) {
	* 	return additionalArg + this.tag;
	* }
	* const target = [];
	* const mapped = await compactMapAsyncArray([1], returnExtra, target, { tag: '!' }, 'extra');
	* assert(mapped === target, true);
	* assert(mapped, ['extra!']);
	*/
	async function compactMapAsyncArray(source, iteratee = returnValue, results = [], thisCall, additionalArg) {
		if (!source) return results;
		const arrayLength = source.length;
		if (hasValue(thisCall)) for (let index = 0; index < arrayLength; index++) {
			const returned = await iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) results.push(returned);
		}
		else for (let index = 0; index < arrayLength; index++) {
			const returned = await iteratee(source[index], index, results, source, arrayLength, additionalArg);
			if (hasValue(returned)) results.push(returned);
		}
		return results;
	}

// source/arrays/concurrentEach.js
/**
	* Iterates through an array, invokes the async iteratee, and adds the promises to a queue. Then uses & returns the Promise.all on the queue returning the values from each promise. Does not await on the async iteratee.
	*
	* @function concurrentEachArray
	* @category array
	* @type {Function}
	* @async
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Async function passed item, index, the results array of pending promises, array length, and additionalArg.
	* @param {*} thisBind - Object to use as the "this" within the function.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Promise|Array|undefined} - An array of the same calling array's type.
	*
	* @example
	* import { concurrentEachArray, has, assert } from 'Acid';
	* const results = await concurrentEachArray([1, 2, 3], async (item) => {
	*   return item * 2;
	* });
	* assert(has(results, [2, 4, 6]), true);
	*
	* @example
	* import { concurrentEachArray, assert } from 'Acid';
	* async function returnExtra(item, index, pending, arrayLength, additionalArg) {
	* 	return additionalArg;
	* }
	* assert(await concurrentEachArray([1], returnExtra, undefined, 'extra'), ['extra']);
	*/
	async function concurrentEachArray(source, iteratee, thisBind, additionalArg) {
		if (!source) return;
		const results = [];
		const arrayLength = source.length;
		if (thisBind) for (let index = 0; index < arrayLength; index++) results[index] = iteratee.call(thisBind, source[index], index, results, arrayLength, additionalArg);
		else for (let index = 0; index < arrayLength; index++) results[index] = iteratee(source[index], index, results, arrayLength, additionalArg);
		return Promise.all(results);
	}

// source/arrays/difference.js
/**
	* Checks for primitive differences between a source array to other arrays, then returns a new array containing those differences.
	*
	* @function difference
	* @category array
	* @type {Function}
	* @param {...Array} sources - List of arrays to be compared.
	* @returns {Array} - An array which contains the differences between the source and compare array.
	*
	* @example
	* import { difference, assert } from 'Acid';
	* assert(difference([1, 2, 3], [1, 2]), [3]);
	*
	* @example
	* import { difference, assert } from 'Acid';
	* assert(difference([3, 1, 3, 2, 1], [2, 2]), [3, 1]);
	* assert(difference(), []);
	*/
	function difference(...sources) {
		const excluded = /* @__PURE__ */ new Set();
		const sourceCount = sources.length;
		for (let sourceIndex = 1; sourceIndex < sourceCount; sourceIndex++) {
			const comparator = sources[sourceIndex];
			const comparatorLength = comparator?.length;
			for (let index = 0; index < comparatorLength; index++) excluded.add(comparator[index]);
		}
		const differences = [];
		const firstSource = sources[0];
		const firstLength = firstSource?.length;
		for (let index = 0; index < firstLength; index++) {
			const item = firstSource[index];
			if (!excluded.has(item)) {
				differences.push(item);
				excluded.add(item);
			}
		}
		return differences;
	}

// source/arrays/drop.js
/**
	* Removes all items from an array after a specified index. Mutates the given array: the returned items are removed from it.
	*
	* @function drop
	* @category array
	* @type {Function}
	* @param {Array} array - Source array.
	* @param {Number} amount - Amount of items to drop from the array.
	* @param {Number} [upTo = array.length] - Index to stop at.
	* @returns {Array} - An array with all values removed after a user defined index.
	*
	* @example
	* import { drop, assert } from 'Acid';
	* assert(drop([1, 2, 3]), [2, 3]);
	* assert(drop([1, 2, 3], 2), [3]);
	*
	* @example
	* import { drop, assert } from 'Acid';
	* const source = [1, 2, 3];
	* assert(drop(source), [2, 3]);
	* assert(source, [1]);
	*/
	function drop(array, amount = 1, upTo = array.length) {
		return array.splice(amount, upTo);
	}

// source/arrays/dropRight.js
/**
	* Removes all items from an array before a specified index. Mutates the given array: the returned items are removed from it.
	*
	* @function dropRight
	* @type {Function}
	* @category array
	* @param {Array} array - Source array.
	* @param {Number} amount - Amount of items to drop from the array.
	* @param {Number} [upTo = array.length] - Index to stop at.
	* @returns {Array} - An array with all values removed before a user defined index.
	*
	* @example
	* import { dropRight, assert } from 'Acid';
	* assert(dropRight([1, 2, 3]), [1, 2]);
	* assert(dropRight([1, 2, 3], 2), [1]);
	*
	* @example
	* import { dropRight, assert } from 'Acid';
	* const source = [1, 2, 3];
	* assert(dropRight(source), [1, 2]);
	* assert(source, [3]);
	*/
	function dropRight(array, amount = 1, upTo = array.length) {
		return drop(array, 0, upTo - amount);
	}

// source/arrays/each.js
/**
	* Iterates through the given array.
	*
	* @function eachArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, array length, and additionalArg.
	* @param {*} thisBind - Iteratee called with thisBind as this.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array|undefined} - The originally given array.
	*
	* @example
	* import { eachArray, assert } from 'Acid';
	* const list = [];
	* eachArray([1, 2, 3], (item, index) => {
	*   list[index] = item;
	* });
	* assert(list, [1, 2, 3]);
	*/
	function eachArray(source, iteratee, thisBind, additionalArg) {
		if (!source) return;
		const arrayLength = source.length;
		if (hasValue(thisBind)) for (let index = 0; index < arrayLength; index++) iteratee.call(thisBind, source[index], index, source, arrayLength, additionalArg);
		else for (let index = 0; index < arrayLength; index++) iteratee(source[index], index, source, arrayLength, additionalArg);
		return source;
	}

// source/arrays/eachAsync.js
/**
	* Asynchronously Iterates through the given array. Each async function is awaited as to ensure synchronous order.
	*
	* @function eachAsyncArray
	* @category array
	* @type {Function}
	* @async
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, array length, and additionalArg.
	* @param {*} thisCall - Iteratee called with thisCall as this.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array|undefined} - Returns source the originally given array.
	*
	* @example
	* import { eachAsyncArray, assert } from 'Acid';
	* const tempList = [];
	* await eachAsyncArray([1, 2, 3], async (item) => {
	*   tempList.push(item);
	* });
	* assert(tempList, [1, 2, 3]);
	*/
	async function eachAsyncArray(source, iteratee, thisCall, additionalArg) {
		if (!source) return;
		const arrayLength = source.length;
		if (hasValue(thisCall)) for (let index = 0; index < arrayLength; index++) await iteratee.call(thisCall, source[index], index, source, arrayLength, additionalArg);
		else for (let index = 0; index < arrayLength; index++) await iteratee(source[index], index, source, arrayLength, additionalArg);
		return source;
	}

// source/arrays/eachRight.js
/**
	* Iterates through the given array in reverse.
	*
	* @function eachRight
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array|undefined} - The originally given array.
	*
	* @example
	* import { eachRight, assert } from 'Acid';
	* const tempList = [];
	* eachRight([1, 2, 3], (item) => {
	*   tempList.push(item);
	* });
	* assert(tempList, [3, 2, 1]);
	*/
	function eachRight(source, iteratee, additionalArgument) {
		if (!source) return;
		const arrayLength = source.length;
		for (let index = arrayLength - 1; index >= 0; index--) iteratee(source[index], index, source, arrayLength, additionalArgument);
		return source;
	}

// source/arrays/eachRightAsync.js
/**
	* Asynchronously Iterates through the given array in reverse. Each async function is awaited as to ensure synchronous order.
	*
	* @function eachRightAsync
	* @category array
	* @type {Function}
	* @async
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|undefined} - The originally given array.
	*
	* @example
	* import { eachRightAsync, assert } from 'Acid';
	* const tempList = [];
	* await eachRightAsync([1, 2, 3], async (item) => {
	*   tempList.push(item);
	* });
	* assert(tempList, [3, 2, 1]);
	*
	* @example
	* import { eachRightAsync, assert } from 'Acid';
	* const seen = [];
	* async function recordExtra(item, index, source, arrayLength, additionalArg) {
	* 	seen.push(additionalArg);
	* }
	* await eachRightAsync([1], recordExtra, 'extra');
	* assert(seen, ['extra']);
	*/
	async function eachRightAsync(source, iteratee, additionalArg) {
		if (!source) return;
		const arrayLength = source.length;
		for (let index = arrayLength - 1; index >= 0; index--) await iteratee(source[index], index, source, arrayLength, additionalArg);
		return source;
	}

// source/types/isArray.js
/**
	* Checks if the value is an array. References Array.isArray.
	*
	* @function isArray
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isArray, assert } from 'Acid';
	* assert(isArray([]), true);
	* assert([[], null].filter(isArray).length, 1);
	* assert(isArray(2), false);
	*/
	function isArray(source) {
		return Array.isArray(source);
	}
	/**
	* Checks if the value is not an array.
	*
	* @function isNotArray
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNotArray, assert } from 'Acid';
	* assert(isNotArray([]), false);
	* assert(isNotArray(2), true);
	* assert([[], 2].filter(isNotArray).length, 1);
	*/
	function isNotArray(source) {
		return !isArray(source);
	}

// source/arrays/ensure.js
/**
	* Ensures the source is an array if not the source is wrapped in a array or an empty array is returned.
	*
	* @function ensureArray
	* @category array
	* @type {Function}
	* @param {*} source - Object to be checked.
	* @returns {Array} - Returns an array.
	*
	* @example
	* import { ensureArray, assert } from 'Acid';
	* assert(ensureArray('test'), ['test']);
	*/
	function ensureArray(source) {
		return isArray(source) && source || hasValue(source) && [source] || [];
	}

// source/arrays/every.js
	function returnBoolean(value) {
		return Boolean(value);
	}
	/**
	* Iterates through the given array while the iteratee returns true else the loop exits & returns false.
	*
	* @function everyArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Boolean|undefined} - Returns true when every call returns non-false (true for an empty array), false at the first false, undefined when source is missing.
	*
	* @example
	* import { everyArray, assert } from 'Acid';
	* assert(everyArray([true, true, false], (item, index, source, sourceLength, additionalArgument) => {
	*   return item;
	* }), false);
	* assert(everyArray([true, true, true], (item, index, source, sourceLength, additionalArgument) => {
	*   return item;
	* }), true);
	*
	* @example
	* import { everyArray, assert } from 'Acid';
	* assert(everyArray([]), true);
	* assert(everyArray(null), undefined);
	*/
	function everyArray(source, iteratee = returnBoolean, additionalArgument) {
		if (!source) return;
		const sourceLength = source.length;
		for (let index = 0; index < sourceLength; index++) if (iteratee(source[index], index, source, sourceLength, additionalArgument) === false) return false;
		return true;
	}

// source/arrays/everyAsync.js
/**
	* Iterates through the given array while the iteratee returns true else the loop exits & returns false.
	*
	* @function everyAsyncArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Boolean|undefined} - Returns true when every call returns non-false (true for an empty array), false at the first false, undefined when source is missing.
	*
	* @example
	* import { everyAsyncArray, assert } from 'Acid';
	* assert(everyAsyncArray([true, true, false], (item, index, source, sourceLength, additionalArgument) => {
	*   return item;
	* }), false);
	* assert(everyAsyncArray([true, true, true], (item, index, source, sourceLength, additionalArgument) => {
	*   return item;
	* }), true);
	*/
	async function everyAsyncArray(source, iteratee, additionalArgument) {
		if (!source) return;
		const sourceLength = source.length;
		for (let index = 0; index < sourceLength; index++) if (await iteratee(source[index], index, source, sourceLength, additionalArgument) === false) return false;
		return true;
	}

// source/arrays/filter.js
/**
	* Iterates through the calling array and creates an array with all elements that pass the test implemented by the iteratee.
	*
	* @function filterArray
	* @category array
	* @type {Function}
	* @category array
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created object, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - An array with properties that passed the test.
	*
	* @example
	* import { filterArray, assert } from 'Acid';
	* assert(filterArray([false, true, true], (item) => {
	*   return item;
	* }), [true, true]);
	*
	* @example
	* import { filterArray, assert } from 'Acid';
	* function matchesExtra(item, index, results, source, arrayLength, additionalArgument) {
	* 	return source[index] === item && arrayLength === 2 && item === additionalArgument;
	* }
	* assert(filterArray([1, 2], matchesExtra, [], 2), [2]);
	* assert(filterArray(null, matchesExtra), []);
	*/
	function filterArray(source, iteratee, results = [], additionalArgument) {
		if (!source) return results;
		const arrayLength = source.length;
		for (let index = 0; index < arrayLength; index++) {
			const item = source[index];
			if (iteratee(item, index, results, source, arrayLength, additionalArgument) === true) results.push(item);
		}
		return results;
	}

// source/arrays/filterAsync.js
/**
	* Iterates through the calling array and creates an array with all elements that pass the test implemented by the iteratee.
	*
	* @function filterAsyncArray
	* @category array
	* @type {Function}
	* @category array
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created object, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - An array with properties that passed the test.
	*
	* @example
	* import { filterAsyncArray, assert } from 'Acid';
	* assert(await filterAsyncArray([false, true, true], (item) => {
	*   return item;
	* }), [true, true]);
	*
	* @example
	* import { filterAsyncArray, assert } from 'Acid';
	* async function matchesExtra(item, index, results, source, arrayLength, additionalArgument) {
	* 	return source[index] === item && arrayLength === 2 && item === additionalArgument;
	* }
	* assert(await filterAsyncArray([1, 2], matchesExtra, [], 2), [2]);
	* assert(await filterAsyncArray(null, matchesExtra), []);
	*/
	async function filterAsyncArray(source, iteratee, results = [], additionalArgument) {
		if (!source) return results;
		const arrayLength = source.length;
		for (let index = 0; index < arrayLength; index++) {
			const item = source[index];
			if (await iteratee(item, index, results, source, arrayLength, additionalArgument) === true) results.push(item);
		}
		return results;
	}

// source/arrays/first.js
/**
	* Takes the first or multiple items from an array.
	*
	* @function first
	* @type {Function}
	* @category array
	* @param {Array} array - Array to extract from.
	* @param {Number} upTo - Number which determines how many items after the first item are extracted from the array.
	* @returns {Array} - Returns an array.
	*
	* @example
	* import { first, assert } from 'Acid';
	* assert(first([1, 2, 3]), 1);
	*/
	function first(array, upTo) {
		return upTo ? array.slice(0, upTo) : array[0];
	}

// source/arrays/flatten.js
/**
	* Flattens an array up to the provided level. Thin wrapper over native `Array.prototype.flat`.
	*
	* @function flatten
	* @type {Function}
	* @category array
	* @param {Array} source - Array to flatten.
	* @param {Number} [level=1] - Depth limit.
	* @returns {Array|undefined} - Flattened array, or undefined when `source` is falsy.
	*
	* @example
	* import { flatten, assert } from 'Acid';
	* assert(flatten([1, [2, [3, [4]], 5]]), [1, 2, [3, [4]], 5]);
	*/
	function flatten(source, level = 1) {
		if (!source) return;
		return source.flat(level);
	}

// source/arrays/flattenDeep.js
/**
	* Flattens an array to a single level.
	*
	* @function flattenDeep
	* @type {Function}
	* @category array
	* @param {Array} source - Array to flatten.
	* @returns {Array} - Returns a completely flattened array.
	*
	* @example
	* import { flattenDeep, assert } from 'Acid';
	* assert(flattenDeep([1, [2, [3, [4]], 5]]), [1, 2, 3, 4, 5]);
	*/
	function flattenDeep(source) {
		return source.flat(1e400);
	}

// source/internal/upperBoundIndex.js
/**
	* Binary search for the upper bound in a sorted array: the index of the first item greater than targetValue, so equal items stay before it.
	* A NaN target fails every >= test and settles at 0, the same answer the linear scan gave.
	*
	* @param {Array} source - Array sorted ascending by the compared value.
	* @param {*} targetValue - Value to find the insert index for.
	* @param {String} [propertyName] - When given, each item is compared by item[propertyName]; otherwise by the item itself.
	* @returns {Number} - The insert index. A falsy source returns 0.
	*/
	function upperBoundIndex(source, targetValue, propertyName) {
		if (!source) return 0;
		const readsProperty = hasValue(propertyName);
		let lowIndex = 0;
		let highIndex = source.length;
		while (lowIndex < highIndex) {
			const middleIndex = lowIndex + highIndex >>> 1;
			const item = source[middleIndex];
			if (targetValue >= (readsProperty ? item[propertyName] : item)) lowIndex = middleIndex + 1;
			else highIndex = middleIndex;
		}
		return lowIndex;
	}

// source/arrays/getNumberInsertIndex.js
/**
	* What index should the number be inserted at to keep a sorted array still sorted.
	* A binary search: the index after any items equal to the target. A NaN target returns 0.
	*
	* @function getNumberInsertIndex
	* @category array
	* @type {Function}
	* @param {Array} source - Array to be checked.
	* @param {Number} target - Number to check where to be inserted.
	* @returns {Number} - The index at which to insert.
	*
	* @example
	* import { getNumberInsertIndex, assert } from 'Acid';
	* assert(getNumberInsertIndex([30, 39, 50], 40), 2);
	*
	* @example
	* import { getNumberInsertIndex, assert } from 'Acid';
	* assert(getNumberInsertIndex([], 4), 0);
	* assert(getNumberInsertIndex([5, 6], 1), 0);
	* assert(getNumberInsertIndex([5, 6], 9), 2);
	*
	* @example
	* import { getNumberInsertIndex, assert } from 'Acid';
	* assert(getNumberInsertIndex([1, 3, 3, 5], 3), 3);
	* assert(getNumberInsertIndex([1, 3, 3, 5], 0), 0);
	* assert(getNumberInsertIndex([1, 3, 3, 5], 9), 4);
	* assert(getNumberInsertIndex([1, 3], NaN), 0);
	* assert(getNumberInsertIndex(null, 1), 0);
	*/
	function getNumberInsertIndex(source, target) {
		return upperBoundIndex(source, target);
	}

// source/arrays/initial.js
/**
	* Takes all but the last item in the array.
	*
	* @function initial
	* @category array
	* @type {Function}
	* @param {Array} array - Array to have items extracted from.
	* @returns {Array} - Returns a new array without the last item.
	*
	* @example
	* import { initial, assert } from 'Acid';
	* assert(initial([1, 2, 3, 4, 5]), [1, 2, 3, 4]);
	*/
	function initial(array) {
		return array.slice(0, array.length - 1);
	}

// source/arrays/unique.js
	function onlyUnique(value, index, array) {
		return array.indexOf(value) === index;
	}
	function sortUnique(item, index, array) {
		return index === 0 || item !== array[index - 1];
	}
	/**
	* Filters the array down to unique elements. Default path uses a `Set` — O(n). When `isSorted` is true, walks once comparing each item to the previous — O(n) with no extra allocation.
	*
	* @function unique
	* @category array
	* @type {Function}
	* @param {Array} source - The array to be filtered.
	* @param {Boolean} [isSorted] - Hint that the input is already sorted so the no-alloc path applies.
	* @returns {Array} - The filtered array.
	*
	* @example
	* import { unique, assert } from 'Acid';
	* assert(unique([1, 2, 2, 4]), [1, 2, 4]);
	*
	* @example
	* import { unique, assert } from 'Acid';
	* assert(unique([undefined, 1, 1, 2], true), [undefined, 1, 2]);
	*/
	function unique(source, isSorted) {
		if (isSorted) return source.filter(sortUnique);
		return [...new Set(source)];
	}

// source/arrays/intersect.js
/**
	* Returns a new array of items present in every input array (set intersection). Pre-builds a `Set` per comparator so each membership check is O(1) instead of O(n).
	*
	* @function intersection
	* @param {Array} array - Array to compare other arrays to.
	* @param {...Array} arrays - A variable number of arrays.
	* @category array
	* @returns {Array} - The new array of unique values shared by all of the arrays.
	*
	* @example
	* import { intersection, assert } from 'Acid';
	* assert(intersection([1, 2, 3], [2, 3, 4]), [2, 3]);
	*
	* @example
	* import { intersection, assert } from 'Acid';
	* assert(intersection([1, 1, 2], [1, 2]), [1, 2]);
	* assert(intersection([1, 1, 2]), [1, 2]);
	*/
	function intersection(array, ...arrays) {
		const arraysLength = arrays.length;
		if (arraysLength === 0) return unique(array);
		const comparatorSets = new Array(arraysLength);
		for (let comparatorIndex = 0; comparatorIndex < arraysLength; comparatorIndex++) comparatorSets[comparatorIndex] = new Set(arrays[comparatorIndex]);
		const result = [];
		const emitted = /* @__PURE__ */ new Set();
		const arrayLength = array.length;
		for (let itemIndex = 0; itemIndex < arrayLength; itemIndex++) {
			const item = array[itemIndex];
			let presentInAll = true;
			for (let setIndex = 0; setIndex < arraysLength; setIndex++) if (!comparatorSets[setIndex].has(item)) {
				presentInAll = false;
				break;
			}
			if (presentInAll && !emitted.has(item)) {
				emitted.add(item);
				result.push(item);
			}
		}
		return result;
	}

// source/arrays/invoke.js
/**
	* Invoke each function in the given array.
	*
	* @function invokeArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} additionalArg - An object to be given each time to the iteratee.
	* @param {*} thisCall - Iteratee called with thisCall as this.
	* @returns {Array|undefined} - The originally given array.
	*
	* @example
	* import { invokeArray, assert } from 'Acid';
	* const collected = [];
	* function test(arg) { collected.push([this, arg]); }
	* invokeArray([test], 1, 'thisValue');
	* assert(collected, [['thisValue', 1]]);
	*/
	function invokeArray(source, additionalArg, thisCall) {
		if (!source) return;
		const arrayLength = source.length;
		if (hasValue(thisCall)) for (let index = 0; index < arrayLength; index++) source[index].call(thisCall, additionalArg);
		else for (let index = 0; index < arrayLength; index++) source[index](additionalArg);
		return source;
	}

// source/arrays/isArrayEmpty.js
/**
	* True for an empty array. A typed array, a plain object, and null are false.
	*
	* @function isArrayEmpty
	* @category array
	* @param {*} source - Value to check.
	* @returns {Boolean} - True when `source` is an array of length 0.
	*
	* @example
	* import { isArrayEmpty, assert } from 'Acid';
	* assert(isArrayEmpty([]), true);
	* assert(isArrayEmpty(null), false);
	* assert(isArrayEmpty({}), false);
	* assert(isArrayEmpty(new Uint8Array()), false);
	*/
	function isArrayEmpty(source) {
		return isArray(source) && source.length === 0;
	}

// source/internal/comparePairs.js
	const activeSources = [];
	const activeTargets = [];
	function enterPair(source, target) {
		const topIndex = activeSources.length - 1;
		for (let index = topIndex; index >= 0; index--) if (activeSources[index] === source && activeTargets[index] === target) return false;
		activeSources.push(source);
		activeTargets.push(target);
		return true;
	}
	function leavePair() {
		activeSources.pop();
		activeTargets.pop();
	}
	/**
	* Runs `compare(source, target, extra)` with the pair marked as in progress.
	* A pair already in progress counts as equal, which ends the walk of a cyclic structure.
	* The pair is released in a finally, so a throwing getter cannot leave it marked.
	*
	* @param {Object} source - Source container.
	* @param {Object} target - Target container.
	* @param {Function} compare - Deep compare for the two containers, called as compare(source, target, extra).
	* @param {*} extra - Third argument forwarded to compare.
	* @returns {Boolean} - True when the pair is already in progress, otherwise what compare returns.
	*
	* @example
	* import { isEqual, assert } from 'Acid';
	* const cyclicMapSource = new Map();
	* cyclicMapSource.set('self', cyclicMapSource);
	* const cyclicMapTarget = new Map();
	* cyclicMapTarget.set('self', cyclicMapTarget);
	* assert(isEqual(cyclicMapSource, cyclicMapTarget), true);
	* const cyclicListSource = [];
	* cyclicListSource.push(cyclicListSource);
	* const cyclicListTarget = [];
	* cyclicListTarget.push(cyclicListTarget);
	* assert(isEqual(cyclicListSource, cyclicListTarget), true);
	* assert(isEqual(cyclicListSource, [[1]]), false);
	*/
	function comparePair(source, target, compare, extra) {
		if (enterPair(source, target) === false) return true;
		try {
			return compare(source, target, extra);
		} finally {
			leavePair();
		}
	}

// source/types/isBigInt.js
/**
	* Checks if the value is a BigInt.
	*
	* @function isBigInt
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isBigInt, assert } from 'Acid';
	* assert(isBigInt(BigInt(123)), true);
	* assert(isBigInt(1n), true);
	* assert(isBigInt(Object(1n)), false);
	* assert([BigInt(123), null].filter(isBigInt).length, 1);
	*/
	function isBigInt(source) {
		return typeof source === "bigint";
	}

// source/types/isSymbol.js
/**
	* True when `source` is a symbol.
	*
	* @function isSymbol
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True when `typeof source` is `symbol`.
	*
	* @example
	* import { isSymbol, assert } from 'Acid';
	* assert(isSymbol(Symbol('k')), true);
	* assert(isSymbol('a'), false);
	* assert(isSymbol(null), false);
	*/
	function isSymbol(source) {
		return typeof source === "symbol";
	}

// source/internal/isUnkeyed.js
	function isUnkeyed(source) {
		return noValue(source) || isSymbol(source) || isBigInt(source);
	}

// source/objects/keys.js
/**
	* Get object's keys.
	* Null, undefined, a symbol, and a bigint return an empty array.
	*
	* @function keys
	* @category object
	* @param {*} source - The source object to pull keys from.
	* @returns {Array} - Array of keys.
	*
	* @example
	* import { keys, assert } from 'Acid';
	* assert(keys({a: 1, b: 2}), ['a', 'b']);
	* assert(keys(null), []);
	* assert(keys(0), []);
	* assert(keys(1n), []);
	* assert(keys('ab'), ['0', '1']);
	*/
	const objectKeys = Object.keys;
	function keys(source) {
		if (isUnkeyed(source)) return [];
		return objectKeys(source);
	}

// source/types/getType.js
/**
	* Returns the constructor of an object.
	*
	* @function getType
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Function|undefined} - Returns the constructor or undefined for null/undefined.
	*
	* @example
	* import { getType, assert } from 'Acid';
	* assert(getType(1), Number);
	*/
	function getType(source) {
		return source?.constructor;
	}

// source/types/isBuffer.js
/**
	* Checks if the value is a Buffer.
	*
	* @function isBuffer
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isBuffer, assert } from 'Acid';
	* assert(isBuffer(Buffer.from('test')), true);
	* assert([Buffer.from('test'), null].filter(isBuffer).length, 1);
	*/
	function isBuffer(source) {
		if (!globalThis.Buffer) return false;
		if (globalThis.Buffer.isBuffer) return globalThis.Buffer.isBuffer(source);
		return source?.constructor === globalThis.Buffer;
	}

// source/types/isDate.js
/**
	* Checks if the value is a Date.
	*
	* @function isDate
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isDate, assert } from 'Acid';
	* assert(isDate(new Date()), true);
	* assert([new Date(), null].filter(isDate).length, 1);
	*
	* @example
	* import { isDate, assert } from 'Acid';
	* class LocalDate extends Date {}
	* assert(isDate(new LocalDate()), true);
	* assert(isDate({ constructor: Date }), false);
	*/
	function isDate(source) {
		return source instanceof Date;
	}

// source/types/isMap.js
/**
	* Checks if the value is a Map. Subclasses of Map are included.
	*
	* @function isMap
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isMap, assert } from 'Acid';
	* assert(isMap(new Map()), true);
	* assert([new Map(), null].filter(isMap).length, 1);
	*
	* @example
	* import { isMap, assert } from 'Acid';
	* class TagMap extends Map {}
	* assert(isMap(new TagMap()), true);
	* assert(isMap({ constructor: Map }), false);
	*/
	function isMap(source) {
		return source instanceof Map;
	}

// source/types/isPlainObject.js
/**
	* Checks if the value is a plain object — either `{}` (Object.prototype-backed) or a null-prototype object (e.g. from `Object.create(null)`, `Object.groupBy`, `Map.groupBy`). Class instances, arrays, dates, etc. all return false.
	*
	* @function isPlainObject
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isPlainObject, assert } from 'Acid';
	* assert(isPlainObject({}), true);
	* assert(isPlainObject(Object.create(null)), true);
	* assert(isPlainObject([]), false);
	*/
	function isPlainObject(source) {
		if (source === null || typeof source !== "object") return false;
		const prototype = Object.getPrototypeOf(source);
		return prototype === null || prototype === Object.prototype;
	}

// source/types/isPrimitive.js
/**
	* Checks if an object is a primitive.
	*
	* @function isPrimitive
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True or false.
	*
	* @example
	* import { isPrimitive, assert } from 'Acid';
	* assert(isPrimitive(1), true);
	* assert(isPrimitive(() => {}), false);
	*/
	function isPrimitive(source) {
		const sourceType = typeof source;
		return noValue(source) || sourceType !== "object" && sourceType !== "function";
	}

// source/types/isRegex.js
/**
	* Checks if the value is a RegExp.
	*
	* @function isRegex
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isRegex, assert } from 'Acid';
	* assert(isRegex(/test/), true);
	* assert([/test/, null].filter(isRegex).length, 1);
	*
	* @example
	* import { isRegex, assert } from 'Acid';
	* class LocalRegExp extends RegExp {}
	* assert(isRegex(new LocalRegExp()), true);
	* assert(isRegex({ constructor: RegExp }), false);
	*/
	function isRegex(source) {
		return source instanceof RegExp;
	}

// source/types/isSet.js
/**
	* Checks if the value is a Set. Subclasses of Set are included.
	*
	* @function isSet
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isSet, assert } from 'Acid';
	* assert(isSet(new Set()), true);
	* assert([new Set(), null].filter(isSet).length, 1);
	*
	* @example
	* import { isSet, assert } from 'Acid';
	* class TagSet extends Set {}
	* assert(isSet(new TagSet()), true);
	* assert(isSet({ constructor: Set }), false);
	*/
	function isSet(source) {
		return source instanceof Set;
	}

// source/types/isTypedArray.js
	const typedArrayTagGetter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Int8Array.prototype), Symbol.toStringTag).get;
	/**
	* Checks if an object is a TypedArray. A TypedArray object is an array-like view of an underlying binary data buffer.
	*
	* @function isTypedArray
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isTypedArray, assert } from 'Acid';
	* assert(isTypedArray([]), false);
	* assert(isTypedArray(new Int8Array()), true);
	* assert(isTypedArray(new DataView(new ArrayBuffer(1))), false);
	* assert(isTypedArray(new ArrayBuffer(1)), false);
	* assert(isTypedArray(null), false);
	* class FooArray extends Array {}
	* assert(isTypedArray(new FooArray()), false);
	*/
	function isTypedArray(source) {
		return !isUndefined(typedArrayTagGetter.call(source));
	}

// source/utilities/equalLeaf.js
	function equalLeaf(source, target) {
		return source === target || Number.isNaN(source) && Number.isNaN(target);
	}

// source/utilities/propertyMatch.js
/**
	* Using a deep comparison it checks if properties of two objects using an array are equal.
	*
	* @function propertyMatch
	* @type {Function}
	* @category utility
	* @param {Object} source - The source object to compare.
	* @param {Object} compared - Object to be compared to source.
	* @param {Array} properties - List of properties to compare defaults to keys(source).
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { propertyMatch, assert } from 'Acid';
	* assert(propertyMatch({
	*   a: 1,
	*   b: 2
	* }, {
	*   a: 1,
	*   b: 2
	* }, ['a', 'b']), true);
	*
	* @example
	* import { propertyMatch, assert } from 'Acid';
	* assert(propertyMatch({}, {}), true);
	*/
	function propertyMatch(source, compared, properties = keys(source)) {
		if (!properties) return false;
		const propertyCount = properties.length;
		for (let propertyIndex = 0; propertyIndex < propertyCount; propertyIndex++) {
			const property = properties[propertyIndex];
			if (!isEqual(source[property], compared[property])) return false;
		}
		return true;
	}

// source/utilities/isEqual.js
	function isEqualToTargetItem(item, index, source, sourceLength, target) {
		return isEqual(item, target[index]);
	}
	function arrayItemsMatch(source, target) {
		return everyArray(source, isEqualToTargetItem, target);
	}
	function numericItemsMatch(source, target) {
		const itemCount = source.length;
		for (let index = 0; index < itemCount; index++) if (equalLeaf(source[index], target[index]) === false) return false;
		return true;
	}
	function isBinaryContainer(source) {
		const kind = getType(source);
		if (kind === ArrayBuffer) return true;
		if (hasValue(globalThis.SharedArrayBuffer) && kind === globalThis.SharedArrayBuffer) return true;
		return ArrayBuffer.isView(source) && !isTypedArray(source);
	}
	function getByteWindow(container) {
		if (ArrayBuffer.isView(container)) return new Uint8Array(container.buffer, container.byteOffset, container.byteLength);
		return new Uint8Array(container);
	}
	function isEqualBinary(source, target) {
		const byteLength = source.byteLength;
		if (byteLength !== target.byteLength) return false;
		if (!byteLength) return true;
		return numericItemsMatch(getByteWindow(source), getByteWindow(target));
	}
	function isEqualMap(source, target) {
		if (isMap(target) === false || source.size !== target.size) return false;
		for (const [key, value] of source) if (target.has(key) === false || isEqual(value, target.get(key)) === false) return false;
		return true;
	}
	function collectObjectItems(source) {
		const objectItems = [];
		for (const item of source) if (isPrimitive(item) === false) objectItems.push(item);
		return objectItems;
	}
	function objectItemsPair(sourceObjects, targetObjects) {
		const objectCount = targetObjects.length;
		const used = new Array(objectCount);
		for (let sourceIndex = 0; sourceIndex < objectCount; sourceIndex++) {
			const item = sourceObjects[sourceIndex];
			let matched = false;
			for (let index = 0; index < objectCount; index++) {
				if (used[index]) continue;
				if (isEqual(item, targetObjects[index])) {
					used[index] = true;
					matched = true;
					break;
				}
			}
			if (matched === false) return false;
		}
		return true;
	}
	function isEqualSet(source, target) {
		if (isSet(target) === false || source.size !== target.size) return false;
		const sourceObjects = [];
		for (const item of source) if (isPrimitive(item)) {
			if (target.has(item) === false) return false;
		} else sourceObjects.push(item);
		const targetObjects = collectObjectItems(target);
		if (sourceObjects.length !== targetObjects.length) return false;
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
	function isEqual(source, target) {
		if (equalLeaf(source, target)) return true;
		if (noValue(source) || noValue(target)) return false;
		if (typeof source !== typeof target) return false;
		if (isBuffer(source) || isBuffer(target)) return isBuffer(source) && isBuffer(target) && source.equals(target);
		if (isDate(source)) return isDate(target) && source.getTime() === target.getTime();
		if (isRegex(source)) return isRegex(target) && source.source === target.source && source.flags === target.flags;
		if (isBinaryContainer(source)) return getType(source) === getType(target) && isEqualBinary(source, target);
		if (isTypedArray(source)) return getType(source) === getType(target) && source.length === target.length && numericItemsMatch(source, target);
		if (isArray(source)) return isArray(target) && source.length === target.length && comparePair(source, target, arrayItemsMatch);
		if (isPlainObject(source)) {
			if (!isPlainObject(target)) return false;
			const sourceKeys = keys(source);
			if (sourceKeys.length !== keys(target).length) return false;
			return comparePair(source, target, propertyMatch, sourceKeys);
		}
		if (isMap(source)) return comparePair(source, target, isEqualMap);
		if (isSet(source)) return comparePair(source, target, isEqualSet);
		return false;
	}

// source/arrays/isMatch.js
	function matchesCompareItem(item, index, source, sourceLength, compareArray) {
		return isEqual(compareArray[index], item);
	}
	/**
	* Performs a shallow strict comparison between two objects.
	*
	* @function isMatchArray
	* @type {Function}
	* @category array
	* @param {Array} source - Source object.
	* @param {Array} compareArray - Object to compare to source.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isMatchArray, assert } from 'Acid';
	* assert(isMatchArray([1, 2, 3], [1, 2, 3]), true);
	*
	* @example
	* import { isMatchArray, assert } from 'Acid';
	* assert(isMatchArray([], []), true);
	*/
	function isMatchArray(source, compareArray) {
		if (source.length !== compareArray.length) return false;
		return everyArray(source, matchesCompareItem, compareArray);
	}

// source/arrays/largest.js
	const mathNativeMax = Math.max;
	/**
	* Plucks the largest value from an array.
	*
	* @function largest
	* @type {Function}
	* @category array
	* @param {Array} array - Array from which largest number is taken.
	* @returns {Number} - The largest number.
	*
	* @example
	* import { largest, assert } from 'Acid';
	* assert(largest([1,2,3]), 3);
	*
	* @example
	* import { largest, assert } from 'Acid';
	* function buildValues(count) {
	* 	const values = [];
	* 	for (let index = 0; index < count; index++) {
	* 		values.push(index);
	* 	}
	* 	return values;
	* }
	* assert(largest(buildValues(300000)), 299999);
	*
	* @example
	* import { largest, assert } from 'Acid';
	* assert(Number.isNaN(largest([1, NaN, 3])), true);
	* assert(largest([]), -Infinity);
	* assert(Object.is(largest([-0, 0]), 0), true);
	*/
	function largest(array) {
		let result = -1e400;
		const itemCount = array.length;
		for (let index = 0; index < itemCount; index++) result = mathNativeMax(result, array[index]);
		return result;
	}

// source/arrays/takeRight.js
/**
	* Returns a shallow copy of the array up to an amount starting from the right. An amount past the length returns the whole array.
	*
	* @function takeRight
	* @category array
	* @type {Function}
	* @param {Array} source - The source array to take right from.
	* @param {Array} [indexRight = 1] - Zero-based index from the right to begin extraction.
	* @returns {Array} - The aggregated array.
	*
	* @example
	* import { takeRight, assert } from 'Acid';
	* assert(takeRight([1,2,3], 2), [2, 3]);
	*
	* @example
	* import { takeRight, assert } from 'Acid';
	* assert(takeRight([1, 2, 3], 5), [1, 2, 3]);
	* assert(takeRight([1, 2, 3], 3), [1, 2, 3]);
	*/
	function takeRight(source, indexRight = 1) {
		const arrayLength = source.length;
		return source.slice(Math.max(arrayLength - indexRight, 0), arrayLength);
	}

// source/arrays/last.js
/**
	* Extracts item(s) from an array starting from the last item in the array.
	* With no count it returns the last item; a count past the length returns the whole array.
	*
	* @function last
	* @type {Function}
	* @category array
	* @param {Array} array - Array to have items extracted from.
	* @param {Number} [indexFrom = 0] - Value which determines how many items are extracted from the array.
	* @returns {Array} - Items from the array.
	*
	* @example
	* import { last, assert } from 'Acid';
	* assert(last([1, 2, 3, 4, 5] , 2), [4, 5]);
	*
	* @example
	* import { last, assert } from 'Acid';
	* assert(last([1, 2, 3], 5), [1, 2, 3]);
	* assert(last([1, 2, 3]), 3);
	*/
	function last(array, indexFrom) {
		return indexFrom ? takeRight(array, indexFrom) : array.at(-1);
	}

// source/arrays/map.js
/**
	* Iterates through the calling array and creates an object with the results of the iteratee on every element in the calling array.
	*
	* @function mapArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array} - An array of the same calling array's type.
	*
	* @example
	* import { mapArray, assert } from 'Acid';
	* assert(mapArray([1, 2, 3], (item) => {
	*   return item * 2;
	* }), [2, 4, 6]);
	*
	* @example
	* import { mapArray, assert } from 'Acid';
	* function describeCall(item, index, results, source, arrayLength, additionalArg) {
	* 	return [item, index, source.length, arrayLength, additionalArg, this.tag].join();
	* }
	* assert(mapArray([5], describeCall, [], { tag: 'bound' }, 'extra'), ['5,0,1,1,extra,bound']);
	* assert(mapArray(null, describeCall), []);
	*/
	function mapArray(source, iteratee, results = [], thisCall, additionalArg) {
		if (!source) return results;
		const arrayLength = source.length;
		if (hasValue(thisCall)) for (let index = 0; index < arrayLength; index++) results[index] = iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
		else for (let index = 0; index < arrayLength; index++) results[index] = iteratee(source[index], index, results, source, arrayLength, additionalArg);
		return results;
	}

// source/arrays/mapAsync.js
/**
	* Asynchronously iterates through the calling array and creates an array with the results of the iteratee (invoked and awaited one at a time) on every element in the calling array. If you want things happenign in parallel, use mapAllAsyncArray.
	*
	* @function mapAsyncArray
	* @category array
	* @type {Function}
	* @async
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array} - An array of the same calling array's type.
	*
	* @example
	* import { mapAsyncArray, assert } from 'Acid';
	* assert(await mapAsyncArray([1, 2, 3], async (item) => {
	*   return item * 2;
	* }), [2, 4, 6]);
	*
	* @example
	* import { mapAsyncArray, assert } from 'Acid';
	* assert(await mapAsyncArray([1, 2], async (item, index, results, arrayOriginal, arrayLength) => {
	* 	return arrayOriginal[index] + arrayLength;
	* }), [3, 4]);
	*
	* @example
	* import { mapAsyncArray, assert } from 'Acid';
	* async function describeCall(item, index, results, source, arrayLength, additionalArg) {
	* 	return [item, index, source.length, arrayLength, additionalArg, this.tag].join();
	* }
	* const target = [];
	* assert(await mapAsyncArray([5], describeCall, target, { tag: 'bound' }, 'extra') === target, true);
	* assert(target, ['5,0,1,1,extra,bound']);
	* assert(await mapAsyncArray(null, describeCall), []);
	*/
	async function mapAsyncArray(source, iteratee, results = [], thisCall, additionalArg) {
		if (!source) return results;
		const arrayLength = source.length;
		if (hasValue(thisCall)) for (let index = 0; index < arrayLength; index++) results[index] = await iteratee.call(thisCall, source[index], index, results, source, arrayLength, additionalArg);
		else for (let index = 0; index < arrayLength; index++) results[index] = await iteratee(source[index], index, results, source, arrayLength, additionalArg);
		return results;
	}

// source/arrays/mapConcurrent.js
	async function runWorker(state) {
		while (state.nextIndex < state.itemCount && !state.failed) {
			const index = state.nextIndex;
			state.nextIndex++;
			try {
				state.results[index] = await state.iteratee(state.source[index], index, state.source);
			} catch (error) {
				state.failed = true;
				throw error;
			}
		}
	}
	/**
	* Maps an array through an async iteratee with at most limit calls in flight at once. Results keep source order. Rejects with the first rejection and starts no new calls after it; calls already running are not cancelled.
	*
	* @function mapConcurrent
	* @category array
	* @type {Function}
	* @async
	* @param {Array} source - Array to map.
	* @param {Function} iteratee - Async function passed item, index, and source.
	* @param {Number} [limit = 4] - Maximum calls in flight. Anything below 1 counts as 1.
	* @returns {Promise<Array>} - The mapped values in source order. A nullish source resolves [].
	*
	* @example
	* import { mapConcurrent, delay, assert } from 'Acid';
	* let inFlight = 0;
	* let peak = 0;
	* async function slowDouble(item) {
	* 	inFlight++;
	* 	peak = Math.max(peak, inFlight);
	* 	await delay(item);
	* 	inFlight--;
	* 	return item * 2;
	* }
	* assert(await mapConcurrent([30, 10, 20, 5, 15], slowDouble, 2), [60, 20, 40, 10, 30]);
	* assert(peak, 2);
	* assert(await mapConcurrent(null, slowDouble), []);
	*
	* @example
	* import { mapConcurrent, delay, assert } from 'Acid';
	* let started = 0;
	* async function failSecond(item, index) {
	* 	started++;
	* 	if (index === 1) {
	* 		throw new Error('stop');
	* 	}
	* 	await delay(5);
	* 	return item;
	* }
	* let message;
	* try {
	* 	await mapConcurrent([1, 2, 3, 4], failSecond, 0);
	* } catch (error) {
	* 	message = error.message;
	* }
	* assert(message, 'stop');
	* assert(started, 2);
	*/
	async function mapConcurrent(source, iteratee, limit = 4) {
		if (noValue(source)) return [];
		const itemCount = source.length;
		const state = {
			source,
			iteratee,
			itemCount,
			nextIndex: 0,
			failed: false,
			results: []
		};
		const workerCount = Math.min(limit >= 1 ? Math.floor(limit) : 1, itemCount);
		const workers = [];
		for (let workerIndex = 0; workerIndex < workerCount; workerIndex++) workers.push(runWorker(state));
		await Promise.all(workers);
		return state.results;
	}

// source/arrays/mapRight.js
/**
	* Iterates through the calling array and creates an object with the results of the iteratee on every element in the calling array in reverse.
	*
	* @function mapRightArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results. Default value is a new empty array.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - An array of the same calling array's type.
	*
	* @example
	* import { mapRightArray, assert } from 'Acid';
	* assert(mapRightArray([1, 2, 3], (item) => {
	*   return item * 2;
	* }), [6, 4, 2]);
	*/
	function mapRightArray(source, iteratee, results = [], additionalArgument) {
		let trueIndex = 0;
		const arrayLength = source.length;
		for (let index = arrayLength - 1; index >= 0; index--) {
			results[trueIndex] = iteratee(source[index], index, source, arrayLength, additionalArgument);
			trueIndex++;
		}
		return results;
	}

// source/arrays/mapWhile.js
/**
	* Iterates through the given and creates an object with all elements that pass the test implemented by the iteratee.
	*
	* @function mapWhile
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results. Default value is a new empty array.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - An array with properties that passed the test.
	*
	* @example
	* import { mapWhile, assert } from 'Acid';
	* assert(mapWhile([1, 2, 0], (item) => {
	*   return Boolean(item);
	* }), [1, 2]);
	*/
	function mapWhile(source, iteratee, results = [], additionalArgument) {
		const arrayLength = source.length;
		for (let index = 0; index < arrayLength; index++) {
			const item = source[index];
			if (iteratee(item, index, results, source, arrayLength, additionalArgument) === false) break;
			results[index] = item;
		}
		return results;
	}

// source/arrays/partition.js
/**
	* Split array into two arrays: one whose elements all satisfy predicate and one whose elements all do not satisfy predicate.
	*
	* @function partition
	* @type {Function}
	* @category array
	* @param {Array} array - Takes an array to split.
	* @param {Function} predicate - Function run on each item in the array.
	* @returns {Array} - One array split into two arrays.
	*
	* @example
	* import { partition, assert } from 'Acid';
	* const result = partition([
	*  {user: 'barney', age: 36, active: false},
	*  {user: 'fred', age: 40, active: true},
	*  {user: 'pebbles', age: 1, active: false}
	* ], (item) => item.active);
	* assert(result, [
	*   [{user: 'fred', age: 40, active: true}],
	*   [{user: 'barney', age: 36, active: false}, {user: 'pebbles', age: 1, active: false}]
	* ]);
	*
	* @example
	* import { partition, assert } from 'Acid';
	* function isFirstIndex(item, index) {
	* 	return index === 0;
	* }
	* assert(partition(['a', 'b'], isFirstIndex), [['a'], ['b']]);
	* assert(partition(null, isFirstIndex), [[], []]);
	*
	* @example
	* import { partition, assert } from 'Acid';
	* function isNotZero(item) {
	* 	return item !== 0;
	* }
	* assert(partition([null, 1, undefined, 0], isNotZero), [[null, 1, undefined], [0]]);
	*/
	function partition(array, predicate) {
		const accepted = [];
		const rejected = [];
		if (array) {
			const arrayLength = array.length;
			for (let index = 0; index < arrayLength; index++) {
				const item = array[index];
				if (predicate(item, index)) accepted.push(item);
				else rejected.push(item);
			}
		}
		return [accepted, rejected];
	}

// source/arrays/range.js
/**
	* Appends numbers counting up from start until end (excluded).
	*
	* @function rangeUp
	* @category array
	* @type {Function}
	* @param {Number} start - First value.
	* @param {Number} end - Upper bound.
	* @param {Number} step - Distance between values. Anything not above 0 adds nothing.
	* @param {Array} sourceArray - Array that receives the values.
	* @returns {Array} - The sourceArray.
	*
	* @example
	* import { rangeUp, rangeDown, assert } from 'Acid';
	* assert(rangeUp(0, 3, 0, []), []);
	* assert(rangeDown(3, 0, 0, []), []);
	*/
	function rangeUp(start, end, step, sourceArray) {
		if (!(step > 0)) return sourceArray;
		let position = start;
		while (position < end) {
			sourceArray.push(position);
			position += step;
		}
		return sourceArray;
	}
	function rangeDown(start, end, step, sourceArray) {
		if (!(step > 0)) return sourceArray;
		let position = start;
		while (position > end) {
			sourceArray.push(position);
			position -= step;
		}
		return sourceArray;
	}
	/**
	* Create a numbered list of integers. With only one number, counts from 0 toward it.
	*
	* @function range
	* @category array
	* @type {Function}
	* @param {Number} start - Value which determines the start of the range, or its end when end is undefined.
	* @param {Number} [end] - Value which determines the end of the range (excluded).
	* @param {Number} step - Value used to step between integers. Anything not above 0 adds nothing.
	* @returns {Array} - An array of integers.
	*
	* @example
	* import { range, assert } from 'Acid';
	* assert(range(0, 30, 5), [0, 5, 10, 15, 20, 25]);
	*
	* @example
	* import { range, assert } from 'Acid';
	* assert(range(0, 5, 0), []);
	* assert(range(0, 5, Number.NaN), []);
	*
	* @example
	* import { range, assert } from 'Acid';
	* assert(range(5), [0, 1, 2, 3, 4]);
	* assert(range(-3), [0, -1, -2]);
	* assert(range(0), []);
	* assert(range(), []);
	*/
	function range(start, end, step = 1, sourceArray = []) {
		if (!(step > 0)) return sourceArray;
		const startsAtZero = isUndefined(end);
		const rangeStart = startsAtZero ? 0 : start;
		const rangeEnd = startsAtZero ? start : end;
		if (rangeStart < rangeEnd) return rangeUp(rangeStart, rangeEnd, step, sourceArray);
		else return rangeDown(rangeStart, rangeEnd, step, sourceArray);
	}

// source/arrays/remove.js
/**
	* Removes all occurrences of the passed in items from the array and returns the array. This mutates the given array. Clone the array if you desire to avoid mutation.
	*
	* @function remove
	* @category array
	* @param {Array} array - Array to be mutated.
	* @param {*|Array} removeThese - Items to remove from the array. An array is a set of values; anything else is one value.
	* @returns {Array} - The array this method was called on.
	*
	* @example
	* import { remove, assert } from 'Acid';
	* assert(remove([1, 2, 3, 3, 4, 3, 5], [1]), [2, 3, 3, 4, 3, 5]);
	* @example
	* import { remove, assert } from 'Acid';
	* assert(remove([3, 3, 4, 5], [3, 4]), [5]);
	*
	* @example
	* import { remove, assert } from 'Acid';
	* const kept = [1, 2, 3];
	* assert(remove(kept, [9]) === kept, true);
	* assert(remove([1, 2, 3], [1]), [2, 3]);
	* assert(remove([1, 2, 3], [3]), [1, 2]);
	* assert(remove([1, 1], [1]), []);
	* assert(remove([1, 2], [9]), [1, 2]);
	* assert(remove([1, 1, 2, 1], [1]), [2]);
	*
	* @example
	* import { remove, assert } from 'Acid';
	* assert(remove(['a', 'ab', 'c'], 'ab'), ['a', 'c']);
	* assert(remove([1, 2, 3], 2), [1, 3]);
	*/
	function remove(array, removeThese) {
		const removals = isArray(removeThese) ? new Set(removeThese) : /* @__PURE__ */ new Set([removeThese]);
		const arrayLength = array.length;
		let writeIndex = 0;
		for (let index = 0; index < arrayLength; index++) {
			const item = array[index];
			if (removals.has(item)) continue;
			array[writeIndex] = item;
			writeIndex++;
		}
		array.length = writeIndex;
		return array;
	}
	/**
	* Removes items that pass the method's test. This mutates the given array. Clone the array if you desire to avoid mutation.
	*
	* @function removeBy
	* @category array
	* @param {Array} source - Array to be mutated.
	* @param {Function} iteratee - Function used to check object. Return true to remove the value.
	* @returns {Array} - The array this method was called on.
	*
	* @example
	* import { removeBy, assert } from 'Acid';
	* assert(removeBy([1, 2, 3, 3, 4, 3, 5], (item) => { return Boolean(item % 2); }), [2, 4]);
	*
	* @example
	* import { removeBy, assert } from 'Acid';
	* const isOne = (item) => { return item === 1; };
	* const isThree = (item) => { return item === 3; };
	* const dropAll = () => { return true; };
	* const dropNone = () => { return false; };
	* const kept = [1, 2, 3];
	* assert(removeBy(kept, dropNone) === kept, true);
	* assert(removeBy([1, 2, 3], isOne), [2, 3]);
	* assert(removeBy([1, 2, 3], isThree), [1, 2]);
	* assert(removeBy([1, 1], dropAll), []);
	* assert(removeBy([1, 2], dropNone), [1, 2]);
	* assert(removeBy([1, 1, 2, 1], isOne), [2]);
	*/
	function removeBy(source, iteratee) {
		const sourceLength = source.length;
		let writeIndex = 0;
		for (let index = 0; index < sourceLength; index++) {
			const item = source[index];
			if (iteratee(item, writeIndex)) continue;
			source[writeIndex] = item;
			writeIndex++;
		}
		source.length = writeIndex;
		return source;
	}

// source/arrays/rest.js
/**
	* Extracts all items in the array except the first item.
	*
	* @function rest
	* @type {Function}
	* @category array
	* @param {Array} array - Array to be sliced.
	* @returns {Array} - Returns a new array without the first item.
	*
	* @example
	* import { rest, assert } from 'Acid';
	* assert(rest([1, 2, 3, 4, 5]), [2, 3, 4, 5]);
	*/
	function rest(array) {
		return array.slice(1, array.length);
	}

// source/arrays/right.js
/**
	* Get the item at the supplied index starting at the end of the array.
	*
	* @function right
	* @type {Function}
	* @category array
	* @param {Array} source - Array to be sliced.
	* @param {Number} [amount = 0] - Amount from the right.
	* @returns {*} - Returns the object at the evaluated position.
	*
	* @example
	* import { right, assert } from 'Acid';
	* assert(right([1, 2, 3, 4, 5], 1), 4);
	*
	* @example
	* import { right, assert } from 'Acid';
	* assert(right([1, 2, 3]), 3);
	*/
	function right(source, amount = 0) {
		return source[source.length - 1 - amount];
	}

// source/math/randomInt.js
	const { floor: floor$1, random: random$1 } = Math;
	/**
	* Produces a random whole number between min (included) and max (excluded). Do not use for security or encryption.
	*
	* @function randomInt
	* @category math
	* @type {Function}
	* @param {Number} max - The highest possible value for the random number (excluded).
	* @param {Number} [min=0] - Establishes lowest possible value for the random number (included).
	* @returns {Number} - Returns random integer between the max and min range.
	*
	* @example
	* import { randomInt, assert } from 'Acid';
	* assert(randomInt(10, 0), (value) => { return value >= 0 && value < 10; });
	*/
	function randomInt(max, min = 0) {
		return floor$1(random$1() * (max - min)) + min;
	}

// source/internal/array.js
	const arrayFrom = Array.from;
	/**
	* The Array.from() static method creates a new, shallow-copied Array instance from an iterable or array-like object. This just has a null & undefined safety check.
	*
	* @function toArray
	* @category array
	* @param {*} arrayLike - Array like object.
	* @param {Function} mapFn - Function to map over the array.
	* @param {*} thisArg - MapFn's "this".
	* @returns {Array|undefined} - New array.
	*
	* @example
	* import { toArray, assert } from 'Acid';
	* assert(toArray(new Map([[1, 2]])), [[1, 2]]);
	*/
	function toArray(arrayLike, mapFn, thisArg) {
		if (hasValue(arrayLike)) return arrayFrom(arrayLike, mapFn, thisArg);
	}

// source/arrays/shuffle.js
/**
	* Shuffle an array and return a new array (unbiased Fisher–Yates).
	*
	* @function shuffle
	* @category array
	* @param {Array} target - Target Array to be shuffled.
	* @param {Number} [amount] - The number of leading positions to draw at random. Defaults to the whole array.
	* @returns {Array} - An array with the shuffled results.
	*
	* @example
	* import { shuffle, assert } from 'Acid';
	* assert(shuffle([1, 2, 3, 4]), (result) => result.length === 4 && result.every((n) => [1, 2, 3, 4].includes(n)));
	*
	* @example
	* import { shuffle, assert } from 'Acid';
	* function countPermutations(draws) {
	* 	const seen = new Set();
	* 	for (let draw = 0; draw < draws; draw++) {
	* 		seen.add(shuffle([1, 2, 3]).join(''));
	* 	}
	* 	return seen.size;
	* }
	* assert(countPermutations(3000), 6);
	*/
	function shuffle(target, amount = target.length) {
		const shuffleArray = toArray(target);
		const arrayLength = shuffleArray.length;
		const positionCount = Math.min(amount, arrayLength);
		for (let index = 0; index < positionCount; index++) {
			const swapIndex = randomInt(arrayLength, index);
			const value = shuffleArray[index];
			shuffleArray[index] = shuffleArray[swapIndex];
			shuffleArray[swapIndex] = value;
		}
		return shuffleArray;
	}

// source/arrays/sample.js
/**
	* Produce a random sample from `source`. Without `amount` returns a single random element. With `amount` returns an array of `amount` unique elements (clamped to source length).
	*
	* @function sample
	* @category array
	* @param {Array} source - The array to pull sample(s) from.
	* @param {Number} [amount] - The amount of samples to take. Omit for a single random element.
	* @returns {*|Array|undefined} - The single element or an array of samples.
	*
	* @example
	* import { sample, assert } from 'Acid';
	* const one = sample([1, 2, 3, 4]);
	* assert([1, 2, 3, 4].includes(one), true);
	* const two = sample([1, 2, 3, 4], 2);
	* assert(two.length, 2);
	*
	* @example
	* import { sample, assert } from 'Acid';
	* function countDrawn(source, amount, draws) {
	* 	const seen = new Set();
	* 	for (let draw = 0; draw < draws; draw++) {
	* 		for (const item of [sample(source, amount)].flat()) {
	* 			seen.add(item);
	* 		}
	* 	}
	* 	return seen.size;
	* }
	* assert(countDrawn(['a', 'b'], undefined, 400), 2);
	* assert(countDrawn(['a', 'b'], 1, 400), 2);
	* assert(countDrawn([1, 2, 3], 2, 400), 3);
	* assert(sample([1, 2, 3], -2).length, 0);
	*/
	function sample(source, amount) {
		if (!source) return;
		const arrayLength = source.length;
		if (isUndefined(amount)) return source[randomInt(arrayLength, 0)];
		if (amount >= arrayLength) return shuffle(source);
		if (amount === 1) return [source[randomInt(arrayLength, 0)]];
		if (amount > 1) return shuffle(source, amount).slice(0, amount);
		return [];
	}

// source/arrays/smallest.js
	const mathNativeMin = Math.min;
	/**
	* Plucks the smallest value from an array.
	*
	* @function smallest
	* @category array
	* @type {Function}
	* @param {Array} array - Array from which smallest number is taken.
	* @returns {Number} - The smallest number.
	*
	* @example
	* import { smallest, assert } from 'Acid';
	* assert(smallest([1, 2, 3]), 1);
	*
	* @example
	* import { smallest, assert } from 'Acid';
	* function buildValues(count) {
	* 	const values = [];
	* 	for (let index = 0; index < count; index++) {
	* 		values.push(index);
	* 	}
	* 	return values;
	* }
	* assert(smallest(buildValues(300000)), 0);
	*
	* @example
	* import { smallest, assert } from 'Acid';
	* assert(Number.isNaN(smallest([1, NaN, 3])), true);
	* assert(smallest([]), Infinity);
	* assert(Object.is(smallest([0, -0]), -0), true);
	*/
	function smallest(array) {
		let result = 1e400;
		const itemCount = array.length;
		for (let index = 0; index < itemCount; index++) result = mathNativeMin(result, array[index]);
		return result;
	}

// source/math/subtract.js
/**
	* Subtracts the subtrahend (second argument) from the minuend (first argument).
	*
	* @function subtract
	* @category math
	* @type {Function}
	* @param {Number} minuend - The minuend.
	* @param {Number} subtrahend - The subtrahend.
	* @returns {Number} - Returns the difference.
	*
	* @example
	* import { subtract, assert } from 'Acid';
	* assert(subtract(3, 1), 2);
	*/
	function subtract(minuend, subtrahend) {
		return minuend - subtrahend;
	}

// source/arrays/sortNumberAscending.js
/**
	* Sorts an array of numbers in ascending order. Smallest to largest.
	*
	* @function sortNumberAscending
	* @category array
	* @param {Array} numberList - Array of numbers.
	* @returns {Array} - The array this method was called on.
	*
	* @example
	* import { sortNumberAscending, assert } from 'Acid';
	* assert(sortNumberAscending([10, 0, 2, 1]),  [0, 1, 2, 10]);
	*/
	function sortNumberAscending(numberList) {
		return numberList.sort(subtract);
	}

// source/math/subtractReverse.js
/**
	* Subtracts the subtrahend (first argument) from the minuend (second argument). The arguments are reversed compared to the subtract function.
	*
	* @function subtractReverse
	* @category math
	* @type {Function}
	* @param {Number} subtrahend - The subtrahend.
	* @param {Number} minuend - The minuend.
	* @returns {Number} - Returns the difference.
	*
	* @example
	* import { subtractReverse, assert } from 'Acid';
	* assert(subtractReverse(1, 3), 2);
	*/
	function subtractReverse(subtrahend, minuend) {
		return minuend - subtrahend;
	}

// source/arrays/sortNumberDescending.js
/**
	* Sorts an array of numbers in descending order. Largest to smallest.
	*
	* @function sortNumberDescending
	* @category array
	* @param {Array} numberList - Array of numbers.
	* @returns {Array} - The array this method was called on.
	*
	* @example
	* import { sortNumberDescending, assert } from 'Acid';
	* assert(sortNumberDescending([10, 0, 2, 1]), [10, 2, 1, 0]);
	*/
	function sortNumberDescending(numberList) {
		return numberList.sort(subtractReverse);
	}

// source/arrays/take.js
/**
	* Returns a shallow copy of the array up to an amount.
	*
	* @function take
	* @category array
	* @type {Function}
	* @param {Array} source - The source array to take from.
	* @param {Array} [endIndex = 1] - Zero-based index before which to end extraction.
	* @returns {Array} - The aggregated array.
	*
	* @example
	* import { take, assert } from 'Acid';
	* assert(take([1,2,3], 2), [1, 2]);
	*/
	function take(source, endIndex = 1) {
		return source.slice(0, endIndex);
	}

// source/arrays/union.js
/**
	* Computes the union of the passed-in arrays: unique items, in first-seen order, from any of the inputs. Backed by native `.flat(Infinity)` + `Set`.
	*
	* @function union
	* @category array
	* @type {Function}
	* @param {...Array} arrays - The arrays to be evaluated.
	* @returns {Array} - The aggregated array.
	*
	* @example
	* import { union, assert } from 'Acid';
	* assert(union([1, 2, 4], [1, 2, 3]), [1, 2, 4, 3]);
	*/
	function union(...arrays) {
		return [...new Set(arrays.flat(1e400))];
	}

// source/types/isFunction.js
/**
	* Checks if the value is a function.
	*
	* @function isFunction
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isFunction, assert } from 'Acid';
	* assert(isFunction(() => {}), true);
	* assert(isFunction(class {}), true);
	* assert(isFunction(Object.create(Function.prototype)), false);
	* assert(isFunction(null), false);
	*/
	function isFunction(source) {
		return typeof source === "function";
	}

// source/arrays/uniqueBy.js
/**
	* Keeps the first item for each key, where the key comes from an iteratee or a property name. Keys are compared with a Set (SameValueZero), so NaN matches NaN.
	*
	* @function uniqueBy
	* @category array
	* @type {Function}
	* @param {Array} source - The array to be filtered.
	* @param {Function|String} iteratee - Function passed item and index that returns the key, or a property name read from each item.
	* @returns {Array} - A new array holding the first item for each key. A nullish source returns [].
	*
	* @example
	* import { uniqueBy, assert } from 'Acid';
	* assert(uniqueBy([{id: 1, n: 'a'}, {id: 1, n: 'b'}, {id: 2}], 'id'), [{id: 1, n: 'a'}, {id: 2}]);
	* assert(uniqueBy(null, 'id'), []);
	*
	* @example
	* import { uniqueBy, assert } from 'Acid';
	* assert(uniqueBy([1.1, 1.9, NaN, 2.5, NaN], Math.floor), [1.1, NaN, 2.5]);
	* assert(uniqueBy([null, {id: 1}, undefined], 'id'), [null, {id: 1}]);
	*/
	function uniqueBy(source, iteratee) {
		const result = [];
		if (noValue(source)) return result;
		const iterateeIsFunction = isFunction(iteratee);
		const seenKeys = /* @__PURE__ */ new Set();
		const itemCount = source.length;
		for (let index = 0; index < itemCount; index++) {
			const item = source[index];
			const key = iterateeIsFunction ? iteratee(item, index) : item?.[iteratee];
			if (!seenKeys.has(key)) {
				seenKeys.add(key);
				result.push(item);
			}
		}
		return result;
	}

// source/arrays/untilFalse.js
/**
	* Loops through an array invoking an iteratee with (value, key). If the iteratee always yields true then true is returned.
	* If and when the iteratee yields false the loop stops & false is returned.
	*
	* @function untilFalseArray
	* @category array
	* @type {Function}
	* @param {Array} source - The array to iterate over.
	* @param {Function} iteratee - Transformation function which is passed item & key and expects a boolean to be returned.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array} - Returns true if all returns are true or false if one value returns false.
	*
	* @example
	* import { untilFalseArray, assert } from 'Acid';
	* assert(untilFalseArray([true, true, false], (item) => {
	*   return item;
	* }), false);
	* assert(untilFalseArray([true, true, true], (item) => {
	*   return item;
	* }), true);
	*
	* @example
	* import { untilFalseArray, assert } from 'Acid';
	* function keepUntilExtra(item, index, additionalArg) {
	* 	return item !== additionalArg;
	* }
	* assert(untilFalseArray([1, 2, 3], keepUntilExtra, 2), false);
	* assert(untilFalseArray([1, 3], keepUntilExtra, 2), true);
	*/
	function untilFalseArray(source, iteratee, additionalArg) {
		const sourceLength = source.length;
		for (let index = 0; index < sourceLength; index++) if (iteratee(source[index], index, additionalArg) === false) return false;
		return true;
	}

// source/arrays/untilTrue.js
/**
	* Loops through an array invoking an iteratee with (value, key). If the iteratee always yields false then true is returned.
	* If and when the iteratee yields true the loop stops & false is returned.
	*
	* @function untilTrueArray
	* @category array
	* @type {Function}
	* @param {Array} source - The array to iterate over.
	* @param {Function} iteratee - Transformation function which is passed item & key and expects a boolean to be returned.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array} - Returns true if all returns are false or false if one value returns true.
	*
	* @example
	* import { untilTrueArray, assert } from 'Acid';
	* assert(untilTrueArray([true], (item) => item), false);
	* assert(untilTrueArray([false, false, false], (item) => item), true);
	*
	* @example
	* import { untilTrueArray, assert } from 'Acid';
	* function hitsExtra(item, index, additionalArg) {
	* 	return item === additionalArg;
	* }
	* assert(untilTrueArray([1, 2], hitsExtra, 2), false);
	* assert(untilTrueArray([1, 3], hitsExtra, 2), true);
	*/
	function untilTrueArray(source, iteratee, additionalArg) {
		const sourceLength = source.length;
		for (let index = 0; index < sourceLength; index++) if (iteratee(source[index], index, additionalArg) === true) return false;
		return true;
	}

// source/arrays/whileCompactMap.js
/**
	* Iterates through the calling object and creates a new object based on the calling object's type with the results,
	* (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	* Re-checks the length each loop.
	*
	* @function whileCompactMap
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results. Default value is a new empty array.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - The originally given array.
	*
	* @example
	* import { whileCompactMap, assert } from 'Acid';
	* assert(whileCompactMap([1, 2, 3, false, undefined, null], (item) => {
	*   return item;
	* }), [1, 2, 3, false]);
	*/
	function whileCompactMap(source, iteratee, results = [], additionalArgument) {
		let index = 0;
		while (index < source.length) {
			const result = iteratee(source[index], index, source, source.length, additionalArgument);
			if (hasValue(result)) results.push(result);
			index++;
		}
		return results;
	}

// source/arrays/whileEach.js
/**
	* Iterates through the given array but re-checks the length each loop. Usefull while mutating the same array being looped over.
	*
	* @function whileEachArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - The originally given array.
	*
	* @example
	* import { whileEachArray, assert } from 'Acid';
	* const list = [];
	* whileEachArray([1, 2, 3], (item, index) => {
	*   list[index] = item;
	* });
	* assert(list, [1, 2, 3]);
	*/
	function whileEachArray(source, iteratee, additionalArgument) {
		let index = 0;
		while (index < source.length) {
			iteratee(source[index], index, source, source.length, additionalArgument);
			index++;
		}
		return source;
	}

// source/arrays/whileMap.js
/**
	* Writes each iteratee result into `results` and returns the original array.
	* Re-checks the length each loop.
	*
	* @function whileMapArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
	* @param {Array} results - Array that will be used to assign results. Default value is a new empty array.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - The originally given array.
	*
	* @example
	* import { whileMapArray, assert } from 'Acid';
	* assert(whileMapArray([1, 2, 3], (item, index, source) => {
	*   if (index === 0) {
	*     source.push(4);
	*   }
	*   return item;
	* }), [1, 2, 3, 4]);
	*/
	function whileMapArray(source, iteratee, results = [], additionalArgument) {
		let index = 0;
		while (index < source.length) {
			results.push(iteratee(source[index], index, source, source.length, additionalArgument));
			index++;
		}
		return source;
	}

// source/arrays/without.js
	function isNotInSet(item) {
		return !this.has(item);
	}
	/**
	* Returns a copy of the array with all instances of the values removed.
	*
	* @function without
	* @type {Function}
	* @category array
	* @param {Array} target - The target array to be filtered.
	* @param {Array} sources - Items to be removed.
	* @returns {Array} - The target array filtered.
	*
	* @example
	* import { without, assert } from 'Acid';
	* assert(without([1, 2, 2, 4], [4]), [1, 2, 2]);
	*/
	function without(target, sources) {
		if (!sources) return target;
		return target.filter(isNotInSet, new Set(sources));
	}

// source/arrays/xor.js
	const SHARED_OWNER = -1;
	/**
	* Creates an array that is the symmetric difference of the provided arrays.
	*
	* @function xor
	* @category array
	* @type {Function}
	* @param {...Array} sources - The array(s) to be filtered.
	* @returns {Array} - The filtered array.
	*
	* @example
	* import { xor, assert } from 'Acid';
	* assert(xor([2, 1], [2, 3, 5], [6]), [1, 3, 5, 6]);
	*
	* @example
	* import { xor, assert } from 'Acid';
	* assert(xor([1, 2], [2, 3]), [1, 3]);
	*
	* @example
	* import { xor, assert } from 'Acid';
	* assert(xor([1, 1, 2], [2, 3, 3]), [1, 3]);
	* assert(xor(), []);
	*/
	function xor(...sources) {
		const ownerByItem = /* @__PURE__ */ new Map();
		const sourceCount = sources.length;
		for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) {
			const currentSource = sources[sourceIndex];
			const itemCount = currentSource?.length;
			for (let index = 0; index < itemCount; index++) {
				const item = currentSource[index];
				const owner = ownerByItem.get(item);
				if (isUndefined(owner)) ownerByItem.set(item, sourceIndex);
				else if (owner !== sourceIndex) ownerByItem.set(item, SHARED_OWNER);
			}
		}
		const xored = [];
		for (const [item, owner] of ownerByItem) if (owner !== SHARED_OWNER) xored.push(item);
		return xored;
	}

// source/arrays/zip.js
	function longestLength(arrays, columnCount) {
		let longest = 0;
		for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
			const columnLength = arrays[columnIndex]?.length ?? 0;
			if (columnLength > longest) longest = columnLength;
		}
		return longest;
	}
	function transpose(arrays) {
		const columnCount = arrays?.length ?? 0;
		const rowCount = longestLength(arrays, columnCount);
		const rows = [];
		for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
			const row = [];
			for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) row.push(arrays[columnIndex]?.[rowIndex]);
			rows.push(row);
		}
		return rows;
	}
	/**
	* Merges together the values of each of the arrays with the values at the corresponding position.
	* The longest array sets the length; a missing cell is undefined and a nullish array counts as empty.
	*
	* @function zip
	* @type {Function}
	* @category array
	* @param {Array} arrays - The arrays to process.
	* @returns {Array} - Returns the new array of regrouped elements.
	*
	* @example
	* import { zip, assert } from 'Acid';
	* assert(zip(['a', 'b'], [1, 2], [true, false]), [['a', 1, true], ['b', 2, false]]);
	*
	* @example
	* import { zip, unZip, assert } from 'Acid';
	* assert(zip(), []);
	* assert(unZip([]), []);
	* assert(zip([1, 2], [3, 4, 5]), [[1, 3], [2, 4], [undefined, 5]]);
	* assert(zip(null, [1]), [[undefined, 1]]);
	*/
	function zip(...arrays) {
		return transpose(arrays);
	}
	/**
	* Takes an array of grouped elements and creates an array regrouping the elements to their pre-zip array configuration.
	*
	* @function unZip
	* @type {Function}
	* @category array
	* @param {Array} source - The array of grouped elements to process.
	* @returns {Array} - Returns the new array of regrouped elements.
	*
	* @example
	* import { unZip, assert } from 'Acid';
	* assert(unZip([['a', 1, true], ['b', 2, false]]), [['a', 'b'], [1, 2], [true, false]]);
	*
	* @example
	* import { zip, unZip, assert } from 'Acid';
	* const letters = ['a', 'b'];
	* const counts = [1, 2];
	* assert(unZip(zip(letters, counts)), [letters, counts]);
	*/
	function unZip(source) {
		return transpose(source);
	}

// source/buffers/clear.js
/**
	* Zero-fills a Buffer in place and returns it.
	*
	* @function clearBuffer
	* @category buffer
	* @type {Function}
	* @param {Buffer} source - Buffer to be zero-filled.
	* @returns {Buffer} - The originally given buffer, now filled with zeros.
	*
	* @example
	* import { clearBuffer, assert } from 'Acid';
	* assert(clearBuffer(Buffer.from([1, 2, 3])), Buffer.from([0, 0, 0]));
	*/
	function clearBuffer(source) {
		if (isBuffer(source) || isFunction(source?.fill)) source.fill(0);
		return source;
	}

// source/buffers/ensure.js
/**
	* Ensures the source is a Buffer if not the source is used to create a buffer using Buffer.from else if there's no source an empty Buffer is returned with Buffer.alloc(0). Keep in mind not all objects can be used to create a Buffer.
	* Without a global Buffer (a browser that has not called installBufferPolyfill()) it returns an Error instead of throwing.
	*
	* @function ensureBuffer
	* @category buffer
	* @type {Function}
	* @param {*} source - Object to be checked.
	* @returns {Array} - Returns an array.
	*
	* @example
	* import { isBuffer, ensureBuffer, assert } from 'Acid';
	* assert(isBuffer(ensureBuffer('test')), true);
	*/
	function ensureBuffer(source) {
		if (!globalThis.Buffer) return Error("Buffer is not available in this environment");
		return isBuffer(source) && source || hasValue(source) && Buffer.from(source) || Buffer.alloc(0);
	}

// source/types/isArrayBuffer.js
/**
	* Checks if the value is an ArrayBuffer.
	*
	* @function isArrayBuffer
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isArrayBuffer, assert } from 'Acid';
	* assert(isArrayBuffer(new ArrayBuffer()), true);
	* assert([new ArrayBuffer(), null].filter(isArrayBuffer).length, 1);
	*
	* @example
	* import { isArrayBuffer, assert } from 'Acid';
	* class LocalArrayBuffer extends ArrayBuffer {}
	* assert(isArrayBuffer(new LocalArrayBuffer()), true);
	* assert(isArrayBuffer({ constructor: ArrayBuffer }), false);
	*/
	function isArrayBuffer(source) {
		return source instanceof ArrayBuffer;
	}

// source/types/isU8.js
/**
	* Checks if the value is a Uint8Array.
	*
	* @function isU8
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isU8, assert } from 'Acid';
	* assert(isU8(new Uint8Array()), true);
	* assert([new Uint8Array(), null].filter(isU8).length, 1);
	*
	* @example
	* import { isU8, assert } from 'Acid';
	* class LocalUint8Array extends Uint8Array {}
	* assert(isU8(new LocalUint8Array()), true);
	* assert(isU8({ constructor: Uint8Array }), false);
	* assert(isU8(Buffer.from('a')), true);
	*/
	function isU8(source) {
		return source instanceof Uint8Array;
	}

// source/buffers/toBase64Url.js
/**
	* URL-safe base64 of the bytes, with the padding removed.
	* A typed array or DataView is read from its underlying bytes, not its element values.
	*
	* @function toBase64Url
	* @category buffer
	* @param {Uint8Array|ArrayBuffer|ArrayBufferView} source - The bytes to encode.
	* @returns {String} - Unpadded base64url.
	*
	* @example
	* import { toBase64Url, assert } from 'Acid';
	* const bytes = new Uint8Array([104, 105]);
	* assert(toBase64Url(bytes), 'aGk');
	* assert(toBase64Url(bytes.buffer), 'aGk');
	* assert(toBase64Url(new Uint16Array([1])), 'AQA');
	*/
	function toBase64Url(source) {
		let bytes;
		if (isU8(source)) bytes = source;
		else if (isArrayBuffer(source)) bytes = new Uint8Array(source);
		else bytes = new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
		if (isFunction(bytes.toBase64)) return bytes.toBase64({
			alphabet: "base64url",
			omitPadding: true
		});
		const platformBuffer = globalThis.Buffer;
		if (platformBuffer) return platformBuffer.from(bytes).toString("base64url");
		let binary = "";
		const byteCount = bytes.length;
		for (let index = 0; index < byteCount; index += 1) binary += String.fromCharCode(bytes[index]);
		return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
	}

// source/classes/construct.js
/**
	* A function which acts like the "new" operator and can pass arguments. This is a safe version of the original which will error if given undefined
	* This is useful when working with classes and prefering to avoid the new operator and it's potential side effects.
	*
	* @function construct
	* @category class
	* @param {Function} target - The target function or class.
	* @param {Array} [argumentsList =[]] - An array-like object specifying the arguments with which target should be called. Default value is a new empty array.
	* @param {Array} newTarget - The constructor whose prototype should be used. See also the new.target operator. If newTarget is not present, its value defaults to target.
	* @returns {*} - A new instance of target (or newTarget, if present), initialized by target as a constructor with the given argumentsList.
	*
	* @example
	* import { construct, assert } from 'Acid';
	* class Greeter {
	*   constructor(name) {
	*     this.name = name;
	*   }
	* }
	* const greeter = construct(Greeter, ['world']);
	* assert(greeter.name, 'world');
	*/
	const reflectConstruct = Reflect.construct;
	function construct(target, argumentsList = [], newTarget) {
		const args = isArray(argumentsList) ? argumentsList : [argumentsList];
		if (newTarget) return reflectConstruct(target, args, newTarget);
		return reflectConstruct(target, args);
	}

// source/classes/Emitter.js
/**
	* Tiny event emitter. Supports on/once/off/emit and chainable returns.
	*
	* @class Emitter
	* @category class
	*
	* @example
	* import { Emitter } from 'Acid';
	* const bus = Emitter.create();
	* bus.on('greet', (recipient) => console.log(`hello ${recipient}`));
	* bus.emit('greet', 'world');
	*
	* @example
	* import { Emitter, assert } from 'Acid';
	* const emitter = Emitter.create();
	* let calls = 0;
	* function countCall() {
	* 	calls++;
	* }
	* emitter.once('ping', countCall);
	* emitter.off('ping', countCall);
	* emitter.emit('ping');
	* assert(calls, 0);
	*/
	var OnceHandler = class OnceHandler {
		static is(value) {
			return value instanceof OnceHandler;
		}
		constructor(emitter, eventName, handler) {
			this.emitter = emitter;
			this.eventName = eventName;
			this.handler = handler;
		}
		matches(handler) {
			return this.handler === handler;
		}
		invoke(...handlerArgs) {
			this.emitter.off(this.eventName, this);
			this.handler(...handlerArgs);
		}
	};
	function isRegistrationOf(registered, handler) {
		return registered === handler || OnceHandler.is(registered) && registered.matches(handler);
	}
	function isNotRegistrationOf(registered) {
		return !isRegistrationOf(registered, this);
	}
	var Emitter = class Emitter {
		static create() {
			return new Emitter();
		}
		constructor() {
			this.listeners = /* @__PURE__ */ new Map();
		}
		on(eventName, handler) {
			const handlers = this.listeners.get(eventName);
			if (handlers) handlers.push(handler);
			else this.listeners.set(eventName, [handler]);
			return this;
		}
		once(eventName, handler) {
			const wrapper = new OnceHandler(this, eventName, handler);
			return this.on(eventName, wrapper);
		}
		off(eventName, handler) {
			const handlers = this.listeners.get(eventName);
			if (!handlers) return this;
			if (!handler) {
				this.listeners.delete(eventName);
				return this;
			}
			const remaining = handlers.filter(isNotRegistrationOf, handler);
			if (remaining.length) this.listeners.set(eventName, remaining);
			else this.listeners.delete(eventName);
			return this;
		}
		emit(eventName, ...handlerArgs) {
			const handlers = this.listeners.get(eventName);
			if (!handlers) return false;
			const snapshot = [...handlers];
			const snapshotLength = snapshot.length;
			for (let handlerIndex = 0; handlerIndex < snapshotLength; handlerIndex++) {
				const registered = snapshot[handlerIndex];
				if (OnceHandler.is(registered)) registered.invoke(...handlerArgs);
				else registered(...handlerArgs);
			}
			return true;
		}
		clear() {
			this.listeners.clear();
		}
	};

// source/types/isNumber.js
/**
	* Checks if the value is a number.
	*
	* @function isNumber
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNumber, assert } from 'Acid';
	* assert(isNumber(1), true);
	* assert(isNumber(NaN), true);
	* assert(isNumber(new Number(1)), false);
	* assert(isNumber({ constructor: Number }), false);
	* assert(isNumber('1'), false);
	* assert([1, null].filter(isNumber).length, 1);
	*/
	function isNumber(source) {
		return typeof source === "number";
	}
	/**
	* Checks if the value is not a number.
	*
	* @function isNotNumber
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNotNumber, assert } from 'Acid';
	* assert(isNotNumber(1), false);
	*/
	function isNotNumber(source) {
		return !isNumber(source);
	}

// source/types/isString.js
/**
	* Checks if the value is a string.
	*
	* @function isString
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isString, assert } from 'Acid';
	* assert(isString('hello'), true);
	* assert(isString('a'), true);
	* assert(isString(new String('a')), false);
	* assert(isString({ constructor: String }), false);
	* assert(isString(Object.create(String.prototype)), false);
	* assert(['hello', 1].filter(isString).length, 1);
	* assert(isString(1), false);
	*/
	function isString(source) {
		return typeof source === "string";
	}
	/**
	* Checks if the value is not a string.
	*
	* @function isNotString
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNotString, assert } from 'Acid';
	* assert(isNotString(1), true);
	* assert(isNotString('hello'), false);
	*/
	function isNotString(source) {
		return !isString(source);
	}

// source/objects/assign.js
	const objectAssign = Object.assign;
	function assignToObject(target, source) {
		if (isPlainObject(source)) objectAssign(target, source);
		else if (isFunction(source)) {
			const key = source.name;
			if (key) target[key] = source;
			else objectAssign(target, source);
		} else if (isString(source) || isNumber(source)) target[source] = source;
		return target;
	}
	/**
	* Copy the values of all enumerable own properties from one or more source objects to a target object. However, if an object is a function it will try and use its name as the key and the function itself as the value to assign to the target object. If it's a function without a name then it will do a straight object assign. It will do the same for strings and numbers except that it will use for both the key and the value the provided string or number. It will return the target object. If a raw object.assign is needed just import objectAssign from this module.
	*
	* @function assign
	* @category object
	* @param {Object} target - The target object.
	* @param {...Object} sources - The source object(s).
	* @returns {Object} - Returns the target object.
	*
	* @example
	* import { assign, assert } from 'Acid';
	* function c() { return 3; }
	* assert(assign({a: 1}, {b: 2}, c, 'd', 5), {a: 1, b: 2, c, d: 'd', 5: 5});
	*/
	function assign(target = {}, ...sources) {
		const sourceLength = sources.length;
		for (let index = 0; index < sourceLength; index++) assignToObject(target, sources[index]);
		return target;
	}

// source/types/getTypeName.js
/**
	* Returns the constructor name of an object.
	*
	* @function getTypeName
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {String|undefined} - Returns the constructor name or undefined for null/undefined.
	*
	* @example
	* import { getTypeName, assert } from 'Acid';
	* assert(getTypeName(1), 'Number');
	*/
	function getTypeName(source) {
		return getType(source)?.name;
	}

// source/types/isType.js
/**
	* Checks to see if the constructor is that of a native object.
	*
	* @function isType
	* @category type
	* @param {Object} target - The object to be checked.
	* @param {Object} source - The source constructor object.
	* @returns {Object} - Returns the target object.
	*
	* @example
	* import { isType, assert } from 'Acid';
	* assert(isType(2, Number), true);
	*/
	function isType(target, source) {
		const constructorObject = getType(target);
		return constructorObject && constructorObject === source || false;
	}
	function isTypeNameFactory(source) {
		return (target) => {
			const constructorNameString = getTypeName(target);
			return constructorNameString && constructorNameString === source || false;
		};
	}

// source/classes/extendClass.js
	function assignToClass(target, source) {
		if (isPlainObject(source)) objectAssign(target.prototype, source);
		else if (isFunction(source)) {
			const key = source.name;
			if (key) target.prototype[key] = source;
		} else if (isType(source)) {
			const key = source.constructor?.name;
			if (key) target.prototype[key] = source;
		} else if (isString(source) || isNumber(source)) target.prototype[source] = source;
		return target;
	}
	/**
	* Adds methods, plain-object property bags, named functions, or strings/numbers to a class prototype.
	*
	* @function extendClass
	* @category class
	* @type {Function}
	* @param {Class} target - The Class or constructor to extend.
	* @param {...(Function|Object|String|Number)} sources - Sources to merge onto the prototype.
	* @returns {Class} - The provided target class.
	*
	* @example
	* import { extendClass, assert } from 'Acid';
	* class Test {}
	* function a(){return 1;}
	* extendClass(Test, a);
	* assert((new Test()).a(), 1);
	*/
	function extendClass(target, ...sources) {
		const sourceLength = sources.length;
		for (let index = 0; index < sourceLength; index++) assignToClass(target, sources[index]);
		return target;
	}

// source/classes/LRUCache.js
/**
	* Fixed-size LRU (least recently used) cache backed by Map insertion order.
	* Reading or writing a key marks it as most recently used. When capacity is exceeded,
	* the oldest entry is evicted. A capacity below 1 stores nothing.
	*
	* @class LRUCache
	* @category class
	*
	* @example
	* import { LRUCache, assert } from 'Acid';
	* const cache = LRUCache.create(2);
	* cache.set('a', 1);
	* cache.set('b', 2);
	* cache.set('c', 3);
	* assert(cache.has('a'), false);
	*
	* @example
	* import { LRUCache, assert } from 'Acid';
	* const emptyCache = LRUCache.create(0);
	* assert(emptyCache.set('a', 1), emptyCache);
	* assert(emptyCache.size, 0);
	* assert(emptyCache.has('a'), false);
	*/
	var LRUCache = class LRUCache {
		static create(capacity = 100) {
			return new LRUCache(capacity);
		}
		constructor(capacity = 100) {
			this.capacity = capacity;
			this.store = /* @__PURE__ */ new Map();
		}
		get(key) {
			if (!this.store.has(key)) return;
			const value = this.store.get(key);
			this.store.delete(key);
			this.store.set(key, value);
			return value;
		}
		set(key, value) {
			if (this.capacity < 1) return this;
			if (this.store.has(key)) this.store.delete(key);
			else if (this.store.size >= this.capacity) {
				const oldest = this.store.keys().next().value;
				this.store.delete(oldest);
			}
			this.store.set(key, value);
			return this;
		}
		has(key) {
			return this.store.has(key);
		}
		delete(key) {
			return this.store.delete(key);
		}
		clear() {
			this.store.clear();
		}
		get size() {
			return this.store.size;
		}
	};

// source/internal/writeResult.js
	function isAddCollection(results) {
		return isFunction(results.add) && !isFunction(results.push);
	}
	function appendValue(results, value, isAddResults) {
		if (isAddResults) results.add(value);
		else results.push(value);
	}
	function assignOwnProperty(target, key, value) {
		if (String(key) === "__proto__") Object.defineProperty(target, key, {
			value,
			writable: true,
			enumerable: true,
			configurable: true
		});
		else target[key] = value;
	}
	function assignEntry(results, key, value, hasSetMethod) {
		if (hasSetMethod) results.set(key, value);
		else assignOwnProperty(results, key, value);
	}
	function appendDefinedValue(results, value, isAddResults) {
		if (hasValue(value)) appendValue(results, value, isAddResults);
	}
	function assignDefinedEntry(results, key, value, hasSetMethod) {
		if (hasValue(value)) assignEntry(results, key, value, hasSetMethod);
	}

// source/collection/countBy.js
	function tallyItem(counts, iteratee, item) {
		const result = iteratee(item);
		const runningCount = Object.hasOwn(counts, result) ? counts[result] : 0;
		assignOwnProperty(counts, result, runningCount + 1);
	}
	/**
	* Creates an object composed of keys generated from the results of running each element of collection through iteratee.
	*
	* @function countBy
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of objects.
	* @param {Function} iteratee - The iteratee to transform keys.
	* @returns {Object} - Returns the composed aggregate object.
	*
	* @example
	* import { countBy, assert } from 'Acid';
	* assert(countBy([{a:1}, {a:3}], (item) => { return 'a';}), {a: 2});
	*
	* @example
	* import { countBy, returnValue, assert } from 'Acid';
	* assert(countBy(['constructor', 'a', 'toString', 'constructor'], returnValue), {constructor: 2, a: 1, toString: 1});
	* const result = countBy(['__proto__', 'a'], returnValue);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result['__proto__'], 1);
	*/
	function countBy(collection, iteratee) {
		const object = {};
		eachArray(collection, (item) => {
			return tallyItem(object, iteratee, item);
		});
		return object;
	}

// source/types/isTruthy.js
/**
	* Check if a value is truthy. False, null, 0, "", undefined, and NaN are false.
	* One argument, so it is safe as a loop predicate.
	*
	* @function isTruthy
	* @category type
	* @param {*} source - Item to check.
	* @returns {Boolean} - True when the item is truthy.
	*
	* @example
	* import { isTruthy, assert } from 'Acid';
	* assert(isTruthy(1), true);
	* assert(isTruthy(0), false);
	* assert([1, 0, 2].filter(isTruthy), [1, 2]);
	*/
	function isTruthy(source) {
		return Boolean(source);
	}

// source/collection/countByPresence.js
	function countByPresence(collection, propertyName, present) {
		if (!collection) return 0;
		const itemCount = collection.length;
		let count = 0;
		for (let index = 0; index < itemCount; index++) if (isTruthy(collection[index][propertyName]) === present) count++;
		return count;
	}

// source/collection/countKey.js
/**
	* Count the amount of times a key is present in a collection.
	*
	* @function countKey
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of objects.
	* @param {Function} propertyName - The name of the key.
	* @returns {Number} - The count.
	*
	* @example
	* import { countKey, assert } from 'Acid';
	* assert(countKey([{a:1}, {a:3}], 'a'), 2);
	*/
	function countKey(collection, propertyName) {
		return countByPresence(collection, propertyName, true);
	}

// source/collection/countWithoutKey.js
/**
	* Count the amount of times a key is not present in a collection.
	*
	* @function countWithoutKey
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of objects.
	* @param {String} propertyName - The name of the key.
	* @returns {Number} - The count.
	*
	* @example
	* import { countWithoutKey, assert } from 'Acid';
	* assert(countWithoutKey([{a:1}, {a:3}], 'b'), 2);
	*/
	function countWithoutKey(collection, propertyName) {
		return countByPresence(collection, propertyName, false);
	}

// source/collection/findIndexCache.js
	function findIndexCache(element, index, array, indexMatch, propertyName) {
		if (element[propertyName] === indexMatch) return true;
	}

// source/collection/findIndex.js
/**
	* Finds an object in a collection by the given id and property name and returns the array index of the object.
	*
	* @function findIndex
	* @type {Function}
	* @category collection
	* @param {Array} collection - Collection to be checked for an item.
	* @param {Number|string} id - The value to look for.
	* @param {String} [propertyName = 'id'] - The name of the property to compare.
	* @returns {Number} - The index of the object.
	*
	* @example
	* import { findIndex, assert } from 'Acid';
	* assert(findIndex([{id: 1}, {id: 2}], 1), 0);
	*/
	function findIndex(collection, id, propertyName = "id") {
		const result = collection.findIndex((element, index) => {
			return findIndexCache(element, index, collection, id, propertyName);
		});
		return result === -1 ? false : result;
	}

// source/collection/findItem.js
/**
	* Finds an object in a collection by the given id and property name.
	*
	* @function findItem
	* @type {Function}
	* @category collection
	* @param {Array} collection - Collection to be checked for an item.
	* @param {Number|string} id - The value to look for.
	* @param {String} [propertyName = 'id'] - The name of the property to compare.
	* @returns {Object|Boolean} - The found object, or false when none matches.
	*
	* @example
	* import { findItem, assert } from 'Acid';
	* assert(findItem([{id: 1}, {id: 2}], 1), {id: 1});
	*
	* @example
	* import { findItem, assert } from 'Acid';
	* assert(findItem([{id: 1}, {id: 2}], 9), false);
	*/
	function findItem(collection, id, propertyName = "id") {
		const result = collection.find((element, index) => {
			return findIndexCache(element, index, collection, id, propertyName);
		});
		return isUndefined(result) ? false : result;
	}

// source/collection/findLastIndex.js
/**
	* Finds the index of the last object in a collection whose `propertyName` equals `id`. Backed by native `Array.prototype.findLastIndex` (ES2023 / Node 18+).
	*
	* @function findLastIndex
	* @type {Function}
	* @category collection
	* @param {Array} collection - Collection to be searched.
	* @param {Number|String} id - The value to look for.
	* @param {String} [propertyName='id'] - The name of the property to compare.
	* @returns {Number|false} - The index, or false when none match.
	*
	* @example
	* import { findLastIndex, assert } from 'Acid';
	* assert(findLastIndex([{id: 1}, {id: 2}, {id: 1}], 1), 2);
	*/
	function findLastIndex(collection, id, propertyName = "id") {
		const result = collection.findLastIndex((element, index) => {
			return findIndexCache(element, index, collection, id, propertyName);
		});
		return result === -1 ? false : result;
	}

// source/collection/findLastItem.js
/**
	* Finds the last object in a collection whose `propertyName` equals `id`. Walks from the end. Backed by native `Array.prototype.findLast` (ES2023 / Node 18+).
	*
	* @function findLastItem
	* @type {Function}
	* @category collection
	* @param {Array} collection - Collection to be searched.
	* @param {Number|String} id - The value to look for.
	* @param {String} [propertyName='id'] - The name of the property to compare.
	* @returns {Object|false} - The found object, or false when none match.
	*
	* @example
	* import { findLastItem, assert } from 'Acid';
	* assert(findLastItem([{id: 1, tag: 'a'}, {id: 1, tag: 'b'}], 1), {id: 1, tag: 'b'});
	*/
	function findLastItem(collection, id, propertyName = "id") {
		const result = collection.findLast((element, index) => {
			return findIndexCache(element, index, collection, id, propertyName);
		});
		return isUndefined(result) ? false : result;
	}

// source/collection/getCollectionInsertIndex.js
/**
	* What index should the object be inserted at to keep a sorted array still sorted.
	* A binary search on propertyName: the index after any items whose value equals the target's.
	*
	* @function getCollectionInsertIndex
	* @category array
	* @type {Function}
	* @param {Array} source - Array to be checked.
	* @param {Number} target - Object to check where to be inserted.
	* @param {String} propertyName - Property whose value is compared.
	* @returns {Number} - The index at which to insert.
	*
	* @example
	* import { getCollectionInsertIndex, assert } from 'Acid';
	* assert(getCollectionInsertIndex([{a:1},{a:3},{a:4}], {a:2}, 'a'), 1);
	*
	* @example
	* import { getCollectionInsertIndex, assert } from 'Acid';
	* assert(getCollectionInsertIndex([], { a: 2 }, 'a'), 0);
	* assert(getCollectionInsertIndex([{ a: 1 }], { a: 9 }, 'a'), 1);
	*
	* @example
	* import { getCollectionInsertIndex, assert } from 'Acid';
	* assert(getCollectionInsertIndex([{v: 1}, {v: 3}, {v: 3}, {v: 5}], {v: 3}, 'v'), 3);
	* assert(getCollectionInsertIndex([{v: 1}, {v: 3}, {v: 3}, {v: 5}], {v: 0}, 'v'), 0);
	* assert(getCollectionInsertIndex([{v: 1}, {v: 3}], {v: NaN}, 'v'), 0);
	* assert(getCollectionInsertIndex(null, {v: 1}, 'v'), 0);
	*/
	function getCollectionInsertIndex(source, target, propertyName) {
		if (!source) return 0;
		return upperBoundIndex(source, target[propertyName], propertyName);
	}

// source/internal/pickByProperty.js
	function pickByProperty(collection, propertyName, pickHighest) {
		const readsWithFunction = isFunction(propertyName);
		const collectionLength = collection.length;
		let pickedItem;
		let pickedValue;
		for (let index = 0; index < collectionLength; index++) {
			const item = collection[index];
			const value = readsWithFunction ? propertyName(item) : item?.[propertyName];
			if (hasValue(value) && !Number.isNaN(value) && (noValue(pickedValue) || (pickHighest ? value > pickedValue : value < pickedValue))) {
				pickedItem = item;
				pickedValue = value;
			}
		}
		return pickedItem;
	}

// source/collection/getHighest.js
/**
	* Returns the item whose value at propertyName is the highest. Items without a value there are skipped and the first of equal values wins. Does not mutate the collection.
	*
	* @function getHighest
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to search.
	* @param {String|Function} [propertyName = 'id'] - Property whose value is compared, or a function given the item that returns the value.
	* @returns {Object|undefined} - The item with the highest value, or undefined when no item has one.
	*
	* @example
	* import { getHighest, assert } from 'Acid';
	* const collection = [{id: 1}, {id: 3}, {id: 2}];
	* assert(getHighest(collection), {id: 3});
	* assert(collection, [{id: 1}, {id: 3}, {id: 2}]);
	* assert(getHighest([{id: 1}, {id: 0}], 'id'), {id: 1});
	* assert(getHighest([{}, {id: 0}]), {id: 0});
	* assert(getHighest([{id: NaN}, {id: 2}, {id: 1}]), {id: 2});
	* assert(getHighest([{id: 2, tag: 'a'}, {id: 2, tag: 'b'}]), {id: 2, tag: 'a'});
	*
	* @example
	* import { getHighest, assert } from 'Acid';
	* function readDepth(item) {
	* 	return item.a.b;
	* }
	* assert(getHighest([{a: {b: 1}}, {a: {b: 3}}], readDepth), {a: {b: 3}});
	*/
	function getHighest(collection, propertyName = "id") {
		return pickByProperty(collection, propertyName, true);
	}

// source/collection/getLowest.js
/**
	* Returns the item whose value at propertyName is the lowest. Items without a value there are skipped and the first of equal values wins. Does not mutate the collection.
	*
	* @function getLowest
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to search.
	* @param {String|Function} [propertyName = 'id'] - Property whose value is compared, or a function given the item that returns the value.
	* @returns {Object|undefined} - The item with the lowest value, or undefined when no item has one.
	*
	* @example
	* import { getLowest, assert } from 'Acid';
	* const collection = [{id: 2}, {id: 1}, {id: 3}];
	* assert(getLowest(collection), {id: 1});
	* assert(collection, [{id: 2}, {id: 1}, {id: 3}]);
	* assert(getLowest([{id: 1}, {id: 0}], 'id'), {id: 0});
	* assert(getLowest([{id: 2}, {}, {id: 0}]), {id: 0});
	* assert(getLowest([{id: NaN}, {id: 2}, {id: 1}]), {id: 1});
	* assert(getLowest([]), undefined);
	*
	* @example
	* import { getLowest, assert } from 'Acid';
	* function readDepth(item) {
	* 	return item.a.b;
	* }
	* assert(getLowest([{a: {b: 3}}, {a: {b: NaN}}, {a: {b: 1}}], readDepth), {a: {b: 1}});
	*/
	function getLowest(collection, propertyName = "id") {
		return pickByProperty(collection, propertyName, false);
	}

// source/collection/groupBy.js
	function readProperty(item, propertyName) {
		return item?.[propertyName];
	}
	/**
	* Creates an object composed of keys generated from `iteratee(item)` or the item's value at a property name, where each key maps to the array of items that produced it. Insertion order is preserved. Backed by native `Object.groupBy` (ES2024 / Node 21+ / Safari 17.4+), so the result has a null prototype.
	*
	* @function groupBy
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of items.
	* @param {Function|String} iteratee - Maps an item to its bucket key, or a property name read from each item.
	* @returns {Object} - The grouped buckets, keyed by iteratee output. A nullish collection returns an empty null-prototype object.
	*
	* @example
	* import { groupBy, assert } from 'Acid';
	* assert(groupBy([6.1, 4.2, 6.3], Math.floor), { '4': [4.2], '6': [6.1, 6.3] });
	*
	* @example
	* import { groupBy, assert } from 'Acid';
	* const grouped = groupBy([{t: 'a'}, {t: 'b'}, {t: 'a'}], 't');
	* assert(grouped.a, [{t: 'a'}, {t: 'a'}]);
	* assert(grouped.b, [{t: 'b'}]);
	* const empty = groupBy(null, 't');
	* assert(Object.getPrototypeOf(empty) === null, true);
	* assert(Object.keys(empty).length, 0);
	*/
	function groupBy(collection, iteratee) {
		if (noValue(collection)) return Object.create(null);
		if (isFunction(iteratee)) return Object.groupBy(collection, iteratee);
		return Object.groupBy(collection, (item) => {
			return readProperty(item, iteratee);
		});
	}

// source/collection/keyBy.js
/**
	* Indexes a collection of items by the result of an iteratee or property name.
	* Like indexBy, but the second argument may be a function returning the key.
	*
	* @function keyBy
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of objects.
	* @param {Function|String} iteratee - Function returning the key, or a property name.
	* @returns {Object} - Object indexed by the resolved key. A nullish collection returns {}.
	*
	* @example
	* import { keyBy, assert } from 'Acid';
	* const result = keyBy([{id: 'a'}, {id: 'b'}], 'id');
	* assert(result, {a: {id: 'a'}, b: {id: 'b'}});
	*
	* @example
	* import { keyBy, assert } from 'Acid';
	* assert(keyBy(null, 'id'), {});
	* const keyed = keyBy([{id: '__proto__', polluted: true}, {id: 'a'}], 'id');
	* assert(Object.getPrototypeOf(keyed) === Object.prototype, true);
	* assert(Object.hasOwn(keyed, '__proto__'), true);
	* assert(keyed.polluted, undefined);
	*/
	function keyBy(collection, iteratee) {
		const accumulator = {};
		if (noValue(collection)) return accumulator;
		const iterateeIsFunction = isFunction(iteratee);
		const itemCount = collection.length;
		for (let index = 0; index < itemCount; index++) {
			const item = collection[index];
			const key = iterateeIsFunction ? iteratee(item, index, collection) : item[iteratee];
			assignOwnProperty(accumulator, key, item);
		}
		return accumulator;
	}

// source/collection/indexBy.js
/**
	* Given a list, and an iteratee function that returns a key for each element in the list (or a property name), returns an object with an index of each item. Just like groupBy, but for when you know the keys are unique.
	*
	* @function indexBy
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of objects.
	* @param {String} propertyName - The property name to index by.
	* @returns {Object} - Returns the composed aggregate object.
	*
	* @example
	* import { indexBy, assert } from 'Acid';
	* const result = { "0": {name: 'test', id: 0}, "1": {name: 'test2', id: 1}};
	* const indexed = indexBy([{name: 'test', id: 0}, {name: 'test2', id: 1}], 'id');
	* assert(indexed, result);
	*/
	function indexBy(collection, propertyName = "id") {
		if (!collection) return {};
		return keyBy(collection, propertyName);
	}

// source/collection/invoke.js
/**
	* Invokes a function on the provided property name in each object in the collection.
	*
	* @function invokeCollection
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection from which method will be taken.
	* @param {String} property - Value used to pluck method from object.
	* @param {*} value - Value to be passed to callable property.
	* @param {*} [thisBind] - `this` value for the invoked method.
	* @returns {Array} - Returns the results of the invoked method.
	*
	* @example
	* import { invokeCollection, assert } from 'Acid';
	* const results = invokeCollection([{
	*   test(arg) { return [arg]; }
	* }], 'test', 'EXAMPLE');
	* assert(results, [['EXAMPLE']]);
	*/
	function invokeCollection(collection, property, value, thisBind) {
		if (thisBind) return mapArray(collection, (item) => {
			return item[property].call(thisBind, value);
		});
		return mapArray(collection, (item) => {
			return item[property](value);
		});
	}

// source/collection/invokeAsync.js
/**
	* Asynchronously awaits & invokes a function on the provided property name in each object in the collection.
	*
	* @function invokeCollectionAsync
	* @category collection
	* @type {Function}
	* @async
	* @param {Array} collection - Collection from which method will be taken.
	* @param {String} property - Value used to pluck method from object.
	* @param {*} value - Value to be passed to callable property.
	* @param {*} [thisBind] - `this` value for the invoked method.
	* @returns {Array} - Returns the results of the invoked method.
	*
	* @example
	* import { invokeCollectionAsync, assert } from 'Acid';
	* const results = await invokeCollectionAsync([{
	*   async test(arg) { return [arg]; }
	* }], 'test', 'EXAMPLE');
	* assert(results, [['EXAMPLE']]);
	*/
	function invokeCollectionAsync(collection, property, value, thisBind) {
		if (thisBind) return mapAsyncArray(collection, (item) => {
			return item[property].call(thisBind, value);
		});
		return mapAsyncArray(collection, async (item) => {
			return item[property](value);
		});
	}

// source/objects/pluckObject.js
	function pluckProperty(item, index, results, source, arrayLength, additionalArg) {
		return additionalArg[item];
	}
	/**
	* Returns an array of the plucked sources from the object. Sources are plucked in the order given by the array.
	*
	* @function pluckObject
	* @category object
	* @type {Function}
	* @param {Object} source - Array used to determine what sources to be plucked.
	* @param {String|Array} targets - Property name.
	* @returns {Array|undefined} - An array of plucked sources.
	*
	* @example
	* import { pluckObject, assert } from 'Acid';
	* assert(pluckObject({a: 1, b:3}, ['a','b']), [1, 3]);
	*/
	function pluckObject(source, targets) {
		if (!source) return;
		else if (isString(targets)) return source[targets];
		if (targets.length === 0) return [];
		return mapArray(targets, pluckProperty, [], void 0, source);
	}

// source/collection/pluck.js
/**
	* Returns an array of the plucked values from the collection.
	*
	* @function pluck
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array used to determine what value to be plucked.
	* @param {(String|Number|Array.<string, number>)} targets - Property name.
	* @returns {Array} - An array of plucked values.
	*
	* @example
	* import { pluck, assert } from 'Acid';
	* assert(pluck([{a: 1}, {a: 2}], 'a'), [1, 2]);
	* assert(pluck([{a: 1, b:3}, {a: 1, b:3}], ['a','b']), [[1, 3], [1, 3]]);
	*/
	function pluck(collection, targets) {
		return mapArray(collection, (item) => {
			return pluckObject(item, targets);
		});
	}

// source/collection/sortBy.js
	function compare(left, right) {
		if (left < right) return -1;
		if (left > right) return 1;
		return 0;
	}
	function compareRecords(left, right) {
		return compare(left.key, right.key);
	}
	/**
	* Returns a new array sorted by the value returned from an iteratee or property name.
	* Stable sort, ascending order. Does not mutate the source.
	*
	* @function sortBy
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of items to sort.
	* @param {Function|String} iteratee - Function returning the comparison key, or a property name.
	* @returns {Array} - New sorted array.
	*
	* @example
	* import { sortBy, assert } from 'Acid';
	* assert(sortBy([{n: 3}, {n: 1}, {n: 2}], 'n'), [{n: 1}, {n: 2}, {n: 3}]);
	*
	* @example
	* import { sortBy, assert } from 'Acid';
	* const values = [];
	* for (let index = 0; index < 1000; index++) {
	* 	values.push((index * 7919) % 1000);
	* }
	* let callCount = 0;
	* function readValue(value) {
	* 	callCount++;
	* 	return value;
	* }
	* function isInPlace(value, index) {
	* 	return value === index;
	* }
	* const sorted = sortBy(values, readValue);
	* assert(callCount, 1000);
	* assert(sorted.every(isInPlace), true);
	* assert(sortBy([3, undefined, 1], readValue), [1, 3, undefined]);
	* assert(sortBy([null, undefined], 'n'), [null, undefined]);
	*/
	function sortBy(collection, iteratee) {
		const items = [...collection];
		const itemCount = items.length;
		const sorted = [];
		for (let index = 0; index < itemCount; index++) {
			const item = items[index];
			if (!isUndefined(item)) sorted.push(item);
		}
		const definedCount = sorted.length;
		if (definedCount > 1) {
			const iterateeIsFunction = isFunction(iteratee);
			const records = [];
			for (let index = 0; index < definedCount; index++) {
				const item = sorted[index];
				records.push({
					key: iterateeIsFunction ? iteratee(item) : item[iteratee],
					item
				});
			}
			records.sort(compareRecords);
			for (let index = 0; index < definedCount; index++) sorted[index] = records[index].item;
		}
		for (let index = definedCount; index < itemCount; index++) sorted.push(void 0);
		return sorted;
	}

// source/collection/sortCollectionAlphabetically.js
	function sortObjectsAlphabetically(previous, next, propertyName, ifMatch) {
		const previousKey = previous[propertyName];
		const nextKey = next[propertyName];
		if (previousKey === nextKey && ifMatch) return ifMatch(previous, next, propertyName);
		return previousKey.localeCompare(nextKey);
	}
	/**
	* Perform alphabetical A-Z sort on a collection with the provided key name. Mutates the array.
	*
	* @function sortCollectionAlphabetically
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to be sorted.
	* @param {String} propertyName - Name of property to compare.
	* @param {Function} ifMatch - A function which returns a number for the sort function if two object properties match.
	* @returns {Array} - The sorted array.
	*
	* @example
	* import { sortCollectionAlphabetically, assert } from 'Acid';
	* const result = [{"letter":"a"},{"letter":"c", g: 0},{"letter":"c", g: 2}, {letter:'f'}];
	* const collect = [{letter:'a'}, {letter:'f'}, {"letter":"c", g: 2}, {letter:'c', g: 0}];
	* const prop = 'letter';
	* function ifMatchSort(c, n) {
	* if (c.g < n.g) {
	* return -1;
	* }
	* if (c.g > n.g) {
	* return 1;
	* }
	* }
	* assert(sortCollectionAlphabetically(collect, prop, ifMatchSort), result);
	*/
	function sortCollectionAlphabetically(collection, propertyName = "id", ifMatch) {
		return collection.sort((previous, next) => {
			return sortObjectsAlphabetically(previous, next, propertyName, ifMatch);
		});
	}

// source/collection/sortCollectionAlphabeticallyReverse.js
	function sortObjectsAlphabeticallyReverse(previous, next, propertyName, ifMatch) {
		const previousKey = previous[propertyName];
		const nextKey = next[propertyName];
		if (previousKey === nextKey && ifMatch) return ifMatch(previous, next, propertyName);
		return nextKey.localeCompare(previousKey);
	}
	/**
	* Perform alphabetical in reverse Z-A sort on a collection with the provided key name. Mutates the array.
	*
	* @function sortCollectionAlphabeticallyReverse
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to be sorted.
	* @param {String} propertyName - Name of property to compare.
	* @param {Function} ifMatch - A function which returns a number for the sort function if two object properties match.
	* @returns {Array} - The sorted array.
	*
	* @example
	* import { sortCollectionAlphabeticallyReverse, assert } from 'Acid';
	* const result = [{letter:'f'},{"letter":"c"}, {"letter":"a"}];
	* const collect = [{letter:'a'}, {letter:'f'}, {"letter":"c"}];
	* const prop = 'letter';
	* assert(sortCollectionAlphabeticallyReverse(collect, prop), result);
	*/
	function sortCollectionAlphabeticallyReverse(collection, propertyName = "id", ifMatch) {
		return collection.sort((previous, next) => {
			return sortObjectsAlphabeticallyReverse(previous, next, propertyName, ifMatch);
		});
	}

// source/internal/compareSortKeys.js
/**
	* Ascending sort comparison of two keys; only null and undefined count as missing and sort first.
	* Called with the keys swapped, it is the descending comparison with missing keys last.
	*
	* @param {*} previousKey - Key of the earlier item.
	* @param {*} nextKey - Key of the later item.
	* @returns {Number} - Negative, zero, or positive for Array.prototype.sort. Two missing keys compare 0.
	*/
	function compareSortKeys(previousKey, nextKey) {
		if (noValue(nextKey)) return noValue(previousKey) ? 0 : 1;
		if (noValue(previousKey)) return -1;
		if (previousKey < nextKey) return -1;
		if (previousKey > nextKey) return 1;
		return 0;
	}

// source/collection/sortCollectionAscending.js
	function sortCollectionAscendingFilter(previous, next, propertyName, ifMatch) {
		const previousKey = previous[propertyName];
		const nextKey = next[propertyName];
		if (previousKey === nextKey && ifMatch) return ifMatch(previous, next, propertyName);
		return compareSortKeys(previousKey, nextKey);
	}
	/**
	* Sorts an array in place using a key in ascending order. Items whose key is null or undefined sort first.
	*
	* @function sortCollectionAscending
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to be sorted.
	* @param {String} propertyName - The property name to sort by based on it's value.
	* @param {Function} ifMatch - A function which returns a number for the sort function if two object properties match.
	* @returns {Array} - The sorted array and or a clone of the array sorted.
	*
	* @example
	* import { sortCollectionAscending, assert } from 'Acid';
	* const result = [{id: 0}, {id: 1}];
	* const collect = [{id: 1}, {id: 0}];
	* const prop = 'id';
	* assert(sortCollectionAscending(collect, prop), result);
	*
	* @example
	* import { sortCollectionAscending, assert } from 'Acid';
	* assert(sortCollectionAscending([{id: 0}, {id: -1}, {id: 2}]), [{id: -1}, {id: 0}, {id: 2}]);
	* assert(sortCollectionAscending([{id: 2}, {id: null}, {id: 0}]), [{id: null}, {id: 0}, {id: 2}]);
	*/
	function sortCollectionAscending(collection, propertyName = "id", ifMatch) {
		return collection.sort((previous, next) => {
			return sortCollectionAscendingFilter(previous, next, propertyName, ifMatch);
		});
	}

// source/collection/sortCollectionDescending.js
	function sortCollectionDescendingFilter(previous, next, propertyName, ifMatch) {
		const previousKey = previous[propertyName];
		const nextKey = next[propertyName];
		if (previousKey === nextKey && ifMatch) return ifMatch(previous, next, propertyName);
		return compareSortKeys(nextKey, previousKey);
	}
	/**
	* Sorts an array in place using a key in descending order. Items whose key is null or undefined sort last.
	*
	* @function sortCollectionDescending
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to be sorted.
	* @param {String} propertyName - The property name to sort by based on it's value.
	* @param {Function} ifMatch - A function which returns a number for the sort function if two object properties match.
	* @returns {Array} - The sorted array and or a clone of the array sorted.
	*
	* @example
	* import { sortCollectionDescending, assert } from 'Acid';
	* const result = [{id: 1}, {id: 0}];
	* const collect = [{id: 0}, {id: 1}];
	* const prop = 'id';
	* assert(sortCollectionDescending(collect, prop), result);
	*
	* @example
	* import { sortCollectionDescending, assert } from 'Acid';
	* assert(sortCollectionDescending([{id: 0}, {id: -1}, {id: 2}]), [{id: 2}, {id: 0}, {id: -1}]);
	* assert(sortCollectionDescending([{id: null}, {id: 2}, {id: 0}]), [{id: 2}, {id: 0}, {id: null}]);
	*/
	function sortCollectionDescending(collection, propertyName = "id", ifMatch) {
		return collection.sort((previous, next) => {
			return sortCollectionDescendingFilter(previous, next, propertyName, ifMatch);
		});
	}

// source/files/getFilename.js
/**
	* Returns the base name of a path: the text after its last `/` or `\\` separator.
	*
	* @function getFilename
	* @category file
	* @param {*} source - Path to read the file name from.
	* @returns {String|undefined} - Returns the file name, or undefined for a falsy source.
	*
	* @example
	* import { getFilename, assert } from 'Acid';
	* assert(getFilename('./universalweb/test.js'),'test.js');
	*
	* @example
	* import { getFilename, assert } from 'Acid';
	* assert(getFilename('C:\\dir\\a.txt'), 'a.txt');
	*/
	function getFilename(source) {
		if (source) return source.substring(Math.max(source.lastIndexOf("/"), source.lastIndexOf("\\")) + 1);
	}

// source/files/getExtension.js
/**
	* Return the file extension: the text after the last `.` of the base name.
	* A base name with no dot, or whose only dot is its first character, has no extension and returns ''.
	*
	* @function getFileExtension
	* @category file
	* @param {*} source - Path to read the extension from.
	* @returns {String|undefined} - Returns the extension, or undefined for a falsy source.
	*
	* @example
	* import { getFileExtension, assert } from 'Acid';
	* assert(getFileExtension('test.js'),'js');
	*
	* @example
	* import { getFileExtension, assert } from 'Acid';
	* assert(getFileExtension('x.tar.gz'), 'gz');
	* assert(getFileExtension('file'), '');
	* assert(getFileExtension('a.b/c'), '');
	* assert(getFileExtension('.bashrc'), '');
	* assert(getFileExtension('dir/.env.local'), 'local');
	* assert(getFileExtension(''), undefined);
	*/
	function getFileExtension(source) {
		if (source) {
			const filename = getFilename(source);
			const dotIndex = filename.lastIndexOf(".");
			return dotIndex > 0 ? filename.substring(dotIndex + 1) : "";
		}
	}

// source/regexps/testPattern.js
/**
	* Tests a value against a regex, answering false for null and undefined instead of testing their string forms.
	*
	* @function testPattern
	* @category regex
	* @type {Function}
	* @param {RegExp} pattern - Regex to test with.
	* @param {*} source - Value to be tested.
	* @returns {Boolean} - Returns true when source has a value that matches.
	*
	* @example
	* import { testPattern, assert } from 'Acid';
	* const pattern = /null|undefined|test/;
	* assert(testPattern(pattern, null), false);
	* assert(testPattern(pattern, undefined), false);
	* assert(testPattern(pattern, 'test'), true);
	* assert(testPattern(pattern, 'miss'), false);
	*/
	function testPattern(pattern, source) {
		return hasValue(source) && pattern.test(source);
	}

// source/files/isFileCSS.js
	const cssRegex = /\.css$/;
	/**
	* Checks if the string has a .css extension.
	*
	* @function isFileCSS
	* @category file
	* @param {String} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isFileCSS, assert } from 'Acid';
	* assert(isFileCSS('test.css'), true);
	*/
	function isFileCSS(source) {
		return testPattern(cssRegex, source);
	}

// source/files/isFileHTML.js
	const htmlRegex = /\.html$/;
	/**
	* Checks if the string has a .html extension.
	*
	* @function isFileHTML
	* @category file
	* @param {String} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isFileHTML, assert } from 'Acid';
	* assert(isFileHTML('test.html'), true);
	*/
	function isFileHTML(source) {
		return testPattern(htmlRegex, source);
	}

// source/files/isFileJS.js
	const jsRegex = /\.js$/;
	/**
	* Checks if the string has a .js extension.
	*
	* @function isFileJS
	* @category file
	* @param {String} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isFileJS, assert } from 'Acid';
	* assert(isFileJS('test.js'), true);
	*/
	function isFileJS(source) {
		return testPattern(jsRegex, source);
	}

// source/files/isFileJSON.js
	const jsonRegex = /\.json$/;
	/**
	* Checks if the string has a .json extension.
	*
	* @function isFileJSON
	* @category file
	* @param {String} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isFileJSON, assert } from 'Acid';
	* assert(isFileJSON('test.json'), true);
	*/
	function isFileJSON(source) {
		return testPattern(jsonRegex, source);
	}

// source/functions/after.js
/**
	* Creates a function that executes callable, only after being called n times.
	*
	* @function after
	* @category function
	* @type {Function}
	* @param {Number} amount - The number of calls until method is invoked.
	* @param {Function} callable - The function to be called.
	* @returns {Function} - Returns the new pass-thru function.
	*
	* @example
	* import { after, assert } from 'Acid';
	* const onlyAfter = after(2, (item) => item);
	* assert(onlyAfter(1), undefined);
	* assert(onlyAfter(2), 2);
	*/
	function after(amount, callable) {
		let point = amount;
		let value;
		function onlyAfter(...args) {
			if (!isNull(point)) point--;
			if (point <= 0) {
				value = callable(...args);
				point = null;
			}
			return value;
		}
		return onlyAfter;
	}

// source/functions/ary.js
/**
	* Creates a function that invokes callable, with up to n arguments, ignoring any additional arguments.
	*
	* @function ary
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to cap arguments for.
	* @param {Number} amount - The arity cap.
	* @returns {Object} - Returns the new capped function.
	*
	* @example
	* import { ary, assert } from 'Acid';
	* assert(ary((...args) => { return args;}, 2)(1, 2, 3), [1, 2]);
	*/
	function ary(callable, amount) {
		return (...args) => {
			return callable(...args.splice(0, amount));
		};
	}

// source/functions/before.js
/**
	* Creates a function that executes callable, only before n times.
	*
	* @function before
	* @category function
	* @type {Function}
	* @param {Number} amount - The number of calls before n.
	* @param {Function} callable - The function to be called.
	* @returns {Function} - Returns the new pass-thru function.
	*
	* @example
	* import { before, assert } from 'Acid';
	* const onlyBefore = before(3, () => { return 1;});
	* assert(onlyBefore(1), 1);
	*/
	function before(amount, callable) {
		let point = amount;
		let value;
		function onlyBefore(...args) {
			if (!isNull(point)) point--;
			if (point >= 1) value = callable(...args);
			else point = null;
			return value;
		}
		return onlyBefore;
	}

// source/functions/chain.js
	const chainSteps = /* @__PURE__ */ new WeakMap();
	function createChainStep(method) {
		return function chainStep(...args) {
			this.value = method(this.value, ...args);
			return this;
		};
	}
	function chainStepFor(method) {
		const cachedStep = chainSteps.get(method);
		if (cachedStep) return cachedStep;
		const step = createChainStep(method);
		if (isFunction(method)) chainSteps.set(method, step);
		return step;
	}
	/**
	* Creates a chainable set of functions over a shared `value`. Each registered method is invoked with the current `value` as the first argument, followed by user args. Returns the chain so calls compose, ending with `done()`.
	*
	* @class Chain
	* @category function
	*
	* @example
	* import { Chain, assert } from 'Acid';
	* const chained = Chain.create({
	* 	a(value, c) {
	* 		return value + c;
	* 	}
	* }).setValue(2).a(1).done();
	* assert(chained, 3);
	*/
	var Chain = class Chain {
		static create(methods) {
			return new Chain(methods);
		}
		constructor(methods) {
			this.addChainMethod(methods);
		}
		addChainMethod(methods) {
			const methodNames = keys(methods) ?? [];
			const methodCount = methodNames.length;
			for (let index = 0; index < methodCount; index++) {
				const methodName = methodNames[index];
				this[methodName] = chainStepFor(methods[methodName]);
			}
		}
		setValue(value) {
			this.value = value;
			return this;
		}
		done() {
			const value = this.value;
			this.value = null;
			return value;
		}
		value = null;
	};

// source/internal/rateLimiter.js
	function forgetInstance(heldValue) {
		heldValue.instances.delete(heldValue.reference);
	}
	const instanceFinalizer = new FinalizationRegistry(forgetInstance);
	var RateLimiter = class {
		static create(callable, time) {
			const instance = new this(callable, time);
			const reference = new WeakRef(instance);
			this.instances.add(reference);
			instanceFinalizer.register(instance, {
				instances: this.instances,
				reference
			});
			return instance;
		}
		static clearAll() {
			let clearedCount = 0;
			for (const reference of this.instances) {
				const instance = reference.deref();
				if (instance) {
					instance.clear();
					clearedCount++;
				} else this.instances.delete(reference);
			}
			return clearedCount;
		}
		id = false;
		constructor(callable, time) {
			this.callable = callable;
			this.time = time;
		}
	};

// source/internal/timerRegistry.js
	var TimerRegistry = class {
		static create() {
			return new this();
		}
		list = /* @__PURE__ */ new Map();
		remove(id) {
			this.cancel(id);
			this.list.delete(id);
		}
		has(id) {
			return this.list.has(id);
		}
		get(id) {
			return this.list.get(id);
		}
		clear() {
			for (const id of this.list.keys()) this.remove(id);
		}
	};

// source/utilities/timer.js
/**
	* Registry of setTimeout ids with has, get, remove and clear. An id leaves the registry once its callback has run.
	*
	* @example
	* import { timer, hasValue, assert } from 'Acid';
	* assert(hasValue(timer(() => {}, 100)), true);
	*
	* @example
	* import { timers, assert } from 'Acid';
	* timers.clear();
	* assert(timers.list.size, 0);
	*/
	var Timers = class Timers extends TimerRegistry {
		static fire(entry) {
			entry.registry.remove(entry.id);
			const { callable } = entry;
			callable(...entry.args);
		}
		cancel(id) {
			clearTimeout(id);
		}
		/**
		* Create a timer and add it to the list of timers.
		*
		* @type {Function}
		* @param {Function} callable - The function to be invoked.
		* @param {Number} time - The time in milliseconds.
		* @param {...*} args - Extra arguments passed to callable, the way setTimeout passes them.
		* @returns {Object} - Returns setTimeoutId ID.
		*
		* @example
		* import { timers, hasValue, assert } from 'Acid';
		* assert(hasValue(timers.set(() => {}, 100)), true);
		*/
		set(callable, time, ...args) {
			const entry = {
				registry: this,
				callable,
				args,
				id: void 0
			};
			entry.id = setTimeout(Timers.fire, time, entry);
			this.list.set(entry.id, true);
			return entry.id;
		}
	};
	const timers = Timers.create();
	/**
	* Timer wrapper.
	*
	* @function timer
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to be invoked.
	* @param {Number} time - The time in milliseconds.
	* @param {...*} args - Extra arguments passed to callable, the way setTimeout passes them.
	* @returns {Object} - Returns setTimeoutId ID.
	*
	* @example
	* import { timer, hasValue, assert } from 'Acid';
	* assert(hasValue(timer(() => {}, 100)), true);
	*
	* @example
	* import { timer, timers, assert } from 'Acid';
	* const received = [];
	* function collect(first, second) {
	* 	received.push(first, second);
	* }
	* const id = timer(collect, 1, 'a', 'b');
	* await new Promise((accept) => {
	* 	setTimeout(accept, 20);
	* });
	* assert(received, ['a', 'b']);
	* assert(timers.has(id), false);
	*/
	function timer(callable, time, ...args) {
		return timers.set(callable, time, ...args);
	}
	/**
	* Clears all timers tracked by the Timers registry.
	*
	* @function clearTimers
	* @category utility
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* import { clearTimers } from 'Acid';
	* clearTimers();
	*/
	function clearTimers() {
		timers.clear();
	}

// source/functions/debounce.js
/**
	* Debounces a callable so it only fires after `time` ms have elapsed since the last `run()` invocation. Pending invocations can be canceled via `clear()`. Each instance is weakly tracked by `Debouncer.instances`, allowing `Debouncer.clearAll()` to cancel every live debouncer without affecting other timers.
	* `Debouncer.clearAll()` returns the count of live debouncers it cleared. Dead entries are pruned as they are collected and on `clearAll()`.
	*
	* @class Debouncer
	* @category function
	*
	* @example
	* import { Debouncer, assert } from 'Acid';
	* const result = await new Promise((resolve) => {
	*   const debouncer = Debouncer.create(() => resolve('debounced'), 0);
	*   debouncer.run();
	* });
	* assert(result, 'debounced');
	*
	* @example
	* import { Debouncer, assert } from 'Acid';
	* const debouncer = Debouncer.create(() => {}, 1000);
	* debouncer.run();
	* const cleared = Debouncer.clearAll();
	* assert(cleared >= 1, true);
	*
	* @example
	* import { Debouncer, assert } from 'Acid';
	* const calls = [];
	* function record(value) {
	* 	calls.push(value);
	* }
	* const debouncer = Debouncer.create(record, 5);
	* debouncer.run(1);
	* debouncer.run(2);
	* await new Promise((accept) => {
	* 	setTimeout(accept, 30);
	* });
	* assert(calls, [2]);
	* assert(debouncer.id, false);
	*
	* @example
	* import { Debouncer, assert } from 'Acid';
	* const owners = [];
	* function readOwner() {
	* 	owners.push(this);
	* }
	* const debouncer = Debouncer.create(readOwner, 5);
	* debouncer.run();
	* await new Promise((accept) => {
	* 	setTimeout(accept, 30);
	* });
	* assert(owners[0] === debouncer, true);
	*
	* @example
	* import { Debouncer, assert } from 'Acid';
	* let callCount = 0;
	* function runAgainOnce() {
	* 	callCount++;
	* 	if (callCount === 1) {
	* 		this.run();
	* 	}
	* }
	* const debouncer = Debouncer.create(runAgainOnce, 20);
	* debouncer.run();
	* await new Promise((accept) => {
	* 	setTimeout(accept, 30);
	* });
	* assert(callCount, 1);
	* assert(debouncer.id !== false, true);
	* debouncer.clear();
	* await new Promise((accept) => {
	* 	setTimeout(accept, 30);
	* });
	* assert(callCount, 1);
	*/
	var Debouncer = class Debouncer extends RateLimiter {
		static instances = /* @__PURE__ */ new Set();
		static fire(instance) {
			instance.id = false;
			instance.callable(...instance.pendingArgs);
		}
		run(...args) {
			if (this.id !== false) timers.remove(this.id);
			this.pendingArgs = args;
			this.id = timer(Debouncer.fire, this.time, this);
		}
		clear() {
			if (this.id !== false) {
				timers.remove(this.id);
				this.id = false;
			}
		}
	};

// source/functions/throttle.js
/**
	* Throttles a callable so it fires at most once per `time` ms window. A trailing call is queued when `run()` is invoked during the cooldown. Each instance is weakly tracked by `Throttler.instances`, allowing `Throttler.clearAll()` to cancel every live throttler without affecting other timers.
	* `Throttler.clearAll()` returns the count of live throttlers it cleared. Dead entries are pruned as they are collected and on `clearAll()`.
	*
	* @class Throttler
	* @category function
	*
	* @example
	* import { Throttler, assert } from 'Acid';
	* let calls = 0;
	* const throttler = Throttler.create(() => { calls++; }, 50);
	* throttler.run(); throttler.run(); throttler.run();
	* assert(calls, 1);
	*
	* @example
	* import { Throttler, assert } from 'Acid';
	* const throttler = Throttler.create(() => {}, 1000);
	* throttler.run();
	* const cleared = Throttler.clearAll();
	* assert(cleared >= 1, true);
	*
	* @example
	* import { Throttler, assert } from 'Acid';
	* const calls = [];
	* function record(value) {
	* 	calls.push(value);
	* }
	* const throttler = Throttler.create(record, 5);
	* throttler.run(1);
	* throttler.run(2);
	* assert(calls, [1]);
	* await new Promise((accept) => {
	* 	setTimeout(accept, 30);
	* });
	* assert(calls, [1, 2]);
	* assert(throttler.id, false);
	*
	* @example
	* import { Throttler, assert } from 'Acid';
	* const calls = [];
	* function record(value) {
	* 	calls.push(value);
	* 	if (value === 2) {
	* 		this.run(3);
	* 	}
	* }
	* const throttler = Throttler.create(record, 20);
	* throttler.run(1);
	* throttler.run(2);
	* await new Promise((accept) => {
	* 	setTimeout(accept, 30);
	* });
	* assert(calls, [1, 2]);
	* await new Promise((accept) => {
	* 	setTimeout(accept, 70);
	* });
	* assert(calls, [1, 2, 3]);
	* assert(throttler.id, false);
	*
	* @example
	* import { Throttler, assert } from 'Acid';
	* const calls = [];
	* function record(value) {
	* 	calls.push(value);
	* 	if (value === 1) {
	* 		this.run(value + 1);
	* 	}
	* }
	* const throttler = Throttler.create(record, 10);
	* throttler.run(1);
	* assert(calls, [1]);
	* await new Promise((accept) => {
	* 	setTimeout(accept, 60);
	* });
	* assert(calls, [1, 2]);
	* assert(throttler.id, false);
	*/
	var Throttler = class Throttler extends RateLimiter {
		static instances = /* @__PURE__ */ new Set();
		static fire(instance) {
			instance.id = false;
			if (instance.shouldThrottle) {
				instance.shouldThrottle = false;
				instance.id = timer(Throttler.fire, instance.time, instance);
				instance.callable(...instance.pendingArgs);
			}
		}
		shouldThrottle = false;
		run(...args) {
			if (this.id) {
				this.shouldThrottle = true;
				this.pendingArgs = args;
				return;
			}
			this.pendingArgs = args;
			this.id = timer(Throttler.fire, this.time, this);
			this.callable(...args);
		}
		clear() {
			if (this.id) {
				timers.remove(this.id);
				this.id = false;
			}
			this.shouldThrottle = false;
		}
	};

// source/functions/clearRateLimiters.js
/**
	* Cancels every pending invocation across all live `Debouncer` and `Throttler` instances in a single call. Other timers managed by `timers` are not affected. Useful on route changes, component unmount, or test teardown when only rate-limiter state should be wiped.
	*
	* @function clearAllRateLimiters
	* @category function
	* @type {Function}
	* @returns {Object} - `{debouncers, throttlers}` with the count cleared in each registry.
	*
	* @example
	* import { Debouncer, Throttler, clearAllRateLimiters, assert } from 'Acid';
	* Debouncer.create(() => {}, 1000).run();
	* Throttler.create(() => {}, 1000).run();
	* const cleared = clearAllRateLimiters();
	* assert(cleared.debouncers >= 1, true);
	* assert(cleared.throttlers >= 1, true);
	*/
	function clearAllRateLimiters() {
		return {
			debouncers: Debouncer.clearAll(),
			throttlers: Throttler.clearAll()
		};
	}

// source/functions/cond.js
/**
	* Creates a function that iterates predicate/handler pairs and invokes the first handler whose predicate returns truthy.
	* Each pair is `[predicate, handler]`. Predicate and handler each receive the same arguments.
	*
	* @function cond
	* @category function
	* @type {Function}
	* @param {Array<Array<Function>>} pairs - Array of [predicate, handler] pairs.
	* @returns {Function} - The new wrapped function.
	*
	* @example
	* import { cond, assert } from 'Acid';
	* const fn = cond([
	*   [(n) => n < 0, () => 'neg'],
	*   [(n) => n === 0, () => 'zero'],
	*   [() => true, () => 'pos']
	* ]);
	* assert(fn(-1), 'neg');
	* assert(fn(0), 'zero');
	* assert(fn(2), 'pos');
	*/
	function cond(pairs) {
		return function condStep(...args) {
			for (const [predicate, handler] of pairs) if (predicate.apply(this, args)) return handler.apply(this, args);
		};
	}

// source/functions/constant.js
/**
	* Returns a function that always returns the given value.
	*
	* @function constant
	* @category function
	* @type {Function}
	* @param {*} value - Value to return.
	* @returns {Function} - Function that returns the value.
	*
	* @example
	* import { constant, assert } from 'Acid';
	* const always7 = constant(7);
	* assert(always7(), 7);
	*/
	function constant(value) {
		return () => {
			return value;
		};
	}

// source/internal/curryStep.js
	function curryStep(callable, arity, collected, prependFlag, batch) {
		const args = prependFlag ? [...batch, ...collected] : [...collected, ...batch];
		if (args.length >= arity) return callable(...args);
		return createPartial(callable, arity, args, prependFlag);
	}
	function createPartial(callable, arity, collected, prependFlag) {
		function partial(...batch) {
			return curryStep(callable, arity, collected, prependFlag, batch);
		}
		return partial;
	}

// source/functions/curry.js
/**
	* Creates a function that accepts arguments of method and either invokes method returning its result, if at least arity number of arguments have been provided, or returns a function that accepts the remaining method arguments, and so on. The arity of method may be specified if method length is not sufficient.
	*
	* @function curry
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to curry.
	* @param {Number} arity - The arity of method.
	* @returns {*} - Returns the new curried function.
	*
	* @example
	* import { curry, assert } from 'Acid';
	* const result = curry((a, b, c) => {
	*   return [a, b, c];
	* })(1)(2)(3);
	* assert(result, [1, 2, 3]);
	*
	* @example
	* import { curry, assert } from 'Acid';
	* const first = curry((a, b, c) => {
	* 	return [a, b, c];
	* })(1);
	* assert(first(2)(3), [1, 2, 3]);
	* assert(first(5)(6), [1, 5, 6]);
	* const overArity = curry((...items) => {
	* 	return items;
	* }, 2);
	* assert(overArity(1, 2, 3), [1, 2, 3]);
	*/
	function curry(callable, arity = callable.length) {
		return createPartial(callable, arity, [], false);
	}

// source/functions/curryRight.js
/**
	* Creates a function that accepts arguments of method and either invokes method returning its result, if at least arity number of arguments have been provided, or returns a function that accepts the remaining method arguments, and so on. The arity of method may be specified if method.length is not sufficient. The arguments are given in reverse order.
	*
	* @function curryRight
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to curry.
	* @param {Number} arity - The arity of method.
	* @returns {*} - Returns the new curried function.
	*
	* @example
	* import { curryRight, assert } from 'Acid';
	* const result = curryRight((a, b, c) => {
	*   return [a, b, c];
	* })(1)(2)(3);
	* assert(result, [3, 2, 1]);
	*
	* @example
	* import { curryRight, assert } from 'Acid';
	* const last = curryRight((a, b, c) => {
	* 	return [a, b, c];
	* })(1);
	* assert(last(2)(3), [3, 2, 1]);
	* assert(last(5)(6), [6, 5, 1]);
	* const overArity = curryRight((...items) => {
	* 	return items;
	* }, 2);
	* assert(overArity(1, 2, 3), [1, 2, 3]);
	*/
	function curryRight(callable, arity = callable.length) {
		return createPartial(callable, arity, [], true);
	}

// source/functions/ifInvoke.js
/**
	* Checks if the given method is a function. If it is then it invokes it with the given arguments.
	*
	* @function ifInvoke
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to be invoked if possible.
	* @param {*} thisBind - Object to use as the "this" within the function.
	* @param {...*} args - Arguments to pass to the function.
	* @returns {*} - Returns the method invoked or undefined.
	*
	* @example
	* import { ifInvoke, assert } from 'Acid';
	* assert(ifInvoke((...args) => args, null, 1, 2), [1, 2]);
	*/
	function ifInvoke(callable, thisBind, ...args) {
		if (isFunction(callable)) {
			if (thisBind) return callable.call(thisBind, ...args);
			return callable(...args);
		}
	}

// source/functions/negate.js
/**
	* Creates a function that negates the result of the predicate callable.
	*
	* @function negate
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to be invoked.
	* @returns {*} - Returns the given methods result.
	*
	* @example
	* import { negate, assert } from 'Acid';
	* assert(negate(() => false)(), true);
	*/
	function negate(callable) {
		return (...args) => {
			return !callable(...args);
		};
	}

// source/functions/nthArg.js
/**
	* Creates a function that gets the argument at index n. If n is negative, the nth argument from the end is returned.
	*
	* @function nthArg
	* @category function
	* @type {Function}
	* @param {Number} [index = 0] - The index of the argument to return.
	* @returns {Function} - Returns the new pass-thru function.
	*
	* @example
	* import { nthArg, assert } from 'Acid';
	* assert(nthArg(1)('a', 'b'), 'b');
	*
	* @example
	* import { nthArg, assert } from 'Acid';
	* assert(nthArg(-1)(1, 2, 3), 3);
	*/
	function nthArg(index = 0) {
		return (...args) => {
			return args.at(index);
		};
	}

// source/functions/once.js
/**
	* Creates a function that is restricted to execute method once. Repeat calls to the function will return the value of the first call. The method is executed with the this binding of the created function.
	*
	* @function once
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to be called.
	* @returns {Function} - Returns the new pass-thru function.
	*
	* @example
	* import { once, assert } from 'Acid';
	* const onceOnly = once((item) => item);
	* onceOnly(5);
	* assert(onceOnly(3), 5);
	*
	* @example
	* import { once, assert } from 'Acid';
	* let runs = 0;
	* const returnsNothing = once(() => {
	* 	runs++;
	* });
	* returnsNothing();
	* returnsNothing();
	* returnsNothing();
	* assert(runs, 1);
	*
	* @example
	* import { once, assert } from 'Acid';
	* function readBase(offset) {
	* 	return this.base + offset;
	* }
	* const onceHolder = { base: 10, read: once(readBase) };
	* assert(onceHolder.read(5), 15);
	* assert(onceHolder.read(7), 15);
	*/
	function once(callable) {
		let value;
		let calledFlag = false;
		function onlyOnce(...args) {
			if (!calledFlag) {
				value = callable.call(this, ...args);
				calledFlag = true;
			}
			return value;
		}
		return onlyOnce;
	}

// source/internal/invokeOver.js
	function invokeOverArray(item, index, results, source, arrayLength, additionalArg) {
		return item(...additionalArg);
	}

// source/objects/map.js
/**
	* Iterates through the calling object and creates an object with the results of the iteratee on every element in the calling object.
	*
	* @function mapObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function} [results = {}] - Object that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function|undefined} - An object of the same calling object's type.
	*
	* @example
	* import { mapObject, assert } from 'Acid';
	* assert(mapObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, b: undefined, c: 3});
	*
	* @example
	* import { mapObject, assert } from 'Acid';
	* function describeCall(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	* 	return [item, key, source[key], propertyCount, objectKeys.join(), additionalArg, this.tag].join();
	* }
	* assert(mapObject({ a: 1 }, describeCall, {}, { tag: 'bound' }, 'extra'), { a: '1,a,1,1,a,extra,bound' });
	* assert(mapObject(null, describeCall), undefined);
	*
	* @example
	* import { mapObject, returnValue, assert } from 'Acid';
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = mapObject(source, returnValue);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function mapObject(source, iteratee, results = {}, thisCall, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		if (hasValue(thisCall)) for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, iteratee.call(thisCall, source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
		else for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, iteratee(source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
		return results;
	}

// source/functions/over.js
	function invokeOverObject(item, key, results, source, propertyCount, objectKeys, additionalArg) {
		return item(...additionalArg);
	}
	function runOver(iteratees, args) {
		if (!hasValue(iteratees)) return;
		if (isArray(iteratees)) return mapArray(iteratees, invokeOverArray, [], void 0, args);
		return mapObject(iteratees, invokeOverObject, {}, void 0, args);
	}
	/**
	* Creates a function that invokes iteratee with the arguments it receives and returns their results.
	*
	* @function over
	* @category function
	* @type {Function}
	* @param {(Array.<function>|Object.<function>)} iteratees - The list of functions to loop through.
	* @returns {Function} - Returns the new over wrapped function.
	*
	* @example
	* import { over, assert } from 'Acid';
	* assert(over([Math.max, Math.min])(1, 2, 3, 4), [4, 1]);
	*
	* @example
	* import { over, assert } from 'Acid';
	* function highest(...items) {
	* 	return Math.max(...items);
	* }
	* function lowest(...items) {
	* 	return Math.min(...items);
	* }
	* assert(over({ high: highest, low: lowest })(1, 2, 3, 4), { high: 4, low: 1 });
	* assert(over(null)(), undefined);
	*/
	function over(iteratees) {
		return (...args) => {
			return runOver(iteratees, args);
		};
	}

// source/objects/eachAsync.js
/**
	* Asynchronously iterates through the given object.
	*
	* @function eachAsyncObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling object, key count, array of keys, and additionalArg.
	* @param {*} thisCall - Iteratee called with thisCall as this.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function|undefined} - Returns source.
	*
	* @example
	* import { eachAsyncObject, assert } from 'Acid';
	* const collected = {};
	* await eachAsyncObject({a: 1, b: 2, c: 3}, async (item, key) => {
	*   collected[key] = item;
	* });
	* assert(collected, {a: 1, b: 2, c: 3});
	*
	* @example
	* import { eachAsyncObject, assert } from 'Acid';
	* const calls = [];
	* async function recordCall(item, key, source, propertyCount, objectKeys, additionalArg) {
	* 	calls.push([item, key, source[key], propertyCount, objectKeys.join(), additionalArg].join());
	* }
	* await eachAsyncObject({ a: 1 }, recordCall, undefined, 'extra');
	* assert(calls, ['1,a,1,1,a,extra']);
	* assert(await eachAsyncObject(null, recordCall), undefined);
	*/
	async function eachAsyncObject(source, iteratee, thisCall, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		if (hasValue(thisCall)) for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			await iteratee.call(thisCall, source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
		else for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			await iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
		return source;
	}

// source/functions/overAsync.js
	async function invokeOverAsyncObject(item, key, source, propertyCount, objectKeys, additionalArg) {
		this[key] = await item(...additionalArg);
	}
	async function runOverAsync(iteratees, args) {
		if (!hasValue(iteratees)) return;
		if (isArray(iteratees)) return mapAsyncArray(iteratees, invokeOverArray, [], void 0, args);
		const results = {};
		await eachAsyncObject(iteratees, invokeOverAsyncObject, results, args);
		return results;
	}
	/**
	* Creates a function that asynchronously invokes iteratee with the arguments it receives and returns their results.
	*
	* @function overAsync
	* @category function
	* @type {Function}
	* @param {(Array.<function>|Object.<function>)} iteratees - The list of functions to loop through.
	* @returns {Function} - Returns the new over wrapped function.
	*
	* @example
	* import { overAsync, assert } from 'Acid';
	* assert(await overAsync([async (...items) => Math.max(...items)])(1, 2, 3, 4), [4]);
	*
	* @example
	* import { overAsync, assert } from 'Acid';
	* async function highest(...items) {
	* 	return Math.max(...items);
	* }
	* async function lowest(...items) {
	* 	return Math.min(...items);
	* }
	* assert(await overAsync({ high: highest, low: lowest })(1, 2, 3, 4), { high: 4, low: 1 });
	* assert(await overAsync(null)(), undefined);
	*/
	function overAsync(iteratees) {
		return async (...args) => {
			return runOverAsync(iteratees, args);
		};
	}

// source/objects/every.js
/**
	* Iterates through the given object while the iteratee returns true.
	*
	* @function everyObject
	* @category object
	* @type {Function}
	* @param {Object} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Boolean|undefined} - true when no call returns false (true for an empty object), false at the first false, undefined when source is missing.
	*
	* @example
	* import { everyObject, assert } from 'Acid';
	* const result =  everyObject({a: true, b: true, c: true}, (item) => {
	*   return item;
	* });
	* assert(result, true);
	*
	* @example
	* import { everyObject, assert } from 'Acid';
	* function isPositiveItem(item) {
	* 	return item > 0;
	* }
	* assert(everyObject({ a: 1, b: -1 }, isPositiveItem), false);
	* assert(everyObject({}, isPositiveItem), true);
	* assert(everyObject(null, isPositiveItem), undefined);
	*
	* @example
	* import { everyObject, assert } from 'Acid';
	* function itemMatchesExtra(item, key, source, propertyCount, objectKeys, additionalArg) {
	* 	return item === additionalArg;
	* }
	* assert(everyObject({ a: 1, b: 1 }, itemMatchesExtra, 1), true);
	* assert(everyObject({ a: 1 }, itemMatchesExtra, 2), false);
	*/
	function everyObject(source, iteratee, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			if (iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg) === false) return false;
		}
		return true;
	}

// source/functions/overEvery.js
	function invokeOverEveryArray(item, index, source, sourceLength, additionalArgument) {
		return item(...additionalArgument);
	}
	function invokeOverEveryObject(item, key, source, propertyCount, objectKeys, additionalArg) {
		return item(...additionalArg);
	}
	function runOverEvery(predicates, args) {
		if (!hasValue(predicates)) return;
		if (isArray(predicates)) return everyArray(predicates, invokeOverEveryArray, args);
		return everyObject(predicates, invokeOverEveryObject, args);
	}
	/**
	* Creates a function that checks if all of the predicates return truthy when invoked with the arguments it receives.
	*
	* @function overEvery
	* @category function
	* @type {Function}
	* @param {(Array.<function>|Object.<function>)} predicates - The list of functions to loop through.
	* @returns {Function} - Returns the new overEvery wrapped function.
	*
	* @example
	* import { overEvery, assert } from 'Acid';
	* assert(overEvery([Boolean, isFinite])('1'), true);
	*
	* @example
	* import { overEvery, assert } from 'Acid';
	* function isPositive(value) {
	* 	return value > 0;
	* }
	* function isWhole(value) {
	* 	return value === Math.trunc(value);
	* }
	* assert(overEvery({ positive: isPositive, whole: isWhole })(2), true);
	* assert(overEvery({ positive: isPositive })(-1), false);
	* assert(overEvery(null)(), undefined);
	*/
	function overEvery(predicates) {
		return (...args) => {
			return runOverEvery(predicates, args);
		};
	}

// source/utilities/toPath.js
	const regexToPath = /\.|\[/;
	/**
	* Breaks up string into object chain list.
	*
	* @function toPath
	* @type {Function}
	* @category utility
	* @param {String} source - String to be broken up.
	* @returns {Array} - Array used to go through object chain.
	*
	* @example
	* import { toPath, assert } from 'Acid';
	* assert(toPath('post.like[2]'), ['post', 'like', '2']);
	*/
	function toPath(source) {
		return source.replaceAll("]", "").split(regexToPath);
	}

// source/utilities/get.js
	function followLink(item, index, pathArray, pathLength, cursor) {
		if (isSet(cursor.link)) return false;
		if (isMap(cursor.link)) cursor.link = cursor.link.get(item);
		else cursor.link = cursor.link[item];
		if (hasValue(cursor.link)) return true;
		if (index < pathLength - 1) cursor.link = void 0;
		return false;
	}
	/**
	* Returns property on an object.
	*
	* @function get
	* @category utility
	* @type {Function}
	* @param {String} propertyString - String used to retrieve properties.
	* @param {Object} target - Object which has a property retrieved from it.
	* @returns {Object} - Returns property from the given object.
	*
	* @example
	* import { get, assert } from 'Acid';
	* const objectTarget = {
	*   post: {
	*     like: ['a','b','c']
	*   }
	* };
	* assert(get('post.like[2]', objectTarget), 'c');
	* const nested = { a: { b: 2 } };
	* assert(get('a.b', nested), 2);
	* assert(get('a', null), undefined);
	* assert(get('a', 0), undefined);
	* assert(get('', nested) === nested, true);
	* assert(get([], nested) === nested, true);
	* assert(get('a', new Map([['a', 1]])), 1);
	*
	* @example
	* import { get, assert } from 'Acid';
	* assert(get('a.b', {a: null}), undefined);
	* assert(get('a.b.c', {a: {b: null}}), undefined);
	* assert(get('a', {a: null}), null);
	*/
	function get(propertyString, target) {
		if (propertyString === "" || isArray(propertyString) && propertyString.length === 0) return target;
		if (isPrimitive(target)) return;
		const cursor = { link: target };
		const pathArray = isArray(propertyString) ? propertyString : toPath(propertyString);
		everyArray(pathArray, followLink, cursor);
		return cursor.link;
	}

// source/functions/property.js
/**
	* Creates a function that returns the value at `path` of a given object.
	*
	* @function property
	* @category function
	* @type {Function}
	* @param {String|Array} path - Property path.
	* @returns {Function} - Function that takes an object and returns the value at path.
	*
	* @example
	* import { property, assert } from 'Acid';
	* assert(property('a.b')({a: {b: 5}}), 5);
	*/
	function property(path) {
		return (object) => {
			return get(path, object);
		};
	}
	/**
	* Creates a function that returns the value at `path` from a fixed `object`.
	*
	* @function propertyOf
	* @category function
	* @type {Function}
	* @param {Object} object - Object to read from.
	* @returns {Function} - Function that takes a path and returns the value at that path.
	*
	* @example
	* import { propertyOf, assert } from 'Acid';
	* assert(propertyOf({a: {b: 5}})('a.b'), 5);
	*/
	function propertyOf(object) {
		return (path) => {
			return get(path, object);
		};
	}

// source/functions/rearged.js
	function argumentAtIndex(item, index, results, source, arrayLength, additionalArg) {
		return additionalArg[item];
	}
	function runReArg(callable, indexes, args) {
		if (indexes.length === 0) return callable();
		return callable(...mapArray(indexes, argumentAtIndex, [], void 0, args));
	}
	/**
	* Creates a function that invokes method with arguments arranged according to the specified indexes where the argument value at the first index is provided as the first argument, the argument value at the second index is provided as the second argument, and so on.
	*
	* @function reArg
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to be invoked.
	* @param {Array} indexes - The arranged argument indexes.
	* @returns {Function} - Returns the new function.
	*
	* @example
	* import { reArg, assert } from 'Acid';
	* assert(reArg((a, b, c) => [a, b, c], [1, 2, 0])(1, 2, 3), [2, 3, 1]);
	*/
	function reArg(callable, indexes) {
		return (...args) => {
			return runReArg(callable, indexes, args);
		};
	}

// source/functions/wrap.js
/**
	* Creates a function that provides value to wrapper as its first argument. The wrapper function is given two arguments the value and the provided argument from the newly created function.
	*
	* @function wrap
	* @category function
	* @type {Function}
	* @param {*} value - The value to wrap.
	* @param {Function} wrapper - The wrapper function.
	* @returns {Function} - The new function.
	*
	* @example
	* import { wrap, assert } from 'Acid';
	* const greet = wrap('Lucy', (firstName, lastName) => `My name is ${firstName} ${lastName}.`);
	* assert(greet('Diamonds'), 'My name is Lucy Diamonds.');
	*/
	function wrap(value, wrapper) {
		return (...arg) => {
			return wrapper(value, ...arg);
		};
	}

// source/internal/apply.js
	const applyNative = Reflect.apply;
	/**
	* Calls a target function with an optional "this" and optional arguments as specified. Same as Reflect.apply but with a function check.
	*
	* @function apply
	* @category function
	* @param {Function} target - The target function to call.
	* @param {*} thisArgument - Array like object.
	* @param {Array} argumentsList - An array-like object specifying the arguments with which target should be called.
	* @returns {*} - The result of calling the given target function with the specified this value and arguments.
	*
	* @example
	* import { apply, assert } from 'Acid';
	* assert(apply(function (a) {return a;}, undefined, [2]), 2);
	*/
	function apply(target, thisArgument, argumentsList) {
		if (isFunction(target)) return applyNative(target, thisArgument, argumentsList);
	}

// source/internal/isSame.js
/**
	* Determines whether two values are the same value.
	*
	* @function isSame
	* @category object
	* @param {*} source - Value to compare to.
	* @param {*} target - A value to compare.
	* @returns {Boolean} - A Boolean indicating whether or not the two arguments are the same value.
	*
	* @example
	* import { isSame, assert } from 'Acid';
	* assert(isSame('foo', 'foo'), true);
	*/
	const isSame = Object.is;

// source/internal/object.js
/**
	* Returns an array of all properties (enumerable or not) found directly upon a given object.
	*
	* @function getPropertyNames
	* @category object
	* @ignoreTest
	* @param {Object} source - The object whose enumerable and non-enumerable own properties are to be returned.
	* @returns {Object} - An array of strings that correspond to the properties found directly upon the given object.
	*
	* @example
	* import { getPropertyNames, assert } from 'Acid';
	* assert(getPropertyNames({ 0: 'a', 1: 'b', 2: 'c' }), ['0', '1', '2']);
	*/
	const getPropertyNames = Object.getOwnPropertyNames;
	/**
	* Returns a property descriptor for an own property (that is, one directly present on an object and not in the object's prototype chain) of a given object.
	*
	* @function getPropertyDescriptor
	* @category object
	* @ignoreTest
	* @param {Object} target - The target object.
	* @param {String} property - The name of the property whose description is to be retrieved.
	* @returns {Object} - A property descriptor of the given property if it exists on the object, undefined otherwise.
	*
	* @example
	* getPropertyDescriptor({ bar: 42 }, 'bar');
	* // => { configurable: true, enumerable: true, value: 42, writable: true }
	*/
	const getPropertyDescriptor = Object.getOwnPropertyDescriptor;
	/**
	* Defines a new property directly on an object, or modifies an existing property on an object, and returns the object.
	*
	* @function defineProperty
	* @category object
	* @ignoreTest
	* @param {Object} target - The object on which to define the property.
	* @param {String} property - The name of the property whose description is to be retrieved.
	* @param {Object} descriptor - The descriptor for the property being defined or modified.
	* @returns {Object} - The object that was passed to the function.
	*
	* @example
	* defineProperty({}, 'key', {
	*  enumerable: false,
	*  configurable: false,
	*  writable: false,
	*  value: 'static'
	* }).key;
	* // => 'static'
	*/
	const defineProperty = Object.defineProperty;
	/**
	* Returns true when `source` has its own (non-inherited) property `property`. Backed by `Object.hasOwn` — safe on null-prototype objects and on objects whose own `hasOwnProperty` has been shadowed.
	*
	* @function hasProp
	* @category object
	* @param {Object} source - The target object.
	* @param {String|Symbol} property - The property key to check.
	* @returns {Boolean} - True when `property` exists as an own key.
	*
	* @example
	* import { hasProp, assert } from 'Acid';
	* assert(hasProp(null, 'a'), false);
	* assert(hasProp({ a: 1 }, 'a'), true);
	* assert(hasProp(1n, 'a'), false);
	*/
	function hasProp(source, property) {
		if (isUnkeyed(source)) return false;
		return Object.hasOwn(source, property);
	}

// source/internal/regexTestFactory.js
	function regexTestFactory(regexType) {
		return (item) => {
			return testPattern(regexType, item);
		};
	}

// source/internal/unsafeKey.js
	const unsafeKeys = /* @__PURE__ */ new Set([
		"__proto__",
		"constructor",
		"prototype"
	]);
	/**
	* Checks if a property key can reach a prototype when written through, which allows prototype pollution.
	*
	* @function isUnsafeKey
	* @category utility
	* @type {Function}
	* @param {*} key - Property key to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isUnsafeKey, assert } from 'Acid';
	* assert(isUnsafeKey('__proto__'), true);
	* assert(isUnsafeKey('constructor'), true);
	* assert(isUnsafeKey('prototype'), true);
	* assert(isUnsafeKey(['__proto__']), true);
	* assert(isUnsafeKey('name'), false);
	*/
	function isUnsafeKey(key) {
		return unsafeKeys.has(String(key));
	}

// source/math/add.js
/**
	* Adds two numbers.
	*
	* @function add
	* @category math
	* @type {Function}
	* @param {Number} augend - First number.
	* @param {Number} addend - Second number which is being added to another (augend).
	* @returns {Number} - Returns the sum of the arguments.
	*
	* @example
	* import { add, assert } from 'Acid';
	* assert(add(1, 1), 2);
	*/
	function add(augend, addend) {
		return augend + addend;
	}

// source/math/clamp.js
/**
	* Constrains a number to lie within an inclusive range.
	* A non-number or NaN returns NaN. Infinity moves to the nearer bound.
	*
	* @function clamp
	* @category math
	* @type {Function}
	* @param {Number} value - The number to clamp.
	* @param {Number} lower - The lower bound (inclusive).
	* @param {Number} upper - The upper bound (inclusive).
	* @returns {Number} - Returns the clamped value.
	*
	* @example
	* import { clamp, assert } from 'Acid';
	* assert(clamp(15, 0, 10), 10);
	* assert(clamp(-5, 0, 10), 0);
	* assert(clamp(5, 0, 10), 5);
	* assert(clamp(12, 0, 10), 10);
	* assert(clamp(NaN, 0, 10), NaN);
	* assert(clamp('5', 0, 10), NaN);
	* assert(clamp('12', 0, 10), NaN);
	* assert(clamp(Infinity, 0, 10), 10);
	*/
	function clamp(value, lower, upper) {
		const valueIsNumber = isNumber(value) && Number.isNaN(value) === false;
		const lowerIsNumber = isNumber(lower) && Number.isNaN(lower) === false;
		const upperIsNumber = isNumber(upper) && Number.isNaN(upper) === false;
		if (valueIsNumber === false || lowerIsNumber === false || upperIsNumber === false) return NaN;
		if (value < lower) return lower;
		if (value > upper) return upper;
		return value;
	}

// source/math/deduct.js
/**
	* Decrements a number.
	*
	* @function deduct
	* @category math
	* @type {Function}
	* @param {Number} source - First number.
	* @returns {Number} - Returns a decremented version of the number.
	*
	* @example
	* import { deduct, assert } from 'Acid';
	* assert(deduct(10), 9);
	*/
	function deduct(source) {
		return source - 1;
	}

// source/math/divide.js
/**
	* Divides two numbers.
	*
	* @function divide
	* @category math
	* @type {Function}
	* @param {Number} source - First number.
	* @param {Number} value - Second number.
	* @returns {Number} - Returns the quotient of the arguments.
	*
	* @example
	* import { divide, assert } from 'Acid';
	* assert(divide(10, 5), 2);
	*/
	function divide(source, value) {
		return source / value;
	}

// source/math/increment.js
/**
	* Increments a number.
	*
	* @function increment
	* @category math
	* @type {Function}
	* @param {Number} source - First number.
	* @returns {Number} - Returns an incremented version of the number.
	*
	* @example
	* import { increment, assert } from 'Acid';
	* assert(increment(10), 11);
	*/
	function increment(source) {
		return source + 1;
	}

// source/math/multiply.js
/**
	* Multiplies two numbers.
	*
	* @function multiply
	* @category math
	* @type {Function}
	* @param {Number} source - First number.
	* @param {Number} value - Second number.
	* @returns {Number} - Returns the product of the arguments.
	*
	* @example
	* import { multiply, assert } from 'Acid';
	* assert(multiply(10, 5), 50);
	*/
	function multiply(source, value) {
		return source * value;
	}

// source/math/progress.js
/**
	* Calculate the progress from a given total and current amount.
	*
	* @function calcProgress
	* @category utility
	* @type {Function}
	* @param {Number} total - The total amount.
	* @param {Number} currentAmount - The current amount.
	* @returns {Number} - The progress as a percentage.
	*
	* @example
	* import { calcProgress, assert } from 'Acid';
	* assert(calcProgress(100, 1), 1);
	*/
	function calcProgress(total, currentAmount) {
		if (total === 0) return false;
		if (currentAmount === 0) return 0;
		return currentAmount / total * 100;
	}

// source/math/randomFloat.js
	const { random } = Math;
	/**
	* Roduces a random floating-point number between min (included) and max (excluded). Do not use for security or encryption..
	*
	* @function randomFloat
	* @category math
	* @type {Function}
	* @param {Number} max - Establishes highest possible value for the random number.
	* @param {Number} [min = 0] - Establishes lowest possible value for the random number.
	* @returns {Number} - Returns random integer between the max and min range.
	*
	* @example
	* import { randomFloat, assert } from 'Acid';
	* const value = randomFloat(10, 0);
	* assert(value >= 0 && value < 10, true);
	*/
	function randomFloat(max, min = 0) {
		return random() * (max - min) + min;
	}

// source/math/remainder.js
/**
	* Extracts the remainder between two numbers.
	*
	* @function remainder
	* @category math
	* @type {Function}
	* @param {Number} source - First number.
	* @param {Number} value - Second number.
	* @returns {Number} - Returns the remainder of the arguments.
	*
	* @example
	* import { remainder, assert } from 'Acid';
	* assert(remainder(10, 6), 4);
	*/
	function remainder(source, value) {
		return source % value;
	}

// source/math/roundTo.js
	const { round, floor, ceil } = Math;
	function shiftDecimal(value, places) {
		const [mantissa, exponent = "0"] = String(value).split("e");
		return Number(`${mantissa}e${Number(exponent) + places}`);
	}
	function withPrecision(method, value, decimals) {
		if (!decimals || !Number.isFinite(value)) return method(value);
		return shiftDecimal(method(shiftDecimal(value, decimals)), -decimals);
	}
	/**
	* Rounds a number to the given number of decimals.
	*
	* @function roundTo
	* @category math
	* @type {Function}
	* @param {Number} value - The number to round.
	* @param {Number} [decimals=0] - The number of decimals to round to.
	* @returns {Number} - Returns the rounded number.
	*
	* @example
	* import { roundTo, assert } from 'Acid';
	* assert(roundTo(1.2345, 2), 1.23);
	*
	* @example
	* import { roundTo, assert } from 'Acid';
	* assert(roundTo(1.005, 2), 1.01);
	* assert(roundTo(1234.5678, -2), 1200);
	* assert(roundTo(1e-7, 8), 1e-7);
	* assert(roundTo(Infinity, 2), Infinity);
	*/
	function roundTo(value, decimals = 0) {
		return withPrecision(round, value, decimals);
	}
	/**
	* Floors a number to the given number of decimals.
	*
	* @function floorTo
	* @category math
	* @type {Function}
	* @param {Number} value - The number to floor.
	* @param {Number} [decimals=0] - The number of decimals to floor to.
	* @returns {Number} - Returns the floored number.
	*
	* @example
	* import { floorTo, assert } from 'Acid';
	* assert(floorTo(1.99, 1), 1.9);
	*
	* @example
	* import { floorTo, assert } from 'Acid';
	* assert(floorTo(4.35, 2), 4.35);
	* assert(floorTo(1.1, 1), 1.1);
	*/
	function floorTo(value, decimals = 0) {
		return withPrecision(floor, value, decimals);
	}
	/**
	* Ceils a number to the given number of decimals.
	*
	* @function ceilTo
	* @category math
	* @type {Function}
	* @param {Number} value - The number to ceil.
	* @param {Number} [decimals=0] - The number of decimals to ceil to.
	* @returns {Number} - Returns the ceiled number.
	*
	* @example
	* import { ceilTo, assert } from 'Acid';
	* assert(ceilTo(1.21, 1), 1.3);
	*
	* @example
	* import { ceilTo, assert } from 'Acid';
	* assert(ceilTo(1.1, 1), 1.1);
	*/
	function ceilTo(value, decimals = 0) {
		return withPrecision(ceil, value, decimals);
	}

// source/math/stats.js
/**
	* Returns the smallest value in a numeric array.
	*
	* @function min
	* @category math
	* @type {Function}
	* @param {Number[]} numbers - Array of numbers.
	* @returns {Number|undefined} - Smallest number or undefined when empty.
	*
	* @example
	* import { min, assert } from 'Acid';
	* assert(min([3, 1, 2]), 1);
	*/
	function min(numbers) {
		if (!numbers?.length) return;
		return smallest(numbers);
	}
	/**
	* Returns the largest value in a numeric array.
	*
	* @function max
	* @category math
	* @type {Function}
	* @param {Number[]} numbers - Array of numbers.
	* @returns {Number|undefined} - Largest number or undefined when empty.
	*
	* @example
	* import { max, assert } from 'Acid';
	* assert(max([3, 1, 2]), 3);
	*/
	function max(numbers) {
		if (!numbers?.length) return;
		return largest(numbers);
	}
	/**
	* Returns the arithmetic mean of a numeric array.
	*
	* @function mean
	* @category math
	* @type {Function}
	* @param {Number[]} numbers - Array of numbers.
	* @returns {Number|undefined} - Mean or undefined when empty.
	*
	* @example
	* import { mean, assert } from 'Acid';
	* assert(mean([1, 2, 3, 4]), 2.5);
	*/
	function mean(numbers) {
		if (!numbers?.length) return;
		const numberCount = numbers.length;
		let total = 0;
		for (let index = 0; index < numberCount; index++) total += numbers[index];
		return total / numberCount;
	}
	/**
	* Returns the median value of a numeric array. Does not mutate the input.
	*
	* @function median
	* @category math
	* @type {Function}
	* @param {Number[]} numbers - Array of numbers.
	* @returns {Number|undefined} - Median or undefined when empty.
	*
	* @example
	* import { median, assert } from 'Acid';
	* assert(median([3, 1, 2]), 2);
	*/
	function median(numbers) {
		if (!numbers?.length) return;
		const sorted = [...numbers].sort(subtract);
		const middleIndex = sorted.length >> 1;
		if (sorted.length % 2) return sorted[middleIndex];
		return (sorted[middleIndex - 1] + sorted[middleIndex]) / 2;
	}

// source/math/subtractAll.js
/**
	* Subtract all numbers in the array starting from left to right & return the difference.
	*
	* @function subtractAll
	* @category math
	* @type {Function}
	* @param {Number[]} source - Array of numbers.
	* @returns {Number} - Returns the final difference. An empty or missing array returns 0.
	*
	* @example
	* import { subtractAll, assert } from 'Acid';
	* assert(subtractAll([10, 1, 2, 3]), 4);
	*
	* @example
	* import { subtractAll, assert } from 'Acid';
	* assert(subtractAll([]), 0);
	* assert(subtractAll(), 0);
	* assert(subtractAll([10, 2, 3]), 5);
	*/
	function subtractAll(source) {
		if (!source?.length) return 0;
		return source.reduce(subtract);
	}

// source/math/sumAll.js
/**
	* Sum all numbers in a given array.
	*
	* @function sumAll
	* @category math
	* @type {Function}
	* @param {Number[]} source - Array of numbers.
	* @returns {Number} - Returns a single number.
	*
	* @example
	* import { sumAll, assert } from 'Acid';
	* assert(sumAll([10, 1, 2, 3]), 16);
	*/
	function sumAll(source) {
		return source.reduce(add, 0);
	}

// source/types/isFiniteNumber.js
/**
	* True for a finite number. A numeric string is false. NaN and Infinity are false.
	*
	* @function isFiniteNumber
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True when `Number.isFinite(source)` is true.
	*
	* @example
	* import { isFiniteNumber, assert } from 'Acid';
	* assert(isFiniteNumber(1), true);
	* assert(isFiniteNumber(NaN), false);
	* assert(isFiniteNumber(Infinity), false);
	* assert(isFiniteNumber('1'), false);
	* assert(isFiniteNumber(new Number(1)), false);
	*/
	function isFiniteNumber(source) {
		return Number.isFinite(source);
	}

// source/numbers/finiteOrNull.js
/**
	* A finite number, or null. Null, undefined, and '' stay null so they do not become 0.
	* A numeric string reads as its number. A space reads as 0.
	*
	* @function finiteOrNull
	* @category number
	* @param {*} source - Candidate number.
	* @returns {Number|null} - The finite number, or null.
	*
	* @example
	* import { finiteOrNull, assert } from 'Acid';
	* assert(finiteOrNull(''), null);
	* assert(finiteOrNull(null), null);
	* assert(finiteOrNull(undefined), null);
	* assert(finiteOrNull('12'), 12);
	* assert(finiteOrNull(NaN), null);
	* assert(finiteOrNull(Infinity), null);
	* assert(finiteOrNull(0), 0);
	* assert(finiteOrNull(' '), 0);
	*/
	function finiteOrNull(source) {
		if (noValue(source) || source === "") return null;
		const number = Number(source);
		if (isFiniteNumber(number) === false) return null;
		return number;
	}

// source/numbers/isEven.js
/**
	* Checks if `source` is an even integer. Non-integers, NaN, and Infinity all return false.
	*
	* @function isEven
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isEven, assert } from 'Acid';
	* assert(isEven(2), true);
	* assert(isEven(1), false);
	* assert(isEven(1.5), false);
	*/
	function isEven(source) {
		return Number.isInteger(source) && (source & 1) === 0;
	}

// source/numbers/isNegative.js
/**
	* Checks if a number is negative & returns true or false.
	*
	* @function isNegative
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNegative, assert } from 'Acid';
	* assert(isNegative(-1), true);
	*/
	const { sign: sign$1 } = Math;
	function isNegative(source) {
		return sign$1(source) === -1;
	}

// source/numbers/isNumberEqual.js
/**
	* Checks if two numbers are the same.
	*
	* @function isNumberEqual
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @param {Number} target - Number to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNumberEqual, assert } from 'Acid';
	* assert(isNumberEqual(0, 0), true);
	*/
	function isNumberEqual(source, target) {
		return source === target;
	}

// source/numbers/isNumberInRange.js
/**
	* Checks if a number is within a range.
	*
	* @function isNumberInRange
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @param {Number} start - Beginning of range.
	* @param {Number} end - End of range.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNumberInRange, assert } from 'Acid';
	* assert(isNumberInRange(1, 0, 2), true);
	* assert(isNumberInRange(1, 2, 5), false);
	*/
	function isNumberInRange(source, start, end) {
		return source > start && source < end;
	}

// source/numbers/isNumberNotInRange.js
/**
	* Checks if a number is outside a range: the complement of isNumberInRange, so a number equal to either end is outside.
	*
	* @function isNumberNotInRange
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @param {Number} start - Beginning of range.
	* @param {Number} end - End of range.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isNumberNotInRange, assert } from 'Acid';
	* assert(isNumberNotInRange(1, 0, 2), false);
	* assert(isNumberNotInRange(1, 2, 5), true);
	*
	* @example
	* import { isNumberNotInRange, assert } from 'Acid';
	* assert(isNumberNotInRange(5, 5, 10), true);
	* assert(isNumberNotInRange(10, 5, 10), true);
	*/
	function isNumberNotInRange(source, start, end) {
		return !isNumberInRange(source, start, end);
	}

// source/numbers/isOdd.js
/**
	* Checks if `source` is an odd integer. Non-integers, NaN, and Infinity all return false.
	*
	* @function isOdd
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isOdd, assert } from 'Acid';
	* assert(isOdd(1), true);
	* assert(isOdd(2), false);
	* assert(isOdd(1.5), false);
	*/
	function isOdd(source) {
		return Number.isInteger(source) && (source & 1) === 1;
	}

// source/numbers/isPositive.js
/**
	* Checks if a number is positive & returns true or false.
	*
	* @function isPositive
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isPositive, assert } from 'Acid';
	* assert(isPositive(1), true);
	*/
	const { sign } = Math;
	function isPositive(source) {
		return sign(source) === 1;
	}

// source/numbers/isZero.js
/**
	* Strictly checks if a number is zero.
	*
	* @function isZero
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isZero, assert } from 'Acid';
	* assert(isZero(0), true);
	*/
	function isZero(source) {
		return source === 0;
	}

// source/objects/compactKeys.js
/**
	* Extracts all keys from an object whose values are not null or undefined.
	*
	* @function compactKeys
	* @category object
	* @type {Function}
	* @param {Object} object - Object from which keys are extracted.
	* @returns {Array} - Returns an array of key values.
	*
	* @example
	* import { compactKeys, assert } from 'Acid';
	* assert(compactKeys({a: 1, b: 0, c: undefined, d: false, e: null}), ['a', 'b', 'd']);
	*/
	function compactKeys(object) {
		const compactedKeys = [];
		if (!object) return compactedKeys;
		const sourceKeys = keys(object);
		const keyCount = sourceKeys.length;
		for (let index = 0; index < keyCount; index++) {
			const key = sourceKeys[index];
			if (hasValue(object[key])) compactedKeys.push(key);
		}
		return compactedKeys;
	}

// source/objects/compactMap.js
/**
	* Iterates through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	*
	* @function compactMapObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function} [results = {}] - Object that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { compactMapObject, assert } from 'Acid';
	* assert(compactMapObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, c: 3});
	*
	* @example
	* import { compactMapObject, assert } from 'Acid';
	* function describeCall(item, key, results, source, propertyCount, objectKeys) {
	* 	return [item, key, source[key], propertyCount, objectKeys.join()].join();
	* }
	* assert(compactMapObject({ a: 1 }, describeCall), { a: '1,a,1,1,a' });
	* assert(compactMapObject(null, describeCall), {});
	*
	* @example
	* import { compactMapObject, assert } from 'Acid';
	* function returnExtra(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	* 	return additionalArg + this.tag;
	* }
	* const target = {};
	* const mapped = compactMapObject({ a: 1 }, returnExtra, target, { tag: '!' }, 'extra');
	* assert(mapped === target, true);
	* assert(mapped, { a: 'extra!' });
	*
	* @example
	* import { compactMapObject, assert } from 'Acid';
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = compactMapObject(source);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function compactMapObject(source, iteratee = returnValue, results = {}, thisCall, additionalArg) {
		if (!source) return results;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		if (hasValue(thisCall)) for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const result = iteratee.call(thisCall, source[key], key, results, source, propertyCount, objectKeys, additionalArg);
			if (hasValue(result)) assignOwnProperty(results, key, result);
		}
		else for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const result = iteratee(source[key], key, results, source, propertyCount, objectKeys, additionalArg);
			if (hasValue(result)) assignOwnProperty(results, key, result);
		}
		return results;
	}

// source/objects/compactMapAsync.js
/**
	* Asynchronously iterates through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	*
	* @function compactMapAsyncObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function} [results = {}] - Object that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { compactMapAsyncObject, assert } from 'Acid';
	* assert(await compactMapAsyncObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, c: 3});
	*
	* @example
	* import { compactMapAsyncObject, assert } from 'Acid';
	* async function describeCall(item, key, results, source, propertyCount, objectKeys) {
	* 	return [item, key, source[key], propertyCount, objectKeys.join()].join();
	* }
	* assert(await compactMapAsyncObject({ a: 1 }, describeCall), { a: '1,a,1,1,a' });
	* assert(await compactMapAsyncObject(null, describeCall), {});
	*
	* @example
	* import { compactMapAsyncObject, assert } from 'Acid';
	* async function returnExtra(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	* 	return additionalArg + this.tag;
	* }
	* const target = {};
	* const mapped = await compactMapAsyncObject({ a: 1 }, returnExtra, target, { tag: '!' }, 'extra');
	* assert(mapped === target, true);
	* assert(mapped, { a: 'extra!' });
	*
	* @example
	* import { compactMapAsyncObject, assert } from 'Acid';
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = await compactMapAsyncObject(source);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	async function compactMapAsyncObject(source, iteratee = returnValue, results = {}, thisCall, additionalArg) {
		if (!source) return results;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		if (hasValue(thisCall)) for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const result = await iteratee.call(thisCall, source[key], key, results, source, propertyCount, objectKeys, additionalArg);
			if (hasValue(result)) assignOwnProperty(results, key, result);
		}
		else for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const result = await iteratee(source[key], key, results, source, propertyCount, objectKeys, additionalArg);
			if (hasValue(result)) assignOwnProperty(results, key, result);
		}
		return results;
	}

// source/objects/consolidate.js
/**
	* Copy the values (which are not undefined or null) of all enumerable own properties from one or more source objects to a new object. It will return a new object.
	* Sources are copied in order, so a later non-nullish value replaces an earlier one.
	*
	* @function consolidate
	* @category object
	* @param {...Object} sources - The source object(s).
	* @returns {Object} - Returns the target object.
	*
	* @example
	* import { consolidate, assert } from 'Acid';
	* assert(consolidate({b: 2}, {a: 1}), {b: 2, a: 1});
	*
	* @example
	* import { consolidate, assert } from 'Acid';
	* assert(consolidate({a: 1}, {a: null, b: undefined, c: 2}), {a: 1, c: 2});
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = consolidate(source);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function consolidate(...sources) {
		const result = {};
		const sourceCount = sources.length;
		for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) compactMapObject(sources[sourceIndex], returnValue, result);
		return result;
	}

// source/objects/copy.js
/**
	* Shallow copy a source plain object and return the new copy.
	*
	* @function copy
	* @category object
	* @param {Object} target - The source object.
	* @returns {Object|undefined} - Returns the copied object.
	*
	* @example
	* import { copy, assert } from 'Acid';
	* assert(copy({a: 1, b: 2}), {a: 1, b: 2});
	*/
	function copy(target) {
		if (!target) return;
		return { ...target };
	}

// source/objects/deepFreeze.js
/**
	* Freezes arrays and plain objects, then their own property values, recursively. Other objects (Date, Map, class instances) are left unfrozen and not walked. A container that is already frozen is not walked again, which also ends cycles. Primitives pass through.
	*
	* @function deepFreeze
	* @category object
	* @type {Function}
	* @param {*} source - Value to freeze.
	* @returns {*} - The same source.
	*
	* @example
	* import { deepFreeze, assert } from 'Acid';
	* const nested = {list: [1, {deep: true}], when: new Date(0)};
	* nested.self = nested;
	* assert(deepFreeze(nested) === nested, true);
	* assert(Object.isFrozen(nested.list), true);
	* assert(Object.isFrozen(nested.list[1]), true);
	* assert(Object.isFrozen(nested.when), false);
	* assert(deepFreeze(5), 5);
	*
	* @example
	* import { deepFreeze, assert } from 'Acid';
	* const inner = {};
	* deepFreeze(Object.freeze({inner}));
	* assert(Object.isFrozen(inner), false);
	*/
	function deepFreeze(source) {
		if ((isArray(source) || isPlainObject(source)) && !Object.isFrozen(source)) {
			Object.freeze(source);
			const ownKeys = Reflect.ownKeys(source);
			const keyCount = ownKeys.length;
			for (let index = 0; index < keyCount; index++) deepFreeze(source[ownKeys[index]]);
		}
		return source;
	}

// source/objects/defaults.js
/**
	* Returns a new object that fills missing keys on `target` from later source objects.
	* Existing own keys on `target` (other than undefined) are preserved; an inherited member such as `constructor` does not count as existing.
	*
	* @function defaults
	* @category object
	* @type {Function}
	* @param {Object} target - Object whose defined values take precedence.
	* @param {...Object} sources - Source objects providing fallback values.
	* @returns {Object} - A new object combining target with defaults.
	*
	* @example
	* import { defaults, assert } from 'Acid';
	* assert(defaults({a: 1}, {a: 2, b: 2}), {a: 1, b: 2});
	*
	* @example
	* import { defaults, assert } from 'Acid';
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = defaults({}, source);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	* assert(defaults({}, {constructor: 1}), {constructor: 1});
	*/
	function defaults(target, ...sources) {
		const result = { ...target };
		const sourceCount = sources.length;
		for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) {
			const source = sources[sourceIndex];
			const sourceKeys = keys(source);
			const sourceKeyCount = sourceKeys.length;
			for (let index = 0; index < sourceKeyCount; index++) {
				const key = sourceKeys[index];
				if (!Object.hasOwn(result, key) || isUndefined(result[key])) assignOwnProperty(result, key, source[key]);
			}
		}
		return result;
	}

// source/objects/each.js
/**
	* Iterates through the given object.
	*
	* @function eachObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling object, key count, and array of keys.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function|undefined} - Returns the calling object.
	*
	* @example
	* import { eachObject, assert } from 'Acid';
	* assert(eachObject({a: 1, b: 2, c: 3}, (item) => {
	*   console.log(item);
	* }), {a: 1, b: 2, c: 3});
	*
	* @example
	* import { eachObject, assert } from 'Acid';
	* const calls = [];
	* function recordCall(item, key, source, propertyCount, objectKeys, additionalArg) {
	* 	calls.push([item, key, source[key], propertyCount, objectKeys.join(), additionalArg, this.tag].join());
	* }
	* eachObject({ a: 1 }, recordCall, { tag: 'bound' }, 'extra');
	* assert(calls, ['1,a,1,1,a,extra,bound']);
	* assert(eachObject(null, recordCall), undefined);
	*/
	function eachObject(source, iteratee, thisCall, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		if (hasValue(thisCall)) for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			iteratee.call(thisCall, source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
		else for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg);
		}
		return source;
	}

// source/objects/everyAsync.js
/**
	* Iterates through the given object while the iteratee returns true. An empty object returns true.
	*
	* @function everyAsyncObject
	* @category object
	* @type {Function}
	* @param {Object} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false.
	*
	* @example
	* import { everyAsyncObject, assert } from 'Acid';
	* const result =  await everyAsyncObject({a: true, b: true, c: true}, (item) => {
	*   return item;
	* });
	* assert(result, true);
	*
	* @example
	* import { everyAsyncObject, assert } from 'Acid';
	* async function isPositiveItem(item) {
	* 	return item > 0;
	* }
	* assert(await everyAsyncObject({ a: 1, b: -1 }, isPositiveItem), false);
	* assert(await everyAsyncObject({}, isPositiveItem), true);
	* assert(await everyAsyncObject(null, isPositiveItem), undefined);
	*
	* @example
	* import { everyAsyncObject, assert } from 'Acid';
	* async function itemMatchesExtra(item, key, source, propertyCount, objectKeys, additionalArg) {
	* 	return item === additionalArg;
	* }
	* assert(await everyAsyncObject({ a: 1, b: 1 }, itemMatchesExtra, 1), true);
	* assert(await everyAsyncObject({ a: 1 }, itemMatchesExtra, 2), false);
	*/
	async function everyAsyncObject(source, iteratee, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			if (await iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg) === false) return false;
		}
		return true;
	}

// source/objects/filter.js
/**
	* Iterates through the calling object and creates an object with all elements that pass the test implemented by the iteratee.
	*
	* @function filterObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function} [results = {}] - Object that will be used to assign results.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function} - An object with properties that passed the test.
	*
	* @example
	* import { filterObject, assert } from 'Acid';
	* assert(filterObject({a: false, b: true, c: true}, (item) => item), {b: true, c: true});
	*
	* @example
	* import { filterObject, assert } from 'Acid';
	* function matchesCall(item, key, results, source, propertyCount, objectKeys) {
	* 	return source[key] === item && propertyCount === 1 && objectKeys[0] === key;
	* }
	* assert(filterObject({ a: 1 }, matchesCall), { a: 1 });
	* assert(filterObject(null, matchesCall), {});
	*
	* @example
	* import { filterObject, assert } from 'Acid';
	* function itemMatchesExtra(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	* 	return item === additionalArg;
	* }
	* assert(filterObject({ a: 1, b: 2 }, itemMatchesExtra, {}, 2), { b: 2 });
	*
	* @example
	* import { filterObject, assert } from 'Acid';
	* function keepAll() {
	* 	return true;
	* }
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = filterObject(source, keepAll);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function filterObject(source, iteratee, results = {}, additionalArg) {
		if (!source) return results;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const item = source[key];
			if (iteratee(item, key, results, source, propertyCount, objectKeys, additionalArg) === true) assignOwnProperty(results, key, item);
		}
		return results;
	}

// source/objects/filterAsync.js
/**
	* Iterates through the calling object and creates an object with all elements that pass the test implemented by the iteratee.
	*
	* @function filterAsyncObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function} [results = {}] - Object that will be used to assign results.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function} - An object with properties that passed the test.
	*
	* @example
	* import { filterAsyncObject, assert } from 'Acid';
	* assert(await filterAsyncObject({a: false, b: true, c: true}, async (item) => item), {b: true, c: true});
	*
	* @example
	* import { filterAsyncObject, assert } from 'Acid';
	* async function matchesCall(item, key, results, source, propertyCount, objectKeys) {
	* 	return source[key] === item && propertyCount === 1 && objectKeys[0] === key;
	* }
	* assert(await filterAsyncObject({ a: 1 }, matchesCall), { a: 1 });
	* assert(await filterAsyncObject(null, matchesCall), {});
	*
	* @example
	* import { filterAsyncObject, assert } from 'Acid';
	* async function itemMatchesExtra(item, key, results, source, propertyCount, objectKeys, additionalArg) {
	* 	return item === additionalArg;
	* }
	* assert(await filterAsyncObject({ a: 1, b: 2 }, itemMatchesExtra, {}, 2), { b: 2 });
	*
	* @example
	* import { filterAsyncObject, assert } from 'Acid';
	* async function keepAll() {
	* 	return true;
	* }
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = await filterAsyncObject(source, keepAll);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	async function filterAsyncObject(source, iteratee, results = {}, additionalArg) {
		if (!source) return results;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			const item = source[key];
			if (await iteratee(item, key, results, source, propertyCount, objectKeys, additionalArg) === true) assignOwnProperty(results, key, item);
		}
		return results;
	}

// source/objects/getEntries.js
	const objectEntries = Object.entries;
	/**
	* Return turns an array of arrays of key & value pairs. The first element in each key & value pair is the property key, and the second element is the associated value. If source is null or undefined it will not crash or error.
	*
	* @function getEntries
	* @category object
	* @param {Object} source - The source object.
	* @returns {Array|undefined} - Returns the Object.entries of the source object.
	*
	* @example
	* import { getEntries, assert } from 'Acid';
	* assert(getEntries({b: 2, a: 1}), [['b', 2],['a', 1]]);
	*/
	function getEntries(source) {
		if (hasValue(source)) return objectEntries(source);
	}

// source/objects/hasAnyKey.js
/**
	* True when `source` has at least one own enumerable key.
	* Null, undefined, a symbol, and a bigint are false.
	*
	* @function hasAnyKey
	* @category object
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True when `source` has an own enumerable key.
	*
	* @example
	* import { hasAnyKey, assert } from 'Acid';
	* assert(hasAnyKey({}), false);
	* assert(hasAnyKey({ a: 1 }), true);
	* assert(hasAnyKey(null), false);
	* assert(hasAnyKey(undefined), false);
	* assert(hasAnyKey(Object.create(null)), false);
	* const holder = Object.create(null);
	* holder.a = 1;
	* assert(hasAnyKey(holder), true);
	* assert(hasAnyKey(1n), false);
	*/
	function hasAnyKey(source) {
		if (isUnkeyed(source)) return false;
		for (const key in source) if (Object.hasOwn(source, key)) return true;
		return false;
	}

// source/objects/hasKeys.js
	const hasOwn = Object.hasOwn;
	function hasKeyPath(source, property) {
		const pathArray = toPath(property);
		if (pathArray.length === 1) return hasOwn(source, property);
		const lastPath = pathArray.pop();
		const initialPathObject = get(pathArray, source);
		if (initialPathObject) return hasOwn(initialPathObject, lastPath);
		return false;
	}
	function matchKeyPath(property, index, properties, propertyCount, source) {
		return hasKeyPath(source, property);
	}
	/**
	* Checks to see if an object has all of the given property names.
	*
	* @function hasKeys
	* @category object
	* @type {Function}
	* @param {Object} source - Source object to check for keys.
	* @param {...String} properties - List of strings to check.
	* @returns {Boolean|undefined} - Returns true or false.
	*
	* @example
	* import { hasKeys, assert } from 'Acid';
	* assert(hasKeys({a: {b: { c: 1}}}, 'a', 'a.b', 'a.b.c'), true);
	*
	* @example
	* import { hasKeys, assert } from 'Acid';
	* assert(hasKeys({ a: { b: 1 } }, 'a.b'), true);
	* assert(hasKeys({ a: { b: 1 } }, 'a.c'), false);
	* assert(hasKeys(null, 'a'), false);
	* assert(hasKeys({}), true);
	* assert(hasKeys({ a: 1 }, 'a'), true);
	*/
	function hasKeys(source, ...properties) {
		if (isUnkeyed(source)) return false;
		return everyArray(properties, matchKeyPath, source);
	}
	/**
	* Checks to see if an object has any of the given property names.
	*
	* @function hasAnyKeys
	* @category object
	* @type {Function}
	* @param {Object} source - Source object to check for keys.
	* @param {Array} properties - List of strings to check.
	* @returns {Boolean} - Returns true or false. Nullish, symbol, and bigint sources return false.
	*
	* @example
	* import { hasAnyKeys, assert } from 'Acid';
	* assert(hasAnyKeys({a: {b: { yes : 1}}}, 'no', 'nope', 'a.b.yes'), true);
	* assert(hasAnyKeys({a: {b: { yes : 1}}}, 'no', 'nope', 'a.b.noped'), false);
	*
	* @example
	* import { hasAnyKeys, assert } from 'Acid';
	* assert(hasAnyKeys({ a: { b: 1 } }, 'a.b'), true);
	* assert(hasAnyKeys({ a: { b: 1 } }, 'a.c'), false);
	* assert(hasAnyKeys({ '': 1 }, ''), true);
	*
	* @example
	* import { hasAnyKeys, assert } from 'Acid';
	* assert(hasAnyKeys(null, 'a'), false);
	* assert(hasAnyKeys(undefined, 'a'), false);
	*/
	function hasAnyKeys(source, ...properties) {
		if (isUnkeyed(source)) return false;
		const propertyCount = properties.length;
		for (let index = 0; index < propertyCount; index++) if (hasKeyPath(source, properties[index])) return true;
		return false;
	}

// source/objects/invert.js
/**
	* Creates an inverted version of a given object by switching it's keys and values.
	*
	* @function invert
	* @type {Function}
	* @category object
	* @param {Object} source - Object to be inverted.
	* @param {Array} [target = {}] - Empty object to be populated with inverted values from source.
	* @returns {Object|undefined} - Returns object with keys and values switched.
	*
	* @example
	* import { invert, assert } from 'Acid';
	* assert(invert({a:1}), {1:'a'});
	*
	* @example
	* import { invert, assert } from 'Acid';
	* const result = invert({a: '__proto__'});
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result['__proto__'], 'a');
	*/
	function invert(source, target = {}) {
		if (!source) return;
		const sourceKeys = keys(source);
		const keyCount = sourceKeys.length;
		for (let index = 0; index < keyCount; index++) {
			const key = sourceKeys[index];
			assignOwnProperty(target, source[key], key);
		}
		return target;
	}

// source/objects/isMatch.js
/**
	* Performs a shallow strict comparison between two objects.
	*
	* @function isMatchObject
	* @type {Function}
	* @category object
	* @param {Object} source - Source object.
	* @param {Object} target - Object to compare to source.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { assert, isMatchObject } from 'Acid';
	* assert(isMatchObject({a: 1}, {a: 1}), true);
	*
	* @example
	* import { isMatchObject, assert } from 'Acid';
	* assert(isMatchObject({}, {}), true);
	*
	* @example
	* import { isMatchObject, assert } from 'Acid';
	* assert(isMatchObject(null, {}), false);
	* assert(isMatchObject({}, undefined), false);
	* assert(isMatchObject(null, null), true);
	*/
	function isMatchObject(source, target) {
		if (source === target) return true;
		if (noValue(source) || noValue(target)) return false;
		const sourceKeys = keys(source);
		const targetKeys = keys(target);
		const keyCount = sourceKeys.length;
		if (keyCount !== targetKeys.length) return false;
		for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
			const key = sourceKeys[keyIndex];
			if (source[key] !== target[key]) return false;
		}
		return true;
	}

// source/objects/mapAsync.js
/**
	* Asynchronously iterates through the calling object and creates an object with the results of the iteratee on every element in the calling object.
	*
	* @function mapAsyncObject
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, array of keys, and additionalArg.
	* @param {Object|Function} [results = {}] - Object that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Object|Function|undefined} - An object of the same calling object's type.
	*
	* @example
	* import { mapAsyncObject, assert } from 'Acid';
	* assert(await mapAsyncObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, b: undefined, c: 3});
	*
	* @example
	* import { mapAsyncObject, assert } from 'Acid';
	* async function copyItem(item) {
	* 	return item;
	* }
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = await mapAsyncObject(source, copyItem);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*
	* @example
	* import { map, assert } from 'Acid';
	* async function addBase(item, key, results, source, count, keyList, offset) {
	* 	return item + this.base + offset;
	* }
	* assert(await map({a: 1}, addBase, {}, {base: 10}, 5), {a: 16});
	*/
	async function mapAsyncObject(source, iteratee, results = {}, thisCall, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		const propertyCount = objectKeys.length;
		if (hasValue(thisCall)) for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, await iteratee.call(thisCall, source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
		else for (let index = 0; index < propertyCount; index++) {
			const key = objectKeys[index];
			assignOwnProperty(results, key, await iteratee(source[key], key, results, source, propertyCount, objectKeys, additionalArg));
		}
		return results;
	}

// source/objects/mapKeys.js
/**
	* Returns a new object where each key is transformed by the iteratee.
	*
	* @function mapKeys
	* @category object
	* @type {Function}
	* @param {Object} source - Source object.
	* @param {Function} iteratee - Receives (value, key, source) and returns the new key.
	* @returns {Object} - New object with transformed keys.
	*
	* @example
	* import { mapKeys, assert } from 'Acid';
	* assert(mapKeys({a: 1}, (value, key) => key.toUpperCase()), {A: 1});
	*
	* @example
	* import { mapKeys, assert } from 'Acid';
	* function keepKey(value, key) {
	* 	return key;
	* }
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = mapKeys(source, keepKey);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function mapKeys(source, iteratee) {
		const result = {};
		const sourceKeys = keys(source);
		const sourceKeyCount = sourceKeys.length;
		for (let index = 0; index < sourceKeyCount; index++) {
			const key = sourceKeys[index];
			const value = source[key];
			assignOwnProperty(result, iteratee(value, key, source), value);
		}
		return result;
	}

// source/objects/mapValues.js
/**
	* Returns a new object where each value is transformed by the iteratee. Keys are preserved.
	*
	* @function mapValues
	* @category object
	* @type {Function}
	* @param {Object} source - Source object.
	* @param {Function} iteratee - Receives (value, key, source) and returns the new value.
	* @returns {Object} - New object with transformed values.
	*
	* @example
	* import { mapValues, assert } from 'Acid';
	* assert(mapValues({a: 1, b: 2}, (value) => value * 10), {a: 10, b: 20});
	*
	* @example
	* import { mapValues, returnValue, assert } from 'Acid';
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = mapValues(source, returnValue);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function mapValues(source, iteratee) {
		const result = {};
		const sourceKeys = keys(source);
		const sourceKeyCount = sourceKeys.length;
		for (let index = 0; index < sourceKeyCount; index++) {
			const key = sourceKeys[index];
			assignOwnProperty(result, key, iteratee(source[key], key, source));
		}
		return result;
	}

// source/objects/omit.js
	function omitListedKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
		return !additionalArg.has(key);
	}
	function omitPatternKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
		return !additionalArg.test(key);
	}
	function omitExactKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
		return key !== additionalArg;
	}
	function omitRejectedKey(item, key, results, source, propertyCount, objectKeys, additionalArg) {
		return !additionalArg(item, key);
	}
	/**
	* Returns a clone of the given object without the given properties.
	*
	* @function omit
	* @category object
	* @type {Function}
	* @param {Object} source - Object from which keys are extracted.
	* @param {Array|RegExp|String|Number|Function} blacklist - Keys to omit (an array matches whole keys), a RegExp tested against each key, a single key, or a predicate.
	* @returns {Object|undefined} - A new object with the removed.
	*
	* @example
	* import { omit, assert } from 'Acid';
	* assert(omit({a:1, b:2}, ['a']), {b:2});
	* assert(omit({a:1, b:2}, 'a'), {b:2});
	* assert(omit({1:'test', b:2}, 1), {b:2});
	* assert(omit({a: 1, ab: 2}, ['a']), {ab: 2});
	* assert(omit({'a.b': 1, axb: 2}, ['a.b']), {axb: 2});
	* assert(omit({1: 'x', 10: 'y'}, [1]), {10: 'y'});
	*/
	function omit(source, blacklist) {
		if (!source) return {};
		if (isArray(blacklist)) {
			const blacklistKeys = new Set(mapArray(blacklist, String));
			return filterObject(source, omitListedKey, {}, blacklistKeys);
		}
		if (isRegex(blacklist)) return filterObject(source, omitPatternKey, {}, blacklist);
		if (isString(blacklist)) return filterObject(source, omitExactKey, {}, blacklist);
		if (isNumber(blacklist)) return filterObject(source, omitExactKey, {}, blacklist.toString());
		if (isFunction(blacklist)) return filterObject(source, omitRejectedKey, {}, blacklist);
		return { ...source };
	}

// source/objects/pick.js
/**
	* Returns a clone of the source object with the plucked properties. A whitelisted key the source does not have is left out.
	*
	* @function pick
	* @type {Function}
	* @category object
	* @param {Object} source - Object to be cloned.
	* @param {Array} whitelist - Array of property names used to determine what values to pluck.
	* @param {Object} [target = {}] - Object to be populated with plucked values.
	* @returns {Object|undefined} - A new object with plucked properties.
	*
	* @example
	* import { pick, assert } from 'Acid';
	* assert(pick({a:1, b:2, c:3}, ['a','b']), {a:1, b:2});
	*
	* @example
	* import { pick, assert } from 'Acid';
	* assert(pick({a: 1}, ['b']), {});
	* assert(pick({a: undefined}, ['a']), {a: undefined});
	*
	* @example
	* import { pick, assert } from 'Acid';
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = pick(source, ['__proto__', 'a']);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function pick(source, whitelist, target = {}) {
		if (!source) return;
		if (!whitelist) return target;
		const sourceObject = Object(source);
		const propertyCount = whitelist.length;
		for (let index = 0; index < propertyCount; index++) {
			const propertyName = whitelist[index];
			if (propertyName in sourceObject) assignOwnProperty(target, propertyName, source[propertyName]);
		}
		return target;
	}

// source/objects/size.js
/**
	* Returns the amount of keys on an object or if the length or size property of an object is present it will return it else it will default to returning the amount of keys on an object.
	*
	* @function objectSize
	* @category object
	* @param {Object} source - The source object.
	* @returns {Number|undefined} - The amount of keys.
	*
	* @example
	* import { objectSize, assert } from 'Acid';
	* assert(objectSize({ 0: 'a', 1: 'b', 2: 'c' }), 3);
	*
	* @example
	* import { objectSize, assert } from 'Acid';
	* assert(objectSize(new Map([[1, 1], [2, 2]])), 2);
	* assert(objectSize(new Set([1, 2, 3])), 3);
	*/
	function objectSize(source) {
		if (!source) return;
		if (isPlainObject(source)) return keys(source).length;
		const objectLengthProperty = source.length;
		if (hasValue(objectLengthProperty)) return objectLengthProperty;
		const objectSizeProperty = source.size;
		if (hasValue(objectSizeProperty)) return objectSizeProperty;
		return keys(source).length;
	}

// source/objects/zip.js
/**
	* Creates an object from two arrays, one of property identifiers and one of corresponding values.
	*
	* @function zipObject
	* @type {Function}
	* @category object
	* @param {Array} properties - The property identifiers.
	* @param {Array} values - The property values.
	* @returns {Object} - Returns the new object.
	*
	* @example
	* import { zipObject, assert } from 'Acid';
	* assert(zipObject(['a', 'b'], [1, 2]), { a: 1, b: 2 });
	*
	* @example
	* import { zipObject, assert } from 'Acid';
	* const result = zipObject(['__proto__', 'a'], [{polluted: true}, 1]);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function zipObject(properties, values) {
		const source = {};
		const propertyCount = properties?.length ?? 0;
		for (let index = 0; index < propertyCount; index++) assignOwnProperty(source, properties[index], values[index]);
		return source;
	}
	/**
	* Takes an array of grouped elements and creates an array regrouping the elements to their pre-zip object configuration.
	*
	* @function unZipObject
	* @type {Function}
	* @category object
	* @param {Object} object - The object to process.
	* @returns {Array} - Returns two arrays one of keys and the other of values inside a single array.
	*
	* @example
	* import { unZipObject, assert } from 'Acid';
	* assert(unZipObject({ a: 1, b: 2 }), [['a', 'b'], [1, 2]]);
	*/
	function unZipObject(object) {
		const objectKeys = keys(object) ?? [];
		const keyCount = objectKeys.length;
		const objectValues = [];
		for (let index = 0; index < keyCount; index++) objectValues.push(object[objectKeys[index]]);
		return [objectKeys, objectValues];
	}

// source/regexps/escapeRegex.js
	const escapeRegexRegex = /[\\^$.*+?()[\]{}|/]/g;
	/**
	* Returns a regex-safe version of a string with special characters escaped.
	* Only regex syntax characters and `/` are escaped, so the result is also valid under the `u` flag.
	*
	* @function escapeRegex
	* @category regex
	* @type {Function}
	* @param {String} source - String to make regex-safe.
	* @returns {String} - Regex-safe version of the string.
	*
	* @example
	* import { escapeRegex, assert } from 'Acid';
	* assert(escapeRegex('.+'), '\\.\\+');
	*
	* @example
	* import { escapeRegex, assert } from 'Acid';
	* assert(new RegExp(escapeRegex('a, b#c-d (x)'), 'u').test('a, b#c-d (x)'), true);
	*/
	function escapeRegex(source) {
		return source.replaceAll(escapeRegexRegex, "\\$&");
	}

// source/regexps/arrayToRegex.js
/**
	* Convert array of strings to regex.
	*
	* @function arrayToRegex
	* @category regex
	* @type {Function}
	* @param {Object} source - Array of strings.
	* @param {Boolean} [makeSafe] - Escape each entry before joining.
	* @returns {Object} - Returns a regex safe version of the string.
	*
	* @example
	* import { arrayToRegex, assert } from 'Acid';
	* assert(String(arrayToRegex(['a','b'])), String(/a|b/));
	*/
	function arrayToRegex(source, makeSafe) {
		if (makeSafe) return arrayToRegex(mapArray(source, escapeRegex));
		return RegExp(source.join("|"));
	}

// source/regexps/characterSetTest.js
	const CHARACTER_SET_TESTS = /* @__PURE__ */ new Map([
		["numeric", /[0-9]/],
		["alphabetic", /[A-Za-z]/],
		["alphanumeric", /[A-Za-z0-9]/]
	]);
	/**
	* The one-character test for a named set: numeric, alphabetic, or alphanumeric.
	* An unknown name returns null.
	*
	* @function characterSetTest
	* @category regex
	* @param {String} characterSet - The set's name.
	* @returns {RegExp|null} - The test, or null when the name is unknown.
	*
	* @example
	* import { characterSetTest, assert } from 'Acid';
	* assert(characterSetTest('numeric').test('5'), true);
	* assert(characterSetTest('numeric').test('a'), false);
	* assert(characterSetTest('alphabetic').test('Z'), true);
	* assert(characterSetTest('alphabetic').test('4'), false);
	* assert(characterSetTest('alphanumeric').test('9'), true);
	* assert(characterSetTest('other'), null);
	*/
	function characterSetTest(characterSet) {
		return CHARACTER_SET_TESTS.get(characterSet) ?? null;
	}

// source/internal/spaceWords.js
	const capitalRunPattern = /([A-Z]+)/g;
	const separatorPattern = /[ _-]+/g;
	function spaceWords(source) {
		return source.replace(capitalRunPattern, " $1").replace(separatorPattern, " ").trim();
	}

// source/strings/camelCase.js
/**
	* Converts a string into Camel case format. Words split the same way as lowerCase and kebabCase, camel humps included.
	*
	* @function camelCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into Camel case.
	* @returns {String} - Converted string in Camel case.
	*
	* @example
	* import { camelCase, assert } from 'Acid';
	* assert(camelCase('camel case'), 'camelCase');
	*
	* @example
	* import { camelCase, assert } from 'Acid';
	* assert(camelCase('  hello_world-FOO '), 'helloWorldFoo');
	* assert(camelCase(''), '');
	* assert(camelCase('-lead'), 'lead');
	*
	* @example
	* import { camelCase, assert } from 'Acid';
	* assert(camelCase('helloWorld'), 'helloWorld');
	* assert(camelCase('HelloWorld'), 'helloWorld');
	* assert(camelCase('XMLHttp request'), 'xmlhttpRequest');
	*/
	function camelCase(source) {
		const words = spaceWords(source).split(" ");
		const wordCount = words.length;
		let result = words[0].toLowerCase();
		for (let wordIndex = 1; wordIndex < wordCount; wordIndex++) {
			const word = words[wordIndex];
			result += word[0].toUpperCase() + word.slice(1).toLowerCase();
		}
		return result;
	}

// source/strings/lowerCase.js
/**
	* Converts a string into single space separated words in lowerCase.
	*
	* @function lowerCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into lower case.
	* @returns {String} - Converted string in lower case.
	*
	* @example
	* import { lowerCase, assert } from 'Acid';
	* assert(lowerCase('lower-CASE'), 'lower case');
	*
	* @example
	* import { lowerCase, assert } from 'Acid';
	* assert(lowerCase('Hello World_fooBar-baz'), 'hello world foo bar baz');
	*/
	function lowerCase(source) {
		return spaceWords(source).toLowerCase();
	}

// source/strings/kebabCase.js
	const spacePattern$1 = /[ ]+/g;
	/**
	* Converts a string into single space separated words in Kebab case.
	*
	* @function kebabCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into Kebab case.
	* @returns {String} - Converted string in Kebab case.
	*
	* @example
	* import { kebabCase, assert } from 'Acid';
	* assert(kebabCase('kebab case'), 'kebab-case');
	*
	* @example
	* import { kebabCase, assert } from 'Acid';
	* assert(kebabCase('Hello World_fooBar-baz'), 'hello-world-foo-bar-baz');
	* assert(kebabCase('XMLHttp request'), 'xmlhttp-request');
	*/
	function kebabCase(source) {
		return lowerCase(source).replaceAll(spacePattern$1, "-");
	}

// source/strings/range.js
/**
	* Inserts text into a string at a given position.
	*
	* @function insertInRange
	* @category string
	* @type {Function}
	* @param {String} string - String to insert the text into.
	* @param {Number} index - Point of insertion.
	* @param {String} text - The string to be inserted.
	* @returns {String} - The string with the text inserted at the given point.
	*
	* @example
	* import { insertInRange, assert } from 'Acid';
	* assert(insertInRange('A from Lucy.', 1, ' tab'), 'A tab from Lucy.');
	*/
	function insertInRange(string, index, text) {
		return string.slice(0, index) + text + string.slice(index);
	}
	/**
	* Plucks a letter using the index starting from the right.
	*
	* @function rightString
	* @category string
	* @type {Function}
	* @param {String} string - String to extract the letter from.
	* @param {Number} [index=1] - The starting position.
	* @returns {String} - A letter at the given index.
	*
	* @example
	* import { rightString, assert } from 'Acid';
	* assert(rightString('rightString'), 'g');
	* assert(rightString('rightString', 2), 'n');
	*/
	function rightString(string, index = 1) {
		return string.at(-index);
	}
	/**
	* Splits up a string into chunks.
	*
	* @function chunkString
	* @category string
	* @type {Function}
	* @param {String} string - String to chunked.
	* @param {Number} [size] - The max string length per chunk, in UTF-16 code units. Truncated; below 1, NaN or missing counts as 1.
	* @returns {Array} - An array with strings that are <= size parameter. An empty string returns [].
	*
	* @example
	* import { chunkString, assert } from 'Acid';
	* assert(chunkString('chunk', 2), ['ch', 'un', 'k']);
	*
	* @example
	* import { chunkString, assert } from 'Acid';
	* assert(chunkString('', 2), []);
	* assert(chunkString('abc'), ['a', 'b', 'c']);
	* assert(chunkString('abc', 0), ['a', 'b', 'c']);
	* assert(chunkString('a\nbc', 2), ['a\n', 'bc']);
	*/
	function chunkString(string, size) {
		const unitsPerChunk = chunkSize(size);
		const stringLength = string.length;
		const chunks = [];
		for (let index = 0; index < stringLength; index += unitsPerChunk) chunks.push(string.slice(index, index + unitsPerChunk));
		return chunks;
	}
	/**
	* Truncates everything before the index starting from the right.
	*
	* @function initialString
	* @category string
	* @type {Function}
	* @param {String} string - String to extract the initial letters from.
	* @param {Number} [index=1] - Starting point from the right.
	* @returns {String} - A string with the characters before the index starting from the right.
	*
	* @example
	* import { initialString, assert } from 'Acid';
	* assert(initialString('initialString', 2), 'initialStri');
	*
	* @example
	* import { initialString, assert } from 'Acid';
	* assert(initialString('abc', 0), 'abc');
	* assert(initialString('abc', 5), '');
	*/
	function initialString(string, index = 1) {
		return string.slice(0, Math.max(string.length - index, 0));
	}
	/**
	* Truncates everything after a index.
	*
	* @function restString
	* @category string
	* @type {Function}
	* @param {String} string - String to extract the rest of the letters from.
	* @param {Number} [index=1] - Starting point.
	* @returns {String} - A string without the characters up-to to the index.
	*
	* @example
	* import { restString, assert } from 'Acid';
	* assert(restString('restString', 2), 'stString');
	*/
	function restString(string, index = 1) {
		return string.substring(index);
	}

// source/strings/typography.js
	const getWords = /\w+/g;
	/**
	* Returns the first letter capitalized.
	*
	* @function upperFirstLetter
	* @type {Function}
	* @category string
	* @param {String} string - String to extract first letter from.
	* @returns {String} - An upper case letter.
	*
	* @example
	* import { upperFirstLetter, assert } from 'Acid';
	* assert(upperFirstLetter('upper'), 'U');
	* assert(upperFirstLetter(''), '');
	* assert(upperFirstLetter(null), '');
	* assert(upperFirstLetter(1), '');
	*/
	function upperFirstLetter(string) {
		if (!isString(string)) return "";
		return string[0]?.toUpperCase() ?? "";
	}
	/**
	* Capitalizes the first letter.
	*
	* @function upperFirst
	* @type {Function}
	* @category string
	* @param {String} string - String to be mutated.
	* @returns {String} - String with first letter capitalized.
	*
	* @example
	* import { upperFirst, assert } from 'Acid';
	* assert(upperFirst('upper'), 'Upper');
	* assert(upperFirst(''), '');
	* assert(upperFirst(null), '');
	* assert(upperFirst(1), '');
	*/
	function upperFirst(string) {
		if (!isString(string)) return "";
		return upperFirstLetter(string) + restString(string);
	}
	/**
	* Capitalize first letter and lower case the rest.
	*
	* @function upperFirstOnly
	* @type {Function}
	* @category string
	* @param {String} string - String to be mutated.
	* @returns {String} - String with first letter capitalized.
	*
	* @example
	* import { upperFirstOnly, assert } from 'Acid';
	* assert(upperFirstOnly('upper'), 'Upper');
	* assert(upperFirstOnly(''), '');
	* assert(upperFirstOnly(null), '');
	* assert(upperFirstOnly(1), '');
	*/
	function upperFirstOnly(string) {
		if (!isString(string)) return "";
		return upperFirstLetter(string) + restString(string).toLowerCase();
	}
	/**
	* Capitalize all first letters.
	*
	* @function upperFirstAll
	* @type {Function}
	* @category string
	* @param {String} string - String to be mutated.
	* @returns {String} - String with all first letters capitalized.
	*
	* @example
	* import { upperFirstAll, assert } from 'Acid';
	* assert(upperFirstAll('uPPer'), 'UPPer');
	* assert(upperFirstAll(''), '');
	* assert(upperFirstAll(null), '');
	* assert(upperFirstAll(1), '');
	*/
	function upperFirstAll(string) {
		if (!isString(string)) return "";
		return string.replaceAll(getWords, upperFirst);
	}
	/**
	* Capitalize all first letters and lower case the rest.
	*
	* @function upperFirstOnlyAll
	* @type {Function}
	* @category string
	* @param {String} string - String to be mutated.
	* @returns {String} - String with all first letters capitalized.
	*
	* @example
	* import { upperFirstOnlyAll, assert } from 'Acid';
	* assert(upperFirstOnlyAll('this is'), 'This Is');
	* assert(upperFirstOnlyAll(''), '');
	* assert(upperFirstOnlyAll(null), '');
	* assert(upperFirstOnlyAll(1), '');
	*/
	function upperFirstOnlyAll(string) {
		if (!isString(string)) return "";
		return string.replaceAll(getWords, upperFirstOnly);
	}

// source/strings/pascalCase.js
/**
	* Converts a string into Pascal case format: camelCase with the first letter upper-cased.
	*
	* @function pascalCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into Pascal case.
	* @returns {String} - Converted string in Pascal case.
	*
	* @example
	* import { pascalCase, assert } from 'Acid';
	* assert(pascalCase('hello world'), 'HelloWorld');
	* assert(pascalCase('helloWorld'), 'HelloWorld');
	* assert(pascalCase('  hello_world-FOO '), 'HelloWorldFoo');
	* assert(pascalCase(''), '');
	*/
	function pascalCase(source) {
		return upperFirst(camelCase(source));
	}

// source/strings/snakeCase.js
	const spacePattern = /[ ]+/g;
	/**
	* Converts a string into single space separated words in snake case.
	*
	* @function snakeCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into snake case.
	* @returns {String} - Converted string in Snake case.
	*
	* @example
	* import { snakeCase, assert } from 'Acid';
	* assert(snakeCase('snake case'), 'snake_case');
	*
	* @example
	* import { snakeCase, assert } from 'Acid';
	* assert(snakeCase('Hello World_fooBar-baz'), 'hello_world_foo_bar_baz');
	*/
	function snakeCase(source) {
		return lowerCase(source).replaceAll(spacePattern, "_");
	}

// source/strings/upperCase.js
/**
	* Converts a string into single space separated words in uppercase.
	*
	* @function upperCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into upper case.
	* @returns {String} - Converted string in upper case.
	*
	* @example
	* import { upperCase, assert } from 'Acid';
	* assert(upperCase('upper-case'), 'UPPER CASE');
	* assert(upperCase('upper_case'), 'UPPER CASE');
	*
	* @example
	* import { upperCase, assert } from 'Acid';
	* assert(upperCase('Hello World_fooBar-baz'), 'HELLO WORLD FOO BAR BAZ');
	*/
	function upperCase(source) {
		return spaceWords(source).toUpperCase();
	}

// source/strings/isNonEmptyString.js
/**
	* True when `source` is a string whose trimmed length is greater than 0.
	*
	* @function isNonEmptyString
	* @category string
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True for a string that still has characters after trim.
	*
	* @example
	* import { isNonEmptyString, assert } from 'Acid';
	* assert(isNonEmptyString('a'), true);
	* assert(isNonEmptyString(' a '), true);
	* assert(isNonEmptyString(''), false);
	* assert(isNonEmptyString(' '), false);
	* assert(isNonEmptyString(' \n '), false);
	* assert(isNonEmptyString(null), false);
	* assert(isNonEmptyString(1), false);
	* assert(isNonEmptyString(new String('a')), false);
	*/
	function isNonEmptyString(source) {
		return isString(source) && source.trim().length > 0;
	}

// source/strings/isStringEmpty.js
/**
	* True when `source` is a string whose trimmed value is empty.
	*
	* @function isStringEmpty
	* @category string
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True for '' or a whitespace-only string.
	*
	* @example
	* import { isStringEmpty, assert } from 'Acid';
	* assert(isStringEmpty(''), true);
	* assert(isStringEmpty(' '), true);
	* assert(isStringEmpty(' \n '), true);
	* assert(isStringEmpty('a'), false);
	* assert(isStringEmpty(null), false);
	* assert(isStringEmpty(1), false);
	*/
	function isStringEmpty(source) {
		return isString(source) && source.trim() === "";
	}

// source/strings/randomString.js
	const defaultAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
	/**
	* Generates a non-cryptographic random string. Do not use for security-sensitive identifiers.
	*
	* @function randomString
	* @category string
	* @type {Function}
	* @param {Number} stringLength - Length of the string to generate.
	* @param {String} [alphabet] - Optional alphabet to draw characters from. Defaults to alphanumerics.
	* @returns {String} - Random string of the given length.
	*
	* @example
	* import { randomString, assert } from 'Acid';
	* assert(randomString(8).length, 8);
	*/
	function randomString(stringLength, alphabet = defaultAlphabet) {
		const max = alphabet.length;
		let result = "";
		for (let index = 0; index < stringLength; index++) result += alphabet[Math.floor(Math.random() * max)];
		return result;
	}

// source/strings/replace.js
/**
	* Replaces all occurrences of strings in an array with a value.
	*
	* @function replaceList
	* @category string
	* @type {Function}
	* @param {String} string - String to be replaced.
	* @param {Array} words - Strings to replace.
	* @param {String} value - The match replacement.
	* @returns {String} - The string with the replacement.
	*
	* @example
	* import { replaceList, assert } from 'Acid';
	* assert(replaceList('user name was user.', ['user'], 'this'), 'this name was this.');
	*
	* @example
	* import { replaceList, assert } from 'Acid';
	* assert(replaceList('catx xdog', ['cat', 'dog'], 'X'), 'catx xdog');
	* assert(replaceList('axb a.b', ['a.b'], 'X'), 'axb X');
	*/
	function replaceList(string, words, value) {
		const alternation = words.map(escapeRegex).join("|");
		return string.replace(new RegExp(`\\b(?:${alternation})\\b`, "gi"), value);
	}

// source/strings/sanitize.js
	const rawURLDecodeRegex = /%(?![\da-f]{2})/gi;
	const andRegex = /&/g;
	const lessThanRegex = /</g;
	const moreThanRegex = />/g;
	const doubleQuoteRegex = /"/g;
	const singleQuoteRegex = /'/g;
	const htmlEntityRegex = /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi;
	const namedHtmlEntities = /* @__PURE__ */ new Map([
		["amp", "&"],
		["lt", "<"],
		["gt", ">"],
		["quot", "\""]
	]);
	const MAX_CODE_POINT = 1114111;
	/**
	* Raw URL decoder.
	*
	* @function rawURLDecode
	* @category string
	* @type {Function}
	* @param {String} string - String to be replaced.
	* @returns {String} - The decoded string, or the input unchanged when it holds a malformed UTF-8 sequence.
	*
	* @example
	* import { rawURLDecode, assert } from 'Acid';
	* assert(rawURLDecode('Lucy%20saw%20diamonds%20in%20the%20sky.'), 'Lucy saw diamonds in the sky.');
	*
	* @example
	* import { rawURLDecode, sanitize, assert } from 'Acid';
	* assert(rawURLDecode('%E0%A4%A'), '%E0%A4%A');
	* assert(sanitize('%E0%A4%A<'), '%E0%A4%A&lt;');
	*/
	function rawURLDecode(string) {
		const escaped = string.replaceAll(rawURLDecodeRegex, "%25");
		try {
			return decodeURIComponent(escaped);
		} catch {
			return string;
		}
	}
	/**
	* Replaced sensitive characters with their matching html entity.
	*
	* @function htmlEntities
	* @category string
	* @type {Function}
	* @param {String} string - String to be replaced.
	* @returns {String} - Replaced string.
	*
	* @example
	* import { htmlEntities, assert } from 'Acid';
	* assert(htmlEntities(`<script>console.log('Lucy & diamonds.')<\/script>`), `&lt;script&gt;console.log(&#39;Lucy &amp; diamonds.&#39;)&lt;/script&gt;`);
	*
	* @example
	* import { htmlEntities, assert } from 'Acid';
	* assert(htmlEntities("' onmouseover='x"), '&#39; onmouseover=&#39;x');
	*/
	function htmlEntities(string) {
		return string.replaceAll(andRegex, "&amp;").replaceAll(lessThanRegex, "&lt;").replaceAll(moreThanRegex, "&gt;").replaceAll(doubleQuoteRegex, "&quot;").replaceAll(singleQuoteRegex, "&#39;");
	}
	function decodeCodePoint(entity, codePoint) {
		if (codePoint <= MAX_CODE_POINT) return String.fromCodePoint(codePoint);
		return entity;
	}
	function decodeHtmlEntity(entity, decimal, hex, entityName) {
		if (decimal) return decodeCodePoint(entity, Number.parseInt(decimal, 10));
		if (hex) return decodeCodePoint(entity, Number.parseInt(hex, 16));
		return namedHtmlEntities.get(entityName) ?? entity;
	}
	/**
	* Decodes the entities htmlEntities writes (`&amp;` `&lt;` `&gt;` `&quot;` `&#39;`) plus any decimal or hex numeric reference. One left-to-right pass never re-reads its own output, so `&amp;` is effectively decoded last: `&amp;lt;` becomes `&lt;`, not `<`. Unknown names and code points past U+10FFFF stay as written.
	*
	* @function decodeHtmlEntities
	* @category string
	* @type {Function}
	* @param {String} string - String to be decoded.
	* @returns {String} - Decoded string.
	*
	* @example
	* import { decodeHtmlEntities, htmlEntities, assert } from 'Acid';
	* assert(decodeHtmlEntities('&lt;b&gt; &quot;hi&quot; &#39;x&#x27; &#65;&#x42;'), `<b> "hi" 'x' AB`);
	* assert(decodeHtmlEntities('&amp;lt;'), '&lt;');
	* assert(decodeHtmlEntities('&nope; &#x110000; & alone'), '&nope; &#x110000; & alone');
	* const source = `<a href="x">Tom & 'Jerry'</a>`;
	* assert(decodeHtmlEntities(htmlEntities(source)), source);
	*/
	function decodeHtmlEntities(string) {
		return string.replaceAll(htmlEntityRegex, decodeHtmlEntity);
	}
	/**
	* Executes rawURLDecode followd by htmlEntities methods on a string.
	*
	* @function sanitize
	* @category string
	* @type {Function}
	* @param {String} string - String to be replaced.
	* @returns {String} - Replaced string.
	*
	* @example
	* import { sanitize, assert } from 'Acid';
	* assert(sanitize(`<script>console.log('Lucy%20&%20diamonds.')<\/script>`),`&lt;script&gt;console.log(&#39;Lucy &amp; diamonds.&#39;)&lt;/script&gt;`);
	*/
	function sanitize(string) {
		return htmlEntities(rawURLDecode(string));
	}

// source/strings/slugify.js
	const diacriticsRegex = /[̀-ͯ]/g;
	const nonAlnumRegex = /[^a-z0-9]+/g;
	const trimDashRegex = /^-+|-+$/g;
	/**
	* Converts a string into a URL-safe slug. Lowercases, strips diacritics,
	* replaces non-alphanumeric runs with a separator, and trims leading/trailing separators.
	*
	* @function slugify
	* @category string
	* @type {Function}
	* @param {String} source - String to slugify.
	* @param {String} [separator='-'] - Replacement for non-alphanumeric runs.
	* @returns {String} - Slugified string.
	*
	* @example
	* import { slugify, assert } from 'Acid';
	* assert(slugify('Héllo World!'), 'hello-world');
	*
	* @example
	* import { slugify, assert } from 'Acid';
	* assert(slugify('Hello World', '.'), 'hello.world');
	* assert(slugify('..Hello World..', '.'), 'hello.world');
	* assert(slugify('a b', '+'), 'a+b');
	*/
	function slugify(source, separator = "-") {
		const replaced = source.normalize("NFKD").replaceAll(diacriticsRegex, "").toLowerCase().replaceAll(nonAlnumRegex, separator);
		if (separator === "-") return replaced.replaceAll(trimDashRegex, "");
		const escaped = escapeRegex(separator);
		return replaced.replaceAll(new RegExp(`^${escaped}+|${escaped}+$`, "g"), "");
	}

// source/strings/tokenize.js
	const tokenizeRegEx = /\S+/g;
	const wordsRegEx = /\w+/g;
	/**
	* Break string by non-white space characters matches.
	*
	* @function tokenize
	* @type {Function}
	* @category string
	* @param {String} string - String to be broken up.
	* @returns {Array} - Array of words without white space characters.
	*
	* @example
	* import { tokenize, assert } from 'Acid';
	* assert(tokenize('I am Acid!'), ['I', 'am', 'Acid!']);
	*/
	function tokenize(string) {
		return string.match(tokenizeRegEx) || [];
	}
	/**
	* Break string into word matches.
	*
	* @function words
	* @type {Function}
	* @category string
	* @param {String} string - String to be broken up.
	* @returns {Array} - Array of words with word characters only.
	*
	* @example
	* import { words, assert } from 'Acid';
	* assert(words('I am Acid!'), ["I", "am", "Acid"]);
	*/
	function words(string) {
		return string.match(wordsRegEx) || [];
	}

// source/strings/truncate.js
	function truncateDown(string, maxLength, stringLength) {
		const hardCut = stringLength - maxLength;
		if (hardCut >= stringLength) return string.trim();
		const spaceIndex = string.lastIndexOf(" ", hardCut);
		return string.slice(0, spaceIndex === -1 ? hardCut : spaceIndex).trim();
	}
	function truncateUp(string, maxLength) {
		if (maxLength <= 0) return string.trim();
		const spaceIndex = string.indexOf(" ", maxLength);
		return string.slice(spaceIndex === -1 ? maxLength : spaceIndex).trim();
	}
	/**
	* Drops at least maxLength characters from the end of the string, then backs up to the previous space so no word is cut, and trims the result. With no space before that point it cuts exactly there. A string no longer than maxLength is returned unchanged.
	*
	* @function truncate
	* @type {Function}
	* @category string
	* @param {String} string - String to be truncated.
	* @param {Number} maxLength - The minimum number of characters to drop from the end before backing up to a word boundary.
	* @returns {String} - The truncated string.
	*
	* @example
	* import { truncate, assert } from 'Acid';
	* assert(truncate('Where is Lucy?', 2), 'Where is');
	* assert(truncate('abcdef', 2), 'abcd');
	* assert(truncate(' a b ', 0), 'a b');
	*/
	function truncate(string, maxLength) {
		const stringLength = string.length;
		return stringLength > maxLength ? truncateDown(string, maxLength, stringLength) : string;
	}
	/**
	* Drops at least maxLength characters from the start of the string, then moves forward to the next space so no word is cut, and trims the result. With no space after that point it cuts exactly there. A string no longer than maxLength is returned unchanged.
	*
	* @function truncateRight
	* @type {Function}
	* @category string
	* @param {String} string - String to be truncated.
	* @param {Number} maxLength - The minimum number of characters to drop from the start before moving forward to a word boundary.
	* @returns {String} - The truncated string.
	*
	* @example
	* import { truncateRight, assert } from 'Acid';
	* assert(truncateRight('Where is Lucy?', 6), 'Lucy?');
	* assert(truncateRight('abcdef', 2), 'cdef');
	* assert(truncateRight(' a b ', 0), 'a b');
	*/
	function truncateRight(string, maxLength) {
		return string.length > maxLength ? truncateUp(string, maxLength) : string;
	}

// source/types/cloneType.js
	function emptyFunction() {}
	async function emptyAsyncFunction() {}
	function* emptyGeneratorFunction() {}
	async function* emptyAsyncGeneratorFunction() {}
	const emptyByConstructor = /* @__PURE__ */ new Map([
		[emptyFunction.constructor, emptyFunction],
		[emptyAsyncFunction.constructor, emptyAsyncFunction],
		[emptyGeneratorFunction.constructor, emptyGeneratorFunction],
		[emptyAsyncGeneratorFunction.constructor, emptyAsyncGeneratorFunction]
	]);
	/**
	* Returns a new empty object of the same type.
	* A function source returns a shared empty function of the same kind (sync, async, generator or async generator).
	*
	* @function cloneType
	* @category type
	* @param {*} source - Object to be checked.
	* @param {Array} [args] - Constructor arguments: unused for a function source; a Buffer source takes its length.
	* @returns {*} - The empty value of the same type.
	*
	* @example
	* import { cloneType, assert } from 'Acid';
	* assert(cloneType([1]), []);
	*
	* @example
	* import { cloneType, assert } from 'Acid';
	* assert(cloneType(function payload() {}).name, 'emptyFunction');
	* assert(cloneType(async () => {}).name, 'emptyAsyncFunction');
	* assert(cloneType(function* () {}).name, 'emptyGeneratorFunction');
	* assert(cloneType(async function* () {}).name, 'emptyAsyncGeneratorFunction');
	* assert(cloneType(Function.prototype).name, 'emptyFunction');
	* assert(cloneType(Buffer.from('ab')).length, 0);
	* assert(cloneType(Buffer.from('ab'), [3]).length, 3);
	*/
	function cloneType(source, args = []) {
		const sourceType = getType(source);
		const emptyCallable = emptyByConstructor.get(sourceType);
		if (emptyCallable || isFunction(source)) return emptyCallable ?? emptyFunction;
		if (isBuffer(source)) return sourceType.alloc(args[0] ?? 0);
		return construct(sourceType, args);
	}

// source/types/getChild.js
/**
	* Returns the immediate child class (subclass) name list for an object's constructor by inspecting its prototype.
	* For primitives or values without a constructor, returns null. Useful as a structural inverse of getParent.
	*
	* @function getChild
	* @category type
	* @param {*} source - Object to retrieve child constructor info from.
	* @returns {Function|null} - Returns the constructor function (the "child" type) or null when none exists.
	*
	* @example
	* import { getChild, assert } from 'Acid';
	* class Parent {}
	* class Child extends Parent {}
	* const child = new Child();
	* assert(getChild(child), Child);
	*/
	function getChild(source) {
		if (noValue(source)) return null;
		return source.constructor ?? null;
	}

// source/types/getParent.js
/**
	* Returns the parent prototype of the given object's prototype chain.
	*
	* @function getParent
	* @category type
	* @param {*} source - Object to retrieve the parent prototype from.
	* @returns {*} - Returns the parent prototype or null when none exists.
	*
	* @example
	* import { getParent, assert } from 'Acid';
	* class Parent {}
	* class Child extends Parent {}
	* assert(getParent(Child.prototype), Parent.prototype);
	*/
	function getParent(source) {
		if (noValue(source)) return null;
		return Object.getPrototypeOf(source);
	}

// source/types/isArguments.js
/**
	* Checks if the value is an Arguments object.
	*
	* @function isArguments
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isArguments, assert } from 'Acid';
	* assert(isArguments((function() { return arguments;})()), true);
	* assert(isArguments([]), false);
	* assert(isArguments('[object Arguments]'), false);
	* assert(isArguments({ toString() { return '[object Arguments]'; } }), false);
	*/
	const objectToString = Object.prototype.toString;
	const objectArguments = "[object Arguments]";
	function isArguments(source) {
		return hasValue(source) ? objectToString.call(source) === objectArguments : false;
	}

// source/types/isArrayLike.js
	const canonicalIndexRegex = /^(?:0|[1-9]\d*)$/;
	/**
	* Checks if an object has a .length property that's greater than or equal to 0 & is not a function. If strict is enabled it will check to see if there is an item returned in range of the number returned bu the length property.
	*
	* @function isArrayLike
	* @category type
	* @param {*} source - Object to be checked.
	* @param {*} strictFlag - Strict flag to also check to see if keys are whole intigers greater than or equal to 0.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isArrayLike, assert } from 'Acid';
	* assert(isArrayLike([]), true);
	* assert(isArrayLike(2), false);
	*
	* @example
	* import { isArrayLike, assert } from 'Acid';
	* assert(isArrayLike({ length: 2, foo: 1, bar: 2 }, true), false);
	* assert(isArrayLike({ 0: 'a', length: 1 }, true), true);
	* assert(isArrayLike({ 1: 'b', length: 1 }, true), false);
	* assert(isArrayLike({ '01': 'a', length: 2 }, true), false);
	*/
	function isArrayLike(source, strictFlag) {
		if (noValue(source) || isFunction(source)) return false;
		if (isArray(source) || isTypedArray(source)) return true;
		const sourceLength = source.length;
		if (noValue(sourceLength) || !isNumber(sourceLength) || sourceLength < 0) return false;
		if (strictFlag) {
			const sourceKeys = keys(source);
			if (sourceKeys) {
				const keyCount = sourceKeys.length;
				for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
					const key = sourceKeys[keyIndex];
					if (key !== "length" && !(canonicalIndexRegex.test(key) && Number(key) < sourceLength)) return false;
				}
				return true;
			}
			return false;
		}
		return true;
	}

// source/types/isAsync.js
/**
	* Checks if an object is an async function.
	* The constructor name matches across realms. An async generator is not an async function.
	*
	* @function isAsync
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True or false.
	*
	* @example
	* import { isAsync, assert } from 'Acid';
	* assert(isAsync(async() => {}), true);
	* assert([async() => {}, null].filter(isAsync).length, 1);
	*/
	function isAsync(source) {
		return source?.constructor?.name === "AsyncFunction";
	}

// source/types/isAsyncGenerator.js
/**
	* Checks if a value is an AsyncGeneratorFunction.
	*
	* @function isAsyncGenerator
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isAsyncGenerator, assert } from 'Acid';
	* assert(isAsyncGenerator(async function* () {}), true);
	* assert(isAsyncGenerator(function* () {}), false);
	* assert([async function* () {}, null].filter(isAsyncGenerator).length, 1);
	*/
	function isAsyncGenerator(source) {
		return getTypeName(source) === "AsyncGeneratorFunction";
	}

// source/types/isBoolean.js
/**
	* Checks if the value is a Boolean.
	*
	* @function isBoolean
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isBoolean, assert } from 'Acid';
	* assert(isBoolean(true), true);
	* assert(isBoolean(false), true);
	* assert(isBoolean(new Boolean(false)), false);
	* assert(isBoolean({ constructor: Boolean }), false);
	* assert([true, null].filter(isBoolean).length, 1);
	*/
	function isBoolean(source) {
		return typeof source === "boolean";
	}

// source/types/isChild.js
/**
	* Checks if an object is the child of another. Typically used for classes.
	*
	* @function isChild
	* @category type
	* @param {*} sourceChild - Object to be checked as the child.
	* @param {*} targetParent - Object to be checked as the parent.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isChild, construct, assert } from 'Acid';
	* class Grandparent {}
	* class Parent extends Grandparent {}
	* class Child extends Parent {}
	* const child = construct(Child);
	* assert(isChild(child, Grandparent), true);
	* assert(isChild(child, Parent), true);
	* assert(isChild(child, Child), true);
	* assert(isChild(child, Map), false);
	*/
	function isChild(sourceChild, targetParent) {
		if (!sourceChild || !targetParent) return false;
		return sourceChild instanceof targetParent;
	}

// source/types/isClass.js
/**
	* True for a class constructor, including built-ins such as Map.
	* An arrow, a plain function, an async function, a generator, and a bound function are false.
	* A class prototype cannot be rewritten.
	*
	* @function isClass
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True when `source` is a class.
	*
	* @example
	* import { isClass, assert } from 'Acid';
	* assert(isClass(class Sample {}), true);
	* assert(isClass(Map), true);
	* assert(isClass(function plain() {}), false);
	* assert(isClass(async function asyncFn() {}), false);
	* assert(isClass(function* generatorFn() {}), false);
	* assert(isClass(() => {
	* 	return null;
	* }), false);
	* assert(isClass(null), false);
	*/
	function isClass(source) {
		if (isFunction(source) === false || source.prototype === void 0) return false;
		return Object.getOwnPropertyDescriptor(source, "prototype")?.writable === false;
	}

// source/types/isError.js
/**
	* Checks if the value is an Error object, including subclasses such as TypeError.
	*
	* @function isError
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isError, assert } from 'Acid';
	* assert(isError(new Error()), true);
	* assert([new Error(), null].filter(isError).length, 1);
	* assert(isError(new TypeError('x')), true);
	* assert(isError({ message: 'x' }), false);
	*/
	function isError(source) {
		return source instanceof Error;
	}

// source/types/isCloneable.js
	const cloneableTypeNames = /* @__PURE__ */ new Set([
		"Array",
		"ArrayBuffer",
		"BigInt",
		"Boolean",
		"DataView",
		"Date",
		"Error",
		"EvalError",
		"Map",
		"Number",
		"Object",
		"RangeError",
		"ReferenceError",
		"RegExp",
		"Set",
		"String",
		"SyntaxError",
		"TypeError",
		"URIError"
	]);
	/**
	* Checks if the value is a structured-cloneable type: an exact built-in constructor name, any typed array, or any Error.
	*
	* @function isCloneable
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isCloneable, assert } from 'Acid';
	* assert(isCloneable(function (){}), false);
	* assert(isCloneable(new Map()), true);
	* assert(isCloneable(new WeakMap()), false);
	* assert(isCloneable(new WeakSet()), false);
	* class CacheMap {}
	* assert(isCloneable(new CacheMap()), false);
	* assert(isCloneable(new Uint8Array(1)), true);
	* assert(isCloneable(new TypeError('x')), true);
	* assert(isCloneable(null), false);
	*/
	function isCloneable(source) {
		return cloneableTypeNames.has(getTypeName(source)) || isTypedArray(source) || isError(source);
	}

// source/types/isConstructorFactory.js
	function isConstructorFactory(source) {
		if (!source) return () => {
			return false;
		};
		return (target) => {
			return target?.constructor === source;
		};
	}

// source/types/isDeno.js
	const isDeno = !isUndefined(globalThis.Deno);

// source/utilities/hasLength.js
/**
	* Checks if the value has length greater than 0.
	* Null, undefined, a symbol, and a bigint are false.
	*
	* @function hasLength
	* @category utility
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { hasLength, assert } from 'Acid';
	* assert(hasLength([1]), true);
	* assert(hasLength(null), false);
	* assert(hasLength('a'), true);
	* assert(hasLength(''), false);
	* assert(hasLength(1n), false);
	*/
	function hasLength(source) {
		const sourceLength = source?.length;
		return isNumber(sourceLength) && sourceLength > 0;
	}

// source/types/isEmpty.js
/**
	* Checks if the value is empty.
	*
	* @function isEmpty
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isEmpty, assert } from 'Acid';
	* assert(isEmpty([]), true);
	*/
	function isEmpty(source) {
		if (isString(source) || isArray(source)) return !hasLength(source);
		else if (isPlainObject(source)) return !objectSize(source);
		return !hasValue(source);
	}

// source/types/isF32.js
/**
	* Checks if the value is a Float32Array.
	*
	* @function isF32
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isF32, assert } from 'Acid';
	* assert(isF32(new Float32Array()), true);
	* assert([new Float32Array(), null].filter(isF32).length, 1);
	*
	* @example
	* import { isF32, assert } from 'Acid';
	* class LocalFloat32Array extends Float32Array {}
	* assert(isF32(new LocalFloat32Array()), true);
	* assert(isF32({ constructor: Float32Array }), false);
	*/
	function isF32(source) {
		return source instanceof Float32Array;
	}

// source/types/isF64.js
/**
	* Checks if the value is a Float64Array.
	*
	* @function isF64
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isF64, assert } from 'Acid';
	* assert(isF64(new Float64Array()), true);
	* assert([new Float64Array(), null].filter(isF64).length, 1);
	*
	* @example
	* import { isF64, assert } from 'Acid';
	* class LocalFloat64Array extends Float64Array {}
	* assert(isF64(new LocalFloat64Array()), true);
	* assert(isF64({ constructor: Float64Array }), false);
	*/
	function isF64(source) {
		return source instanceof Float64Array;
	}

// source/types/isFalse.js
/**
	* Check if a value equals false using strict comparison.
	*
	* @function isFalse
	* @category utility
	* @type {Function}
	* @param {Boolean} source - Item to compare.
	* @returns {Boolean} - Returns true if the item equals false.
	*
	* @example
	* import { isFalse, assert } from 'Acid';
	* assert(isFalse(1), false);
	* assert(isFalse(true), false);
	* assert(isFalse(false), true);
	*/
	function isFalse(source) {
		return source === false;
	}

// source/types/isFalsy.js
/**
	* Check if a value is falsy. False, null, 0, "", undefined, and NaN are true.
	* One argument, so it is safe as a loop predicate.
	*
	* @function isFalsy
	* @category type
	* @param {*} source - Item to check.
	* @returns {Boolean} - True when the item is falsy.
	*
	* @example
	* import { isFalsy, assert } from 'Acid';
	* assert(isFalsy(0), true);
	* assert(isFalsy(1), false);
	* assert([0, 1, ''].filter(isFalsy), [0, '']);
	*/
	function isFalsy(source) {
		return Boolean(source) === false;
	}

// source/types/isFalsyReturn.js
/**
	* Returns `returnIfTrue` when `source` is falsy, otherwise false.
	* `isFalsy` stays the loop predicate.
	*
	* @function isFalsyReturn
	* @category type
	* @param {*} source - Item to check.
	* @param {*} returnIfTrue - Value returned when `source` is falsy.
	* @returns {*} - `returnIfTrue` or false.
	*
	* @example
	* import { isFalsyReturn, assert } from 'Acid';
	* assert(isFalsyReturn(0, 'empty'), 'empty');
	* assert(isFalsyReturn(1, 'empty'), false);
	*/
	function isFalsyReturn(source, returnIfTrue) {
		return Boolean(source) === false && returnIfTrue;
	}

// source/types/isFile.js
/**
	* True for a browser File. False where the platform has no File.
	*
	* @function isFile
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True when `source` is a File.
	*
	* @example
	* import { isFile, assert } from 'Acid';
	* assert(isFile(null), false);
	* assert(isFile({}), false);
	* assert(isFile('a'), false);
	*/
	function isFile(source) {
		const fileConstructor = globalThis.File;
		return isFunction(fileConstructor) && source instanceof fileConstructor;
	}

// source/types/isFloat.js
/**
	* Checks if the value is a finite, non-integer number (i.e. Has a fractional component)..
	*
	* @function isFloat
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isFloat, assert } from 'Acid';
	* assert(isFloat(1.01), true);
	* assert(isFloat(1), false);
	*/
	function isFloat(source) {
		return Number.isFinite(source) && !Number.isInteger(source);
	}

// source/types/isGenerator.js
/**
	* Checks if a value is a GeneratorFunction.
	*
	* @function isGenerator
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isGenerator, assert } from 'Acid';
	* assert(isGenerator(function* (){}), true);
	* assert([function* (){}, null].filter(isGenerator).length, 1);
	*/
	function isGenerator(source) {
		return getTypeName(source) === "GeneratorFunction";
	}

// source/types/isI8.js
/**
	* Checks if the value is an Int8Array.
	*
	* @function isI8
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isI8, assert } from 'Acid';
	* assert(isI8(new Int8Array()), true);
	* assert([new Int8Array(), null].filter(isI8).length, 1);
	*
	* @example
	* import { isI8, assert } from 'Acid';
	* class LocalInt8Array extends Int8Array {}
	* assert(isI8(new LocalInt8Array()), true);
	* assert(isI8({ constructor: Int8Array }), false);
	*/
	function isI8(source) {
		return source instanceof Int8Array;
	}

// source/types/isI16.js
/**
	* Checks if the value is an Int16Array.
	*
	* @function isI16
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isI16, assert } from 'Acid';
	* assert(isI16(new Int16Array()), true);
	* assert([new Int16Array(), null].filter(isI16).length, 1);
	*
	* @example
	* import { isI16, assert } from 'Acid';
	* class LocalInt16Array extends Int16Array {}
	* assert(isI16(new LocalInt16Array()), true);
	* assert(isI16({ constructor: Int16Array }), false);
	*/
	function isI16(source) {
		return source instanceof Int16Array;
	}

// source/types/isI32.js
/**
	* Checks if the value is an Int32Array.
	*
	* @function isI32
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isI32, assert } from 'Acid';
	* assert(isI32(new Int32Array()), true);
	* assert([new Int32Array(), null].filter(isI32).length, 1);
	*
	* @example
	* import { isI32, assert } from 'Acid';
	* class LocalInt32Array extends Int32Array {}
	* assert(isI32(new LocalInt32Array()), true);
	* assert(isI32({ constructor: Int32Array }), false);
	*/
	function isI32(source) {
		return source instanceof Int32Array;
	}

// source/types/isIndexable.js
/**
	* Checks if the value can be accessed by integer indexes (Array, TypedArray, String, or array-like).
	*
	* @function isIndexable
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isIndexable, assert } from 'Acid';
	* assert(isIndexable([1, 2]), true);
	* assert(isIndexable('abc'), true);
	* assert(isIndexable({}), false);
	*/
	function isIndexable(source) {
		return isArray(source) || isTypedArray(source) || isString(source) || isArrayLike(source);
	}

// source/types/isIterable.js
/**
	* Checks if the object has inherited properties from the built-in Iterator class and which implements the Symbol.iterator interface. Built-in Iterators: String, Array, TypedArray, Map, Set, and Segments.
	*
	* @function isIterable
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isIterable, assert } from 'Acid';
	* assert(isIterable([]), true);
	* assert(isIterable(new Int8Array()), true);
	* assert(isIterable('test'), true);
	* assert(isIterable({}), false);
	*/
	function isIterable(source) {
		return hasValue(source) && isFunction(source[Symbol.iterator]);
	}

// source/types/isPromise.js
/**
	* Checks if an object is a promise.
	*
	* @function isPromise
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True or false.
	*
	* @example
	* import { isPromise, assert } from 'Acid';
	* assert(isPromise(new Promise(() => {})), true);
	* assert(isPromise(null), false);
	* assert(isPromise(undefined), false);
	*/
	function isPromise(source) {
		return source instanceof Promise;
	}

// source/types/isKindAsync.js
/**
	* Checks if an object is a kind of async object such as async function, promise, generator, or async generator.
	*
	* @function isKindAsync
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True or false.
	*
	* @example
	* import { isKindAsync, assert } from 'Acid';
	* assert(isKindAsync(async() => {}), true);
	*
	* @example
	* import { isKindAsync, assert } from 'Acid';
	* assert(isKindAsync(async function* run() {}), true);
	*/
	function isKindAsync(source) {
		if (source) return isPromise(source) || isAsync(source) || isGenerator(source) || isAsyncGenerator(source);
		return false;
	}

// source/types/isNode.js
	const isNodejs = !isUndefined(globalThis.process?.versions?.node);

// source/types/isObject.js
/**
	* True for any non-null object, including arrays, dates, and maps.
	* A function is not an object.
	*
	* @function isObject
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True when `source` is a non-null object.
	*
	* @example
	* import { isObject, assert } from 'Acid';
	* assert(isObject(null), false);
	* assert(isObject(undefined), false);
	* assert(isObject([]), true);
	* assert(isObject({}), true);
	* assert(isObject(new Date(0)), true);
	* assert(isObject(new Map()), true);
	* assert(isObject(function objectFn() {}), false);
	* assert(isObject('a'), false);
	*/
	function isObject(source) {
		return isNull(source) === false && typeof source === "object";
	}

// source/types/isParent.js
/**
	* Checks if an object is the child of another. Typically used for classes.
	*
	* @function isParent
	* @category type
	* @param {*} sourceParent - Object to be checked as the child.
	* @param {*} targetChild - Object to be checked as the parent.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isParent, construct, assert } from 'Acid';
	* class ParentClass {}
	* class OtherClass {}
	* const child1 = construct(ParentClass);
	* const other = construct(OtherClass);
	* assert(isParent(child1, ParentClass), true);
	* assert(isParent(other, ParentClass), false);
	* assert(isParent(ParentClass, child1), false);
	*/
	function isParent(sourceParent, targetChild) {
		if (!sourceParent || !isFunction(targetChild)) return false;
		return sourceParent instanceof targetChild;
	}

// source/types/isPromiseLike.js
/**
	* True for a non-null object with a function `then`. A function is not thenable.
	*
	* @function isPromiseLike
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True when `source` is promise-like.
	*
	* @example
	* import { isPromiseLike, assert } from 'Acid';
	* assert(isPromiseLike({
	* 	then() {
	* 		return null;
	* 	},
	* }), true);
	* assert(isPromiseLike(Promise.resolve(1)), true);
	* assert(isPromiseLike(function thenableFn() {}), false);
	* assert(isPromiseLike(null), false);
	* assert(isPromiseLike({ then: 1 }), false);
	*/
	function isPromiseLike(source) {
		return isObject(source) && isFunction(source.then);
	}

// source/types/isRelated.js
/**
	* Checks if objects are related to each other using instanceof. There is no required order for arguments given it will check all available ways.
	*
	* @function isRelated
	* @category type
	* @param {*} targetOne - Object to be checked.
	* @param {*} targetTwo - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isRelated, construct, assert } from 'Acid';
	* class parentClass{}
	* class otherClass{}
	* const child1 = construct(parentClass);
	* const child2 = construct(parentClass);
	* const child3 = construct(otherClass);
	* assert(isRelated(child1, child2), true);
	* assert(isRelated(child1, parentClass), true);
	* assert(isRelated(parentClass, child2), true);
	* assert(isRelated(child1, child3), false);
	*/
	function isRelated(targetOne, targetTwo) {
		if (noValue(targetOne) || noValue(targetTwo)) return false;
		if (isFunction(targetOne)) return targetTwo instanceof targetOne;
		if (isFunction(targetTwo)) return targetOne instanceof targetTwo;
		return targetTwo.constructor === targetOne.constructor;
	}

// source/types/isSafeInt.js
/**
	* Checks if the value is a safe integer (within `Number.MIN_SAFE_INTEGER` and `Number.MAX_SAFE_INTEGER`). Alias of `Number.isSafeInteger`.
	*
	* @function isSafeInt
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isSafeInt, assert } from 'Acid';
	* assert(isSafeInt(1), true);
	* assert(isSafeInt(Number.MAX_SAFE_INTEGER + 1), false);
	*/
	const isSafeInt = Number.isSafeInteger;

// source/types/isSameType.js
/**
	* Checks if two values share the same runtime type (constructor identity).
	*
	* @function isSameType
	* @category type
	* @param {*} source - First value.
	* @param {*} other - Second value.
	* @returns {Boolean} - True when both share the same type.
	*
	* @example
	* import { isSameType, assert } from 'Acid';
	* assert(isSameType(1, 2), true);
	* assert(isSameType(1, 'a'), false);
	*/
	function isSameType(source, other) {
		return getType(source) === getType(other);
	}

// source/types/isTrue.js
/**
	* Check if a value equals true using strict comparison.
	*
	* @function isTrue
	* @category utility
	* @type {Function}
	* @param {Boolean} source - Item to check.
	* @returns {Boolean} - Returns true if the item is true.
	*
	* @example
	* import { isTrue, assert } from 'Acid';
	* assert(isTrue(1), false);
	* assert(isTrue(true), true);
	* assert(isTrue(false), false);
	*/
	function isTrue(source) {
		return source === true;
	}

// source/types/isTruthyReturn.js
/**
	* Returns `returnIfTrue` when `source` is truthy, otherwise false.
	* `isTruthy` stays the loop predicate.
	*
	* @function isTruthyReturn
	* @category type
	* @param {*} source - Item to check.
	* @param {*} returnIfTrue - Value returned when `source` is truthy.
	* @returns {*} - `returnIfTrue` or false.
	*
	* @example
	* import { isTruthyReturn, assert } from 'Acid';
	* assert(isTruthyReturn(1, 'yes'), 'yes');
	* assert(isTruthyReturn(0, 'yes'), false);
	*/
	function isTruthyReturn(source, returnIfTrue) {
		return Boolean(source) && returnIfTrue;
	}

// source/types/isU8C.js
/**
	* Checks if the value is a Uint8ClampedArray.
	*
	* @function isU8C
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isU8C, assert } from 'Acid';
	* assert(isU8C(new Uint8ClampedArray()), true);
	* assert([new Uint8ClampedArray(), null].filter(isU8C).length, 1);
	*
	* @example
	* import { isU8C, assert } from 'Acid';
	* class LocalUint8ClampedArray extends Uint8ClampedArray {}
	* assert(isU8C(new LocalUint8ClampedArray()), true);
	* assert(isU8C({ constructor: Uint8ClampedArray }), false);
	*/
	function isU8C(source) {
		return source instanceof Uint8ClampedArray;
	}

// source/types/isU16.js
/**
	* Checks if the value is a Uint16Array.
	*
	* @function isU16
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isU16, assert } from 'Acid';
	* assert(isU16(new Uint16Array()), true);
	* assert([new Uint16Array(), null].filter(isU16).length, 1);
	*
	* @example
	* import { isU16, assert } from 'Acid';
	* class LocalUint16Array extends Uint16Array {}
	* assert(isU16(new LocalUint16Array()), true);
	* assert(isU16({ constructor: Uint16Array }), false);
	*/
	function isU16(source) {
		return source instanceof Uint16Array;
	}

// source/types/isU32.js
/**
	* Checks if the value is a Uint32Array.
	*
	* @function isU32
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isU32, assert } from 'Acid';
	* assert(isU32(new Uint32Array()), true);
	* assert([new Uint32Array(), null].filter(isU32).length, 1);
	*
	* @example
	* import { isU32, assert } from 'Acid';
	* class LocalUint32Array extends Uint32Array {}
	* assert(isU32(new LocalUint32Array()), true);
	* assert(isU32({ constructor: Uint32Array }), false);
	*/
	function isU32(source) {
		return source instanceof Uint32Array;
	}

// source/types/isWeakMap.js
/**
	* Checks if the value is a WeakMap.
	*
	* @function isWeakMap
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isWeakMap, assert } from 'Acid';
	* assert(isWeakMap(new WeakMap()), true);
	* assert([new WeakMap(), null].filter(isWeakMap).length, 1);
	*
	* @example
	* import { isWeakMap, assert } from 'Acid';
	* class LocalWeakMap extends WeakMap {}
	* assert(isWeakMap(new LocalWeakMap()), true);
	* assert(isWeakMap({ constructor: WeakMap }), false);
	*/
	function isWeakMap(source) {
		return source instanceof WeakMap;
	}

// source/types/notEmpty.js
/**
	* Checks if the value is not empty: a string or array with items, a plain object with keys, or any other value that is not null or undefined.
	*
	* @function notEmpty
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { notEmpty, assert } from 'Acid';
	* assert(notEmpty([1]), true);
	*/
	function notEmpty(source) {
		if (isString(source) || isArray(source)) return hasLength(source);
		else if (isPlainObject(source)) return objectSize(source) > 0;
		return hasValue(source);
	}

// source/types/sameClass.js
/**
	* Checks if two values share the exact same constructor (class).
	*
	* @function sameClass
	* @category type
	* @param {*} source - First value.
	* @param {*} target - Second value.
	* @returns {Boolean} - Returns true when both values' constructors strictly equal one another.
	*
	* @example
	* import { sameClass, assert } from 'Acid';
	* assert(sameClass([], []), true);
	* assert(sameClass({}, []), false);
	*/
	function sameClass(source, target) {
		const sourceType = getType(source);
		const targetType = getType(target);
		return Boolean(sourceType) && sourceType === targetType;
	}

// source/types/sameType.js
/**
	* Checks if two values share the same primitive typeof.
	*
	* @function sameType
	* @category type
	* @param {*} source - First value.
	* @param {*} target - Second value.
	* @returns {Boolean} - Returns true when typeof source equals typeof target.
	*
	* @example
	* import { sameType, assert } from 'Acid';
	* assert(sameType(1, 2), true);
	* assert(sameType(1, '2'), false);
	*/
	function sameType(source, target) {
		return typeof source === typeof target;
	}

// source/utilities/arraysToObject.js
/**
	* Creates an object by pairing each property name with the value at the same position. This is zipObject with the arguments swapped.
	*
	* @function arraysToObject
	* @type {Function}
	* @category utility
	* @param {Array} source - The property values.
	* @param {Array} properties - The property names, which decide the keys of the result.
	* @returns {Object} - Returns the new object.
	*
	* @example
	* import { arraysToObject, assert } from 'Acid';
	* assert(arraysToObject([1, 2, 3], ['a', 'b', 'c']), {a:1, b:2, c: 3});
	*
	* @example
	* import { arraysToObject, assert } from 'Acid';
	* assert(arraysToObject([1, 2, 3], ['a', 'b']), { a: 1, b: 2 });
	* assert(arraysToObject([1], ['a', 'b']), { a: 1, b: undefined });
	*/
	function arraysToObject(source, properties) {
		return zipObject(properties, source);
	}

// source/utilities/json.js
	const jsonNative = JSON;
	const jsonParseNative = jsonNative.parse;
	/**
	* Parses JSON string with safety check for undefined.
	*
	* @function jsonParse
	* @category utility
	* @type {Function}
	* @param {String} source - String to be parsed.
	* @param {Function} reviver - A function that transforms the results. This function is called for each member of the object.
	* If a member contains nested objects, the nested objects are transformed before the parent object is.
	* @returns {Object|undefined} - Returns the parsed object.
	*
	* @example
	* import { jsonParse, assert } from 'Acid';
	* assert(jsonParse('{"a":1}'), {a: 1});
	*/
	function jsonParse(source, reviver) {
		if (isString(source)) return jsonParseNative(source, reviver);
	}
	/**
	* Parses JSON string with safety check for undefined.
	*
	* @function jsonParseTry
	* @category utility
	* @type {Function}
	* @param {String} source - String to be parsed.
	* @param {Function} reviver - A function that transforms the results. This function is called for each member of the object.
	* If a member contains nested objects, the nested objects are transformed before the parent object is.
	* @returns {Object|undefined} - Returns the parsed object.
	*
	* @example
	* import { jsonParseTry, assert } from 'Acid';
	* assert(jsonParseTry('not json'), undefined);
	* assert(jsonParseTry('{"a":1}'), {a: 1});
	*/
	function jsonParseTry(source, reviver) {
		if (source) try {
			return jsonParse(source, reviver);
		} catch {
			return;
		}
	}
	/**
	* Stringify an object into a JSON string.
	*
	* @function stringify
	* @category utility
	* @type {Function}
	* @param {Object} object - Object to Stringify.
	* @returns {String} - Returns the object as a valid JSON string.
	*
	* @example
	* import { stringify, assert } from 'Acid';
	* assert(stringify({a: 1}), '{"a":1}');
	*/
	const stringify = jsonNative.stringify;

// source/utilities/notEqual.js
/**
	* Performs a deep comparison between two objects & determines if they're different using strict comparison.
	*
	* @function notEqual
	* @type {Function}
	* @category utility
	* @param {*} source - Source object.
	* @param {*} target - Object to be compared.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { notEqual, assert } from 'Acid';
	* assert(notEqual({a: [1,2,3]}, {a: [1,3,3]}), true);
	*/
	function notEqual(source, target) {
		return isFalse(isEqual(source, target));
	}

// source/utilities/assert.js
	function createAssertError(source, expected, options) {
		let errorTitle;
		if (isFunction(options)) errorTitle = `${options.name} : ${options.constructor.name}`;
		else if (options) errorTitle = `${options.title ?? options.method?.name} -> ${options.file}`;
		return new Error(`Test Failed: ${errorTitle}\n\t\t\tResult: ${stringify(source)}\n\t\t\tExpected: ${stringify(expected)}`, options);
	}
	const classPattern = /^class[\s{]/;
	function isClassConstructor(target) {
		return isFunction(target) && classPattern.test(Function.prototype.toString.call(target));
	}
	function isPredicate(target) {
		return isFunction(target) && !isClassConstructor(target);
	}
	/**
	* Async assertion. Awaits both `sourceArg` and `expected` (so either may be a Promise) before comparing.
	* If `expected` is a function (sync or async) it is invoked with the resolved source; a `false` return
	* marks the assertion failed. Returns `true` on success or an Error instance on failure (matching the
	* sync `assert` contract).
	*
	* @function assertAsync
	* @category utility
	* @async
	* @type {Function}
	* @param {*} sourceArg - Value or Promise to compare against.
	* @param {*} expected - Expected value, async/sync predicate, or Promise.
	* @param {*} [options] - Test metadata used in error messages.
	* @returns {Promise<true|Error>} - `true` on pass, Error on fail.
	*
	* @example
	* import { assertAsync } from 'Acid';
	* await assertAsync(Promise.resolve(2), 2);
	* await assertAsync(Promise.resolve(2), Promise.resolve(2));
	* await assertAsync(Promise.resolve(3), async (value) => value === 3);
	*
	* @example
	* import { assert, assertAsync } from 'Acid';
	* const untitled = await assertAsync(1, 2, { file: 'math.js' });
	* assert(untitled.message.includes('undefined -> math.js'), true);
	* const titled = await assertAsync(1, 2, { title: 'passed', file: 'math.js' });
	* assert(titled.message.includes('passed -> math.js'), true);
	*/
	async function assertAsync(sourceArg, expected, options) {
		const source = await sourceArg;
		if (source === expected) return true;
		if (isPredicate(expected)) {
			if (await expected(source, options) === false) return createAssertError(source, expected, options);
			return true;
		}
		const expectedValue = await expected;
		if (notEqual(source, expectedValue)) return createAssertError(source, expectedValue, options);
		return true;
	}
	/**
	* Check if source value matches the expected value. Routes to {@link assertAsync} when either argument
	* is async (Promise, async function, or thenable).
	*
	* @function assert
	* @category utility
	* @type {Function}
	* @param {*} source - The source value to compare.
	* @param {*} expected - Expected value or predicate.
	* @param {*} [options] - Test metadata used in error messages.
	* @returns {true|Error|Promise<true|Error>} - `true` on pass, Error on fail, or a Promise of the same when async.
	*
	* @example
	* import { assert } from 'Acid';
	* if (!assert(1, 1)) {
	*   throw new Error('Assert Method Failed');
	* }
	*/
	function assert(source, expected, options) {
		if (isKindAsync(source) || isKindAsync(expected) || isPromise(source) || isPromise(expected)) return assertAsync(source, expected, options);
		if (source === expected) return true;
		if (isPredicate(expected)) {
			if (expected(source, options) === false) return createAssertError(source, expected, options);
			return true;
		}
		if (notEqual(source, expected)) return createAssertError(source, expected, options);
		return true;
	}

// source/utilities/bindAll.js
	function bindOrKeep(item, bindThis) {
		if (isFunction(item)) return item.bind(bindThis);
		return item;
	}
	function bindItemArray(item, index, results, source, arrayLength, additionalArg) {
		return bindOrKeep(item, additionalArg);
	}
	function bindItemObject(item, key, results, source, propertyCount, objectKeys, additionalArg) {
		return bindOrKeep(item, additionalArg);
	}
	function bindCollection(collection, bindThis) {
		if (!hasValue(collection)) return;
		if (isArray(collection)) return mapArray(collection, bindItemArray, [], void 0, bindThis);
		return mapObject(collection, bindItemObject, {}, void 0, bindThis);
	}
	/**
	* Loops through an object or an array and binds the given object to all functions encountered. Optionally accepts an object which to assign the newly bound functions to.
	*
	* @function bindAll
	* @category utility
	* @type {Function}
	* @param {Object|Function|Array} collection - The functions to bind.
	* @param {*} bindThis - Object to be bound to functions.
	* @param {Object|Function|Array} targetAssign - Object to assign newly bound functions to.
	* @returns {Object|Function|Array} - Returns the collection of bound functions or the assign target provided.
	*
	* @example
	* import { assert, bindAll } from 'Acid';
	* const bounded = bindAll([function () { return this;}], 'Bounded');
	* assert(bounded[0](), 'Bounded');
	*/
	function bindAll(collection, bindThis, targetAssign) {
		const results = bindCollection(collection, bindThis);
		return targetAssign ? assign(targetAssign, results) : results;
	}

// source/utilities/cacheNativeMethod.js
	const functionPrototype = Function.prototype;
	/**
	* Caches a prototype method.
	*
	* @function cacheNativeMethod
	* @category utility
	* @type {Function}
	* @param {Function} method - Prototype method.
	* @returns {Function} - Cached method.
	*
	* @example
	* import { cacheNativeMethod, assert } from 'Acid';
	* assert(cacheNativeMethod(Array.prototype.push)([], 1), 1);
	*/
	function cacheNativeMethod(method) {
		return functionPrototype.call.bind(method);
	}

// source/utilities/clear.js
/**
	* Clears the values out of an array, buffer, and objects like Map that have a clear method.
	*
	* @function clear
	* @category utility
	* @type {Function}
	* @param {Array} source - Takes an array to be emptied.
	* @returns {Array} - The originally given array.
	*
	* @example
	* import { clear, assert } from 'Acid';
	* assert(clear([1, 2, 3]), []);
	*/
	function clear(source) {
		if (source) {
			if (isBuffer(source)) return clearBuffer(source);
			else if (isArray(source)) return clearArray(source);
			else if (isFunction(source.clear)) source.clear();
			else source.length &&= 0;
		}
		return source;
	}

// source/utilities/clone.js
/**
	* Creates a structured clone of an object which is a "structured-cloneable type".
	*
	* @function clone
	* @category utility
	* @type {Function}
	* @param {Object} source - Any structured-cloneable type object.
	* @returns {Object} - Returns a deep clone of an object.
	*
	* @example
	* import { clone, assert } from 'Acid';
	* assert(clone({a:{b:[2]}}), {a:{b:[2]}});
	*/
	const structuredCloneSafe = globalThis.structuredClone;
	function clone(source) {
		return structuredCloneSafe(source);
	}

// source/utilities/cloneContainers.js
/**
	* Clone arrays and plain objects. A new Map or Set keeps the same entries.
	* Functions, dates, regexes, typed arrays, and class instances are returned as themselves.
	*
	* @function cloneContainers
	* @category utility
	* @param {*} value - Value to clone.
	* @returns {*} - A container the caller owns, or `value` when it is not one.
	*
	* @example
	* import { cloneContainers, assert } from 'Acid';
	* function readValue() {
	* 	return 1;
	* }
	* assert(cloneContainers(readValue) === readValue, true);
	* class Box {
	* 	constructor() {
	* 		this.n = 1;
	* 	}
	* }
	* const box = new Box();
	* assert(cloneContainers(box) === box, true);
	* const source = [1, { a: 2 }];
	* const cloned = cloneContainers(source);
	* assert(cloned, [1, { a: 2 }]);
	* assert(cloned === source, false);
	* assert(cloned[1] === source[1], false);
	* const entry = { a: 1 };
	* const sourceMap = new Map([['k', entry]]);
	* const clonedMap = cloneContainers(sourceMap);
	* assert(clonedMap === sourceMap, false);
	* assert(clonedMap.get('k') === entry, true);
	*
	* @example
	* import { cloneContainers, assert } from 'Acid';
	* const pollutedSource = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const clonedPolluted = cloneContainers(pollutedSource);
	* assert(Object.getPrototypeOf(clonedPolluted) === Object.prototype, true);
	* assert(Object.hasOwn(clonedPolluted, '__proto__'), true);
	* assert(clonedPolluted.polluted, undefined);
	*/
	function cloneContainers(value) {
		if (isObject(value) === false) return value;
		if (isArray(value)) {
			const clonedItems = new Array(value.length);
			const itemCount = value.length;
			for (let index = 0; index < itemCount; index++) clonedItems[index] = cloneContainers(value[index]);
			return clonedItems;
		}
		if (isMap(value)) return new Map(value);
		if (isSet(value)) return new Set(value);
		if (isPlainObject(value)) {
			const clonedObject = {};
			const objectKeys = keys(value);
			const keyCount = objectKeys.length;
			for (let index = 0; index < keyCount; index++) {
				const key = objectKeys[index];
				assignOwnProperty(clonedObject, key, cloneContainers(value[key]));
			}
			return clonedObject;
		}
		return value;
	}

// source/utilities/compact.js
/**
	* Creates an array with all isFalsy values removed. The values false, null, 0, "", undefined, and NaN are isFalsy.
	*
	* @function compact
	* @category utility
	* @type {Function}
	* @param {Array|Object} source - Array or Object to be compacted.
	* @returns {Array|Object} - A new object or array containing the filtered values. A nullish source returns an empty array.
	*
	* @example
	* import { compact, assert } from 'Acid';
	* assert(compact([1,'B', 'Cat', false, null, 0 , '', undefined, NaN]), [1, 'B', 'Cat']);
	*
	* @example
	* import { compact, assert } from 'Acid';
	* assert(compact(null), []);
	* assert(compact(undefined), []);
	*
	* @example
	* import { compact, assert } from 'Acid';
	* const source = JSON.parse('{"__proto__": {"polluted": true}, "a": 1}');
	* const result = compact(source);
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result.polluted, undefined);
	*/
	function compact(source) {
		if (noValue(source)) return [];
		if (isPlainObject(source)) {
			const sourceKeys = keys(source);
			const sourceKeysLength = sourceKeys.length;
			const targetObject = {};
			for (let index = 0; index < sourceKeysLength; index++) {
				const keyName = sourceKeys[index];
				const item = source[keyName];
				if (isTruthy(item)) assignOwnProperty(targetObject, keyName, item);
			}
			return targetObject;
		}
		return source.filter(Boolean);
	}

// source/internal/isAnyGenerator.js
	function isAnyGenerator(source) {
		return isGenerator(source) || isAsyncGenerator(source);
	}

// source/internal/dispatchLoop.js
	function selectLoop(loops, source, asyncFlag) {
		if (isArray(source)) return asyncFlag ? loops.arrayAsync : loops.array;
		if (isAnyGenerator(source)) return loops.forOfAsync;
		if (loops.forOf && !isPlainObject(source) && !isFunction(source)) return asyncFlag ? loops.forOfAsync : loops.forOf;
		return asyncFlag ? loops.objectAsync : loops.object;
	}
	/**
	* Selects the loop for `source` and `iteratee`, then forwards the three trailing arguments in order.
	* The third is the iteratee's last argument for map, compactMap, filter, each, and every.
	*
	* @param {Object} loops - Loop functions keyed by array, arrayAsync, object, objectAsync, forOf, and forOfAsync.
	* @param {*} source - The collection to walk.
	* @param {Function} iteratee - The function passed to the selected loop. An async function selects the async loop.
	* @param {*} argument1 - First value forwarded to the loop.
	* @param {*} argument2 - Second value forwarded to the loop.
	* @param {*} argument3 - Third value forwarded to the loop.
	* @returns {*} - Whatever the selected loop returns. Undefined when source or iteratee is missing.
	*
	* @example
	* import { map, compactMap, filter, each, every, assert } from 'Acid';
	* const sentinel = { id: 'channel' };
	* const arraySource = [1];
	* const objectSource = { a: 1 };
	* const three = [undefined, undefined, sentinel];
	* const two = [undefined, sentinel];
	* const one = [sentinel];
	* const seen = [];
	* function recordLast(...received) {
	* 	seen.push(received.at(-1));
	* 	return true;
	* }
	* async function recordLastAsync(...received) {
	* 	seen.push(received.at(-1));
	* 	return true;
	* }
	* const rows = [
	* 	[map, arraySource, three, false, 'map array'],
	* 	[map, arraySource, three, true, 'map array async'],
	* 	[map, objectSource, three, false, 'map object'],
	* 	[map, objectSource, three, true, 'map object async'],
	* 	[compactMap, arraySource, three, false, 'compactMap array'],
	* 	[compactMap, arraySource, three, true, 'compactMap array async'],
	* 	[compactMap, objectSource, three, false, 'compactMap object'],
	* 	[compactMap, objectSource, three, true, 'compactMap object async'],
	* 	[filter, arraySource, two, false, 'filter array'],
	* 	[filter, arraySource, two, true, 'filter array async'],
	* 	[filter, objectSource, two, false, 'filter object'],
	* 	[filter, objectSource, two, true, 'filter object async'],
	* 	[each, arraySource, two, false, 'each array'],
	* 	[each, arraySource, two, true, 'each array async'],
	* 	[each, objectSource, two, false, 'each object'],
	* 	[each, objectSource, two, true, 'each object async'],
	* 	[every, arraySource, one, false, 'every array'],
	* 	[every, arraySource, one, true, 'every array async'],
	* 	[every, objectSource, one, false, 'every object'],
	* 	[every, objectSource, one, true, 'every object async'],
	* ];
	* const rowCount = rows.length;
	* for (let index = 0; index < rowCount; index++) {
	* 	const row = rows[index];
	* 	seen.length = 0;
	* 	const iteratee = row[3] ? recordLastAsync : recordLast;
	* 	await row[0](row[1], iteratee, ...row[2]);
	* 	assert(seen.length === 1 && seen[0] === sentinel, true, {
	* 		title: row[4],
	* 		file: 'dispatchLoop.js',
	* 	});
	* }
	*/
	function dispatchLoop(loops, source, iteratee, argument1, argument2, argument3) {
		if (!hasValue(source) || !iteratee) return;
		return selectLoop(loops, source, isAsync(iteratee))(source, iteratee, argument1, argument2, argument3);
	}

// source/internal/isValueCollection.js
	function isValueCollection(source) {
		return isArray(source) || isSet(source) || isTypedArray(source);
	}

// source/utilities/forOfCompactMap.js
/**
	* Iterates (for of) through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index); without a resultsObject it gives a typed array of the same type.
	*
	* @function forOfCompactMap
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function; null and undefined results are dropped. Called with (value, results, source) for an array, Set or typed array, and (value, key, results, source) for entries.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array|TypedArray} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { forOfCompactMap, assert } from 'Acid';
	* assert(forOfCompactMap([1, null, 2, undefined, 3], (item) => item), [1, 2, 3]);
	*
	* @example
	* import { forOfCompactMap, assert } from 'Acid';
	* function keepAboveOne(item) {
	* 	if (item > 1) {
	* 		return item;
	* 	}
	* }
	* const kept = forOfCompactMap(new Uint8Array([1, 2, 3]), keepAboveOne);
	* assert(kept, new Uint8Array([2, 3]));
	* assert(kept.constructor.name, 'Uint8Array');
	* class TagSet extends Set {}
	* assert([...forOfCompactMap(new TagSet([1, 2]), keepAboveOne)], [2]);
	*/
	function forOfCompactMap(source, iteratee = returnValue, resultsObject) {
		if (isTypedArray(source) && !resultsObject) {
			const sourceLength = source.length;
			const collected = [];
			for (let index = 0; index < sourceLength; index++) appendDefinedValue(collected, iteratee(source[index], collected, source), false);
			return getType(source).from(collected);
		}
		const results = resultsObject || cloneType(source);
		if (isValueCollection(source)) {
			const isAddResults = isAddCollection(results);
			for (const value of source) appendDefinedValue(results, iteratee(value, results, source), isAddResults);
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for (const [key, value] of source) assignDefinedEntry(results, key, iteratee(value, key, results, source), hasSetMethod);
		return results;
	}

// source/utilities/forOfCompactMapAsync.js
/**
	* Asynchronously iterates (for of) through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index); without a resultsObject it gives a typed array of the same type.
	*
	* @function forOfCompactMapAsync
	* @category utility
	* @type {Function}
	* @param {Object|Function|Map|Set|Array|TypedArray} source - Object that will be looped through.
	* @param {Function} iteratee - Awaited transformation function; null and undefined results are dropped. Called with (value, results, source) for an array, Set, typed array or generator item, and (value, key, results, source) for entries. A generator item gets the plain results array.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array|TypedArray} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { forOfCompactMapAsync, assert } from 'Acid';
	* assert(await forOfCompactMapAsync([1, null, 2, undefined, 3], async (item) => item), [1, 2, 3]);
	*
	* @example
	* import { forOfCompactMapAsync, assert } from 'Acid';
	* function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* assert(await forOfCompactMapAsync(numbers, async (item) => item), [1, 2]);
	*
	* @example
	* import { forOfCompactMapAsync, assert } from 'Acid';
	* async function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* async function keepItem(item) {
	* 	return item;
	* }
	* assert(await forOfCompactMapAsync(numbers, keepItem), [1, 2]);
	*
	* @example
	* import { forOfCompactMapAsync, assert } from 'Acid';
	* async function keepAboveOne(item) {
	* 	if (item > 1) {
	* 		return item;
	* 	}
	* }
	* const kept = await forOfCompactMapAsync(new Uint8Array([1, 2, 3]), keepAboveOne);
	* assert(kept, new Uint8Array([2, 3]));
	* assert(kept.constructor.name, 'Uint8Array');
	* class TagSet extends Set {}
	* assert([...await forOfCompactMapAsync(new TagSet([1, 2]), keepAboveOne)], [2]);
	*/
	async function forOfCompactMapAsync(source, iteratee = returnValue, resultsObject, generatorArgs = []) {
		if (isAnyGenerator(source)) {
			const resultsGenerator = [];
			for await (const item of source(...generatorArgs)) {
				const result = await iteratee(item, resultsGenerator, source);
				if (hasValue(result)) resultsGenerator.push(result);
			}
			return resultsGenerator;
		}
		if (isTypedArray(source) && !resultsObject) {
			const sourceLength = source.length;
			const collected = [];
			for (let index = 0; index < sourceLength; index++) appendDefinedValue(collected, await iteratee(source[index], collected, source), false);
			return getType(source).from(collected);
		}
		const results = resultsObject || cloneType(source);
		if (isValueCollection(source)) {
			const isAddResults = isAddCollection(results);
			for (const value of source) appendDefinedValue(results, await iteratee(value, results, source), isAddResults);
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for await (const [key, value] of source) assignDefinedEntry(results, key, await iteratee(value, key, results, source), hasSetMethod);
		return results;
	}

// source/utilities/compactMap.js
	const compactMapLoops = Object.freeze({
		array: compactMapArray,
		arrayAsync: compactMapAsyncArray,
		object: compactMapObject,
		objectAsync: compactMapAsyncObject,
		forOf: forOfCompactMap,
		forOfAsync: forOfCompactMapAsync
	});
	/**
	* Iterates through the calling object and creates a new object based on the calling object's type with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	*
	* @function compactMap
	* @category utility
	* @type {Function}
	* @param {Array | object | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
	* @param {Object | Function} [results = {}] - Object that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to an array iteratee as this.
	* @param {*} additionalArg - An object to be given each time to an array iteratee.
	* @returns {Array | object | Function} - A new object of the same calling object's type.
	*
	* @example
	* import { compactMap, assert } from 'Acid';
	* assert(compactMap({a: null, b: 2, c: 3}, (item) => {
	*   return item;
	* }), {b: 2, c: 3});
	*
	* @example
	* import { compactMap, assert } from 'Acid';
	* function keepAboveOne(item) {
	* 	if (item > 1) {
	* 		return item;
	* 	}
	* }
	* assert(compactMap([1, 2], keepAboveOne), [2]);
	* assert(compactMap(null, keepAboveOne), undefined);
	*/
	function compactMap(source, iteratee, results, thisCall, additionalArg) {
		return dispatchLoop(compactMapLoops, source, iteratee, results, thisCall, additionalArg);
	}

// source/utilities/concurrent.js
/**
	* Iterates through the given array of async function(s) adding each call to a queue. Then uses Promise.all on the queue returning the values from each promise. Does not await on each async iteratee before the next.
	*
	* @function concurrent
	* @type {Function}
	* @category utility
	* @async
	* @param {Array} source - Array of async functions that will be looped through.
	* @param {*} thisBind - Object to use as the "this" within the function.
	* @param {...*} args - Arguments to pass to each function. Every argument after the first (thisBind) is passed to each function.
	* @returns {Object} - The originally given array.
	*
	* @example
	* import { concurrent, assert } from 'Acid';
	* const results = await concurrent([
	*   async (item) => item,
	*   async (item) => item,
	* ], null, 1);
	* assert(results, [1, 1]);
	*/
	async function concurrent(source, thisBind, ...args) {
		const arrayLength = source.length;
		const results = [];
		if (thisBind) for (let index = 0; index < arrayLength; index++) {
			const callable = source[index];
			results[index] = callable.call(thisBind, ...args, index, results, callable);
		}
		else for (let index = 0; index < arrayLength; index++) {
			const callable = source[index];
			results[index] = source[index](...args, index, results, callable);
		}
		return Promise.all(results);
	}

// source/utilities/concurrentEach.js
/**
	* Iterates through an array, invokes the async iteratee, and adds the promises to a queue. Then uses & returns the Promise.all on the queue returning the values from each promise. Does not await on the async iteratee.
	*
	* @function concurrentEach
	* @category utility
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
	* @param {*} thisBind - Object to use as the "this" within the function.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Promise|Array|undefined} - The array from Promise.all.
	*
	* @example
	* import { concurrentEach, has, assert } from 'Acid';
	* const results = await concurrentEach([1, 2, 3], async (item) => {
	*   return item * 2;
	* });
	* assert(has(results, [2, 4, 6]), true);
	*
	* @example
	* import { concurrentEach, assert } from 'Acid';
	* async function returnExtra(item, index, pending, arrayLength, additionalArg) {
	* 	return additionalArg;
	* }
	* assert(await concurrentEach([1], returnExtra, undefined, 'extra'), ['extra']);
	*/
	async function concurrentEach(source, iteratee, thisBind, additionalArg) {
		if (!source) return;
		if (isArray(source)) return concurrentEachArray(source, iteratee, thisBind, additionalArg);
	}

// source/utilities/concurrentStatus.js
/**
	* Iterates through an array, invokes the async iteratee, and adds the promises to a queue. Then uses & returns the Promise.allSettled on the queue returning the values from each promise. Does not await on the async iteratee.
	*
	* @function concurrentStatus
	* @category utility
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, index, calling array, and array length.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array} - The array from Promise.allSettled.
	*
	* @example
	* import { concurrentStatus, assert } from 'Acid';
	* const results = await concurrentStatus([1, 2], async (item) => item);
	* assert(results, [{status: 'fulfilled', value: 1}, {status: 'fulfilled', value: 2}]);
	*/
	function concurrentStatus(source, iteratee, additionalArgument) {
		const arrayLength = source.length;
		const queue = [];
		for (let index = 0; index < arrayLength; index++) queue[index] = iteratee(source[index], index, source, arrayLength, additionalArgument);
		return Promise.allSettled(queue);
	}

// source/utilities/delay.js
/**
	* Returns a promise that resolves with `value` after `ms` milliseconds.
	*
	* @function delay
	* @category utility
	* @type {Function}
	* @async
	* @param {Number} ms - Milliseconds to wait.
	* @param {*} [value] - Optional value to resolve with.
	* @returns {Promise} - Promise that resolves with the given value.
	*
	* @example
	* import { delay } from 'Acid';
	* await delay(100);
	*/
	function delay(ms, value) {
		return new Promise((accept) => {
			setTimeout(accept, ms, value);
		});
	}
	/**
	* Resolves on the next animation frame in the browser; falls back to setTimeout(0) in non-browser environments.
	*
	* @function nextFrame
	* @category utility
	* @type {Function}
	* @async
	* @returns {Promise} - Promise resolving when the next frame fires.
	*
	* @example
	* import { nextFrame } from 'Acid';
	* await nextFrame();
	*/
	const raf = globalThis.requestAnimationFrame;
	function nextFrame() {
		if (raf) return new Promise((accept) => {
			return raf(accept);
		});
		return new Promise((accept) => {
			return setTimeout(accept, 0);
		});
	}

// source/utilities/forOf.js
/**
	* Iterates (for of) through a Set or typed array by value, or through an iterable of [key, value] entries such as a Map or an array of pairs.
	* A typed array or Buffer gives the iteratee (value, source) with no index.
	*
	* @function forOf
	* @category utility
	* @type {Function}
	* @param {Set|Map|Array|TypedArray} source - Iterable that will be looped through.
	* @param {Function} iteratee - Called with (value, source) for a Set or typed array, and (value, key, source) for entries.
	* @returns {Set|Map|Array|TypedArray} - The source.
	*
	* @example
	* import { forOf, assert } from 'Acid';
	* const seen = [];
	* function collect(value) {
	* 	seen.push(value);
	* }
	* forOf(new Uint8Array([1, 2]), collect);
	* assert(seen, [1, 2]);
	* forOf(Buffer.from([3]), collect);
	* assert(seen, [1, 2, 3]);
	* class TagSet extends Set {}
	* forOf(new TagSet([4]), collect);
	* assert(seen, [1, 2, 3, 4]);
	*
	* @example
	* import { forOf, assert } from 'Acid';
	* const seen = [];
	* function collect(value, key) {
	* 	seen.push([key, value]);
	* }
	* forOf(new Map([['a', 1]]), collect);
	* forOf([['b', 2]], collect);
	* assert(seen, [['a', 1], ['b', 2]]);
	*/
	function forOf(source, iteratee) {
		if (isSet(source) || isTypedArray(source)) {
			for (const value of source) iteratee(value, source);
			return source;
		}
		for (const [key, value] of source) iteratee(value, key, source);
		return source;
	}

// source/utilities/forOfAsync.js
/**
	* Asynchronously iterates (for of) through a Set, a typed array, an iterable of [key, value] entries, or a generator function, awaiting the iteratee for each item.
	* A typed array or Buffer gives the iteratee (value, source) with no index.
	*
	* @function forOfAsync
	* @category utility
	* @type {Function}
	* @async
	* @param {Set|Map|Array|TypedArray|Function} source - Iterable or generator function that will be looped through.
	* @param {Function} iteratee - Awaited; called with (value, source) for a Set, typed array or generator item, and (value, key, source) for entries.
	* @param {Array} [generatorArgs] - Arguments for a generator function source.
	* @returns {Set|Map|Array|TypedArray|Function} - The source.
	*
	* @example
	* import { forOfAsync, assert } from 'Acid';
	* const seen = [];
	* function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* await forOfAsync(numbers, (item) => {
	* 	seen.push(item);
	* });
	* assert(seen, [1, 2]);
	*
	* @example
	* import { forOfAsync, assert } from 'Acid';
	* async function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* const seen = [];
	* function collect(item) {
	* 	seen.push(item);
	* }
	* await forOfAsync(numbers, collect);
	* assert(seen, [1, 2]);
	*
	* @example
	* import { forOfAsync, assert } from 'Acid';
	* const seen = [];
	* async function collect(value) {
	* 	seen.push(value);
	* }
	* await forOfAsync(new Uint8Array([1, 2]), collect);
	* assert(seen, [1, 2]);
	* await forOfAsync(Buffer.from([3]), collect);
	* assert(seen, [1, 2, 3]);
	* class TagSet extends Set {}
	* await forOfAsync(new TagSet([4]), collect);
	* assert(seen, [1, 2, 3, 4]);
	*/
	async function forOfAsync(source, iteratee, generatorArgs = []) {
		if (isSet(source) || isTypedArray(source)) {
			for (const value of source) await iteratee(value, source);
			return source;
		}
		if (isAnyGenerator(source)) {
			for await (const item of source(...generatorArgs)) await iteratee(item, source);
			return source;
		}
		for (const [key, value] of source) await iteratee(value, key, source);
		return source;
	}

// source/utilities/each.js
	const eachLoops = Object.freeze({
		array: eachArray,
		arrayAsync: eachAsyncArray,
		object: eachObject,
		objectAsync: eachAsyncObject,
		forOf,
		forOfAsync
	});
	/**
	* Iterates through the given object.
	*
	* @function each
	* @category utility
	* @type {Function}
	* @param {Array | object | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
	* @param {*} thisCall - An object to be given each time to the iteratee. For a generator function source, its argument array.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array | object | Function} - The originally given object.
	*
	* @example
	* import { each, assert } from 'Acid';
	* const list = {};
	* each({a: 1, b: 2, c: 3}, (item, key) => {
	*   list[key] = item;
	* });
	* assert(list, {a: 1, b: 2, c: 3});
	*
	* @example
	* import { each, assert } from 'Acid';
	* const collected = [];
	* function* letters() {
	* 	yield 'a';
	* 	yield 'b';
	* }
	* await each(letters, (item) => {
	* 	collected.push(item);
	* });
	* assert(collected, ['a', 'b']);
	*
	* @example
	* import { each, assert } from 'Acid';
	* const collected = [];
	* function collect(item) {
	* 	collected.push(item);
	* }
	* async function* letters(suffix) {
	* 	yield 'a' + suffix;
	* 	yield 'b' + suffix;
	* }
	* await each(letters, collect, ['!']);
	* assert(collected, ['a!', 'b!']);
	* assert(each(null, collect), undefined);
	* assert(each([1]), undefined);
	*/
	function each(source, iteratee, thisCall, additionalArg) {
		return dispatchLoop(eachLoops, source, iteratee, thisCall, additionalArg);
	}

// source/utilities/forOfEvery.js
/**
	* Iterates (for of) through the given object while the iteratee returns true using a for of loop.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
	*
	* @function forOfEvery
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
	* @param {Function} iteratee - Test function; iteration stops when it returns false. Called with (value, source, additionalArg) for an array, Set or typed array, and (value, key, source, additionalArg) for entries.
	* @param {*} [additionalArg] - Forwarded as the iteratee's last argument. `every` passes its channel here.
	* @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false; undefined when source is null or undefined.
	*
	* @example
	* import { forOfEvery, assert } from 'Acid';
	* assert(forOfEvery([true, true, true], (item) => item), true);
	* assert(forOfEvery([true, false, true], (item) => item), false);
	* assert(forOfEvery(null), undefined);
	*
	* @example
	* import { forOfEvery, assert } from 'Acid';
	* function isPositive(item) {
	* 	return item > 0;
	* }
	* assert(forOfEvery(new Uint8Array([1, 2]), isPositive), true);
	* assert(forOfEvery(new Uint8Array([1, 0]), isPositive), false);
	* class TagSet extends Set {}
	* assert(forOfEvery(new TagSet([1, 2]), isPositive), true);
	* assert(forOfEvery(new TagSet([1, 0]), isPositive), false);
	* function valueIsHolder(item, collection, holder) {
	* 	return item === holder;
	* }
	* assert(forOfEvery(new Set([1]), valueIsHolder, 1), true);
	* assert(forOfEvery(new Set([1]), valueIsHolder, 2), false);
	*/
	function forOfEvery(source, iteratee = returnValue, additionalArg) {
		if (noValue(source)) return;
		if (isValueCollection(source)) {
			for (const value of source) if (iteratee(value, source, additionalArg) === false) return false;
		} else for (const [key, value] of source) if (iteratee(value, key, source, additionalArg) === false) return false;
		return true;
	}

// source/utilities/forOfEveryAsync.js
/**
	* Asynchronously iterates (for of) through the given object while the iteratee returns true using a for of loop.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
	*
	* @function forOfEveryAsync
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
	* @param {Function} iteratee - Awaited test function; iteration stops when it returns false. Called with (value, source) for an array, Set, typed array or generator item, and (value, key, source) for entries.
	* @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false; undefined when source is null or undefined.
	*
	* @example
	* import { forOfEveryAsync, assert } from 'Acid';
	* assert(await forOfEveryAsync([true, true, true], async (item) => item), true);
	* assert(await forOfEveryAsync([true, false, true], async (item) => item), false);
	*
	* @example
	* import { forOfEveryAsync, assert } from 'Acid';
	* function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* assert(await forOfEveryAsync(numbers, async (item) => item > 0), true);
	*
	* @example
	* import { forOfEveryAsync, assert } from 'Acid';
	* async function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* async function isPositiveItem(item) {
	* 	return item > 0;
	* }
	* assert(await forOfEveryAsync(numbers, isPositiveItem), true);
	*
	* @example
	* import { forOfEveryAsync, assert } from 'Acid';
	* async function isPositive(item) {
	* 	return item > 0;
	* }
	* assert(await forOfEveryAsync(null), undefined);
	* assert(await forOfEveryAsync(new Uint8Array([1, 2]), isPositive), true);
	* assert(await forOfEveryAsync(new Uint8Array([1, 0]), isPositive), false);
	* class TagSet extends Set {}
	* assert(await forOfEveryAsync(new TagSet([1, 2]), isPositive), true);
	*/
	async function forOfEveryAsync(source, iteratee = returnValue, generatorArgs = []) {
		if (noValue(source)) return;
		if (isAnyGenerator(source)) {
			for await (const item of source(...generatorArgs)) if (await iteratee(item, source) === false) return false;
		} else if (isValueCollection(source)) {
			for (const value of source) if (await iteratee(value, source) === false) return false;
		} else for (const [key, value] of source) if (await iteratee(value, key, source) === false) return false;
		return true;
	}

// source/utilities/every.js
	const everyLoops = Object.freeze({
		array: everyArray,
		arrayAsync: everyAsyncArray,
		object: everyObject,
		objectAsync: everyAsyncObject,
		forOf: forOfEvery,
		forOfAsync: forOfEveryAsync
	});
	/**
	* Iterates through the given object while the iteratee returns true.
	*
	* @function every
	* @category utility
	* @type {Function}
	* @param {Object | Array | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @param {*} additionalArgument - An object to be given each time to an array iteratee.
	* @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false.
	*
	* @example
	* import { every, assert } from 'Acid';
	* assert(every({a: false, b: true, c: true}, (item) => {
	*  return item;
	* }), false);
	*
	* @example
	* import { every, assert } from 'Acid';
	* function isPositiveItem(item) {
	* 	return item > 0;
	* }
	* assert(every([1, -1], isPositiveItem), false);
	* assert(every({}, isPositiveItem), true);
	* assert(every([], isPositiveItem), true);
	* assert(every(null, isPositiveItem), undefined);
	*/
	function every(source, iteratee, additionalArgument) {
		return dispatchLoop(everyLoops, source, iteratee, additionalArgument);
	}

// source/utilities/everyArg.js
	function methodAcceptsItem(item, index, source, sourceLength, additionalArg) {
		return additionalArg(item);
	}
	function everyMethodAccepts(method, index, source, sourceLength, additionalArg) {
		return everyArray(additionalArg, methodAcceptsItem, method);
	}
	function runEveryArg(methods, args) {
		return everyArray(methods, everyMethodAccepts, args);
	}
	async function methodAcceptsItemAsync(item, index, source, sourceLength, additionalArg) {
		return additionalArg(item);
	}
	async function everyMethodAcceptsAsync(method, index, source, sourceLength, additionalArg) {
		return every(additionalArg, methodAcceptsItemAsync, method);
	}
	function runEveryArgAsync(methods, args) {
		return every(methods, everyMethodAcceptsAsync, args);
	}
	/**
	* Returns a function that, given a set of arguments, returns true only when every supplied method evaluates truthy against every argument. The returned function is async when any of the methods is async.
	*
	* @function everyArg
	* @category utility
	* @type {Function}
	* @param {...Function} methods - Predicates each argument must satisfy.
	* @returns {Function} - The combined predicate.
	*
	* @example
	* import { everyArg, isNumber, assert } from 'Acid';
	* const allNumbers = everyArg(isNumber);
	* assert(allNumbers(1, 2, 3), true);
	* assert(allNumbers(1, 'a'), false);
	*
	* @example
	* import { everyArg, assert } from 'Acid';
	* async function isPositive(value) {
	* 	return value > 0;
	* }
	* const allPositive = everyArg(isPositive);
	* assert(await allPositive(1, 2), true);
	* assert(await allPositive(1, -1), false);
	*
	* @example
	* import { everyArg, isString, assert } from 'Acid';
	* const stringIsX = everyArg(isString, async function isX(value) {
	* 	return value === 'x';
	* });
	* assert(await stringIsX('a'), false);
	* assert(await stringIsX('x'), true);
	*/
	function everyArg(...methods) {
		if (methods.some(isAsync)) return async (...args) => {
			return runEveryArgAsync(methods, args);
		};
		return (...args) => {
			return runEveryArg(methods, args);
		};
	}

// source/utilities/forOfFilter.js
/**
	* Iterates (for of) through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index); without a resultsObject it gives a typed array of the same type.
	*
	* @function forOfFilter
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
	* @param {Function} iteratee - Test function; an item is kept only when it returns true. Called with (value, results, source) for an array, Set or typed array, and (value, key, results, source) for entries.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array|TypedArray} - An object with mapped properties.
	*
	* @example
	* import { forOfFilter, assert } from 'Acid';
	* assert(forOfFilter([1, 2, 3, 4], (item) => item % 2 === 0), [2, 4]);
	*
	* @example
	* import { forOfFilter, assert } from 'Acid';
	* function isEven(item) {
	* 	return item % 2 === 0;
	* }
	* const evens = forOfFilter(new Uint8Array([1, 2, 3, 4]), isEven);
	* assert(evens, new Uint8Array([2, 4]));
	* assert(evens.constructor.name, 'Uint8Array');
	* assert(forOfFilter(Buffer.from([1, 2]), isEven).constructor.name, 'Buffer');
	* class TagSet extends Set {}
	* assert([...forOfFilter(new TagSet([1, 2]), isEven)], [2]);
	*/
	function forOfFilter(source, iteratee = returnValue, resultsObject) {
		if (isTypedArray(source) && !resultsObject) {
			const sourceLength = source.length;
			const collected = [];
			for (let index = 0; index < sourceLength; index++) {
				const value = source[index];
				if (iteratee(value, collected, source) === true) collected.push(value);
			}
			return getType(source).from(collected);
		}
		const results = resultsObject || cloneType(source);
		if (isValueCollection(source)) {
			const isAddResults = isAddCollection(results);
			for (const value of source) if (iteratee(value, results, source) === true) appendValue(results, value, isAddResults);
		} else {
			const hasSetMethod = isFunction(results.set);
			for (const [key, value] of source) if (iteratee(value, key, results, source) === true) assignEntry(results, key, value, hasSetMethod);
		}
		return results;
	}

// source/utilities/forOfFilterAsync.js
/**
	* Asynchronously iterates (for of)through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index); without a resultsObject it gives a typed array of the same type.
	*
	* @function forOfFilterAsync
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array|TypedArray} source - Object that will be looped through.
	* @param {Function} iteratee - Awaited test function; an item is kept only when it returns true. Called with (value, results, source) for an array, Set, typed array or generator item, and (value, key, results, source) for entries. A generator item gets the plain results array.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array|TypedArray} - An object with mapped properties.
	*
	* @example
	* import { forOfFilterAsync, assert } from 'Acid';
	* assert(await forOfFilterAsync([1, 2, 3, 4], async (item) => item % 2 === 0), [2, 4]);
	*
	* @example
	* import { forOfFilterAsync, assert } from 'Acid';
	* function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* assert(await forOfFilterAsync(numbers, async (item) => item > 1), [2]);
	*
	* @example
	* import { forOfFilterAsync, assert } from 'Acid';
	* async function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* async function isAboveOne(item) {
	* 	return item > 1;
	* }
	* assert(await forOfFilterAsync(numbers, isAboveOne), [2]);
	*
	* @example
	* import { forOfFilterAsync, assert } from 'Acid';
	* async function isEven(item) {
	* 	return item % 2 === 0;
	* }
	* const evens = await forOfFilterAsync(new Uint8Array([1, 2, 3, 4]), isEven);
	* assert(evens, new Uint8Array([2, 4]));
	* assert(evens.constructor.name, 'Uint8Array');
	* class TagSet extends Set {}
	* assert([...await forOfFilterAsync(new TagSet([1, 2]), isEven)], [2]);
	*/
	async function forOfFilterAsync(source, iteratee = returnValue, resultsObject, generatorArgs = []) {
		if (isAnyGenerator(source)) {
			const resultsGenerator = [];
			for await (const item of source(...generatorArgs)) if (await iteratee(item, resultsGenerator, source) === true) resultsGenerator.push(item);
			return resultsGenerator;
		}
		if (isTypedArray(source) && !resultsObject) {
			const sourceLength = source.length;
			const collected = [];
			for (let index = 0; index < sourceLength; index++) {
				const value = source[index];
				if (await iteratee(value, collected, source) === true) collected.push(value);
			}
			return getType(source).from(collected);
		}
		const results = resultsObject || cloneType(source);
		if (isValueCollection(source)) {
			const isAddResults = isAddCollection(results);
			for (const value of source) if (await iteratee(value, results, source) === true) appendValue(results, value, isAddResults);
		} else {
			const hasSetMethod = isFunction(results.set);
			for await (const [key, value] of source) if (await iteratee(value, key, results, source) === true) assignEntry(results, key, value, hasSetMethod);
		}
		return results;
	}

// source/utilities/filter.js
	const filterLoops = Object.freeze({
		array: filterArray,
		arrayAsync: filterAsyncArray,
		object: filterObject,
		objectAsync: filterAsyncObject,
		forOf: forOfFilter,
		forOfAsync: forOfFilterAsync
	});
	/**
	* Iterates through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
	*
	* @function filter
	* @category utility
	* @type {Function}
	* @param {Array | object | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
	* @param {Object | Function} [results = {}] - Object that will be used to assign results.
	* @param {*} additionalArgument - An object to be given each time to an array iteratee.
	* @returns {Array | object | Function} - A new object of the same calling object's type.
	*
	* @example
	* import { filter, assert } from 'Acid';
	* assert(filter({a: false, b: true, c: true}, (item) => {
	*   return item;
	* }), {b: true, c: true});
	*
	* @example
	* import { filter, assert } from 'Acid';
	* function isTwo(item) {
	* 	return item === 2;
	* }
	* assert(filter([1, 2], isTwo), [2]);
	* assert(filter(null, isTwo), undefined);
	*/
	function filter(source, iteratee, results, additionalArgument) {
		return dispatchLoop(filterLoops, source, iteratee, results, additionalArgument);
	}

// source/utilities/flow.js
/**
	* Creates a function that returns the result of invoking the given functions, where each successive invocation is supplied the return value of the previous.
	*
	* @function flow
	* @category utility
	* @type {Function}
	* @param {...Function} methods - Methods to invoke.
	* @returns {Function} - Returns the new composite function.
	*
	* @example
	* import { flow, increment, deduct, assert } from 'Acid';
	* assert(flow(increment, increment, deduct)(0), 1);
	*
	* @example
	* import { flow, assert } from 'Acid';
	* function addOne(item) {
	* 	return item + 1;
	* }
	* function double(item) {
	* 	return item * 2;
	* }
	* assert(flow(addOne, double)(1), 4);
	*/
	function flow(...methods) {
		return function flowComposed(arg) {
			let value = arg;
			const methodCount = methods.length;
			for (let index = 0; index < methodCount; index++) value = (0, methods[index])(value);
			return value;
		};
	}
	/**
	* This method is like flow except that it creates a function that invokes the given functions from right to left.
	*
	* @function flowRight
	* @category utility
	* @type {Function}
	* @param {...Function} methods - Methods to invoke.
	* @returns {Function} - Returns the new composite function.
	*
	* @example
	* import { flowRight, increment, deduct, assert } from 'Acid';
	* assert(flowRight(increment, increment, deduct)(0), 1);
	*
	* @example
	* import { flowRight, assert } from 'Acid';
	* function addOne(item) {
	* 	return item + 1;
	* }
	* function double(item) {
	* 	return item * 2;
	* }
	* assert(flowRight(addOne, double)(1), 3);
	*/
	function flowRight(...methods) {
		return function flowRightComposed(arg) {
			let value = arg;
			const methodCount = methods.length;
			for (let index = methodCount - 1; index >= 0; index--) value = (0, methods[index])(value);
			return value;
		};
	}

// source/utilities/flowAsync.js
/**
	* Creates an async function that pipes a value through `methods` left-to-right, awaiting each step.
	*
	* @function flowAsync
	* @category utility
	* @type {Function}
	* @async
	* @param {...Function} methods - Methods to invoke.
	* @returns {Function} - Returns the new composite function.
	*
	* @example
	* import { flowAsync, increment, assert } from 'Acid';
	* assert(await flowAsync(async (item) => increment(item), async (item) => increment(item))(0), 2);
	*
	* @example
	* import { flowAsync, assert } from 'Acid';
	* function addOne(item) {
	* 	return item + 1;
	* }
	* function double(item) {
	* 	return item * 2;
	* }
	* assert(await flowAsync(addOne, double)(1), 4);
	*/
	function flowAsync(...methods) {
		return async function flowAsyncComposed(arg) {
			let value = arg;
			const methodCount = methods.length;
			for (let index = 0; index < methodCount; index++) value = await (0, methods[index])(value);
			return value;
		};
	}
	/**
	* Async right-to-left variant of `flowAsync`.
	*
	* @function flowAsyncRight
	* @category utility
	* @type {Function}
	* @async
	* @param {...Function} methods - Methods to invoke.
	* @returns {Function} - Returns the new composite function.
	*
	* @example
	* import { flowAsyncRight, increment, assert } from 'Acid';
	* assert(await flowAsyncRight(async (item) => increment(item), async (item) => increment(item))(0), 2);
	*
	* @example
	* import { flowAsyncRight, assert } from 'Acid';
	* function addOne(item) {
	* 	return item + 1;
	* }
	* function double(item) {
	* 	return item * 2;
	* }
	* assert(await flowAsyncRight(addOne, double)(1), 3);
	*/
	function flowAsyncRight(...methods) {
		return async function flowAsyncRightComposed(arg) {
			let value = arg;
			const methodCount = methods.length;
			for (let index = methodCount - 1; index >= 0; index--) value = await (0, methods[index])(value);
			return value;
		};
	}

// source/utilities/forCompactMap.js
/**
	* Iterates source, cloning the source's type, and pushes/sets each non-null/undefined returned value onto the clone.
	* A typed array or Buffer gives a typed array of the same type holding only the kept values, and the callback gets item and the kept values so far with no index.
	*
	* @function forCompactMap
	* @category utility
	* @type {Function}
	* @param {Array|TypedArray|Object|Map|Set} source - Collection to loop through: an array, typed array, Set, Map, plain object, or a custom collection with its own forEach.
	* @param {Function} callback - Transformation function returning the new value.
	* @returns {Array|TypedArray|Object|Map|Set} - A new collection of the same type containing the mapped values.
	*
	* @example
	* import { forCompactMap, assert } from 'Acid';
	* assert(forCompactMap([1, 2, null, 3], (item) => item), [1, 2, 3]);
	*
	* @example
	* import { forCompactMap, assert } from 'Acid';
	* function keepAboveOne(item) {
	* 	if (item > 1) {
	* 		return item;
	* 	}
	* }
	* assert([...forCompactMap(new Set([1, 2]), keepAboveOne)], [2]);
	* assert([...forCompactMap(new Map([['a', 1], ['b', 2]]), keepAboveOne)], [['b', 2]]);
	* assert(forCompactMap({ a: 1, b: 2 }, keepAboveOne), { b: 2 });
	*
	* @example
	* import { forCompactMap, assert } from 'Acid';
	* function keepAboveOne(item) {
	* 	if (item > 1) {
	* 		return item;
	* 	}
	* }
	* class Pairs {
	* 	forEach(visit) {
	* 		visit(1, 'a');
	* 		visit(2, 'b');
	* 	}
	* }
	* const result = forCompactMap(new Pairs(), keepAboveOne);
	* assert(result.b, 2);
	* assert(result.a, undefined);
	*
	* @example
	* import { forCompactMap, assert } from 'Acid';
	* function keepAboveOne(item) {
	* 	if (item > 1) {
	* 		return item;
	* 	}
	* }
	* const result = forCompactMap(new Uint8Array([1, 2, 3]), keepAboveOne);
	* assert(result, new Uint8Array([2, 3]));
	* assert(result.constructor.name, 'Uint8Array');
	* assert(forCompactMap(Buffer.from([1, 2]), keepAboveOne).constructor.name, 'Buffer');
	*
	* @example
	* import { forCompactMap, assert } from 'Acid';
	* function keepAboveOne(item) {
	* 	if (item > 1) {
	* 		return item;
	* 	}
	* }
	* class TagSet extends Set {}
	* assert([...forCompactMap(new TagSet([1, 2]), keepAboveOne)], [2]);
	*/
	function forCompactMap(source, callback) {
		if (isTypedArray(source)) {
			const sourceLength = source.length;
			const keptValues = [];
			for (let index = 0; index < sourceLength; index++) appendDefinedValue(keptValues, callback(source[index], keptValues), false);
			return getType(source).from(keptValues);
		}
		const cloned = cloneType(source);
		if (isFunction(cloned.push) || isFunction(cloned.add)) {
			const isAddCloned = isAddCollection(cloned);
			if (isArray(source)) {
				const arrayLength = source.length;
				for (let index = 0; index < arrayLength; index++) if (index in source) appendDefinedValue(cloned, callback(source[index], cloned), isAddCloned);
			} else if (!isIterable(source) && isFunction(source.forEach)) source.forEach((item) => {
				return appendDefinedValue(cloned, callback(item, cloned), isAddCloned);
			});
			else for (const item of source) appendDefinedValue(cloned, callback(item, cloned), isAddCloned);
		} else if (isFunction(cloned.set)) {
			if (!isFunction(source.entries) && isFunction(source.forEach)) source.forEach((item, key) => {
				return assignDefinedEntry(cloned, key, callback(item, key, cloned), true);
			});
			else for (const [key, item] of source.entries()) assignDefinedEntry(cloned, key, callback(item, key, cloned), true);
		} else if (isPlainObject(source)) {
			const sourceKeys = keys(source);
			const keyCount = sourceKeys.length;
			for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
				const key = sourceKeys[keyIndex];
				assignDefinedEntry(cloned, key, callback(source[key], key, cloned), false);
			}
		} else if (isFunction(source.forEach)) source.forEach((item, key) => {
			return assignDefinedEntry(cloned, key, callback(item, key, cloned), false);
		});
		return cloned;
	}

// source/utilities/forEach.js
/**
	* Calls the source's own forEach method with the callback and returns the source, so the call can be chained.
	*
	* @function forEach
	* @category utility
	* @type {Function}
	* @param {Array|Set|Map|Object} source - Any value with a forEach method.
	* @param {Function} callback - Function passed to source.forEach.
	* @returns {*} - Returns the source.
	*
	* @example
	* import { forEach, assert } from 'Acid';
	* const seen = [];
	* function collect(item) {
	* 	seen.push(item);
	* }
	* const source = [1, 2];
	* assert(forEach(source, collect) === source, true);
	* assert(seen, [1, 2]);
	*/
	function forEach(source, callback) {
		source.forEach(callback);
		return source;
	}

// source/utilities/forEachAsync.js
	function collectEntry(collector, item, key) {
		collector.values.push(item);
		collector.keys.push(key);
	}
	/**
	* Iterates the source with `forEach` to collect (value, key) pairs, then awaits the callback sequentially for each pair and stores the awaited return value. For Array/Set/Map sources returns an Array indexed in iteration order. For plain objects returns an object mapped by the original keys.
	*
	* @function forEachAsync
	* @category utility
	* @async
	* @type {Function}
	* @param {Array|Set|Map|Object} source - Source iterable supporting `.forEach` or a plain object.
	* @param {Function} callback - Async callback invoked with `(value, key, source)`. Its resolved value is captured.
	* @returns {Promise<Array|Object>} - Awaited results positioned by original index or keyed by original key.
	*
	* @example
	* import { forEachAsync, assert } from 'Acid';
	* const doubled = await forEachAsync([1, 2, 3], async (item) => item * 2);
	* assert(doubled, [2, 4, 6]);
	* const keyed = await forEachAsync({a: 1, b: 2}, async (item) => item + 10);
	* assert(keyed, {a: 11, b: 12});
	*/
	async function forEachAsync(source, callback) {
		const sourceIsPlainObject = isPlainObject(source);
		const values = [];
		const collectedKeys = [];
		if (sourceIsPlainObject) {
			const sourceKeys = keys(source);
			const sourceKeyCount = sourceKeys.length;
			for (let index = 0; index < sourceKeyCount; index++) {
				const key = sourceKeys[index];
				values.push(source[key]);
				collectedKeys.push(key);
			}
		} else {
			const collector = {
				values,
				keys: collectedKeys
			};
			source.forEach((item, key) => {
				return collectEntry(collector, item, key);
			});
		}
		const collectedCount = values.length;
		if (sourceIsPlainObject) {
			const keyedResults = {};
			for (let index = 0; index < collectedCount; index++) keyedResults[collectedKeys[index]] = await callback(values[index], collectedKeys[index], source);
			return keyedResults;
		}
		const results = new Array(collectedCount);
		for (let index = 0; index < collectedCount; index++) results[index] = await callback(values[index], collectedKeys[index], source);
		return results;
	}

// source/utilities/forMap.js
/**
	* Maps an array, typed array, Buffer, Set, Map or plain object into a new collection of the same type.
	* A typed array or Buffer gives a typed array of the same type, and the callback gets item and the clone with no index.
	*
	* @function forMap
	* @category utility
	* @type {Function}
	* @param {Array|TypedArray|Object|Map|Set} source - Collection to loop through: an array, typed array, Set, Map, plain object, or a custom collection with its own forEach.
	* @param {Function} callback - Called with item and the clone, or with item, key and the clone for a Map or object.
	* @returns {Array|TypedArray|Object|Map|Set} - A new collection of the same type containing the mapped values.
	*
	* @example
	* import { forMap, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* assert(forMap([1, 2], double), [2, 4]);
	* assert(forMap([1, , 3], double), [2, 6]);
	* assert([...forMap(new Set([1, 2]), double)], [2, 4]);
	* assert([...forMap(new Map([['a', 1]]), double)], [['a', 2]]);
	* assert(forMap({ a: 1 }, double), { a: 2 });
	*
	* @example
	* import { forMap, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* class Bag {
	* 	constructor() {
	* 		this.store = [];
	* 	}
	* 	push(item) {
	* 		this.store.push(item);
	* 	}
	* 	forEach(visit) {
	* 		const store = this.store;
	* 		const storeLength = store.length;
	* 		for (let index = 0; index < storeLength; index++) {
	* 			visit(store[index], index);
	* 		}
	* 	}
	* }
	* const bag = new Bag();
	* bag.push(1);
	* bag.push(2);
	* assert(forMap(bag, double).store, [2, 4]);
	*
	* @example
	* import { forMap, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* assert(forMap(new Uint8Array([1, 2]), double), new Uint8Array([2, 4]));
	* assert(forMap(new Uint8Array([1, 2]), double).constructor.name, 'Uint8Array');
	* assert(forMap(Buffer.from([1, 2]), double).constructor.name, 'Buffer');
	*
	* @example
	* import { forMap, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* class TagSet extends Set {}
	* const mapped = forMap(new TagSet([1, 2]), double);
	* assert(mapped.constructor.name, 'TagSet');
	* assert([...mapped], [2, 4]);
	*
	* @example
	* import { forMap, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* class Tags {
	* 	constructor() {
	* 		this.store = [];
	* 	}
	* 	add(item) {
	* 		this.store.push(item);
	* 	}
	* 	forEach(visit) {
	* 		const store = this.store;
	* 		const storeLength = store.length;
	* 		for (let index = 0; index < storeLength; index++) {
	* 			visit(store[index], index);
	* 		}
	* 	}
	* }
	* const tags = new Tags();
	* tags.add(1);
	* tags.add(2);
	* assert(forMap(tags, double).store, [2, 4]);
	*/
	function forMap(source, callback) {
		if (isTypedArray(source)) {
			const sourceLength = source.length;
			const clonedTyped = cloneType(source, [sourceLength]);
			for (let index = 0; index < sourceLength; index++) clonedTyped[index] = callback(source[index], clonedTyped);
			return clonedTyped;
		}
		const cloned = cloneType(source);
		if (isFunction(cloned.push) || isFunction(cloned.add)) {
			const isAddCloned = isAddCollection(cloned);
			if (isArray(source)) {
				const arrayLength = source.length;
				for (let index = 0; index < arrayLength; index++) if (index in source) appendValue(cloned, callback(source[index], cloned), isAddCloned);
			} else if (!isIterable(source) && isFunction(source.forEach)) source.forEach((item) => {
				return appendValue(cloned, callback(item, cloned), isAddCloned);
			});
			else for (const item of source) appendValue(cloned, callback(item, cloned), isAddCloned);
		} else if (isFunction(cloned.set)) {
			if (!isFunction(source.entries) && isFunction(source.forEach)) source.forEach((item, key) => {
				return assignEntry(cloned, key, callback(item, key, cloned), true);
			});
			else for (const [key, item] of source.entries()) assignEntry(cloned, key, callback(item, key, cloned), true);
		} else if (isPlainObject(source)) {
			const sourceKeys = keys(source);
			const keyCount = sourceKeys.length;
			for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
				const key = sourceKeys[keyIndex];
				assignEntry(cloned, key, callback(source[key], key, cloned), false);
			}
		} else if (isFunction(source.forEach)) source.forEach((item, key) => {
			return assignEntry(cloned, key, callback(item, key, cloned), false);
		});
		return cloned;
	}

// source/utilities/forOfMap.js
/**
	* Iterates through (using for of) the calling object and creates an object with the results of the iteratee on every element in the calling object.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
	* Without a resultsObject a typed array or Buffer gives a typed array of the same type.
	*
	* @function forOfMap
	* @category utility
	* @type {Function}
	* @param {Map|Set|Array|TypedArray} source - Iterable that will be looped through.
	* @param {Function} iteratee - Transformation function; its return value is stored. Called with (value, results, source) for an array, Set or typed array, and (value, key, results, source) for entries.
	* @param {Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Map|Set|Array|TypedArray} - An object with mapped values.
	*
	* @example
	* import { forOfMap, assert } from 'Acid';
	* assert(forOfMap([1, 2, 3], (item) => item * 2), [2, 4, 6]);
	*
	* @example
	* import { forOfMap, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* const doubled = forOfMap(new Uint8Array([1, 2]), double);
	* assert(doubled, new Uint8Array([2, 4]));
	* assert(doubled.constructor.name, 'Uint8Array');
	* assert(forOfMap(Buffer.from([1, 2]), double).constructor.name, 'Buffer');
	* assert(forOfMap(new Uint8Array([1, 2]), double, []), [2, 4]);
	*
	* @example
	* import { forOfMap, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* class TagSet extends Set {}
	* const mapped = forOfMap(new TagSet([1, 2]), double);
	* assert(mapped.constructor.name, 'TagSet');
	* assert([...mapped], [2, 4]);
	*/
	function forOfMap(source, iteratee = returnValue, resultsObject) {
		if (isTypedArray(source) && !resultsObject) {
			const sourceLength = source.length;
			const typedResults = cloneType(source, [sourceLength]);
			for (let index = 0; index < sourceLength; index++) typedResults[index] = iteratee(source[index], typedResults, source);
			return typedResults;
		}
		const results = resultsObject || cloneType(source);
		if (isValueCollection(source)) {
			const isAddResults = isAddCollection(results);
			for (const value of source) {
				const result = iteratee(value, results, source);
				appendValue(results, result, isAddResults);
			}
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for (const [key, value] of source) {
			const result = iteratee(value, key, results, source);
			assignEntry(results, key, result, hasSetMethod);
		}
		return results;
	}

// source/utilities/forOfMapAsync.js
/**
	* Asynchronously iterates (for of) through the calling object and creates an object with the results of the iteratee on every element in the calling object.
	* A typed array or Buffer is iterated by value (the iteratee gets value, with no index).
	* Without a resultsObject a typed array or Buffer gives a typed array of the same type.
	*
	* @function forOfMapAsync
	* @category utility
	* @type {Function}
	* @param {Map|Set|Array|TypedArray} source - Iterable that will be looped through.
	* @param {Function} iteratee - Awaited transformation function; its return value is stored. Called with (value, results, source) for an array, Set, typed array or generator item, and (value, key, results, source) for entries. A generator item gets the plain results array.
	* @param {Map|Set|Array} resultsObject - Object that will be used to assign results.
	* @returns {Map|Set|Array|TypedArray} - An object with the mapped values.
	*
	* @example
	* import { forOfMapAsync, assert } from 'Acid';
	* assert(await forOfMapAsync([1, 2, 3], async (item) => item * 2), [2, 4, 6]);
	*
	* @example
	* import { forOfMapAsync, assert } from 'Acid';
	* function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* assert(await forOfMapAsync(numbers, async (item) => item * 2), [2, 4]);
	*
	* @example
	* import { forOfMapAsync, assert } from 'Acid';
	* async function* numbers() {
	* 	yield 1;
	* 	yield 2;
	* }
	* async function double(item) {
	* 	return item * 2;
	* }
	* assert(await forOfMapAsync(numbers, double), [2, 4]);
	*
	* @example
	* import { forOfMapAsync, assert } from 'Acid';
	* async function double(item) {
	* 	return item * 2;
	* }
	* const doubled = await forOfMapAsync(new Uint8Array([1, 2]), double);
	* assert(doubled, new Uint8Array([2, 4]));
	* assert(doubled.constructor.name, 'Uint8Array');
	* class TagSet extends Set {}
	* const mapped = await forOfMapAsync(new TagSet([1, 2]), double);
	* assert(mapped.constructor.name, 'TagSet');
	* assert([...mapped], [2, 4]);
	*/
	async function forOfMapAsync(source, iteratee = returnValue, resultsObject, generatorArgs = []) {
		if (isAnyGenerator(source)) {
			const resultsGenerator = [];
			for await (const item of source(...generatorArgs)) resultsGenerator.push(await iteratee(item, resultsGenerator, source));
			return resultsGenerator;
		}
		if (isTypedArray(source) && !resultsObject) {
			const sourceLength = source.length;
			const typedResults = cloneType(source, [sourceLength]);
			for (let index = 0; index < sourceLength; index++) typedResults[index] = await iteratee(source[index], typedResults, source);
			return typedResults;
		}
		const results = resultsObject || cloneType(source);
		if (isValueCollection(source)) {
			const isAddResults = isAddCollection(results);
			for (const value of source) {
				const result = await iteratee(value, results, source);
				appendValue(results, result, isAddResults);
			}
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for await (const [key, value] of source) {
			const result = await iteratee(value, key, results, source);
			assignEntry(results, key, result, hasSetMethod);
		}
		return results;
	}

// source/utilities/generateLoop.js
/**
	* Builds a loop function which picks the array, object or for of loop that suits each source it is given.
	*
	* @function generateLoop
	* @category utility
	* @type {Function}
	* @param {Function} arrayLoop - Loop for an array source.
	* @param {Function} arrayLoopAsync - Loop for an array source with an async iteratee.
	* @param {Function} objectLoop - Loop for a plain object or function source.
	* @param {Function} objectLoopAsync - Loop for a plain object or function source with an async iteratee.
	* @param {Function} forOfLoop - Loop for any other source.
	* @param {Function} forOfLoopAsync - Loop for a generator function source, or any other source with an async iteratee.
	* @returns {Function} - The dispatching loop.
	*
	* @example
	* import { generateLoop, eachArray, eachObject, assert } from 'Acid';
	* const walk = generateLoop(eachArray, undefined, eachObject);
	* const seen = [];
	* function collect(item) {
	* 	seen.push(item);
	* }
	* walk([1, 2], collect);
	* walk({ a: 3 }, collect);
	* assert(seen, [1, 2, 3]);
	*/
	function generateLoop(arrayLoop, arrayLoopAsync, objectLoop, objectLoopAsync, forOfLoop, forOfLoopAsync) {
		const loops = Object.freeze({
			array: arrayLoop,
			arrayAsync: arrayLoopAsync,
			object: objectLoop,
			objectAsync: objectLoopAsync,
			forOf: forOfLoop,
			forOfAsync: forOfLoopAsync
		});
		function generatedLoop(source, iteratee, argument1, argument2, argument3) {
			return dispatchLoop(loops, source, iteratee, argument1, argument2, argument3);
		}
		return generatedLoop;
	}

// source/utilities/getOrInit.js
/**
	* The value stored at `key`, or the value `factory` returns and stores when the key is missing.
	* A stored undefined is treated as missing.
	*
	* @function getOrInit
	* @category utility
	* @param {Map} map - The map to read and write.
	* @param {*} key - The key to look up.
	* @param {Function} factory - Called with no arguments when the key is missing.
	* @returns {*} - The stored or newly built value.
	*
	* @example
	* import { getOrInit, assert } from 'Acid';
	* const store = new Map();
	* let built = 0;
	* function buildEntry() {
	* 	built += 1;
	* 	return built;
	* }
	* assert(getOrInit(store, 'a', buildEntry), 1);
	* assert(getOrInit(store, 'a', buildEntry), 1);
	* assert(built, 1);
	* assert(getOrInit(store, 'b', buildEntry), 2);
	*/
	function getOrInit(map, key, factory) {
		let entry = map.get(key);
		if (entry === void 0) {
			entry = factory();
			map.set(key, entry);
		}
		return entry;
	}

// source/utilities/has.js
	function containedInHolder(item, second, third, fourth, fifth, sixth) {
		return has(sixth ?? fifth ?? fourth ?? third ?? second, item);
	}
	function itemMatchesRegex(item) {
		return this.test(item);
	}
	function propertyMatches(item, key, searchObject, propertyCount, objectKeys, additionalArg) {
		return additionalArg[key] === item;
	}
	/**
	* Checks if an object contains something. For basic searches.
	*
	* @function has
	* @category utility
	* @param {Array|String|Object} source - Object to be checked.
	* @param {String|Array|Function|RegExp} search - Object that is being searched for.
	* @param {Number} position - Index at which to start searching.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { has, assert } from 'Acid';
	* assert(has('Hello World', 'Hello'), true);
	* assert(has(['Hello', 'World'], 'Hello'), true);
	*
	* @example
	* import { has, assert } from 'Acid';
	* assert(has('abc', []), true);
	* assert(has('Hello World', { greeting: 'Hello', place: 'World' }), true);
	* assert(has('Hello', { missing: 'World' }), false);
	* assert(has('ab', new Set(['a', 'b'])), true);
	* assert(has('ab', new Set(['a', 'z'])), false);
	* assert(has('ab', new Map([[1, 'a'], [2, 'b']])), true);
	* assert(has('ab', new Map([[1, 'z']])), false);
	* assert(has(['Hello', 'World'], /Hello/), true);
	* assert(has(['Hello', 'World'], /nope/), false);
	* assert(has({ a: 1, b: 2 }, { a: 1 }), true);
	* assert(has({ a: 1 }, { a: 2 }), false);
	*/
	function has(source, search, position) {
		if (noValue(source) || noValue(search)) return false;
		if (source === search) return true;
		if (isString(source)) {
			if (isString(search)) return source.includes(search, position);
			if (isRegex(search)) return search.test(source);
			if (isFunction(search)) return search(source);
			if (isArray(search)) return everyArray(search, containedInHolder, source);
			return every(search, containedInHolder, source);
		}
		if (isArray(source)) {
			if (isRegex(search)) return source.some(itemMatchesRegex, search);
			if (isFunction(search)) return source.some(search);
			if (isArray(search)) return everyArray(search, containedInHolder, source);
			return source.includes(search, position);
		}
		if (isPlainObject(source)) {
			const sourceKeys = keys(source);
			const sourceKeyCount = sourceKeys.length;
			if (isRegex(search)) {
				for (let index = 0; index < sourceKeyCount; index++) if (search.test(source[sourceKeys[index]])) return true;
				return false;
			}
			if (isFunction(search)) {
				for (let index = 0; index < sourceKeyCount; index++) {
					const key = sourceKeys[index];
					if (search(source[key], key, source)) return true;
				}
				return false;
			}
			if (isPlainObject(search)) return everyObject(search, propertyMatches, source);
			for (let index = 0; index < sourceKeyCount; index++) if (source[sourceKeys[index]] === search) return true;
			return false;
		}
		return false;
	}

// source/utilities/hasDot.js
	const dotRegex = /\./;
	/**
	* Checks if the string has a '.'.
	*
	* @function hasDot
	* @category utility
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { hasDot, assert } from 'Acid';
	* assert(hasDot('test.js'), true);
	*/
	function hasDot(source) {
		return testPattern(dotRegex, source);
	}

// source/utilities/ifNotAssign.js
/**
	* Checks if a property on an object has a value. If not, it will assign a value.
	*
	* @function ifNotAssign
	* @category utility
	* @type {Function}
	* @param {Object} rootObject - The object to check.
	* @param {String} property - The property name which is to be checked.
	* @param {*} equalThis - The reassignment value for the property being checked.
	* @returns {Object} - Returns the provided rootObject.
	*
	* @example
	* import { ifNotAssign, assert } from 'Acid';
	* assert(ifNotAssign({}, 'a', 1), {a:1});
	*/
	function ifNotAssign(rootObject, property, equalThis) {
		if (property && !hasValue(rootObject[property])) rootObject[property] = equalThis;
		return rootObject;
	}

// source/utilities/ifValue.js
/**
	* If source has a value then assign it to an object or call a function.
	*
	* @function ifValue
	* @category utility
	* @param {*} source - The source object to be hasValue checked.
	* @param {Function|Object} target - The target which is either a function or object.
	* @param {*|String} optional - If target is a plain object then it must be a string and is used to assign the property name. Else it's used as the this for the provided function (target).
	* @param {Array} args - The args that would be used if the target is a function and is the params that is applied to the function.
	* @returns {source|undefined} The source object if it passes the hasValue check.
	*
	* @example
	* import { ifValue, assert } from 'Acid';
	* assert(ifValue(1, {}, 'a'), {a:1});
	*/
	function ifValue(source, target, optional, args) {
		if (hasValue(source)) {
			if (isFunction(target)) {
				if (optional) return apply(target, optional, args);
				return target(...args);
			} else if (isPlainObject(target)) {
				target[optional] = source;
				return target;
			}
		}
	}

// source/utilities/inAsync.js
/**
	* Iterates through the given array of async function(s). Each async function is awaited as to ensure synchronous order and is given the supplied object.
	*
	* @function inAsync
	* @type {Function}
	* @category utility
	* @async
	* @param {Array} source - Array of async functions that will be looped through.
	* @param {*} thisBind - Object to use as the "this" within the function.
	* @param {...*} args - Arguments to pass to each function. Every argument after the first (thisBind) is passed to each function.
	* @returns {Array} - An array of the awaited results in source order.
	*
	* @example
	* import { inAsync, assert } from 'Acid';
	* const list = [];
	* await inAsync([
	*   async (firstArgument, index) => { list.push(index + firstArgument.a); },
	*   async (firstArgument, index) => { list.push(index); },
	* ], null, {a: 1});
	* assert(list, [1, 1]);
	*/
	async function inAsync(source, thisBind, ...args) {
		const arrayLength = source.length;
		const results = [];
		if (thisBind) for (let index = 0; index < arrayLength; index++) {
			const callable = source[index];
			results[index] = await callable.call(thisBind, ...args, index, callable);
		}
		else for (let index = 0; index < arrayLength; index++) {
			const callable = source[index];
			results[index] = await source[index](...args, index, callable);
		}
		return results;
	}

// source/utilities/inSync.js
/**
	* Invoke an array of functions in order, optionally bound to `thisBind`. Returns the array of results.
	*
	* @function inSync
	* @category utility
	* @type {Function}
	* @param {Array} source - Array of functions that will be looped through.
	* @param {*} thisBind - Object to use as the "this" within the function.
	* @param {...*} args -The arguments passed to each function. Every argument after the first (thisBind) is passed to each function.
	* @returns {Array} - An array of the results in source order.
	*
	* @example
	* import { inSync, assert } from 'Acid';
	* const collected = [];
	* inSync([() => collected.push(1), () => collected.push(2)]);
	* assert(collected, [1, 2]);
	*/
	function inSync(source, thisBind, ...args) {
		const arrayLength = source.length;
		const results = [];
		if (thisBind) for (let index = 0; index < arrayLength; index++) {
			const callable = source[index];
			results[index] = callable.call(thisBind, ...args, index, callable);
		}
		else for (let index = 0; index < arrayLength; index++) {
			const callable = source[index];
			results[index] = callable(...args, index, callable);
		}
		return results;
	}

// source/utilities/interval.js
/**
	* Registry of setInterval ids with has, get, remove and clear.
	*
	* @example
	* import { intervals } from 'Acid';
	* const id = intervals.set(() => {}, 100);
	* intervals.remove(id);
	*
	* @example
	* import { intervals } from 'Acid';
	* intervals.clear();
	*/
	var Intervals = class extends TimerRegistry {
		cancel(id) {
			clearInterval(id);
		}
		/**
		* Create a setInterval & add it to the list of interval timers.
		*
		* @type {Function}
		* @param {Function} callable - The function to be invoked.
		* @param {Number} time - The time in milliseconds.
		* @param {...*} args - Extra arguments passed to callable, the way setInterval passes them.
		* @returns {Object} - Returns setTimeoutId ID.
		*
		* @example
		* import { intervals } from 'Acid';
		* const id = intervals.set(() => {}, 100);
		* intervals.remove(id);
		*/
		set(callable, time, ...args) {
			const id = setInterval(callable, time, ...args);
			this.list.set(id, true);
			return id;
		}
	};
	const intervals = Intervals.create();
	/**
	* Create an interval timer.
	*
	* @function interval
	* @category function
	* @type {Function}
	* @param {Function} callable - The function to be invoked.
	* @param {Number} time - The time in milliseconds.
	* @param {...*} args - Extra arguments passed to callable, the way setInterval passes them.
	* @returns {Object} - Returns setInterval ID.
	*
	* @example
	* import { interval, clearIntervals } from 'Acid';
	* const id = interval(() => {}, 100);
	* clearIntervals();
	*/
	function interval(callable, time, ...args) {
		return intervals.set(callable, time, ...args);
	}
	/**
	* Clears all intervals tracked by the Intervals registry.
	*
	* @function clearIntervals
	* @category utility
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* import { clearIntervals } from 'Acid';
	* clearIntervals();
	*/
	function clearIntervals() {
		intervals.clear();
	}

// source/utilities/isEqualPlain.js
	function arraysMatch(source, target) {
		const itemCount = source.length;
		if (itemCount !== target.length) return false;
		for (let index = 0; index < itemCount; index++) if (isEqualPlain(source[index], target[index]) === false) return false;
		return true;
	}
	function plainObjectsMatch(source, target) {
		const sourceKeys = keys(source);
		const keyCount = sourceKeys.length;
		if (keyCount !== keys(target).length) return false;
		for (let index = 0; index < keyCount; index++) {
			const key = sourceKeys[index];
			if (Object.hasOwn(target, key) === false || isEqualPlain(source[key], target[key]) === false) return false;
		}
		return true;
	}
	/**
	* Deep-compare arrays and plain objects with the `isEqual` leaf.
	* Dates, maps, sets, and class instances match only by `===`.
	* A cyclic structure is safe: a pair met again while it is still being compared counts as equal.
	*
	* @function isEqualPlain
	* @category utility
	* @param {*} source - Source value.
	* @param {*} target - Value to be compared.
	* @returns {Boolean} - True when the two values match.
	*
	* @example
	* import { isEqualPlain, assert } from 'Acid';
	* assert(isEqualPlain(NaN, NaN), true);
	* assert(isEqualPlain([NaN], [NaN]), true);
	* assert(isEqualPlain({ a: NaN }, { a: NaN }), true);
	* assert(isEqualPlain(0, -0), true);
	* assert(isEqualPlain({ a: [1] }, { a: [1] }), true);
	* assert(isEqualPlain(new Date(0), new Date(0)), false);
	* assert(isEqualPlain(new Set([1]), new Set([1])), false);
	* const sameDate = new Date(0);
	* assert(isEqualPlain(sameDate, sameDate), true);
	*
	* @example
	* import { isEqualPlain, assert } from 'Acid';
	* const cyclicPlainSource = {};
	* cyclicPlainSource.self = cyclicPlainSource;
	* const cyclicPlainTarget = {};
	* cyclicPlainTarget.self = cyclicPlainTarget;
	* assert(isEqualPlain(cyclicPlainSource, cyclicPlainTarget), true);
	* assert(isEqualPlain(cyclicPlainSource, { self: {} }), false);
	*/
	function isEqualPlain(source, target) {
		if (equalLeaf(source, target)) return true;
		if (isArray(source) && isArray(target)) return comparePair(source, target, arraysMatch);
		if (isPlainObject(source) && isPlainObject(target)) return comparePair(source, target, plainObjectsMatch);
		return false;
	}

// source/utilities/isLength.js
/**
	* Checks if `value` is a valid array-like length.
	* `0` is valid. The value must be an integer from `0` through `Number.MAX_SAFE_INTEGER`.
	*
	* @function isLength
	* @category utility
	* @param {*} value - Value to test as a length.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isLength, assert } from 'Acid';
	* assert(isLength(0), true);
	* assert(isLength(3), true);
	* assert(isLength(-1), false);
	* assert(isLength(1.5), false);
	* assert(isLength('3'), false);
	* assert(isLength([]), false);
	* assert(isLength(null), false);
	*/
	function isLength(value) {
		return isSafeInt(value) && value >= 0;
	}

// source/utilities/joinPath.js
/**
	* Joins a parent path and a key with a dot. A falsy parent returns the key alone.
	*
	* @function joinPath
	* @category utility
	* @param {*} parentPath - The path already built. Falsy means there is no parent.
	* @param {*} key - The next segment.
	* @returns {String} - The joined path.
	*
	* @example
	* import { joinPath, assert } from 'Acid';
	* assert(joinPath('a', 'b'), 'a.b');
	* assert(joinPath('', 'a'), 'a');
	* assert(joinPath('a', 0), 'a.0');
	*/
	function joinPath(parentPath, key) {
		if (parentPath) return `${parentPath}.${String(key)}`;
		return String(key);
	}

// source/utilities/map.js
	const mapLoops = Object.freeze({
		array: mapArray,
		arrayAsync: mapAsyncArray,
		object: mapObject,
		objectAsync: mapAsyncObject,
		forOf: forOfMap,
		forOfAsync: forOfMapAsync
	});
	/**
	* Iterates through the calling object and creates a new object based on the calling object's type with the results of the iteratee on every element in the calling object.
	*
	* @function map
	* @category utility
	* @type {Function}
	* @param {Array | object | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
	* @param {Object | Function} [results = {}] - Object that will be used to assign results.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array | object | Function} - A new object of the same calling object's type.
	*
	* @example
	* import { map, assert } from 'Acid';
	* assert(map({a: 1, b: 2, c: 3}, (item) => {
	*   return item * 2;
	* }), {a: 2, b: 4, c: 6});
	*
	* @example
	* import { map, assert } from 'Acid';
	* function double(item) {
	* 	return item * 2;
	* }
	* assert(map([1, 2], double), [2, 4]);
	* assert([...map(new Set([1, 2]), double)], [2, 4]);
	* assert(map(null, double), undefined);
	*/
	function map(source, iteratee, results, thisCall, additionalArg) {
		return dispatchLoop(mapLoops, source, iteratee, results, thisCall, additionalArg);
	}

// source/utilities/memoize.js
/**
	* Caches the result of a function by argument key. The cache lives on `instance.cache` (a Map). By default the first argument is the cache key; pass a `resolver` to customize.
	*
	* @class Memoizer
	* @category utility
	*
	* @example
	* import { Memoizer, assert } from 'Acid';
	* let count = 0;
	* function slow(n) { count++; return n * 2; }
	* const memo = Memoizer.create(slow);
	* memo.run(2); memo.run(2); memo.run(2);
	* assert(count, 1);
	*/
	var Memoizer = class Memoizer {
		static create(method, resolver) {
			return new Memoizer(method, resolver);
		}
		cache = /* @__PURE__ */ new Map();
		constructor(method, resolver) {
			this.method = method;
			this.resolver = resolver;
		}
		run(...args) {
			const key = this.resolver ? this.resolver(...args) : args[0];
			if (this.cache.has(key)) return this.cache.get(key);
			const result = this.method(...args);
			this.cache.set(key, result);
			return result;
		}
		clear() {
			this.cache.clear();
		}
	};

// source/utilities/merge.js
	function mergeEntry(target, sourceItem, sourceKey) {
		if (isUnsafeKey(sourceKey)) return;
		const targetValue = target[sourceKey];
		if (!isPrimitive(targetValue) && (Object.hasOwn(target, sourceKey) || !isFunction(targetValue))) {
			if (isPlainObject(sourceItem) || isArray(sourceItem)) return merge(targetValue, sourceItem);
		}
		target[sourceKey] = sourceItem;
	}
	function mergeSource(target, currentSource) {
		each(currentSource, (sourceItem, sourceKey) => {
			return mergeEntry(target, sourceItem, sourceKey);
		});
	}
	/**
	* Recursively deep assign a target object with a source object. The source objects values are assigned onto the target object's matching properties.
	* A primitive target value is replaced by the source value, never walked into.
	* The keys `__proto__`, `constructor` and `prototype` are skipped. An inherited function such as `toString` is never walked into; the source value becomes an own property instead.
	*
	* @function merge
	* @category utility
	* @type {Function}
	* @param {Object} target - The object which will be modified.
	* @param {...Object} sources - Source objects to merge into the target object.
	* @returns {Object} - Returns target.
	*
	* @example
	* import { merge, assert } from 'Acid';
	* assert(merge([1,2,4],[3]), [3, 2, 4]);
	*
	* @example
	* import { merge, assert } from 'Acid';
	* const merged = merge({}, JSON.parse('{"__proto__":{"pollutedByMergeProto":1},"safe":2}'));
	* merge({}, JSON.parse('{"constructor":{"prototype":{"pollutedByMergeCtor":1}}}'));
	* assert(({}).pollutedByMergeProto, undefined);
	* assert(({}).pollutedByMergeCtor, undefined);
	* assert(merged, { safe: 2 });
	*
	* @example
	* import { merge, assert } from 'Acid';
	* const shadowedByMerge = merge({}, { toString: { pollutedByMergeBuiltin: 1 } });
	* assert(Object.prototype.toString.pollutedByMergeBuiltin, undefined);
	* assert(Object.hasOwn(shadowedByMerge, 'toString'), true);
	*
	* @example
	* import { merge, assert } from 'Acid';
	* class MergeHolder {
	* 	constructor() {
	* 		this.store = { level: 1 };
	* 	}
	* 	get config() {
	* 		return this.store;
	* 	}
	* }
	* const mergeHolder = merge(new MergeHolder(), { config: { extra: 2 } });
	* assert(mergeHolder.store, { level: 1, extra: 2 });
	*
	* @example
	* import { merge, assert } from 'Acid';
	* assert(merge({ a: 1 }, { a: { b: 2 } }), { a: { b: 2 } });
	* assert(merge({ a: 'x' }, { a: [1] }), { a: [1] });
	* assert(merge({ a: { b: 1 } }, { a: { c: 2 } }), { a: { b: 1, c: 2 } });
	*/
	function merge(target, ...sources) {
		each(sources, (currentSource) => {
			return mergeSource(target, currentSource);
		});
		return target;
	}

// source/utilities/mergeFresh.js
	function assignOwnKeys(target, source) {
		const sourceKeys = Object.keys(source);
		const keyCount = sourceKeys.length;
		for (let index = 0; index < keyCount; index++) {
			const key = sourceKeys[index];
			if (isUnsafeKey(key)) continue;
			target[key] = source[key];
		}
	}
	function unionSets(existing, incoming) {
		const united = new Set(existing);
		for (const item of incoming) united.add(item);
		return united;
	}
	function mergeMaps(existing, incoming) {
		const merged = new Map(existing);
		for (const [key, value] of incoming) merged.set(key, value);
		return merged;
	}
	/**
	* Merge two values into a new tree. Plain objects recurse and incoming wins.
	* Arrays concatenate, sets union, and maps merge. Unsafe keys are skipped.
	* A mismatched pair returns the incoming value.
	*
	* @function mergeFresh
	* @category utility
	* @param {*} existing - Value already held.
	* @param {*} incoming - Value being folded in.
	* @returns {*} - A fresh container, or `incoming` when the kinds differ.
	*
	* @example
	* import { mergeFresh, assert } from 'Acid';
	* const original = [1, 2, 4];
	* const merged = mergeFresh(original, [3]);
	* assert(merged, [1, 2, 4, 3]);
	* assert(merged === original, false);
	* assert(original, [1, 2, 4]);
	* const parsed = JSON.parse('{"__proto__":{"marker":1},"safe":2}');
	* const fresh = mergeFresh({}, parsed);
	* assert(Object.getPrototypeOf(fresh) === Object.prototype, true);
	* assert(fresh.marker, undefined);
	* assert(fresh, { safe: 2 });
	* assert(mergeFresh(new Set([1]), new Set([1, 2])), new Set([1, 2]));
	* assert(mergeFresh(new Map([['a', 1]]), new Map([['a', 2], ['b', 3]])), new Map([['a', 2], ['b', 3]]));
	*/
	function mergeFresh(existing, incoming) {
		if (isPlainObject(existing) && isPlainObject(incoming)) {
			const mergedObject = {};
			assignOwnKeys(mergedObject, existing);
			const incomingKeys = Object.keys(incoming);
			const keyCount = incomingKeys.length;
			for (let index = 0; index < keyCount; index++) {
				const key = incomingKeys[index];
				if (isUnsafeKey(key)) continue;
				mergedObject[key] = mergeFresh(existing[key], incoming[key]);
			}
			return mergedObject;
		}
		if (isArray(existing) && isArray(incoming)) return existing.concat(incoming);
		if (isSet(existing) && isSet(incoming)) return unionSets(existing, incoming);
		if (isMap(existing) && isMap(incoming)) return mergeMaps(existing, incoming);
		return incoming;
	}

// source/utilities/model.js
/**
	* Named model registry. `Model.create(name, source)` registers and returns a model; `model(name)` looks one up.
	*
	* @class Model
	* @category utility
	* @param {String} modelName - The name of the model to return.
	* @param {*} modelSource - The value of the model to return.
	* @returns {Model} - The model with the given name.
	*
	* @example
	* import { Model, model, assert } from 'Acid';
	* Model.create('test', {a: 1});
	* assert(model('test'), {a: 1});
	*/
	var Model = class Model {
		static models = /* @__PURE__ */ new Map();
		static create(modelName, modelSource) {
			return new Model(modelName, modelSource);
		}
		constructor(modelName, modelSource) {
			if (hasValue(modelSource)) {
				assign(this, modelSource);
				this.modelName = modelName;
				Model.models.set(modelName, modelSource);
			} else assign(this, modelName);
		}
		delete(modelName) {
			Model.models.delete(modelName || this.modelName);
		}
		set(modelName) {
			if (modelName) this.modelName = modelName;
			Model.models.set(modelName || this.modelName, this);
		}
		has(modelName) {
			return Model.models.has(modelName || this.modelName);
		}
		get(modelName) {
			return Model.models.get(modelName || this.modelName);
		}
	};
	/**
	* Set & Get a model. With both args registers a new model; with only `modelName` returns the registered source.
	*
	* @function model
	* @type {Function}
	* @category utility
	* @param {String} modelName - Name of the model.
	* @param {Object} modelSource - The model object.
	* @returns {*} - The model source or the existing registration.
	*
	* @example
	* import { model, assert } from 'Acid';
	* model('test', {a: 1});
	* assert(model('test'), {a: 1});
	*/
	function modelAccessor(modelName, modelSource) {
		if (hasValue(modelSource)) {
			Model.create(modelName, modelSource);
			return modelSource;
		}
		return Model.models.get(modelName);
	}

// source/utilities/noop.js
/**
	* This method returns undefined.
	*
	* @function noop
	* @category function
	* @type {Function}
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* import { noop, assert } from 'Acid';
	* assert(noop(), undefined);
	*/
	function noop() {}

// source/utilities/overArgs.js
/**
	* Creates a function that runs each transform on its respective argument before invoking the wrapped function.
	*
	* @function overArgs
	* @category utility
	* @type {Function}
	* @param {Function} method - The function to wrap.
	* @param {Function[]} transforms - Functions applied in argument order. Extra arguments past the transforms list pass through unchanged.
	* @returns {Function} - Returns the new wrapped function.
	*
	* @example
	* import { overArgs, assert } from 'Acid';
	* const sum = (a, b) => a + b;
	* const wrapped = overArgs(sum, [(n) => n * 2, (n) => n * 10]);
	* assert(wrapped(1, 2), 22);
	*/
	function applyTransforms(method, transforms, transformsLength, args) {
		const argsLength = args.length;
		const transformed = new Array(argsLength);
		for (let argIndex = 0; argIndex < argsLength; argIndex++) transformed[argIndex] = argIndex < transformsLength ? transforms[argIndex](args[argIndex]) : args[argIndex];
		return method(...transformed);
	}
	function overArgs(method, transforms) {
		const transformsLength = transforms.length;
		return function overArgsWrapper(...args) {
			return applyTransforms(method, transforms, transformsLength, args);
		};
	}

// source/utilities/pair.js
/**
	* Takes the first two arguments given and returns them inside a new array.
	*
	* @function pair
	* @category utility
	* @param {*} argument1 - The source object.
	* @param {*} argument2 - The source object.
	* @returns {Array} The array which holds the pair.
	*
	* @example
	* import { pair, assert } from 'Acid';
	* assert(pair(1, 2), [1, 2]);
	*/
	function pair(argument1, argument2) {
		return [argument1, argument2];
	}

// source/utilities/promise.js
/**
	* A wrapper around the promise constructor.
	*
	* @function promise
	* @type {Function}
	* @category utility
	* @param {Function} callback - Function to be called back.
	* @returns {Promise} - A constructor with a callback function.).
	*
	* @example
	* import { promise, assert } from 'Acid';
	* assert(await promise((resolve) => resolve(42)), 42);
	*/
	function promise(callback) {
		return new Promise(callback);
	}

// source/utilities/retry.js
	function rejectTimedOut(reject, message) {
		reject(new Error(message));
	}
	function settleAndCancel(timerId, settle, outcome) {
		clearTimeout(timerId);
		settle(outcome);
	}
	function raceTimeout(accept, reject, targetPromise, ms, message) {
		const timerId = setTimeout(rejectTimedOut, ms, reject, message);
		targetPromise.then((value) => {
			settleAndCancel(timerId, accept, value);
		}, (error) => {
			settleAndCancel(timerId, reject, error);
		});
	}
	/**
	* Invokes an async function, retrying on rejection up to `attempts` times with optional backoff delay.
	*
	* @function retry
	* @category utility
	* @async
	* @type {Function}
	* @param {Function} method - The async function to invoke.
	* @param {Object} [options] - Retry options.
	* @param {Number} [options.attempts=3] - Total attempts including the first.
	* @param {Number} [options.wait=0] - Initial wait between attempts (ms).
	* @param {Number} [options.factor=1] - Multiplier applied to wait between attempts (e.g. 2 for exponential).
	* @returns {Promise} - Resolves with the method's value or rejects with the last error.
	*
	* @example
	* import { retry, assert } from 'Acid';
	* let attempts = 0;
	* const result = await retry(async () => {
	*   attempts++;
	*   if (attempts < 3) throw new Error('not yet');
	*   return 'ok';
	* }, { attempts: 5, wait: 1 });
	* assert(result, 'ok');
	*/
	async function retry(method, { attempts = 3, wait = 0, factor = 1 } = {}) {
		let lastError;
		let currentWait = wait;
		for (let attempt = 0; attempt < attempts; attempt++) try {
			return await method(attempt);
		} catch (error) {
			lastError = error;
			if (attempt < attempts - 1 && currentWait > 0) {
				await delay(currentWait);
				currentWait *= factor;
			}
		}
		throw lastError;
	}
	/**
	* Wraps a promise with a timeout that rejects when not settled in time.
	*
	* @function withTimeout
	* @category utility
	* @async
	* @type {Function}
	* @param {Promise|Function} target - A promise or a function returning a promise.
	* @param {Number} ms - Timeout in milliseconds.
	* @param {String} [message='Timed out'] - Error message used when the timeout fires.
	* @returns {Promise} - Resolves with the target's value or rejects on timeout.
	*
	* @example
	* import { withTimeout, delay, assert } from 'Acid';
	* assert(await withTimeout(delay(10, 'fast'), 100), 'fast');
	*/
	function withTimeout(target, ms, message = "Timed out") {
		const targetPromise = isFunction(target) ? target() : target;
		return new Promise((accept, reject) => {
			raceTimeout(accept, reject, targetPromise, ms, message);
		});
	}

// source/utilities/set.js
	const numericKeyPattern = /^\d+$/;
	/**
	* Travels down an object based on a path string and sets a value on the last segment.
	* Auto-creates missing intermediate objects (or arrays when the next segment is a numeric index).
	* A path holding `__proto__`, `constructor` or `prototype` leaves the target unchanged.
	* An inherited function such as `toString` is never walked into; it is shadowed by a new own container.
	*
	* @function set
	* @category utility
	* @type {Function}
	* @param {Object} target - Object to traverse and set a value on.
	* @param {String|Array} propertyString - Dot/bracket path or pre-tokenized array of keys.
	* @param {*} value - Value to assign at the end of the path.
	* @returns {Object} - Returns the original target.
	*
	* @example
	* import { set, assert } from 'Acid';
	* const objectTarget = { post: { like: ['a', 'b', 'c'] } };
	* set(objectTarget, 'post.like[2]', 'g');
	* assert(objectTarget.post.like[2], 'g');
	*
	* @example
	* import { set, assert } from 'Acid';
	* const guarded = { safe: 1 };
	* set(guarded, '__proto__.pollutedBySetProto', 1);
	* set(guarded, 'constructor.prototype.pollutedBySetCtor', 1);
	* set(guarded, [['__proto__'], 'pollutedBySetArray'], 1);
	* assert(({}).pollutedBySetProto, undefined);
	* assert(({}).pollutedBySetCtor, undefined);
	* assert(({}).pollutedBySetArray, undefined);
	* assert(guarded, { safe: 1 });
	*
	* @example
	* import { set, assert } from 'Acid';
	* const shadowedBySet = set({}, 'toString.pollutedBySetBuiltin', 1);
	* set(shadowedBySet, 'hasOwnProperty.pollutedBySetBuiltin', 1);
	* assert(Object.prototype.toString.pollutedBySetBuiltin, undefined);
	* assert(Object.prototype.hasOwnProperty.pollutedBySetBuiltin, undefined);
	* assert(Object.hasOwn(shadowedBySet, 'toString'), true);
	* assert(shadowedBySet.toString.pollutedBySetBuiltin, 1);
	*
	* @example
	* import { set, assert } from 'Acid';
	* class SetHolder {
	* 	constructor() {
	* 		this.store = { level: 1 };
	* 	}
	* 	get config() {
	* 		return this.store;
	* 	}
	* }
	* const setHolder = set(new SetHolder(), 'config.extra', 2);
	* assert(setHolder.store, { level: 1, extra: 2 });
	*
	* @example
	* import { set, assert } from 'Acid';
	* assert(set({ a: 'x' }, 'a.b', 1), { a: { b: 1 } });
	* assert(set({}, 'a.0.b', 1), { a: [{ b: 1 }] });
	* const protoTarget = {};
	* set(protoTarget, '__proto__.x', 1);
	* assert(protoTarget, {});
	* assert(Object.prototype.x, undefined);
	*/
	function set(target, propertyString, value) {
		if (!target) return target;
		const pathArray = isArray(propertyString) ? propertyString : toPath(propertyString);
		if (pathArray.some(isUnsafeKey)) return target;
		const lastIndex = pathArray.length - 1;
		let link = target;
		for (let index = 0; index < lastIndex; index++) {
			const key = pathArray[index];
			const nextLink = link[key];
			if (isPrimitive(nextLink) || !Object.hasOwn(link, key) && isFunction(nextLink)) {
				const nextKey = pathArray[index + 1];
				const container = numericKeyPattern.test(nextKey) ? [] : {};
				link[key] = container;
				link = container;
			} else link = nextLink;
		}
		link[pathArray[lastIndex]] = value;
		return target;
	}

// source/utilities/setValue.js
/**
	* Appends/sets `value` on `source`, dispatching to the appropriate write method. Prefers `push`/`add` for collections, falls back to property assignment using `key`.
	*
	* @function setValue
	* @category utility
	* @type {Function}
	* @param {Array|Set|Object} source - Target to set into.
	* @param {*} value - Value to set.
	* @param {String|Number} [key] - Optional key for plain-object assignment.
	* @returns {Array|Set|Object} - The source after assignment.
	*
	* @example
	* import { setValue, assert } from 'Acid';
	* const arr = [];
	* setValue(arr, 'x');
	* assert(arr, ['x']);
	*/
	function setValue(source, value, key) {
		if (isNumber(key) && isArray(source)) source[key] = value;
		else if (isFunction(source.push)) source.push(value);
		else if (isFunction(source.add)) source.add(value);
		else source[key] = value;
		return source;
	}

// source/utilities/setKey.js
/**
	* Sets `value` on `source` under `key`, dispatching to the appropriate write method based on source type. Falls back to property assignment for unknown shapes.
	*
	* @function setKey
	* @category utility
	* @type {Function}
	* @param {Object|Array|Map|Set} source - Target to set into.
	* @param {String|Number} key - Key/index used to set.
	* @param {*} value - Value to assign.
	* @returns {Object|Array|Map|Set} - The source after assignment.
	*
	* @example
	* import { setKey, assert } from 'Acid';
	* assert(setKey({}, 'a', 1).a, 1);
	* const map = new Map();
	* setKey(map, 'k', 2);
	* assert(map.get('k'), 2);
	*/
	function setKey(source, key, value) {
		if (key && isPlainObject(source)) source[key] = value;
		else if (isNumber(key) && isArray(source)) source[key] = value;
		else if (isFunction(source.set)) source.set(key, value);
		else return setValue(source, value, key);
		return source;
	}

// source/utilities/store.js
/**
	* Reactive store backed by a Proxy. Nested plain-object branches are wrapped recursively so writes anywhere in the tree go through `Store.proxyHandler`. Read `.data` to interact with the proxied tree; `.source` exposes the underlying object.
	*
	* @class Store
	* @category utility
	*
	* @example
	* import { Store, assert } from 'Acid';
	* const store = Store.create({a: 1});
	* store.data.a = 2;
	* assert(store.source.a, 2);
	*/
	var Store = class Store {
		static proxyHandler = { set(proxySource, property, value) {
			proxySource[property] = isPlainObject(value) ? Store.create(value) : value;
			return true;
		} };
		static create(source = {}) {
			return new Store(source);
		}
		constructor(source = {}) {
			this.source = source;
			if (!isPlainObject(source)) return;
			eachObject(source, wrapNestedStore);
			this.data = new Proxy(source, Store.proxyHandler);
		}
	};
	function wrapNestedStore(value, key, source) {
		if (isPlainObject(value)) source[key] = Store.create(value);
	}

// source/utilities/stubArray.js
/**
	* This method returns a new empty array.
	*
	* @function stubArray
	* @category utility
	* @type {Function}
	* @returns {Array} - Returns the new empty array.
	*
	* @example
	* import { stubArray, assert } from 'Acid';
	* assert(stubArray(), []);
	*/
	function stubArray() {
		return [];
	}

// source/utilities/stubFalse.js
/**
	* This method returns false.
	*
	* @function stubFalse
	* @category utility
	* @type {Function}
	* @returns {Boolean} - Returns false.
	*
	* @example
	* import { stubFalse, assert } from 'Acid';
	* assert(stubFalse(), false);
	*/
	function stubFalse() {
		return false;
	}

// source/utilities/stubObject.js
/**
	* This method returns a new empty object.
	*
	* @function stubObject
	* @category utility
	* @type {Function}
	* @returns {Object} - Returns the new empty object.
	*
	* @example
	* import { stubObject, assert } from 'Acid';
	* assert(stubObject(), {});
	*/
	function stubObject() {
		return {};
	}

// source/utilities/stubString.js
/**
	* This method returns a new empty string.
	*
	* @function stubString
	* @category utility
	* @type {Function}
	* @returns {String} - Returns the new empty string.
	*
	* @example
	* import { stubString, assert } from 'Acid';
	* assert(stubString(), '');
	*/
	function stubString() {
		return "";
	}

// source/utilities/stubTrue.js
/**
	* This method returns true.
	*
	* @function stubTrue
	* @category utility
	* @type {Function}
	* @returns {Boolean} - Returns true.
	*
	* @example
	* import { stubTrue, assert } from 'Acid';
	* assert(stubTrue(), true);
	*/
	function stubTrue() {
		return true;
	}

// source/utilities/times.js
/**
	* Iterates based on the amount given invoking the iteratee with the current index as an argument.
	*
	* @function times
	* @category utility
	* @type {Function}
	* @param {Number} amount - The amount of times to loop invoking the iteratee.
	* @param {Function} iteratee - Transformation function which is passed index.
	* @param {*} [contextThis] - Optional `this` binding for the iteratee.
	* @returns {undefined} - Nothing.
	*
	* @example
	* import { times, assert } from 'Acid';
	* const collected = [];
	* times(3, (item) => { collected.push(item); });
	* assert(collected, [0, 1, 2]);
	*/
	function times(amount, iteratee, contextThis) {
		if (contextThis) {
			for (let index = 0; index < amount; index++) iteratee.call(contextThis, index);
			return;
		}
		for (let index = 0; index < amount; index++) iteratee(index);
	}
	/**
	* Iterates based on the amount given and maps the results returned by the iteratee each time to an array.
	*
	* @function timesMap
	* @category utility
	* @type {Function}
	* @param {Number} amount - The amount of times to loop invoking the iteratee.
	* @param {Function} iteratee - Transformation function which is passed index.
	* @param {Array} [results = []] - Array that will have iteratee return pushed to.
	* @returns {Array} - An array with iteratee's returned values.
	*
	* @example
	* import { timesMap, assert } from 'Acid';
	* assert(timesMap(3, (item) => item), [0, 1, 2]);
	*/
	function timesMap(amount, iteratee, results = []) {
		for (let index = 0; index < amount; index++) results[index] = iteratee(index);
		return results;
	}

// source/utilities/timesAsync.js
/**
	* Asynchronously iterates based on the amount given awaiting on the iteratee with the current index as an argument.
	*
	* @async
	* @function timesAsync
	* @category utility
	* @type {Function}
	* @param {Number} amount - The amount of times to loop invoking the iteratee.
	* @param {Function} iteratee - Transformation function which is passed index.
	* @param {*} [contextThis] - Optional `this` binding for the iteratee.
	* @returns {undefined} - Nothing.
	*
	* @example
	* import { timesAsync, assert } from 'Acid';
	* const collected = [];
	* await timesAsync(3, async (item) => { collected.push(item); });
	* assert(collected, [0, 1, 2]);
	*/
	async function timesAsync(amount, iteratee, contextThis) {
		if (contextThis) {
			for (let index = 0; index < amount; index++) await iteratee.call(contextThis, index);
			return;
		}
		for (let index = 0; index < amount; index++) await iteratee(index);
	}
	/**
	* Asynchronously iterates based on the amount given and maps the awaited results to an array.
	*
	* @async
	* @function timesMapAsync
	* @category array
	* @type {Function}
	* @param {Number} amount - The amount of times to loop invoking the iteratee.
	* @param {Function} iteratee - Transformation function which is passed index.
	* @param {Array} [results = []] - Array that will have iteratee return pushed to.
	* @returns {Array} - An array with iteratee's returned values.
	*
	* @example
	* import { timesMapAsync, assert } from 'Acid';
	* assert(await timesMapAsync(3, async (item) => item), [0, 1, 2]);
	*/
	async function timesMapAsync(amount, iteratee, results = []) {
		for (let index = 0; index < amount; index++) results[index] = await iteratee(index);
		return results;
	}

// source/utilities/toggle.js
/**
	* Performs a toggle between 2 values using a deep or strict comparison.
	*
	* @function toggle
	* @type {Function}
	* @category utility
	* @param {(string|number|Object|Array)} value - Strictly compared against on & off arguments.
	* @param {(string|number|Object|Array)} on - The first object to be compared to.
	* @param {(string|number|Object|Array)} off - The second object to be compared to.
	* @returns {(string|number|Object|Array)} - The opposing value to the current.
	*
	* @example
	* import { toggle, assert } from 'Acid';
	* assert(toggle(true, true, false), false);
	* assert(toggle(false, true, false), true);
	*/
	function toggle(value, on = true, off = false) {
		return isEqual(on, value) ? off : on;
	}

// source/utilities/uid.js
/**
	* Unique ID Generator Module.
	*
	* @module utility/uid
	*/
	/**
	* Creates a unique numerical recyclable ID generator. The IDs are numerically ascending however freed ids are recycled when available, oldest freed first. Freeing an id twice, or an id that was never handed out, is ignored.
	*
	* @class UniqID
	* @type {Class}
	* @category utility
	* @returns {UniqID} - Returns a new instance of UniqID.
	*
	* @example
	* import { UniqID, assert } from 'Acid';
	* const gen = UniqID.create();
	* assert(gen.get(), 0);
	* assert(gen.get(), 1);
	* gen.free(0);
	* assert(gen.get(), 0);
	*
	* @example
	* import { UniqID, assert } from 'Acid';
	* const gen = UniqID.create();
	* gen.get();
	* gen.get();
	* gen.get();
	* gen.free(1);
	* gen.free(0);
	* assert(gen.get(), 1);
	* assert(gen.get(), 0);
	*
	* @example
	* import { UniqID, assert } from 'Acid';
	* const other = UniqID.create();
	* other.get();
	* other.get();
	* other.free(0);
	* other.free(0);
	* assert(other.get(), 0);
	* assert(other.get(), 2);
	*
	* @example
	* import { UniqID, assert } from 'Acid';
	* const fresh = UniqID.create();
	* fresh.free(99);
	* assert(fresh.get(), 0);
	* assert(fresh.get(), 1);
	*
	* @example
	* import { UniqID, assert } from 'Acid';
	* const resetting = UniqID.create();
	* resetting.get();
	* resetting.get();
	* resetting.free(1);
	* resetting.free(0);
	* assert(resetting.get(), 0);
	*/
	var UniqID = class UniqID {
		static create() {
			return new UniqID();
		}
		totalActive = 0;
		freed = /* @__PURE__ */ new Set();
		totalFree = 0;
		/**
		* Generates a new ID or recycle one that is no longer used.
		*
		* @function get
		* @class UniqID
		* @category utility
		* @type {Function}
		* @returns {Number} - Returns a unique id.
		*
		* @example
		* import { UniqID, assert } from 'Acid';
		* const gen = UniqID.create();
		* assert(gen.get(), 0);
		*/
		get() {
			if (this.freed.size > 0) {
				const recycledId = this.freed.values().next().value;
				this.freed.delete(recycledId);
				this.totalFree--;
				return recycledId;
			}
			const newId = this.totalActive;
			this.totalActive++;
			return newId;
		}
		/**
		* Frees an UID so that it may be recycled for later use. Ids freed twice or never handed out are ignored.
		*
		* @function free
		* @class UniqID
		* @category utility
		* @type {Function}
		* @param {Number} id - Number to be freed.
		* @returns {undefined} - Nothing is returned.
		*
		* @example
		* import { UniqID, assert } from 'Acid';
		* const gen = UniqID.create();
		* assert(gen.get(), 0);
		* gen.free(0);
		* assert(gen.get(), 0);
		*/
		free(id) {
			if (!(Number.isInteger(id) && id >= 0 && id < this.totalActive) || this.freed.has(id)) return;
			this.freed.add(id);
			this.totalFree++;
			const isActive = this.totalActive > 0;
			const shouldReset = this.totalActive === this.totalFree;
			if (isActive && shouldReset) this.reset();
		}
		reset() {
			this.totalActive = 0;
			this.freed.clear();
			this.totalFree = 0;
		}
	};
	/**
	* A built in constructed instance of UniqID. Creates a unique numerical recyclable ID. The IDs are numerically ascending however freed ids are recycled oldest first.
	*
	* @function uniqID
	* @category utility
	*
	* @example
	* import { uniqID, assert } from 'Acid';
	* assert(uniqID.get(), 0);
	* assert(uniqID.get(), 1);
	* uniqID.free(0);
	* assert(uniqID.get(), 0);
	*/
	const uniqID = UniqID.create();

// source/utilities/uuid.js
	function fillPlaceholder(placeholder) {
		const random = Math.random() * 16 | 0;
		return (placeholder === "x" ? random : random & 3 | 8).toString(16);
	}
	/**
	* Generates an RFC 4122 v4 UUID string. Uses crypto.randomUUID when available, otherwise falls back
	* to Math.random (not cryptographically secure). Do not use the fallback for security-critical IDs.
	*
	* @function uuid
	* @category utility
	* @type {Function}
	* @returns {String} - A 36-character UUID v4 string.
	*
	* @example
	* import { uuid, assert } from 'Acid';
	* assert(uuid().length, 36);
	*/
	const cryptoRef = globalThis.crypto;
	const hasNativeUUID = isFunction(cryptoRef?.randomUUID);
	function uuid() {
		if (hasNativeUUID) return cryptoRef.randomUUID();
		return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replaceAll(/[xy]/g, fillPlaceholder);
	}

// source/utilities/virtualStorage.js
/**
	* Virtual storage interface over a provided object. Defaults to a Map. Acts as a temporary storage shim for localStorage when not available.
	*
	* @class VirtualStorage
	* @category utility
	* @param {*} initialObject - Initial object to be used as the storage object the default being a Map.
	* @returns {VirtualStorage} - Returns a new VirtualStorage instance.
	*
	* @example
	* import { VirtualStorage, assert } from 'Acid';
	* const store = VirtualStorage.create();
	* store.setItem('key', 'value');
	* assert(store.getItem('key'), 'value');
	*/
	var VirtualStorage = class VirtualStorage {
		static create(initialObject) {
			return new VirtualStorage(initialObject);
		}
		constructor(initialObject = /* @__PURE__ */ new Map()) {
			this.items = initialObject;
			this.isMap = isMap(initialObject);
		}
		/**
		* Get an item from the virtual storage.
		*
		* @param {String} key - The key used to store the data.
		* @returns {*} - Stored value or undefined.
		*
		* @example
		* import { VirtualStorage, assert } from 'Acid';
		* const store = VirtualStorage.create();
		* store.setItem('key', 'value');
		* assert(store.getItem('key'), 'value');
		*/
		getItem(key) {
			if (this.isMap) return this.items.get(key);
			return this.items[key];
		}
		get(...args) {
			return this.getItem(...args);
		}
		hasItem(key) {
			if (this.isMap) return this.items.has(key);
			return hasValue(this.items[key]);
		}
		has(...args) {
			return this.hasItem(...args);
		}
		/**
		* Save an item to the virtual storage.
		*
		* @param {String} key - The key used to store the data.
		* @param {*} value - Value to store.
		* @returns {VirtualStorage} - Returns this instance.
		*
		* @example
		* import { VirtualStorage, assert } from 'Acid';
		* const store = VirtualStorage.create();
		* store.setItem('title', 'value');
		* assert(store.getItem('title'), 'value');
		*/
		setItem(key, value) {
			if (this.isMap) this.items.set(key, value);
			else this.items[key] = value;
			return this;
		}
		set(...args) {
			return this.setItem(...args);
		}
		/**
		* Clears all data from the virtual storage.
		*
		* @returns {VirtualStorage} - Returns this instance.
		*
		* @example
		* import { VirtualStorage, assert } from 'Acid';
		* const store = VirtualStorage.create();
		* store.setItem('key', 'value');
		* store.clear();
		* assert(store.getItem('key'), undefined);
		*/
		clear() {
			if (this.isMap) this.items.clear();
			else this.items = cloneType(this.items);
			return this;
		}
		/**
		* Remove an item from the virtual storage.
		*
		* @param {String} key - The key used to remove data.
		* @returns {VirtualStorage} - Returns this instance.
		*
		* @example
		* import { VirtualStorage, assert } from 'Acid';
		* const store = VirtualStorage.create();
		* store.setItem('key', 'value');
		* store.removeItem('key');
		* assert(store.getItem('key'), undefined);
		*/
		removeItem(key) {
			if (this.isMap) this.items.delete(key);
			else this.items[key] = null;
			return this;
		}
		remove(...args) {
			return this.removeItem(...args);
		}
	};

// source/browser/agent.js
	const agentFlags = {};
	/**
	* Checks to see of the browser agent has a string.
	*
	* @function isAgent
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} source - The string to search for.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isAgent, assert } from 'Acid';
	* assert(isAgent('NotThere'), false);
	*/
	function isAgent(source) {
		return hasValue(source) ? agentFlags[source] : keys(agentFlags);
	}
	function storeBrand(value) {
		agentFlags[value.brand] = value.version;
	}
	function storeToken(item) {
		agentFlags[item] = true;
	}
	const userAgent = globalThis.navigator?.userAgentData;
	if (userAgent) {
		if (isTrue(userAgent.mobile)) agentFlags.mobile = true;
		eachArray(userAgent.brands, storeBrand);
	} else if (globalThis.navigator?.userAgent) {
		let userAgentNormalized = globalThis.navigator.userAgent.toLowerCase();
		userAgentNormalized = userAgentNormalized.replaceAll("_", ".");
		userAgentNormalized = userAgentNormalized.replaceAll(/[#,;()]/g, "");
		const userAgentSplit = userAgentNormalized.split(/ |\//);
		eachArray(userAgentSplit, storeToken);
	}

// source/browser/append.js
/**
	* Append a DOM node.
	*
	* @function append
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @ignore
	* @param {Node} parentNode - The parent node.
	* @param {Node} child - The node to be appended.
	* @returns {undefined} - Returns the child.
	*/
	function append(parentNode, child) {
		parentNode.appendChild(child);
		return child;
	}

// source/browser/attribute.js
	function readAttribute(item) {
		return this.getAttribute(item);
	}
	function writeAttribute(item, key) {
		this.setAttribute(key, item);
	}
	/**
	* Assign attributes to a DOM node.
	*
	* @function nodeAttribute
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @async
	* @param {Node} node - The DOM node.
	* @param {Object|Array} object - Object with key being the attribute name and the value being the attribute value. If an array is given it will get the values corresponding to the array items.
	* @returns {Object|Node} - If using an array this returns an object of attribute names as keys and their values as the property value. If using an object this will return the provided node.
	*
	* @example
	* nodeAttribute(document.body, { 'data-example': 'test'});
	*/
	function nodeAttribute(node, object) {
		if (isArray(object)) return zipObject(object, mapArray(object, readAttribute, [], node));
		eachObject(object, writeAttribute, node);
		return node;
	}

// source/browser/clipboard.js
/**
	* Copies text to the system clipboard via the async Clipboard API.
	*
	* @function copyToClipboard
	* @category browser
	* @ignoreTest
	* @async
	* @type {Function}
	* @param {String} text - Text to copy.
	* @returns {Promise<void>}
	*
	* @example
	* import { copyToClipboard } from 'Acid';
	* await copyToClipboard('hello');
	*/
	function copyToClipboard(text) {
		return navigator.clipboard.writeText(text);
	}
	/**
	* Reads text from the system clipboard via the async Clipboard API.
	*
	* @function readFromClipboard
	* @category browser
	* @ignoreTest
	* @async
	* @type {Function}
	* @returns {Promise<String>} - The clipboard text.
	*
	* @example
	* import { readFromClipboard } from 'Acid';
	* const text = await readFromClipboard();
	*/
	function readFromClipboard() {
		return navigator.clipboard.readText();
	}

// source/browser/console.js
	function generateTheme(color, background) {
		return `color:${color};background:${background};`;
	}
	const themes = {
		alert: generateTheme("#fff", "#f44336"),
		important: generateTheme("#fff", "#E91E63"),
		notify: generateTheme("#fff", "#651FFF"),
		warning: generateTheme("#000", "#FFEA00")
	};
	/**
	* Console.trace wrapper with theme support.
	*
	* @function cnsl
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Object} value - The value to be logged.
	* @param {String} themeName - The name of the theme to be used.
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* cnsl('Lucy', 'notify');
	* // 'Lucy'
	*/
	function cnsl(value, themeName) {
		const data = isString(value) ? value : stringify(value);
		const style = `${Object.hasOwn(themes, themeName) ? themes[themeName] : ""}font-size:13px;padding:2px 5px;border-radius:2px;`;
		if (themeName === "alert" || themeName === "warning") return console.trace(`%c${data}`, style);
		console.log(`%c${data}`, style);
	}
	/**
	* Create color themes for cnsl method.
	*
	* @function cnslTheme
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} themeName - The name of the theme.
	* @param {String} color - The text color.
	* @param {String} background - The background color of the block.
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* cnslTheme('BlackNWhite', '#fff', '#000');
	*/
	function cnslTheme(themeName, color, background) {
		themes[themeName] = generateTheme(color, background);
	}

// source/browser/cookie.js
	const unsafeCookieAttribute = /[;=\u0000-\u001F\u007F]/;
	function isSafeCookieAttribute(value) {
		return !unsafeCookieAttribute.test(String(value));
	}
	/**
	* Returns the value of a document cookie by name, or undefined.
	*
	* @function getCookie
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} cookieName - Cookie name.
	* @returns {String|undefined} - Decoded cookie value.
	*
	* @example
	* import { getCookie } from 'Acid';
	* getCookie('session');
	*/
	function getCookie(cookieName) {
		const prefix = `${encodeURIComponent(cookieName)}=`;
		const cookieEntries = document.cookie.split("; ");
		const cookieCount = cookieEntries.length;
		for (let index = 0; index < cookieCount; index++) {
			const cookieEntry = cookieEntries[index];
			if (cookieEntry.startsWith(prefix)) return decodeURIComponent(cookieEntry.slice(prefix.length));
		}
	}
	/**
	* Sets a document cookie. Defaults to path '/'. The name and value are URI-encoded.
	* A path, domain, or sameSite containing ';', '=', or a control character is refused and nothing is written.
	*
	* @function setCookie
	* @category browser
	* @type {Function}
	* @param {String} cookieName - Cookie name. URI-encoded before it is written.
	* @param {String} cookieValue - Cookie value. URI-encoded before it is written.
	* @param {Object} [options] - Cookie attributes.
	* @param {Number} [options.maxAge] - Max-age in seconds.
	* @param {Date} [options.expires] - Expiry date.
	* @param {String} [options.path='/'] - Cookie path.
	* @param {String} [options.domain] - Cookie domain.
	* @param {String} [options.sameSite] - SameSite policy.
	* @param {Boolean} [options.secure] - Secure flag.
	* @returns {undefined}
	*
	* @example
	* import path from 'node:path';
	* import { pathToFileURL } from 'node:url';
	* import { assert } from 'Acid';
	* const { setCookie } = await import(pathToFileURL(path.resolve('source/browser/cookie.js')).href);
	* globalThis.document = { cookie: '' };
	* setCookie('na;me', 'va;lue', { maxAge: 3600, sameSite: 'Lax', secure: true });
	* const written = globalThis.document.cookie;
	* delete globalThis.document;
	* assert(written, 'na%3Bme=va%3Blue; Max-Age=3600; Path=/; SameSite=Lax; Secure');
	*
	* @example
	* import path from 'node:path';
	* import { pathToFileURL } from 'node:url';
	* import { assert } from 'Acid';
	* const { setCookie } = await import(pathToFileURL(path.resolve('source/browser/cookie.js')).href);
	* globalThis.document = { cookie: '' };
	* setCookie('lang', 'en', { path: '/; Domain=evil.com' });
	* setCookie('lang', 'en', { domain: 'evil.com; Secure' });
	* setCookie('lang', 'en', { sameSite: 'Lax=1' });
	* setCookie('lang', 'en', { path: '/ok\nDomain=evil.com' });
	* setCookie('lang', 'en', { maxAge: '1; Domain=evil.com' });
	* const written = globalThis.document.cookie;
	* delete globalThis.document;
	* assert(written, '');
	*/
	function setCookie(cookieName, cookieValue, options = {}) {
		const { maxAge, expires, path = "/", domain, sameSite, secure } = options;
		if (!isSafeCookieAttribute(path)) return;
		if (domain && !isSafeCookieAttribute(domain)) return;
		if (sameSite && !isSafeCookieAttribute(sameSite)) return;
		let expiresText;
		if (expires) {
			expiresText = expires.toUTCString();
			if (!isSafeCookieAttribute(expiresText)) return;
		}
		if (!isUndefined(maxAge) && !isSafeCookieAttribute(maxAge)) return;
		let cookieString = `${encodeURIComponent(cookieName)}=${encodeURIComponent(cookieValue)}`;
		if (!isUndefined(maxAge)) cookieString += `; Max-Age=${maxAge}`;
		if (expiresText) cookieString += `; Expires=${expiresText}`;
		if (path) cookieString += `; Path=${path}`;
		if (domain) cookieString += `; Domain=${domain}`;
		if (sameSite) cookieString += `; SameSite=${sameSite}`;
		if (secure) cookieString += "; Secure";
		document.cookie = cookieString;
	}
	/**
	* Deletes a cookie by setting its expiry in the past.
	*
	* @function removeCookie
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} cookieName - Cookie name.
	* @param {Object} [options] - Path/domain must match the original cookie to delete it.
	* @returns {undefined}
	*
	* @example
	* import { removeCookie } from 'Acid';
	* removeCookie('session');
	*/
	function removeCookie(cookieName, options = {}) {
		setCookie(cookieName, "", {
			...options,
			maxAge: 0
		});
	}

// source/browser/createElementFromHTML.js
/**
	* The first element of an HTML string, parsed through a template.
	* Requires `document`. Where the DOM is absent, calling it throws.
	*
	* @function createElementFromHTML
	* @category browser
	* @param {String} htmlString - HTML markup.
	* @returns {Element|null} - The first element child, or null when the markup has none.
	*
	* @example
	* import path from 'node:path';
	* import { pathToFileURL } from 'node:url';
	* import { assert } from 'Acid';
	* const { createElementFromHTML } = await import(pathToFileURL(path.resolve('source/browser/createElementFromHTML.js')).href);
	* let failed = false;
	* try {
	* 	createElementFromHTML('<p>a</p>');
	* } catch (error) {
	* 	failed = error.name === 'ReferenceError';
	* }
	* assert(failed, true);
	*/
	function createElementFromHTML(htmlString) {
		const template = document.createElement("template");
		template.innerHTML = htmlString.trim();
		return template.content.firstElementChild;
	}

// source/browser/event.js
/**
	* Attaches an event listener to a node.
	*
	* @function eventAdd
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Node} node - Given node.
	* @param {String} eventName - A string representing the event type.
	* @param {Object|Function} callback - The object which receives a notification when an event of the specified type occurs.
	* @param {Boolean} useCapture - The default value is false, which will use the bubbling propagation, when the value is set to true, the event uses the capturing propagation.
	* @returns {Node} - Returns given node.
	*
	* @example
	* eventAdd(document.body, 'click', () => {console.log('CLICKED');});
	* // = > document.body
	*/
	function eventAdd(node, eventName, callback, useCapture) {
		node.addEventListener(eventName, callback, useCapture);
		return node;
	}
	/**
	* Attaches an event listener to a node.
	*
	* @function eventRemove
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Node} node - Given node.
	* @param {String} eventName - A string representing the event type.
	* @param {Object|Function} callback - The object which receives a notification when an event of the specified type occurs.
	* @param {Boolean} useCapture - The default value is false, which will use the bubbling propagation, when the value is set to true, the event uses the capturing propagation.
	* @returns {Node} - Returns given node.
	*
	* @example
	* eventRemove(document.body, () => {console.log('CLICKED');});
	* // = > Undefined
	*/
	function eventRemove(node, eventName, callback, useCapture) {
		node.removeEventListener(eventName, callback, useCapture);
		return node;
	}

// source/browser/info.js
	const protocol = globalThis.location?.protocol;
	const protocolSocket = protocol === "http:" ? "ws" : "wss";
	const hostname = globalThis.location?.hostname;
	/**
	* Holds client hardware, browser, and host info.
	*
	* @memberof $
	* @category browser
	* @ignoreTest
	* @property {Object} info - Client hardware & host info.
	* @type {Object}
	*/
	const info = {
		hardware: { cores: globalThis.navigator?.hardwareConcurrency },
		host: {
			name: hostname,
			protocol,
			protocolSocket
		}
	};

// source/browser/ready.js
/**
	* Runs a function if the document has finished loading. If not, add an eventlistener.
	*
	* @function isDocumentReady
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Function} callable - Function to be run.
	* @returns {Boolean|Function} - If the document is ready, returns a function. If not, return false.
	*
	* @example
	* isDocumentReady(() => {return 1});
	*/
	function isDocumentReady(callable) {
		if (typeof document === "undefined") return false;
		const state = document.readyState;
		if (state === "interactive" || state === "complete") return callable ? callable() : true;
		if (callable) eventAdd(document, "DOMContentLoaded", callable);
		return false;
	}

// source/browser/dimensions.js
	function saveDimensions() {
		assign(info, {
			bodyHeight: document.body.offsetHeight,
			bodyWidth: document.body.offsetWidth,
			windowHeight: globalThis.innerHeight,
			windowWidth: globalThis.innerWidth
		});
	}
	/**
	* Save current document & window dimensions to the info property.
	*
	* @function updateDimensions
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* updateDimensions();
	*/
	function updateDimensions() {
		saveDimensions();
	}
	if (!isUndefined(globalThis.window)) {
		isDocumentReady(updateDimensions);
		eventAdd(globalThis, "load", updateDimensions, true);
		eventAdd(globalThis, "resize", updateDimensions, true);
	}

// source/browser/download.js
/**
	* Triggers a browser download for a Blob or string content.
	*
	* @function download
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Blob|String} source - Blob or string contents to download.
	* @param {String} filename - Suggested filename.
	* @param {String} [mime='application/octet-stream'] - MIME type when source is a string.
	* @returns {undefined}
	*
	* @example
	* import { download } from 'Acid';
	* download('hello world', 'hello.txt', 'text/plain');
	*/
	function download(source, filename, mime = "application/octet-stream") {
		const blob = source instanceof Blob ? source : new Blob([source], { type: mime });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = filename;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(URL.revokeObjectURL, 0, url);
	}

// source/browser/frag.js
/**
	* Create a document fragment.
	*
	* @function createFragment
	* @category browser
	* @type {Function}
	* @ignore
	* @returns {Fragment} - Returns a new document fragment.
	*/
	function createFragment() {
		return document.createDocumentFragment();
	}

// source/browser/importMap.js
	const namedModules = /* @__PURE__ */ new Map();
	const namedSources = /* @__PURE__ */ new Map();
	function registerNamedSource(url, importName) {
		namedSources.set(importName, url);
	}
	/**
	* Dynamically imports `url` and registers the resulting module namespace under `importName`. Acts like a single import map alias entry, but installed at runtime. Later calls to `getNamedImport(importName)` return the cached module, and `resolveNamedImport(importName)` returns the URL.
	*
	* @function importNamed
	* @category browser
	* @ignoreTest
	* @async
	* @type {Function}
	* @param {String} importName - Alias to register the module under.
	* @param {String} url - URL of the module to import.
	* @returns {Promise<Object>} - The imported module namespace.
	*
	* @example
	* import { importNamed, getNamedImport, resolveNamedImport, assert } from 'Acid';
	* const dataUrl = `data:text/javascript;base64,${btoa('export const value = 42;')}`;
	* await importNamed('answer', dataUrl);
	* assert(getNamedImport('answer').value, 42);
	* assert(resolveNamedImport('answer'), dataUrl);
	*/
	async function importNamed(importName, url) {
		const moduleNamespace = await import(url);
		namedSources.set(importName, url);
		namedModules.set(importName, moduleNamespace);
		return moduleNamespace;
	}
	/**
	* Returns a previously imported module by its registered alias.
	*
	* @function getNamedImport
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} importName - Alias the module was registered under.
	* @returns {Object|undefined} - The cached module namespace or undefined.
	*
	* @example
	* import { importNamed, getNamedImport, assert } from 'Acid';
	* const dataUrl = `data:text/javascript;base64,${btoa('export const value = 7;')}`;
	* await importNamed('seven', dataUrl);
	* assert(getNamedImport('seven').value, 7);
	*/
	function getNamedImport(importName) {
		return namedModules.get(importName);
	}
	/**
	* Resolves a registered alias to its URL. Returns the input unchanged when no alias exists, mirroring how an import map falls through to the bare specifier.
	*
	* @function resolveNamedImport
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} importName - Alias to resolve.
	* @returns {String} - The aliased URL or the original input.
	*
	* @example
	* import { resolveNamedImport, assert } from 'Acid';
	* assert(resolveNamedImport('unregistered'), 'unregistered');
	*/
	function resolveNamedImport(importName) {
		return namedSources.get(importName) || importName;
	}
	/**
	* Installs every entry in `mapSpec.imports` into the virtual alias registry so they can be resolved via `resolveNamedImport` and imported via `importNamed`. Browsers cannot consume a pure-JS import map for static `import` statements; pass `append: true` to also inject a `<script type="importmap">` into `<head>` for native resolution.
	*
	* The DOM-injected map only affects modules loaded after it appears — append before any consumer scripts run.
	*
	* @function importMap
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Object} mapSpec - Import map shape: `{ imports: { name: url } }`.
	* @param {Object} [options] - Behavior options.
	* @param {Boolean} [options.append=false] - When true, inject `<script type="importmap">` into the document head for native static-import resolution.
	* @returns {HTMLScriptElement|null} - The injected script element when `append` is true, otherwise null.
	*
	* @example
	* import { importMap, resolveNamedImport, assert } from 'Acid';
	* importMap({ imports: { uuid: 'https://esm.sh/uuid' } });
	* assert(resolveNamedImport('uuid'), 'https://esm.sh/uuid');
	*/
	function importMap(mapSpec, options = {}) {
		if (!mapSpec?.imports) return null;
		eachObject(mapSpec.imports, registerNamedSource);
		const { append = false } = options;
		if (!append || isUndefined(globalThis.document)) return null;
		const scriptElement = document.createElement("script");
		scriptElement.type = "importmap";
		scriptElement.textContent = stringify(mapSpec);
		document.head.appendChild(scriptElement);
		return scriptElement;
	}

// source/browser/selector.js
	const dotString = ".";
	const poundString = "#";
	const classTest = /^.[\w_-]+$/;
	const tagTest = /^[A-Za-z]+$/;
	const idTest = /^#[\w-]+$/;
	/**
	* Wrapper around getElementsByClassName.
	*
	* @function getByClass
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} className - Class name to find.
	* @param {Document|Element} [context = document] - Root to query.
	*/
	function getByClass(className, context = document) {
		return context.getElementsByClassName(className);
	}
	/**
	* Wrapper around getElementsByTagName.
	*
	* @function getByTag
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} tagName - Tag name to find.
	* @param {Document|Element} [context = document] - Root to query.
	*/
	function getByTag(tagName, context = document) {
		return context.getElementsByTagName(tagName);
	}
	/**
	* Wrapper around getElementsByIdName.
	*
	* @function getById
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} id - Element id to find.
	* @param {Document} [context = document] - Document to query.
	*/
	function getById(id, context = document) {
		return context.getElementById(id);
	}
	/**
	* Wrapper around querySelector.
	*
	* @function querySelector
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} selectors - Selector string.
	* @param {Document|Element} [context = document] - Root to query.
	*/
	function querySelector(selectors, context = document) {
		return context.querySelector(selectors);
	}
	/**
	* Wrapper around querySelectorAll.
	*
	* @function querySelectorAll
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} selectors - Selector string.
	* @param {Document|Element} [context = document] - Root to query.
	*/
	function querySelectorAll(selectors, context = document) {
		return context.querySelectorAll(selectors);
	}
	/**
	* Returns relevant DOM node.
	*
	* @function selector
	* @category browser
	* @ignoreTest
	* @param {String} select - String to be evaluated.
	* @param {Document|Element} [context = document] - Root to query.
	* @type {Function}
	* @returns {Node} - Returns a DOM node.
	*
	* @example
	* selector('#node');
	* // => <div id="node"></div>
	*
	* @example
	* import { selector, assert } from 'Acid';
	* const stubContext = {
	* 	getElementById(id) {
	* 		return `id:${id}`;
	* 	},
	* 	querySelectorAll(selectors) {
	* 		return `all:${selectors}`;
	* 	},
	* };
	* const elementLikeContext = {
	* 	querySelectorAll(selectors) {
	* 		return `all:${selectors}`;
	* 	},
	* };
	* assert(selector('#main', stubContext), 'id:main');
	* assert(selector('#main.active', stubContext), 'all:#main.active');
	* assert(selector('#main', elementLikeContext), 'all:#main');
	*/
	function selector(select, context = document) {
		switch (select[0]) {
			case poundString:
				if (idTest.test(select) && isFunction(context.getElementById)) return getById(restString(select), context);
				break;
			case dotString:
				if (classTest.test(select)) return getByClass(restString(select), context);
				break;
			default: if (tagTest.test(select)) return getByTag(select, context);
		}
		return querySelectorAll(select, context);
	}

// source/browser/importScript.js
	function createScriptElement() {
		return document.createElement("script");
	}
	function attachLoadingEvents(accept, node) {
		eventAdd(node, "load", accept, true);
		eventAdd(node, "error", accept, true);
		append(querySelector("head"), node);
	}
	function nodeAttachLoadingEvents(node) {
		return promise((accept) => {
			attachLoadingEvents(accept, node);
		});
	}
	/**
	* Asynchronously import a js file and append it to the head node.
	* If a script fails to load importjs won't reject the promise rather it'll return the error event to limit further complications & reduce code complexity.
	*
	* @function importjs
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @async
	* @param {*} url - URL of the script to import. If not "." is found in the file name ".js" will be appended.
	* @returns {Promise} - Returns a promise which returns a "load" or "error" event associated with the script.
	*
	* @example
	* importjs('core.js');
	* importjs('core');
	*/
	function importjs(url) {
		const src = hasDot(url) ? url : `${url}.js`;
		return nodeAttachLoadingEvents(nodeAttribute(createScriptElement(), {
			async: "",
			src
		}));
	}

// source/browser/domKind.js
	const MIN_NODE_TYPE = 1;
	const MAX_NODE_TYPE = 12;
	function isRealmInstance(value, globalName) {
		const realmConstructor = globalThis[globalName];
		return isFunction(realmConstructor) && value instanceof realmConstructor;
	}
	function objectBrand(value) {
		return Object.prototype.toString.call(value);
	}
	function isNodeShape(source) {
		const nodeType = source?.nodeType;
		if (isSafeInt(nodeType) === false || nodeType < MIN_NODE_TYPE || nodeType > MAX_NODE_TYPE) return false;
		return isString(source.nodeName);
	}
	function isElementShape(source) {
		return isNodeShape(source) && source.nodeType === 1 && (isString(source.tagName) || isString(source.localName));
	}

// source/browser/isDomNode.js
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
	function isDomNode(source) {
		return isRealmInstance(source, "Node") || isNodeShape(source);
	}

// source/browser/is.js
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
	function isDom(source) {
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
	function isHTMLCollection(source) {
		return isRealmInstance(source, "HTMLCollection") || objectBrand(source) === "[object HTMLCollection]";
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
	function isNodeList(source) {
		return isRealmInstance(source, "NodeList") || objectBrand(source) === "[object NodeList]";
	}

// source/browser/isCSSStyleSheet.js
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
	function isCSSStyleSheet(source) {
		return isRealmInstance(source, "CSSStyleSheet") || objectBrand(source) === "[object CSSStyleSheet]";
	}

// source/browser/isDomElement.js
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
	function isDomElement(source) {
		return isRealmInstance(source, "Element") || isElementShape(source);
	}

// source/browser/isElement.js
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
	function isElement(source) {
		return isDomElement(source);
	}

// source/browser/isEnter.js
/**
	* Checks if the event's key is Enter.
	*
	* @function isEnter
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Object} eventObject - Object to be checked.
	* @returns {Boolean} - Returns true if the key property of the event is 'Enter'.
	*
	* @example
	* import { isEnter, assert } from 'Acid';
	* assert(isEnter({ key: 'Enter' }), true);
	* assert(isEnter({ key: 'Escape' }), false);
	*/
	function isEnter(eventObject) {
		return eventObject.key === "Enter";
	}

// source/browser/isHTMLElement.js
	const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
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
	function isHTMLElement(source) {
		if (isRealmInstance(source, "HTMLElement")) return true;
		return isDomElement(source) && source.namespaceURI === HTML_NAMESPACE;
	}

// source/browser/isShadowRoot.js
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
	function isShadowRoot(source) {
		if (isRealmInstance(source, "ShadowRoot") || objectBrand(source) === "[object ShadowRoot]") return true;
		if (isNodeShape(source) === false || source.nodeType !== DOCUMENT_FRAGMENT_NODE) return false;
		return isDomElement(source.host);
	}

// source/browser/queryString.js
/**
	* Parses a query string (with or without a leading '?') into a flat object.
	* Repeated keys become arrays. Values are URI-decoded.
	*
	* @function parseQuery
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} [source=location.search] - Query string. Defaults to current location.search when in a browser.
	* @returns {Object} - Plain object of query parameters.
	*
	* @example
	* import { parseQuery, assert } from 'Acid';
	* assert(parseQuery('?a=1&b=2'), {a: '1', b: '2'});
	*
	* @example
	* import { parseQuery, assert } from 'Acid';
	* assert(parseQuery('?constructor=1&toString=2&a=1&a=2'), {constructor: '1', toString: '2', a: ['1', '2']});
	* const result = parseQuery('?__proto__=x');
	* assert(Object.getPrototypeOf(result) === Object.prototype, true);
	* assert(Object.hasOwn(result, '__proto__'), true);
	* assert(result['__proto__'], 'x');
	*/
	function parseQuery(source) {
		const input = source ?? globalThis.location?.search ?? "";
		const result = {};
		const params = new URLSearchParams(input.startsWith("?") ? input.slice(1) : input);
		for (const [key, value] of params) if (Object.hasOwn(result, key)) {
			const existing = result[key];
			assignOwnProperty(result, key, isArray(existing) ? [...existing, value] : [existing, value]);
		} else assignOwnProperty(result, key, value);
		return result;
	}
	/**
	* Serializes a flat object to a query string. Array values become repeated keys.
	* Skips null/undefined values. Does not include a leading '?'.
	*
	* @function stringifyQuery
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Object} source - Object of query parameters.
	* @returns {String} - URL-encoded query string.
	*
	* @example
	* import { stringifyQuery, assert } from 'Acid';
	* assert(stringifyQuery({a: 1, b: [2, 3]}), 'a=1&b=2&b=3');
	*/
	function stringifyQuery(source) {
		const params = new URLSearchParams();
		const keys = Object.keys(source);
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const key = keys[index];
			const value = source[key];
			if (noValue(value)) continue;
			if (isArray(value)) {
				const valueLength = value.length;
				for (let valueIndex = 0; valueIndex < valueLength; valueIndex++) params.append(key, value[valueIndex]);
			} else params.append(key, value);
		}
		return params.toString();
	}

// source/browser/resolveTarget.js
/**
	* A string is queried against the document. Any other value is returned as it is.
	*
	* @function resolveTarget
	* @category browser
	* @param {*} target - A selector, or a value that passes through.
	* @returns {*} - The queried element, null when a selector matches nothing, or `target` when it is not a string.
	*
	* @example
	* import path from 'node:path';
	* import { pathToFileURL } from 'node:url';
	* import { assert } from 'Acid';
	* const { resolveTarget } = await import(pathToFileURL(path.resolve('source/browser/resolveTarget.js')).href);
	* const passed = { tagName: 'DIV' };
	* assert(resolveTarget(null), null);
	* assert(resolveTarget(1), 1);
	* assert(resolveTarget(passed), passed);
	* let failed = false;
	* try {
	* 	resolveTarget('body');
	* } catch (error) {
	* 	failed = error.name === 'ReferenceError';
	* }
	* assert(failed, true);
	*/
	function resolveTarget(target) {
		if (isString(target)) return document.querySelector(target);
		return target;
	}

// source/browser/storage.js
/**
	* LocalStorage Module..
	*
	* @module browser/storage
	*/
	let hasLocal;
	function readLocalStorage() {
		return localStorage;
	}
	function hasStorage(storeCheck) {
		try {
			storeCheck().removeItem("TESTING");
			hasLocal = true;
		} catch {
			hasLocal = false;
		}
	}
	hasStorage(readLocalStorage);
	/**
	* Constructs a virtual storage container with localStorage support.
	* BrowserStorage will fallback to strictly virtual storage if localStorage isn't supported.
	* If localStorage is supported virtual storage will be used first & only fallback to localStorage when needed.
	* BrowserStorage is ideal as a seemless drop in replacement for localStorage when not supported or allowed.
	*
	* @class BrowserStorage
	* @category browser
	* @ignoreTest
	* @returns {BrowserStorage} - Returns a new instance of BrowserStorage.
	*
	* @example
	* import { BrowserStorage, assert } from 'Acid';
	* const storageBrowserStorage = BrowserStorage.create();
	* storageBrowserStorage.setItem('key', 'value');
	* assert(storageBrowserStorage.getItem('key'), 'value');
	*/
	var BrowserStorage = class BrowserStorage {
		static create(initialObject) {
			return new BrowserStorage(initialObject);
		}
		constructor(initialObject) {
			if (this.hasLocal) this.local = localStorage;
			this.storage = VirtualStorage.create(initialObject);
		}
		hasLocal = hasLocal;
		/**
		* Save an item to a browserStorage.
		*
		* @function setItem
		* @class BrowserStorage
		* @category browser
		* @ignoreTest
		* @param {String} key - The key used to store the data.
		* @param {*} value - If saving to localStorage, & the object isn't a string it will be converted to a string using JSON.stringify.
		* @returns {undefined} - Returns undefined.
		*
		* @example
		* import { BrowserStorage, assert } from 'Acid';
		* const storageBrowserStorage = BrowserStorage.create();
		* storageBrowserStorage.setItem('key', 'value');
		* assert(storageBrowserStorage.getItem('key'), 'value');
		*/
		setItem(key, value) {
			if (this.hasLocal) this.local.setItem(key, isString(value) ? value : stringify(value));
			return this.storage.setItem(key, value);
		}
		/**
		* Get an item from a browserStorage.
		*
		* @function getItem
		* @class BrowserStorage
		* @category browser
		* @ignoreTest
		* @param {String} key - The key used to store the data.
		* @returns {undefined} - Returns undefined.
		*
		* @example
		* import { BrowserStorage, assert } from 'Acid';
		* const storageBrowserStorage = BrowserStorage.create();
		* storageBrowserStorage.setItem('key', 'value');
		* assert(storageBrowserStorage.getItem('key'), 'value');
		*/
		getItem(key) {
			const item = this.storage.getItem(key);
			if (hasValue(item)) return item;
			if (this.hasLocal) return this.local.getItem(key);
		}
		/**
		* Clears all data for the browserStorage including all of localStorage if supported.
		*
		* @function clear
		* @class BrowserStorage
		* @category browser
		* @ignoreTest
		* @returns {undefined} - Returns undefined.
		*
		* @example
		* import { BrowserStorage, assert } from 'Acid';
		* const storageBrowserStorage = BrowserStorage.create();
		* storageBrowserStorage.setItem('key', 'value');
		* assert(storageBrowserStorage.getItem('key'), 'value');
		* storageBrowserStorage.clear();
		* assert(storageBrowserStorage.getItem('key'), undefined);
		*/
		clear() {
			if (this.hasLocal) this.local.clear();
			this.storage.clear();
		}
		/**
		* Remove an item from a browserStorage.
		*
		* @class BrowserStorage
		* @category browser
		* @ignoreTest
		* @function removeItem
		* @param {String} key - The key used to remove data.
		* @returns {undefined} - Returns undefined.
		*
		* @example
		* import { BrowserStorage, assert } from 'Acid';
		* const storageBrowserStorage = BrowserStorage.create();
		* storageBrowserStorage.setItem('key', 'value');
		* assert(storageBrowserStorage.getItem('key'), 'value');
		* storageBrowserStorage.removeItem('key');
		* assert(storageBrowserStorage.getItem('key'), undefined);
		*/
		removeItem(key) {
			if (this.hasLocal) this.local.removeItem(key);
			this.storage.removeItem(key);
		}
	};

// source/buffers/polyfill.js
	const textEncoder = new TextEncoder();
	function decoderFor(encoding) {
		return new TextDecoder(encoding);
	}
	const hexChars = "0123456789abcdef";
	function hexEncode(bytes) {
		const bytesLength = bytes.length;
		let out = "";
		for (let byteIndex = 0; byteIndex < bytesLength; byteIndex++) {
			const value = bytes[byteIndex];
			out += hexChars[value >> 4] + hexChars[value & 15];
		}
		return out;
	}
	function hexDecode(text) {
		const trimmed = text.length % 2 === 0 ? text : text.slice(0, -1);
		const trimmedLength = trimmed.length;
		const bytes = new Uint8Array(trimmedLength / 2);
		for (let charIndex = 0; charIndex < trimmedLength; charIndex += 2) bytes[charIndex / 2] = parseInt(trimmed.slice(charIndex, charIndex + 2), 16);
		return bytes;
	}
	function base64Encode(bytes) {
		let binary = "";
		const bytesLength = bytes.length;
		for (let byteIndex = 0; byteIndex < bytesLength; byteIndex++) binary += String.fromCharCode(bytes[byteIndex]);
		return globalThis.btoa(binary);
	}
	function base64Decode(text) {
		const binary = globalThis.atob(text);
		const binaryLength = binary.length;
		const bytes = new Uint8Array(binaryLength);
		for (let charIndex = 0; charIndex < binaryLength; charIndex++) bytes[charIndex] = binary.charCodeAt(charIndex);
		return bytes;
	}
	function asciiDecode(bytes) {
		let out = "";
		const bytesLength = bytes.length;
		for (let byteIndex = 0; byteIndex < bytesLength; byteIndex++) out += String.fromCharCode(bytes[byteIndex] & 127);
		return out;
	}
	function latin1Decode(bytes) {
		let out = "";
		const bytesLength = bytes.length;
		for (let byteIndex = 0; byteIndex < bytesLength; byteIndex++) out += String.fromCharCode(bytes[byteIndex]);
		return out;
	}
	function asciiEncode(text) {
		const textLength = text.length;
		const bytes = new Uint8Array(textLength);
		for (let charIndex = 0; charIndex < textLength; charIndex++) bytes[charIndex] = text.charCodeAt(charIndex) & 127;
		return bytes;
	}
	function latin1Encode(text) {
		const textLength = text.length;
		const bytes = new Uint8Array(textLength);
		for (let charIndex = 0; charIndex < textLength; charIndex++) bytes[charIndex] = text.charCodeAt(charIndex) & 255;
		return bytes;
	}
	function encodeString(text, encoding = "utf-8") {
		const normalized = encoding.toLowerCase();
		if (normalized === "utf-8" || normalized === "utf8") return textEncoder.encode(text);
		if (normalized === "hex") return hexDecode(text);
		if (normalized === "base64" || normalized === "base64url") return base64Decode(normalized === "base64url" ? text.replace(/-/g, "+").replace(/_/g, "/") : text);
		if (normalized === "ascii") return asciiEncode(text);
		if (normalized === "binary" || normalized === "latin1") return latin1Encode(text);
		throw new Error(`Unknown encoding: ${encoding}`);
	}
	function decodeBytes(bytes, encoding = "utf-8") {
		const normalized = encoding.toLowerCase();
		if (normalized === "utf-8" || normalized === "utf8") return decoderFor("utf-8").decode(bytes);
		if (normalized === "hex") return hexEncode(bytes);
		if (normalized === "base64") return base64Encode(bytes);
		if (normalized === "base64url") return base64Encode(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/[=]+$/, "");
		if (normalized === "ascii") return asciiDecode(bytes);
		if (normalized === "binary" || normalized === "latin1") return latin1Decode(bytes);
		throw new Error(`Unknown encoding: ${encoding}`);
	}
	/**
	* Minimal browser Buffer polyfill extending Uint8Array. Implements the most common Node.js Buffer surface: static `from`, `alloc`, `allocUnsafe`, `concat`, `isBuffer`, `byteLength`; instance `toString`, `write`, `slice`, `equals`. Supported encodings: utf-8 / utf8, hex, base64, base64url, ascii, binary / latin1.
	*
	* @class BufferPolyfill
	* @category buffer
	* @ignoreTest
	*
	* @example
	* import { BufferPolyfill } from 'Acid';
	* const buf = BufferPolyfill.from('hi', 'utf-8');
	* buf.toString('hex');
	*/
	var BufferPolyfill = class BufferPolyfill extends Uint8Array {
		static from(value, encodingOrOffset, viewLength) {
			if (isString(value)) {
				const bytes = encodeString(value, encodingOrOffset);
				return new BufferPolyfill(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			}
			if (isArrayBuffer(value)) {
				const offset = encodingOrOffset ?? 0;
				const view = isUndefined(viewLength) ? new Uint8Array(value, offset) : new Uint8Array(value, offset, viewLength);
				return new BufferPolyfill(view.buffer, view.byteOffset, view.byteLength);
			}
			if (ArrayBuffer.isView(value)) {
				const view = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
				return new BufferPolyfill(view.buffer, view.byteOffset, view.byteLength);
			}
			if (isArray(value) || value && isNumber(value.length)) return new BufferPolyfill(Uint8Array.from(value).buffer);
			throw new TypeError("Unsupported BufferPolyfill.from input");
		}
		static alloc(size, fill = 0) {
			const buffer = new BufferPolyfill(size);
			if (fill !== 0) buffer.fill(fill);
			return buffer;
		}
		static allocUnsafe(size) {
			return new BufferPolyfill(size);
		}
		/**
		* Identifies a Buffer or BufferPolyfill instance. Works whether or not the polyfill has been installed onto `globalThis.Buffer` — it directly checks against the `BufferPolyfill` class and falls back to any pre-existing `globalThis.Buffer.isBuffer` (Node's native check) when present and distinct.
		*
		* @function isBuffer
		* @category buffer
		* @ignoreTest
		* @param {*} value - Value to test.
		* @returns {Boolean} - True when `value` is a Buffer or BufferPolyfill instance.
		*/
		static isBuffer(value) {
			if (value instanceof BufferPolyfill) return true;
			const nativeBuffer = globalThis.Buffer;
			if (nativeBuffer && nativeBuffer !== BufferPolyfill && isFunction(nativeBuffer.isBuffer)) return nativeBuffer.isBuffer(value);
			return false;
		}
		static byteLength(value, encoding = "utf-8") {
			if (!isString(value)) return value?.byteLength ?? value?.length ?? 0;
			return encodeString(value, encoding).length;
		}
		static concat(buffers, totalLength) {
			const buffersLength = buffers.length;
			let runningTotal = totalLength;
			if (isUndefined(runningTotal)) {
				runningTotal = 0;
				for (let bufferIndex = 0; bufferIndex < buffersLength; bufferIndex++) runningTotal += buffers[bufferIndex].length;
			}
			const target = new BufferPolyfill(runningTotal);
			let offset = 0;
			for (let bufferIndex = 0; bufferIndex < buffersLength; bufferIndex++) {
				const current = buffers[bufferIndex];
				const writeLength = Math.min(current.length, runningTotal - offset);
				target.set(current.subarray(0, writeLength), offset);
				offset += writeLength;
				if (offset >= runningTotal) break;
			}
			return target;
		}
		toString(encoding = "utf-8", start = 0, end = this.length) {
			return decodeBytes(this.subarray(start, end), encoding);
		}
		write(text, offsetOrEncoding, lengthOrEncoding, finalEncoding) {
			let offset = 0;
			let maxLength = this.length;
			let encoding = "utf-8";
			if (isNumber(offsetOrEncoding)) {
				offset = offsetOrEncoding;
				if (isNumber(lengthOrEncoding)) {
					maxLength = lengthOrEncoding;
					if (isString(finalEncoding)) encoding = finalEncoding;
				} else if (isString(lengthOrEncoding)) encoding = lengthOrEncoding;
			} else if (isString(offsetOrEncoding)) encoding = offsetOrEncoding;
			const bytes = encodeString(text, encoding);
			const writeLength = Math.min(bytes.length, maxLength, this.length - offset);
			this.set(bytes.subarray(0, writeLength), offset);
			return writeLength;
		}
		equals(other) {
			if (!isU8(other)) return false;
			if (this.length !== other.length) return false;
			const selfLength = this.length;
			for (let byteIndex = 0; byteIndex < selfLength; byteIndex++) if (this[byteIndex] !== other[byteIndex]) return false;
			return true;
		}
	};
	/**
	* Installs `BufferPolyfill` as `globalThis.Buffer` when no Buffer implementation is already present. Returns the active Buffer (existing or shim).
	* Importing Acid never installs it: libraries read a global Buffer as "running in Node", so browser code that wants one calls this once, at startup.
	*
	* @function installBufferPolyfill
	* @category buffer
	* @ignoreTest
	* @type {Function}
	* @returns {Function} - The active Buffer constructor on `globalThis`.
	*
	* @example
	* import { installBufferPolyfill } from 'Acid';
	* const ActiveBuffer = installBufferPolyfill();
	*/
	function installBufferPolyfill() {
		globalThis.Buffer ||= BufferPolyfill;
		return globalThis.Buffer;
	}

exports.BUFFER = BufferPolyfill;
exports.BufferPolyfill = BufferPolyfill;
exports.BrowserStorage = BrowserStorage;
exports.Chain = Chain;
exports.Debouncer = Debouncer;
exports.Emitter = Emitter;
exports.Intervals = Intervals;
exports.LRUCache = LRUCache;
exports.Memoizer = Memoizer;
exports.Model = Model;
exports.Store = Store;
exports.Throttler = Throttler;
exports.Timers = Timers;
exports.UniqID = UniqID;
exports.VirtualStorage = VirtualStorage;
exports.add = add;
exports.after = after;
exports.append = append;
exports.apply = apply;
exports.arrayToRegex = arrayToRegex;
exports.arraysToObject = arraysToObject;
exports.ary = ary;
exports.assert = assert;
exports.assertAsync = assertAsync;
exports.assign = assign;
exports.assignToClass = assignToClass;
exports.assignToObject = assignToObject;
exports.before = before;
exports.bindAll = bindAll;
exports.cacheNativeMethod = cacheNativeMethod;
exports.calcProgress = calcProgress;
exports.camelCase = camelCase;
exports.ceilTo = ceilTo;
exports.characterSetTest = characterSetTest;
exports.chunk = chunk;
exports.chunkString = chunkString;
exports.clamp = clamp;
exports.clear = clear;
exports.clearAllRateLimiters = clearAllRateLimiters;
exports.clearArray = clearArray;
exports.clearBuffer = clearBuffer;
exports.clearIntervals = clearIntervals;
exports.clearTimers = clearTimers;
exports.clone = clone;
exports.cloneArray = cloneArray;
exports.cloneContainers = cloneContainers;
exports.cloneType = cloneType;
exports.cnsl = cnsl;
exports.cnslTheme = cnslTheme;
exports.compact = compact;
exports.compactKeys = compactKeys;
exports.compactMap = compactMap;
exports.compactMapArray = compactMapArray;
exports.compactMapAsyncArray = compactMapAsyncArray;
exports.compactMapAsyncObject = compactMapAsyncObject;
exports.compactMapObject = compactMapObject;
exports.concurrent = concurrent;
exports.concurrentEach = concurrentEach;
exports.concurrentEachArray = concurrentEachArray;
exports.concurrentStatus = concurrentStatus;
exports.cond = cond;
exports.consolidate = consolidate;
exports.constant = constant;
exports.construct = construct;
exports.copy = copy;
exports.copyToClipboard = copyToClipboard;
exports.countBy = countBy;
exports.countKey = countKey;
exports.countWithoutKey = countWithoutKey;
exports.createElementFromHTML = createElementFromHTML;
exports.createFragment = createFragment;
exports.curry = curry;
exports.curryRight = curryRight;
exports.decodeHtmlEntities = decodeHtmlEntities;
exports.deduct = deduct;
exports.deepFreeze = deepFreeze;
exports.defProp = defineProperty;
exports.defineProperty = defineProperty;
exports.defaults = defaults;
exports.delay = delay;
exports.difference = difference;
exports.divide = divide;
exports.download = download;
exports.drop = drop;
exports.dropRight = dropRight;
exports.each = each;
exports.eachArray = eachArray;
exports.eachAsyncArray = eachAsyncArray;
exports.eachAsyncObject = eachAsyncObject;
exports.eachObject = eachObject;
exports.eachRight = eachRight;
exports.eachRightAsync = eachRightAsync;
exports.ensureArray = ensureArray;
exports.ensureBuffer = ensureBuffer;
exports.equalsZero = isZero;
exports.isZero = isZero;
exports.escapeRegex = escapeRegex;
exports.escapeRegexRegex = escapeRegexRegex;
exports.eventAdd = eventAdd;
exports.eventRemove = eventRemove;
exports.every = every;
exports.everyArg = everyArg;
exports.everyArray = everyArray;
exports.everyAsyncArray = everyAsyncArray;
exports.everyAsyncObject = everyAsyncObject;
exports.everyObject = everyObject;
exports.extendClass = extendClass;
exports.filter = filter;
exports.filterArray = filterArray;
exports.filterAsyncArray = filterAsyncArray;
exports.filterAsyncObject = filterAsyncObject;
exports.filterObject = filterObject;
exports.findIndex = findIndex;
exports.findIndexCache = findIndexCache;
exports.findItem = findItem;
exports.findLastIndex = findLastIndex;
exports.findLastItem = findLastItem;
exports.finiteOrNull = finiteOrNull;
exports.first = first;
exports.flatten = flatten;
exports.flattenDeep = flattenDeep;
exports.floorTo = floorTo;
exports.flow = flow;
exports.flowAsync = flowAsync;
exports.flowAsyncRight = flowAsyncRight;
exports.flowRight = flowRight;
exports.forCompactMap = forCompactMap;
exports.forEach = forEach;
exports.forEachAsync = forEachAsync;
exports.forMap = forMap;
exports.forOf = forOf;
exports.forOfAsync = forOfAsync;
exports.forOfCompactMap = forOfCompactMap;
exports.forOfCompactMapAsync = forOfCompactMapAsync;
exports.forOfEvery = forOfEvery;
exports.forOfEveryAsync = forOfEveryAsync;
exports.forOfFilter = forOfFilter;
exports.forOfFilterAsync = forOfFilterAsync;
exports.forOfMap = forOfMap;
exports.forOfMapAsync = forOfMapAsync;
exports.generateLoop = generateLoop;
exports.get = get;
exports.getByClass = getByClass;
exports.getById = getById;
exports.getByTag = getByTag;
exports.getChild = getChild;
exports.getCollectionInsertIndex = getCollectionInsertIndex;
exports.getConstructor = getType;
exports.getType = getType;
exports.getConstructorName = getTypeName;
exports.getTypeName = getTypeName;
exports.getCookie = getCookie;
exports.getEntries = getEntries;
exports.getFileExtension = getFileExtension;
exports.getFilename = getFilename;
exports.getHighest = getHighest;
exports.getLowest = getLowest;
exports.getNamedImport = getNamedImport;
exports.getNumberInsertIndex = getNumberInsertIndex;
exports.getOrInit = getOrInit;
exports.getParent = getParent;
exports.getPropDesc = getPropertyDescriptor;
exports.getPropertyDescriptor = getPropertyDescriptor;
exports.getPropNames = getPropertyNames;
exports.getPropertyNames = getPropertyNames;
exports.groupBy = groupBy;
exports.has = has;
exports.hasAnyKey = hasAnyKey;
exports.hasAnyKeys = hasAnyKeys;
exports.hasDot = hasDot;
exports.hasKeys = hasKeys;
exports.hasLength = hasLength;
Object.defineProperty(exports, "hasLocal", {
  enumerable: true,
  get: function () {
    return hasLocal;
  }
});
exports.hasProp = hasProp;
exports.hasValue = hasValue;
exports.htmlEntities = htmlEntities;
exports.ifInvoke = ifInvoke;
exports.ifNotAssign = ifNotAssign;
exports.ifValue = ifValue;
exports.importMap = importMap;
exports.importNamed = importNamed;
exports.importjs = importjs;
exports.inAsync = inAsync;
exports.inSync = inSync;
exports.increment = increment;
exports.indexBy = indexBy;
exports.info = info;
exports.initial = initial;
exports.initialString = initialString;
exports.insertInRange = insertInRange;
exports.installBufferPolyfill = installBufferPolyfill;
exports.intersection = intersection;
exports.interval = interval;
exports.intervals = intervals;
exports.invert = invert;
exports.invokeArray = invokeArray;
exports.invokeCollection = invokeCollection;
exports.invokeCollectionAsync = invokeCollectionAsync;
exports.isAgent = isAgent;
exports.isArguments = isArguments;
exports.isArray = isArray;
exports.isArrayBuffer = isArrayBuffer;
exports.isArrayEmpty = isArrayEmpty;
exports.isArrayLike = isArrayLike;
exports.isAsync = isAsync;
exports.isAsyncGenerator = isAsyncGenerator;
exports.isBigInt = isBigInt;
exports.isBoolean = isBoolean;
exports.isBuffer = isBuffer;
exports.isCSSStyleSheet = isCSSStyleSheet;
exports.isChild = isChild;
exports.isClass = isClass;
exports.isCloneable = isCloneable;
exports.isConstructor = isType;
exports.isType = isType;
exports.isConstructorFactory = isConstructorFactory;
exports.isDate = isDate;
exports.isDeno = isDeno;
exports.isDocumentReady = isDocumentReady;
exports.isDom = isDom;
exports.isDomElement = isDomElement;
exports.isDomNode = isDomNode;
exports.isElement = isElement;
exports.isEmpty = isEmpty;
exports.isEnter = isEnter;
exports.isEqual = isEqual;
exports.isEqualPlain = isEqualPlain;
exports.isError = isError;
exports.isEven = isEven;
exports.isF32 = isF32;
exports.isF64 = isF64;
exports.isFalse = isFalse;
exports.isFalsy = isFalsy;
exports.isFalsyReturn = isFalsyReturn;
exports.isFile = isFile;
exports.isFileCSS = isFileCSS;
exports.isFileHTML = isFileHTML;
exports.isFileJS = isFileJS;
exports.isFileJSON = isFileJSON;
exports.isFiniteNumber = isFiniteNumber;
exports.isFloat = isFloat;
exports.isFunction = isFunction;
exports.isGenerator = isGenerator;
exports.isHTMLCollection = isHTMLCollection;
exports.isHTMLElement = isHTMLElement;
exports.isI16 = isI16;
exports.isI32 = isI32;
exports.isI8 = isI8;
exports.isIndexable = isIndexable;
exports.isIterable = isIterable;
exports.isKindAsync = isKindAsync;
exports.isLength = isLength;
exports.isMap = isMap;
exports.isMatchArray = isMatchArray;
exports.isMatchObject = isMatchObject;
exports.isNegative = isNegative;
exports.isNodeList = isNodeList;
exports.isNodejs = isNodejs;
exports.isNonEmptyString = isNonEmptyString;
exports.isNotArray = isNotArray;
exports.isNotNumber = isNotNumber;
exports.isNotString = isNotString;
exports.isNull = isNull;
exports.isNumber = isNumber;
exports.isNumberEqual = isNumberEqual;
exports.isNumberInRange = isNumberInRange;
exports.isNumberNotInRange = isNumberNotInRange;
exports.isObject = isObject;
exports.isOdd = isOdd;
exports.isParent = isParent;
exports.isPlainObject = isPlainObject;
exports.isPositive = isPositive;
exports.isPrimitive = isPrimitive;
exports.isPromise = isPromise;
exports.isPromiseLike = isPromiseLike;
exports.isRegex = isRegex;
exports.isRelated = isRelated;
exports.isSafeInt = isSafeInt;
exports.isSame = isSame;
exports.isSameType = isSameType;
exports.isSet = isSet;
exports.isShadowRoot = isShadowRoot;
exports.isString = isString;
exports.isStringEmpty = isStringEmpty;
exports.isSymbol = isSymbol;
exports.isTrue = isTrue;
exports.isTruthy = isTruthy;
exports.isTruthyReturn = isTruthyReturn;
exports.isTypeNameFactory = isTypeNameFactory;
exports.isTypedArray = isTypedArray;
exports.isU16 = isU16;
exports.isU32 = isU32;
exports.isU8 = isU8;
exports.isU8C = isU8C;
exports.isUndefined = isUndefined;
exports.isUnsafeKey = isUnsafeKey;
exports.isWeakMap = isWeakMap;
exports.joinPath = joinPath;
exports.jsonParse = jsonParse;
exports.jsonParseNative = jsonParseNative;
exports.jsonParseTry = jsonParseTry;
exports.kebabCase = kebabCase;
exports.keyBy = keyBy;
exports.keys = keys;
exports.largest = largest;
exports.last = last;
exports.lowerCase = lowerCase;
exports.map = map;
exports.mapArray = mapArray;
exports.mapAsyncArray = mapAsyncArray;
exports.mapAsyncObject = mapAsyncObject;
exports.mapConcurrent = mapConcurrent;
exports.mapKeys = mapKeys;
exports.mapObject = mapObject;
exports.mapRightArray = mapRightArray;
exports.mapValues = mapValues;
exports.mapWhile = mapWhile;
exports.max = max;
exports.mean = mean;
exports.median = median;
exports.merge = merge;
exports.mergeFresh = mergeFresh;
exports.min = min;
exports.model = modelAccessor;
exports.multiply = multiply;
exports.negate = negate;
exports.nextFrame = nextFrame;
exports.noValue = noValue;
exports.nodeAttribute = nodeAttribute;
exports.noop = noop;
exports.notEmpty = notEmpty;
exports.notEqual = notEqual;
exports.nthArg = nthArg;
exports.objectAssign = objectAssign;
exports.objectEntries = objectEntries;
exports.objectSize = objectSize;
exports.omit = omit;
exports.once = once;
exports.onlyUnique = onlyUnique;
exports.over = over;
exports.overArgs = overArgs;
exports.overAsync = overAsync;
exports.overEvery = overEvery;
exports.pair = pair;
exports.parseQuery = parseQuery;
exports.partition = partition;
exports.pascalCase = pascalCase;
exports.pick = pick;
exports.pluck = pluck;
exports.pluckObject = pluckObject;
exports.promise = promise;
exports.property = property;
exports.propertyMatch = propertyMatch;
exports.propertyOf = propertyOf;
exports.querySelector = querySelector;
exports.querySelectorAll = querySelectorAll;
exports.randomFloat = randomFloat;
exports.randomInt = randomInt;
exports.randomString = randomString;
exports.range = range;
exports.rangeDown = rangeDown;
exports.rangeUp = rangeUp;
exports.rawURLDecode = rawURLDecode;
exports.reArg = reArg;
exports.readFromClipboard = readFromClipboard;
exports.regexTestFactory = regexTestFactory;
exports.remainder = remainder;
exports.remove = remove;
exports.removeBy = removeBy;
exports.removeCookie = removeCookie;
exports.replaceList = replaceList;
exports.resolveNamedImport = resolveNamedImport;
exports.resolveTarget = resolveTarget;
exports.rest = rest;
exports.restString = restString;
exports.retry = retry;
exports.returnValue = returnValue;
exports.right = right;
exports.rightString = rightString;
exports.roundTo = roundTo;
exports.sameClass = sameClass;
exports.sameType = sameType;
exports.sample = sample;
exports.sanitize = sanitize;
exports.saveDimensions = saveDimensions;
exports.selector = selector;
exports.set = set;
exports.setCookie = setCookie;
exports.setKey = setKey;
exports.setValue = setValue;
exports.shuffle = shuffle;
exports.slugify = slugify;
exports.smallest = smallest;
exports.snakeCase = snakeCase;
exports.sortBy = sortBy;
exports.sortCollectionAlphabetically = sortCollectionAlphabetically;
exports.sortCollectionAlphabeticallyReverse = sortCollectionAlphabeticallyReverse;
exports.sortCollectionAscending = sortCollectionAscending;
exports.sortCollectionAscendingFilter = sortCollectionAscendingFilter;
exports.sortCollectionDescending = sortCollectionDescending;
exports.sortCollectionDescendingFilter = sortCollectionDescendingFilter;
exports.sortNumberAscending = sortNumberAscending;
exports.sortNumberDescending = sortNumberDescending;
exports.sortObjectsAlphabetically = sortObjectsAlphabetically;
exports.sortObjectsAlphabeticallyReverse = sortObjectsAlphabeticallyReverse;
exports.sortUnique = sortUnique;
exports.stringify = stringify;
exports.stringifyQuery = stringifyQuery;
exports.stubArray = stubArray;
exports.stubFalse = stubFalse;
exports.stubObject = stubObject;
exports.stubString = stubString;
exports.stubTrue = stubTrue;
exports.subtract = subtract;
exports.subtractAll = subtractAll;
exports.subtractReverse = subtractReverse;
exports.sumAll = sumAll;
exports.take = take;
exports.takeRight = takeRight;
exports.testPattern = testPattern;
exports.themes = themes;
exports.timer = timer;
exports.timers = timers;
exports.times = times;
exports.timesAsync = timesAsync;
exports.timesMap = timesMap;
exports.timesMapAsync = timesMapAsync;
exports.toArray = toArray;
exports.toBase64Url = toBase64Url;
exports.toPath = toPath;
exports.toggle = toggle;
exports.tokenize = tokenize;
exports.truncate = truncate;
exports.truncateRight = truncateRight;
exports.unZip = unZip;
exports.unZipObject = unZipObject;
exports.union = union;
exports.uniqID = uniqID;
exports.unique = unique;
exports.uniqueBy = uniqueBy;
exports.untilFalseArray = untilFalseArray;
exports.untilTrueArray = untilTrueArray;
exports.updateDimensions = updateDimensions;
exports.upperCase = upperCase;
exports.upperFirst = upperFirst;
exports.upperFirstAll = upperFirstAll;
exports.upperFirstLetter = upperFirstLetter;
exports.upperFirstOnly = upperFirstOnly;
exports.upperFirstOnlyAll = upperFirstOnlyAll;
exports.uuid = uuid;
exports.whileCompactMap = whileCompactMap;
exports.whileEachArray = whileEachArray;
exports.whileMapArray = whileMapArray;
exports.withTimeout = withTimeout;
exports.without = without;
exports.words = words;
exports.wrap = wrap;
exports.xor = xor;
exports.zip = zip;
exports.zipObject = zipObject;
});
//# sourceMappingURL=browser.bundle.js.map