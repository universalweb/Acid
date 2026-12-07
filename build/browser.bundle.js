(function(global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ?  factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory((global.$ = {})));
})(this, function(exports) {
Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
// source/arrays/chunk.js
/**
	* Chunks an array according to a user defined number.
	*
	* @function chunk
	* @category array
	* @type {Function}
	* @param {Array} array - Array to be chunked.
	* @param {Number} size - Number which determines the size of each chunk.
	* @returns {Array} - A chunked version of the source array.
	*
	* @example
	* import { chunk, assert } from '@universalweb/acid';
	* assert(chunk([1,2,3], 1), [[1],[2],[3]]);
	*/
	function chunk(array, size = 1) {
		const chunked = [];
		let index = 0;
		array.forEach((item, key) => {
			if (!(key % size)) {
				chunked.push([]);
				if (key) index++;
			}
			chunked[index].push(item);
		});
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
	* import { clearArray, assert } from '@universalweb/acid';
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
	* import { cloneArray, assert } from '@universalweb/acid';
	* assert(cloneArray([1,'B', 'Cat']), [1, 'B', 'Cat']);
	*/
	function cloneArray(source) {
		return source.slice();
	}

// source/types/isUndefined.js
/** Checks if the value is undefined.
	*
	* @function isUndefined
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isUndefined, assert } from '@universalweb/acid';
	* assert(isUndefined(undefined), true);
	*/
	function isUndefined(source) {
		return source === void 0;
	}

// source/utilities/hasLength.js
/**
	* Checks if the value has length greater than 0.
	*
	* @function hasLength
	* @category utility
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { hasLength, assert } from '@universalweb/acid';
	* assert(hasLength([1]), true);
	*/
	function hasLength(source) {
		return Boolean(source.length);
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
	* import { isNull, assert } from '@universalweb/acid';
	* assert(isNull(null), true);
	*/
	function isNull(source) {
		return source === null;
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
	* import { hasValue, assert } from '@universalweb/acid';
	* assert(hasValue(1), true);
	*/
	function hasValue(source) {
		return !isUndefined(source) && !isNull(source);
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
	* import { eachArray, assert } from '@universalweb/acid';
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
	* import { compactMapArray, assert } from '@universalweb/acid';
	* assert(compactMapArray([null, 2, 3], (item) => {
	*   return item;
	* }), [2, 3]);
	*/
	function compactMapArray(source, iteratee = returnValue, results = [], thisCall, additionalArg) {
		if (hasValue(thisCall)) eachArray(source, (item, index, arrayOriginal, arrayLength) => {
			const returned = iteratee.call(thisCall, item, index, results, arrayOriginal, arrayLength, additionalArg);
			if (hasValue(returned)) results.push(returned);
		});
		else eachArray(source, (item, index, arrayOriginal, arrayLength) => {
			const returned = iteratee(item, index, results, arrayOriginal, arrayLength, thisCall, additionalArg);
			if (hasValue(returned)) results.push(returned);
		});
		return results;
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
	* import { eachAsyncArray, assert } from '@universalweb/acid';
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

// source/arrays/compactMapAsync.js
/**
	* Asynchronously iterates through the calling array and creates an array with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling array.
	*
	* @function compactMapAsyncArray
	* @type {Function}
	* @category array
	* @async
	* @param {Array} source - Array to be compacted.
	* @param {Function} iteratee - Iteratee to be performed on array.
	* @returns {Array} - Array values after being put through an iterator.
	*
	* @example
	* import { compactMapAsyncArray, assert } from '@universalweb/acid';
	* assert(await compactMapAsyncArray([1, 2, 3, null], async (item) => item), [1, 2, 3]);
	*/
	async function compactMapAsyncArray(source, iteratee = returnValue) {
		const results = [];
		await eachAsyncArray(source, async (item, index, arrayLength) => {
			const result = await iteratee(item, index, results, arrayLength);
			if (hasValue(result)) results.push(result);
		});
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
	* @param {Function} iteratee - Transformation function which is passed item, index, the newly created array, calling array, and array length.
	* @param {*} thisBind - Object to use as the "this" within the function.
	* @returns {Promise|Array|undefined} - An array of the same calling array's type.
	*
	* @example
	* import { concurrentEachArray, has, assert } from '@universalweb/acid';
	* const results = await concurrentEachArray([1, 2, 3], async (item) => {
	*   return item * 2;
	* });
	* assert(has(results, [2, 4, 6]), true);
	*/
	async function concurrentEachArray(source, iteratee, thisBind) {
		if (!source) return;
		const results = [];
		const arrayLength = source.length;
		if (thisBind) for (let index = 0; index < arrayLength; index++) results[index] = iteratee.call(thisBind, source[index], index, results, arrayLength);
		else for (let index = 0; index < arrayLength; index++) results[index] = iteratee(source[index], index, results, arrayLength);
		return Promise.all(results);
	}

// source/utilities/forEach.js
	function forEach(source, callback) {
		source.forEach(callback);
		return source;
	}

// source/arrays/difference.js
/**
	* Checks for primitive differences between a source array to other arrays, then returns a new array containing those differences.
	*
	* @function difference
	* @category array
	* @type {Function}
	* @param {...Array} sources - List of arrays to be compared.
	* @returns {Array|undefined} - An array which contains the differences between the source and compare array.
	*
	* @example
	* import { difference, assert } from '@universalweb/acid';
	* assert(difference([1, 2, 3], [1, 2]), [3]);
	*/
	function difference(...sources) {
		const differencesMap = /* @__PURE__ */ new Map();
		const differences = [];
		eachArray(sources, (currentArray, parentIndex) => {
			eachArray(currentArray, (child) => {
				let childRoot = differencesMap.get(child);
				if (!childRoot) {
					childRoot = {
						count: 1,
						parentIndex,
						child
					};
					differencesMap.set(child, childRoot);
				} else if (childRoot.parentIndex === parentIndex) return;
				else childRoot.count++;
			});
		});
		forEach(differencesMap, (item) => {
			if (item.count === 1 && item.parentIndex === 0) differences.push(item.child);
		});
		return differences;
	}

// source/arrays/drop.js
/**
	* Removes all items from an array after a specified index.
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
	* import { drop, assert } from '@universalweb/acid';
	* assert(drop([1, 2, 3]), [2, 3]);
	* assert(drop([1, 2, 3], 2), [3]);
	*/
	function drop(array, amount = 1, upTo = array.length) {
		return array.splice(amount, upTo);
	}

// source/arrays/dropRight.js
/**
	* Removes all items from an array before a specified index.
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
	* import { dropRight, assert } from '@universalweb/acid';
	* assert(dropRight([1, 2, 3]), [1, 2]);
	* assert(dropRight([1, 2, 3], 2), [1]);
	*/
	function dropRight(array, amount = 1, upTo = array.length) {
		return drop(array, 0, upTo - amount);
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
	* import { eachRight, assert } from '@universalweb/acid';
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
	* @returns {Object|undefined} - The originally given array.
	*
	* @example
	* import { eachRightAsync, assert } from '@universalweb/acid';
	* const tempList = [];
	* await eachRightAsync([1, 2, 3], async (item) => {
	*   tempList.push(item);
	* });
	* assert(tempList, [3, 2, 1]);
	*/
	async function eachRightAsync(source, iteratee) {
		if (!source) return;
		const arrayLength = source.length;
		for (let index = arrayLength - 1; index >= 0; index--) await iteratee(source[index], index, source, arrayLength);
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
	* import { isArray, assert } from '@universalweb/acid';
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
	* import { isNotArray, assert } from '@universalweb/acid';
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
	* import { ensureArray, assert } from '@universalweb/acid';
	* assert(ensureArray('test'), ['test']);
	*/
	function ensureArray(source) {
		return isArray(source) && source || hasValue(source) && [source] || [];
	}

// source/arrays/every.js
/**
	* Iterates through the given array while the iteratee returns true else the loop exits & returns false.
	*
	* @function everyArray
	* @category array
	* @type {Function}
	* @param {Array} source - Array that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @param {*} additionalArgument - An object to be given each time to the iteratee.
	* @returns {Array|undefined} - Returns true if all returns are true or false if one value returns false.
	*
	* @example
	* import { everyArray, assert } from '@universalweb/acid';
	* assert(everyArray([true, true, false], (item, index, source, sourceLength, additionalArgument) => {
	*   return item;
	* }), false);
	* assert(everyArray([true, true, true], (item, index, source, sourceLength, additionalArgument) => {
	*   return item;
	* }), true);
	*/
	function returnBoolean(value) {
		return Boolean(value);
	}
	function everyArray(source, iteratee = returnBoolean, additionalArgument) {
		if (!source) return;
		const sourceLength = source.length;
		if (!sourceLength) return;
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
	* @returns {Array|undefined} - Returns true if all returns are true or false if one value returns false.
	*
	* @example
	* import { everyAsyncArray, assert } from '@universalweb/acid';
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
	* import { filterArray, assert } from '@universalweb/acid';
	* assert(filterArray([false, true, true], (item) => {
	*   return item;
	* }), [true, true]);
	*/
	function filterArray(source, iteratee, results = [], additionalArgument) {
		eachArray(source, (item, index, arrayOriginal, arrayLength) => {
			if (iteratee(item, index, results, arrayOriginal, arrayLength, additionalArgument) === true) results.push(item);
		});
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
	* import { filterAsyncArray, assert } from '@universalweb/acid';
	* assert(filterAsyncArray([false, true, true], (item) => {
	*   return item;
	* }), [true, true]);
	*/
	async function filterAsyncArray(source, iteratee, results = [], additionalArgument) {
		await eachAsyncArray(source, async (item, index, arrayOriginal, arrayLength) => {
			if (await iteratee(item, index, results, arrayOriginal, arrayLength, additionalArgument) === true) results.push(item);
		});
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
	* import { first, assert } from '@universalweb/acid';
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
	* import { flatten, assert } from '@universalweb/acid';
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
	* import { flattenDeep, assert } from '@universalweb/acid';
	* assert(flattenDeep([1, [2, [3, [4]], 5]]), [1, 2, 3, 4, 5]);
	*/
	function flattenDeep(source) {
		return source.flat(1e400);
	}

// source/arrays/getNumberInsertIndex.js
/**
	* What index should the number be inserted at to keep a sorted array still sorted.
	*
	* @function getNumberInsertIndex
	* @category array
	* @type {Function}
	* @param {Array} source - Array to be checked.
	* @param {Number} target - Number to check where to be inserted.
	* @returns {Number} - The index at which to insert.
	*
	* @example
	* import { getNumberInsertIndex, assert } from '@universalweb/acid';
	* assert(getNumberInsertIndex([30, 39, 50], 40), 2);
	*/
	function getNumberInsertIndex(source, target) {
		let insertIndex = 0;
		everyArray(source, (item, index) => {
			insertIndex = index;
			if (target >= item) {
				insertIndex = index + 1;
				return true;
			} else return false;
		});
		return insertIndex;
	}

// source/arrays/initial.js
/**
	* Takes all but the last item in the array.
	*
	* @function initial
	* @category array
	* @type {Function}
	* @param {Array} array - Array to have items extracted from.
	* @returns {Array} - Returns a completely flattened array.
	*
	* @example
	* import { initial, assert } from '@universalweb/acid';
	* assert(initial([1, 2, 3, 4, 5]), [1, 2, 3, 4]);
	*/
	function initial(array) {
		return array.slice(0, array.length - 1);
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
	* import { intersection, assert } from '@universalweb/acid';
	* assert(intersection([1, 2, 3], [2, 3, 4]), [2, 3]);
	*/
	function intersection(array, ...arrays) {
		const arraysLength = arrays.length;
		if (arraysLength === 0) return [...array];
		const comparatorSets = new Array(arraysLength);
		for (let comparatorIndex = 0; comparatorIndex < arraysLength; comparatorIndex++) comparatorSets[comparatorIndex] = new Set(arrays[comparatorIndex]);
		const result = [];
		const arrayLength = array.length;
		for (let itemIndex = 0; itemIndex < arrayLength; itemIndex++) {
			const item = array[itemIndex];
			let presentInAll = true;
			for (let setIndex = 0; setIndex < arraysLength; setIndex++) if (!comparatorSets[setIndex].has(item)) {
				presentInAll = false;
				break;
			}
			if (presentInAll) result.push(item);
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
	* import { invokeArray, assert } from '@universalweb/acid';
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

// source/objects/keys.js
/**
	* Get object's keys.
	*
	* @function keys
	* @category object
	* @param {*} source - The source object to pull keys from.
	* @returns {Array} - Array of keys.
	*
	* @example
	* import { keys, assert } from '@universalweb/acid';
	* assert(keys({a: 1, b: 2}), ['a', 'b']);
	*/
	const objectKeys = Object.keys;
	function keys(source) {
		if (source) return objectKeys(source);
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
	* import { isBuffer, assert } from '@universalweb/acid';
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
	* import { isDate, assert } from '@universalweb/acid';
	* assert(isDate(new Date()), true);
	* assert([new Date(), null].filter(isDate).length, 1);
	*/
	function isDate(source) {
		return source?.constructor === Date;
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
	* import { isPlainObject, assert } from '@universalweb/acid';
	* assert(isPlainObject({}), true);
	* assert(isPlainObject(Object.create(null)), true);
	* assert(isPlainObject([]), false);
	*/
	function isPlainObject(source) {
		if (source === null || typeof source !== "object") return false;
		const prototype = Object.getPrototypeOf(source);
		return prototype === null || prototype === Object.prototype;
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
	* import { isRegex, assert } from '@universalweb/acid';
	* assert(isRegex(/test/), true);
	* assert([/test/, null].filter(isRegex).length, 1);
	*/
	function isRegex(source) {
		return source?.constructor === RegExp;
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
	* import { getType, assert } from '@universalweb/acid';
	* assert(getType(1), Number);
	*/
	function getType(source) {
		return source?.constructor;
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
	* import { getTypeName, assert } from '@universalweb/acid';
	* assert(getTypeName(1), 'Number');
	*/
	function getTypeName(source) {
		return getType(source)?.name;
	}

// source/types/isTypedArray.js
/**
	* Checks if an object is a TypedArray. A TypedArray object is an array-like view of an underlying binary data buffer.
	*
	* @function isTypedArray
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isTypedArray, assert } from '@universalweb/acid';
	* assert(isTypedArray([]), false);
	* assert(isTypedArray(new Int8Array()), true);
	*/
	const typedArrayRegex = /Array/;
	const arrayConstructorName = "Array";
	function isTypedArray(source) {
		if (source) {
			const constructorName = getTypeName(source);
			if (typedArrayRegex.test(constructorName) && constructorName !== arrayConstructorName) return true;
		}
		return false;
	}

// source/utilities/isEqual.js
/**
	* Performs a deep comparison between two values.
	* Supports plain objects, arrays, typed arrays, buffers, dates, and regexes.
	*
	* @function isEqual
	* @type {Function}
	* @category utility
	* @param {*} source - Source value.
	* @param {*} target - Value to be compared.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isEqual, assert } from '@universalweb/acid';
	* assert(isEqual({a: [1, 2, 3]}, {a: [1, 2, 3]}), true);
	* assert(isEqual([1, 2], [1, 2, 3]), false);
	*/
	function isEqual(source, target) {
		if (source === target) return true;
		if (source === null || target === null || source === void 0 || target === void 0) return false;
		if (typeof source !== typeof target) return false;
		if (isBuffer(source)) return isBuffer(target) && source.equals(target);
		if (isDate(source)) return isDate(target) && source.getTime() === target.getTime();
		if (isRegex(source)) return isRegex(target) && source.source === target.source && source.flags === target.flags;
		if (isArray(source) || isTypedArray(source)) {
			if (source.length !== target?.length) return false;
			return everyArray(source, (item, index) => {
				return isEqual(item, target[index]);
			});
		}
		if (isPlainObject(source)) {
			if (!isPlainObject(target)) return false;
			const sourceKeys = keys(source);
			if (sourceKeys.length !== keys(target).length) return false;
			return everyArray(sourceKeys, (key) => {
				return isEqual(source[key], target[key]);
			});
		}
		return false;
	}

// source/arrays/isMatch.js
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
	* import { isMatchArray, assert } from '@universalweb/acid';
	* assert(isMatchArray([1, 2, 3], [1, 2, 3]), true);
	*/
	function isMatchArray(source, compareArray) {
		if (source.length === compareArray.length) return everyArray(source, (item, index) => {
			return isEqual(compareArray[index], item);
		});
		return false;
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
	* import { largest, assert } from '@universalweb/acid';
	* assert(largest([1,2,3]), 3);
	*/
	function largest(array) {
		return mathNativeMax(...array);
	}

// source/arrays/last.js
/**
	* Extracts item(s) from an array starting from the last item in the array.
	*
	* @function last
	* @type {Function}
	* @category array
	* @param {Array} array - Array to have items extracted from.
	* @param {Number} [indexFrom = 0] - Value which determines how many items are extracted from the array.
	* @returns {Array} - Items from the array.
	*
	* @example
	* import { last, assert } from '@universalweb/acid';
	* assert(last([1, 2, 3, 4, 5] , 2), [4, 5]);
	*/
	function last(array, indexFrom) {
		const arrayLength = array.length;
		return indexFrom ? array.slice(arrayLength - indexFrom, arrayLength) : array[arrayLength - 1];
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
	* import { mapArray, assert } from '@universalweb/acid';
	* assert(mapArray([1, 2, 3], (item) => {
	*   return item * 2;
	* }), [2, 4, 6]);
	*/
	function mapArray(source, iteratee, results = [], thisCall, additionalArg) {
		if (hasValue(thisCall)) eachArray(source, (item, index, arrayOriginal, arrayLength) => {
			results[index] = iteratee.call(thisCall, item, index, results, arrayOriginal, arrayLength, additionalArg);
		});
		else eachArray(source, (item, index, arrayOriginal, arrayLength) => {
			results[index] = iteratee(item, index, results, arrayOriginal, arrayLength, additionalArg);
		});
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
	* @returns {Array} - An array of the same calling array's type.
	*
	* @example
	* import { mapAsyncArray, assert } from '@universalweb/acid';
	* assert(await mapAsyncArray([1, 2, 3], async (item) => {
	*   return item * 2;
	* }), [2, 4, 6]);
	*/
	async function mapAsyncArray(source, iteratee) {
		const results = [];
		await eachAsyncArray(source, async (item, index, arrayLength) => {
			results[index] = await iteratee(item, index, results, arrayLength);
		});
		return results;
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
	* import { mapRightArray, assert } from '@universalweb/acid';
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
	* import { mapWhile, assert } from '@universalweb/acid';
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
	* import { partition, assert } from '@universalweb/acid';
	* const result = partition([
	*  {user: 'barney', age: 36, active: false},
	*  {user: 'fred', age: 40, active: true},
	*  {user: 'pebbles', age: 1, active: false}
	* ], (item) => item.active);
	* assert(result, [
	*   [{user: 'fred', age: 40, active: true}],
	*   [{user: 'barney', age: 36, active: false}, {user: 'pebbles', age: 1, active: false}]
	* ]);
	*/
	function partition(array, predicate) {
		const rejected = [];
		return [compactMapArray(array, (item, index) => {
			if (predicate(item, index)) return item;
			rejected.push(item);
		}), rejected];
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
	* import { isNegative, assert } from '@universalweb/acid';
	* assert(isNegative(-1), true);
	*/
	const { sign: sign$1 } = Math;
	function isNegative(source) {
		return sign$1(source) === -1;
	}

// source/arrays/range.js
	function rangeUp(start, end, step, sourceArray) {
		let position = start;
		while (position < end) {
			sourceArray.push(position);
			position += step;
		}
		return sourceArray;
	}
	function rangeDown(start, end, step, sourceArray) {
		let position = start;
		while (position > end) {
			sourceArray.push(position);
			position -= step;
		}
		return sourceArray;
	}
	/**
	* Create a numbered list of integers.
	*
	* @function range
	* @category array
	* @type {Function}
	* @param {Number} start - Value which determines the start of the range.
	* @param {Number} end - Value which determines the end of the range.
	* @param {Number} step - Value used to step between integers.
	* @returns {Array} - An array of integers.
	*
	* @example
	* import { range, assert } from '@universalweb/acid';
	* assert(range(0, 30, 5), [0, 5, 10, 15, 20, 25]);
	*/
	function range(start, end, step = 1, sourceArray = []) {
		if (isNegative(step)) return sourceArray;
		if (start < end) return rangeUp(start, end, step, sourceArray);
		else return rangeDown(start, end, step, sourceArray);
	}

// source/arrays/remove.js
/**
	* Removes all occurrences of the passed in items from the array and returns the array. This mutates the given array. Clone the array if you desire to avoid mutation.
	*
	* @function remove
	* @category array
	* @param {Array} array - Array to be mutated.
	* @param {String|Array} removeThese - Items to remove from the array.
	* @returns {Array} - The array this method was called on.
	*
	* @example
	* import { remove, assert } from '@universalweb/acid';
	* assert(remove([1, 2, 3, 3, 4, 3, 5], [1]), [2, 3, 3, 4, 3, 5]);
	* @example
	* import { remove, assert } from '@universalweb/acid';
	* assert(remove([3, 3, 4, 5], [3, 4]), [5]);
	*/
	function remove(array, removeThese) {
		let arrayLength = array.length;
		for (let index = 0; index < arrayLength; index++) {
			const item = array[index];
			if (removeThese.includes(item)) {
				array.splice(index, 1);
				index--;
				arrayLength--;
			}
		}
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
	* import { removeBy, assert } from '@universalweb/acid';
	* assert(removeBy([1, 2, 3, 3, 4, 3, 5], (item) => { return Boolean(item % 2); }), [2, 4]);
	*/
	function removeBy(source, iteratee) {
		let arrayLength = source.length;
		for (let index = 0; index < arrayLength; index++) if (iteratee(source[index], index)) {
			source.splice(index, 1);
			index--;
			arrayLength--;
		}
		return source;
	}

// source/arrays/rest.js
/**
	* Extracts all items in array except the first and last item.
	*
	* @function rest
	* @type {Function}
	* @category array
	* @param {Array} array - Array to be sliced.
	* @returns {Array} - Returns the aggregated array.
	*
	* @example
	* import { rest, assert } from '@universalweb/acid';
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
	* @param {Number} amount - Amount from the right.
	* @returns {*} - Returns the object at the evaluated position.
	*
	* @example
	* import { right, assert } from '@universalweb/acid';
	* assert(right([1, 2, 3, 4, 5], 1), 4);
	*/
	function right(source, amount) {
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
	* import { randomInt, assert } from '@universalweb/acid';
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
	* import { toArray, assert } from '@universalweb/acid';
	* assert(toArray(new Map([[1, 2]])), [[1, 2]]);
	*/
	function toArray(arrayLike, mapFn, thisArg) {
		if (hasValue(arrayLike)) return arrayFrom(arrayLike, mapFn, thisArg);
	}

// source/arrays/shuffle.js
/**
	* Shuffle an array and return a new array.
	*
	* @function shuffle
	* @category array
	* @param {Array} target - Target Array to be shuffled.
	* @param {Number} amount - The amount of times to shuffle the array.
	* @returns {Array} - An array with the shuffled results.
	*
	* @example
	* import { shuffle, assert } from '@universalweb/acid';
	* assert(shuffle([1, 2, 3, 4]), (result) => result.length === 4 && result.every((n) => [1, 2, 3, 4].includes(n)));
	*/
	function shuffle(target, amount = target.length) {
		if (target.length <= 1) return toArray(target);
		const shuffleArray = toArray(target);
		let count = 0;
		let index;
		let value;
		while (count < amount) {
			index = randomInt(shuffleArray.length - 1, 0);
			value = shuffleArray[count];
			shuffleArray[count] = shuffleArray[index];
			shuffleArray[index] = value;
			count++;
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
	* @returns {*|Array} - The single element or an array of samples.
	*
	* @example
	* import { sample, assert } from '@universalweb/acid';
	* const one = sample([1, 2, 3, 4]);
	* assert([1, 2, 3, 4].includes(one), true);
	* const two = sample([1, 2, 3, 4], 2);
	* assert(two.length, 2);
	*/
	function sample(source, amount) {
		if (!source) return;
		const arrayLength = source.length;
		if (amount === void 0) return source[randomInt(arrayLength - 1, 0)];
		if (amount >= arrayLength) return shuffle(source);
		if (amount === 1) return [source[randomInt(arrayLength - 1, 0)]];
		const sampleArray = [];
		const used = /* @__PURE__ */ new Set();
		let count = 0;
		while (count < amount) {
			const index = randomInt(arrayLength - 1, 0);
			if (!used.has(index)) {
				sampleArray.push(source[index]);
				used.add(index);
				count++;
			}
		}
		return sampleArray;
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
	* import { smallest, assert } from '@universalweb/acid';
	* assert(smallest([1, 2, 3]), 1);
	*/
	function smallest(array) {
		return mathNativeMin(...array);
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
	* import { subtract, assert } from '@universalweb/acid';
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
	* import { sortNumberAscending, assert } from '@universalweb/acid';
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
	* import { subtractReverse, assert } from '@universalweb/acid';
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
	* import { sortNumberDescending, assert } from '@universalweb/acid';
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
	* import { take, assert } from '@universalweb/acid';
	* assert(take([1,2,3], 2), [1, 2]);
	*/
	function take(source, endIndex = 1) {
		return source.slice(0, endIndex);
	}

// source/arrays/takeRight.js
/**
	* Returns a shallow copy of the array up to an amount starting from the right.
	*
	* @function takeRight
	* @category array
	* @type {Function}
	* @param {Array} source - The source array to take right from.
	* @param {Array} [indexRight = 1] - Zero-based index from the right to begin extraction.
	* @returns {Array} - The aggregated array.
	*
	* @example
	* import { takeRight, assert } from '@universalweb/acid';
	* assert(takeRight([1,2,3], 2), [2, 3]);
	*/
	function takeRight(source, indexRight = 1) {
		const arrayLength = source.length;
		return source.slice(arrayLength - indexRight, arrayLength);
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
	* import { union, assert } from '@universalweb/acid';
	* assert(union([1, 2, 4], [1, 2, 3]), [1, 2, 4, 3]);
	*/
	function union(...arrays) {
		return [...new Set(arrays.flat(1e400))];
	}

// source/arrays/unique.js
	function onlyUnique(value, index, array) {
		return array.indexOf(value) === index;
	}
	function sortUnique(item, index, array) {
		return item !== array[index - 1];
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
	* import { unique, assert } from '@universalweb/acid';
	* assert(unique([1, 2, 2, 4]), [1, 2, 4]);
	*/
	function unique(source, isSorted) {
		if (isSorted) return source.filter(sortUnique);
		return [...new Set(source)];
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
	* @returns {Array} - Returns true if all returns are true or false if one value returns false.
	*
	* @example
	* import { untilFalseArray, assert } from '@universalweb/acid';
	* assert(untilFalseArray([true, true, false], (item) => {
	*   return item;
	* }), false);
	* assert(untilFalseArray([true, true, true], (item) => {
	*   return item;
	* }), true);
	*/
	function untilFalseArray(source, iteratee) {
		const sourceLength = source.length;
		for (let index = 0; index < sourceLength; index++) if (iteratee(source[index], index) === false) return false;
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
	* @returns {Array} - Returns true if all returns are false or false if one value returns true.
	*
	* @example
	* import { untilTrueArray, assert } from '@universalweb/acid';
	* assert(untilTrueArray([true], (item) => item), false);
	* assert(untilTrueArray([false, false, false], (item) => item), true);
	*/
	function untilTrueArray(source, iteratee) {
		const sourceLength = source.length;
		for (let index = 0; index < sourceLength; index++) if (iteratee(source[index], index) === true) return false;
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
	* import { whileCompactMap, assert } from '@universalweb/acid';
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
	* import { whileEachArray, assert } from '@universalweb/acid';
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
	* Iterates through the calling array and creates an object with the results of the iteratee on every element in the calling array.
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
	* import { whileMapArray, assert } from '@universalweb/acid';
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
	* import { construct, assert } from '@universalweb/acid';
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

// source/arrays/without.js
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
	* import { without, assert } from '@universalweb/acid';
	* assert(without([1, 2, 2, 4], [4]), [1, 2, 2]);
	*/
	function without(target, sources) {
		if (!sources) return target;
		const sourcesSet = construct(Set, [sources]);
		return target.filter((item) => {
			return !sourcesSet.has(item);
		});
	}

// source/arrays/xor.js
/**
	* Creates an array that is the symmetric difference of the provided arrays.
	*
	* @function xor
	* @category array
	* @type {Function}
	* @param {...Array} sources - The array(s) to be filtered.
	* @returns {Array|undefined} - The filtered array.
	*
	* @example
	* import { xor, assert } from '@universalweb/acid';
	* assert(xor([2, 1], [2, 3, 5], [6]), [1, 3, 5, 6]);
	*/
	function xor(...sources) {
		const xorMap = /* @__PURE__ */ new Map();
		const xored = [];
		if (sources.length === 2) return difference(sources[0], sources[1]);
		eachArray(sources, (currentArray, parentIndex) => {
			eachArray(currentArray, (child) => {
				let childRoot = xorMap.get(child);
				if (!childRoot) {
					childRoot = {
						count: 1,
						parentIndex,
						child
					};
					xorMap.set(child, childRoot);
				} else if (childRoot.parentIndex === parentIndex) return;
				else childRoot.count++;
			});
		});
		forEach(xorMap, (item) => {
			if (item.count === 1) xored.push(item.child);
		});
		return xored;
	}

// source/arrays/zip.js
/**
	* Merges together the values of each of the arrays with the values at the corresponding position.
	*
	* @function zip
	* @type {Function}
	* @category array
	* @param {Array} arrays - The arrays to process.
	* @returns {Array} - Returns the new array of regrouped elements.
	*
	* @example
	* import { zip, assert } from '@universalweb/acid';
	* assert(zip(['a', 'b'], [1, 2], [true, false]), [['a', 1, true], ['b', 2, false]]);
	*/
	function zip(...arrays) {
		return arrays[0].map((item, index) => {
			return arrays.map((array) => {
				return array[index];
			});
		});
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
	* import { unZip, assert } from '@universalweb/acid';
	* assert(unZip([['a', 1, true], ['b', 2, false]]), [['a', 'b'], [1, 2], [true, false]]);
	*/
	function unZip(source) {
		return source[0].map((item, index) => {
			return source.map((arraySet) => {
				return arraySet[index];
			});
		});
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
	* import { clearBuffer, assert } from '@universalweb/acid';
	* assert(clearBuffer(Buffer.from([1, 2, 3])), Buffer.from([0, 0, 0]));
	*/
	function clearBuffer(source) {
		if (isBuffer(source) || source?.fill) source.fill(0);
		return source;
	}

// source/buffers/ensure.js
/**
	* Ensures the source is a Buffer if not the source is used to create a buffer using Buffer.from else if there's no source an empty Buffer is returned with Buffer.alloc(0). Keep in mind not all objects can be used to create a Buffer.
	*
	* @function ensureBuffer
	* @category buffer
	* @type {Function}
	* @param {*} source - Object to be checked.
	* @returns {Array} - Returns an array.
	*
	* @example
	* import { isBuffer, ensureBuffer, assert } from '@universalweb/acid';
	* assert(isBuffer(ensureBuffer('test')), true);
	*/
	function ensureBuffer(source) {
		if (!globalThis.Buffer) return Error("Buffer is not available in this environment");
		return isBuffer(source) && source || hasValue(source) && Buffer.from(source) || Buffer.alloc(0);
	}

// source/classes/Emitter.js
/**
	* Tiny event emitter. Supports on/once/off/emit and chainable returns.
	*
	* @class Emitter
	* @category class
	*
	* @example
	* import { Emitter } from '@universalweb/acid';
	* const bus = Emitter.create();
	* bus.on('greet', (recipient) => console.log(`hello ${recipient}`));
	* bus.emit('greet', 'world');
	*/
	var OnceHandler = class {
		constructor(emitter, eventName, handler) {
			this.emitter = emitter;
			this.eventName = eventName;
			this.handler = handler;
		}
		invoke(...handlerArgs) {
			this.emitter.off(this.eventName, this);
			this.handler(...handlerArgs);
		}
	};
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
			const remaining = handlers.filter((registered) => {
				return registered !== handler;
			});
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
				if (registered instanceof OnceHandler) registered.invoke(...handlerArgs);
				else registered(...handlerArgs);
			}
			return true;
		}
		clear() {
			this.listeners.clear();
		}
	};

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
	* import { isFunction, assert } from '@universalweb/acid';
	* assert(isFunction(() => {}), true)
	*/
	function isFunction(source) {
		return source instanceof Function;
	}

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
	* import { isNumber, assert } from '@universalweb/acid';
	* assert(isNumber(1), true);
	* assert([1, null].filter(isNumber).length, 1);
	*/
	function isNumber(source) {
		return source?.constructor === Number;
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
	* import { isNotNumber, assert } from '@universalweb/acid';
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
	* import { isString, assert } from '@universalweb/acid';
	* assert(isString('hello'), true);
	* assert(['hello', 1].filter(isString).length, 1);
	* assert(isString(1), false);
	*/
	function isString(source) {
		return source?.constructor === String;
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
	* import { isNotString, assert } from '@universalweb/acid';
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
	* import { assign, assert } from '@universalweb/acid';
	* function c() { return 3; }
	* assert(assign({a: 1}, {b: 2}, c, 'd', 5), {a: 1, b: 2, c, d: 'd', 5: 5});
	*/
	function assign(target = {}, ...sources) {
		const sourceLength = sources.length;
		for (let index = 0; index < sourceLength; index++) assignToObject(target, sources[index]);
		return target;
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
	* import { isType, assert } from '@universalweb/acid';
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
	* import { extendClass, assert } from '@universalweb/acid';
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
	* the oldest entry is evicted.
	*
	* @class LRUCache
	* @category class
	*
	* @example
	* import { LRUCache, assert } from '@universalweb/acid';
	* const cache = LRUCache.create(2);
	* cache.set('a', 1);
	* cache.set('b', 2);
	* cache.set('c', 3);
	* assert(cache.has('a'), false);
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

// source/collection/countBy.js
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
	* import { countBy, assert } from '@universalweb/acid';
	* assert(countBy([{a:1}, {a:3}], (item) => { return 'a';}), {a: 2});
	*/
	function countBy(collection, iteratee) {
		const object = {};
		let result;
		eachArray(collection, (item) => {
			result = iteratee(item);
			object[result] ||= 0;
			object[result]++;
		});
		return object;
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
	* import { countKey, assert } from '@universalweb/acid';
	* assert(countKey([{a:1}, {a:3}], 'a'), 2);
	*/
	function countKey(collection, propertyName) {
		let count = 0;
		eachArray(collection, (item) => {
			if (item[propertyName]) count++;
		});
		return count;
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
	* import { countWithoutKey, assert } from '@universalweb/acid';
	* assert(countWithoutKey([{a:1}, {a:3}], 'b'), 2);
	*/
	function countWithoutKey(collection, propertyName) {
		let count = 0;
		eachArray(collection, (item) => {
			if (!item[propertyName]) count++;
		});
		return count;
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
	* import { findIndex, assert } from '@universalweb/acid';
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
	* @returns {Object} - The found object.
	*
	* @example
	* import { findItem, assert } from '@universalweb/acid';
	* assert(findItem([{id: 1}, {id: 2}], 1), {id: 1});
	*/
	function findItem(collection, id, propertyName = "id") {
		const result = collection.find((element, index) => {
			return findIndexCache(element, index, collection, id, propertyName);
		});
		return result === -1 ? false : result;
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
	* import { findLastIndex, assert } from '@universalweb/acid';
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
	* import { findLastItem, assert } from '@universalweb/acid';
	* assert(findLastItem([{id: 1, tag: 'a'}, {id: 1, tag: 'b'}], 1), {id: 1, tag: 'b'});
	*/
	function findLastItem(collection, id, propertyName = "id") {
		const result = collection.findLast((element, index) => {
			return findIndexCache(element, index, collection, id, propertyName);
		});
		return result === void 0 ? false : result;
	}

// source/collection/getCollectionInsertIndex.js
/**
	* What index should the object be inserted at to keep a sorted array still sorted.
	*
	* @function getCollectionInsertIndex
	* @category array
	* @type {Function}
	* @param {Array} source - Array to be checked.
	* @param {Number} target - Object to check where to be inserted.
	* @returns {Number} - The index at which to insert.
	*
	* @example
	* import { getCollectionInsertIndex, assert } from '@universalweb/acid';
	* assert(getCollectionInsertIndex([{a:1},{a:3},{a:4}], {a:2}, 'a'), 1);
	*/
	function getCollectionInsertIndex(source, target, propertyName) {
		let insertIndex = 0;
		everyArray(source, (item, index) => {
			insertIndex = index;
			if (target[propertyName] >= item[propertyName]) {
				insertIndex = index + 1;
				return true;
			} else return false;
		});
		return insertIndex;
	}

// source/collection/sortCollectionAscending.js
	function sortCollectionAscendingFilter(previous, next, propertyName, ifMatch) {
		const previousKey = previous[propertyName];
		const nextKey = next[propertyName];
		if (previousKey === nextKey && ifMatch) return ifMatch(previous, next, propertyName);
		if (!nextKey) return 1;
		else if (!previousKey) return -1;
		else if (previousKey < nextKey) return -1;
		else if (previousKey > nextKey) return 1;
		return 0;
	}
	/**
	* Sorts an array in place using a key in ascending order.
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
	* import { sortCollectionAscending, assert } from '@universalweb/acid';
	* const result = [{id: 0}, {id: 1}];
	* const collect = [{id: 1}, {id: 0}];
	* const prop = 'id';
	* assert(sortCollectionAscending(collect, prop), result);
	*/
	function sortCollectionAscending(collection, propertyName = "id", ifMatch) {
		return collection.sort((previous, next) => {
			return sortCollectionAscendingFilter(previous, next, propertyName, ifMatch);
		});
	}

// source/collection/getHighest.js
/**
	* Sorts an array in place using a key from oldest to newest and returns the oldest. Does not mutate the array.
	*
	* @function getHighest
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to be sorted.
	* @param {String} propertyName - The property name to sort by based on it's value.
	* @returns {Object} - The newest object in the collection.
	*
	* @example
	* import { getHighest, assert } from '@universalweb/acid';
	* assert(getHighest([{id: 1}, {id: 0}], 'id'), {id: 0});
	*/
	function getHighest(collection, propertyName = "id") {
		return sortCollectionAscending(collection, propertyName)[0];
	}

// source/collection/sortCollectionDescending.js
	function sortCollectionDescendingFilter(previous, next, propertyName, ifMatch) {
		const previousKey = previous[propertyName];
		const nextKey = next[propertyName];
		if (previousKey === nextKey && ifMatch) return ifMatch(previous, next, propertyName);
		if (!nextKey) return -1;
		else if (!previousKey) return 1;
		else if (previousKey < nextKey) return 1;
		else if (previousKey > nextKey) return -1;
		return 0;
	}
	/**
	* Sorts an array in place using a key in descending order.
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
	* import { sortCollectionDescending, assert } from '@universalweb/acid';
	* const result = [{id: 1}, {id: 0}];
	* const collect = [{id: 0}, {id: 1}];
	* const prop = 'id';
	* assert(sortCollectionDescending(collect, prop), result);
	*/
	function sortCollectionDescending(collection, propertyName = "id", ifMatch) {
		return collection.sort((previous, next) => {
			return sortCollectionDescendingFilter(previous, next, propertyName, ifMatch);
		});
	}

// source/collection/getLowest.js
/**
	* Sorts an array in place using a key from newest to oldest and returns the latest. Does not mutate the array.
	*
	* @function getLowest
	* @category collection
	* @type {Function}
	* @param {Array} collection - Collection to be sorted.
	* @param {String} propertyName - The property name to sort by based on it's value.
	* @returns {Object} - The newest object in the collection.
	*
	* @example
	* import { getLowest, assert } from '@universalweb/acid';
	* assert(getLowest([{id: 1}, {id: 0}], 'id'), {id: 1});
	*/
	function getLowest(collection, propertyName) {
		return sortCollectionDescending(collection, propertyName, false)[0];
	}

// source/collection/groupBy.js
/**
	* Creates an object composed of keys generated from `iteratee(item)`, where each key maps to the array of items that produced it. Insertion order is preserved. Backed by native `Object.groupBy` (ES2024 / Node 21+ / Safari 17.4+).
	*
	* @function groupBy
	* @category collection
	* @type {Function}
	* @param {Array} collection - Array of items.
	* @param {Function} iteratee - Maps an item to its bucket key.
	* @returns {Object} - The grouped buckets, keyed by iteratee output.
	*
	* @example
	* import { groupBy, assert } from '@universalweb/acid';
	* assert(groupBy([6.1, 4.2, 6.3], Math.floor), { '4': [4.2], '6': [6.1, 6.3] });
	*/
	function groupBy(collection, iteratee) {
		return Object.groupBy(collection, iteratee);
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
	* import { indexBy, assert } from '@universalweb/acid';
	* const result = { "0": {name: 'test', id: 0}, "1": {name: 'test2', id: 1}};
	* const indexed = indexBy([{name: 'test', id: 0}, {name: 'test2', id: 1}], 'id');
	* assert(indexed, result);
	*/
	function indexBy(collection, propertyName = "id") {
		const sortedObject = {};
		eachArray(collection, (item) => {
			sortedObject[item[propertyName]] = item;
		});
		return sortedObject;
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
	* @returns {Array} - Returns the results of the invoked method.
	*
	* @example
	* import { invokeCollection, assert } from '@universalweb/acid';
	* const results = invokeCollection([{
	*   test(arg) { return [arg]; }
	* }], 'test', 'EXAMPLE');
	* assert(results, [['EXAMPLE']]);
	*/
	function invokeCollection(collection, property, value, thisBind) {
		if (thisBind) return mapArray(collection, (item, index) => {
			return item[property].call(thisBind, value);
		});
		return mapArray(collection, (item, index) => {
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
	* @returns {Array} - Returns the results of the invoked method.
	*
	* @example
	* import { invokeCollectionAsync, assert } from '@universalweb/acid';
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
	* @returns {Object} - Object indexed by the resolved key.
	*
	* @example
	* import { keyBy, assert } from '@universalweb/acid';
	* const result = keyBy([{id: 'a'}, {id: 'b'}], 'id');
	* assert(result, {a: {id: 'a'}, b: {id: 'b'}});
	*/
	function keyBy(collection, iteratee) {
		const accumulator = {};
		const isFn = typeof iteratee === "function";
		for (let index = 0; index < collection.length; index++) {
			const item = collection[index];
			const key = isFn ? iteratee(item, index, collection) : item[iteratee];
			accumulator[key] = item;
		}
		return accumulator;
	}

// source/objects/pluckObject.js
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
	* import { pluckObject, assert } from '@universalweb/acid';
	* assert(pluckObject({a: 1, b:3}, ['a','b']), [1, 3]);
	*/
	function pluckObject(source, targets) {
		if (!source) return;
		else if (isString(targets)) return source[targets];
		return mapArray(targets, (item) => {
			return source[item];
		});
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
	* import { pluck, assert } from '@universalweb/acid';
	* assert(pluck([{a: 1}, {a: 2}], 'a'), [1, 2]);
	* assert(pluck([{a: 1, b:3}, {a: 1, b:3}], ['a','b']), [[1, 3], [1, 3]]);
	*/
	function pluck(collection, targets) {
		return mapArray(collection, (item) => {
			return pluckObject(item, targets);
		});
	}

// source/collection/sortBy.js
	function compare(a, b) {
		if (a < b) return -1;
		if (a > b) return 1;
		return 0;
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
	* import { sortBy, assert } from '@universalweb/acid';
	* assert(sortBy([{n: 3}, {n: 1}, {n: 2}], 'n'), [{n: 1}, {n: 2}, {n: 3}]);
	*/
	function sortBy(collection, iteratee) {
		const isFn = typeof iteratee === "function";
		return [...collection].sort((a, b) => {
			return compare(isFn ? iteratee(a) : a[iteratee], isFn ? iteratee(b) : b[iteratee]);
		});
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
	* import { sortCollectionAlphabetically, assert } from '@universalweb/acid';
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
	* import { sortCollectionAlphabeticallyReverse, assert } from '@universalweb/acid';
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

// source/files/getExtension.js
/**
	* Return the file extension.
	*
	* @function getFileExtension
	* @category file
	* @param {*} source - Object to be checked.
	* @returns {String|undefined} - Returns the extension.
	*
	* @example
	* import { getFileExtension, assert } from '@universalweb/acid';
	* assert(getFileExtension('test.js'),'js');
	*/
	function getFileExtension(source) {
		if (source) return source.substring(source.lastIndexOf(".") + 1);
	}

// source/files/getFilename.js
/**
	* Return the file extension.
	*
	* @function getFilename
	* @category file
	* @param {*} source - Object to be checked.
	* @returns {String|undefined} - Returns the extension.
	*
	* @example
	* import { getFilename, assert } from '@universalweb/acid';
	* assert(getFilename('./universalweb/test.js'),'test.js');
	*/
	function getFilename(source) {
		if (source) return source.substring(source.lastIndexOf("/") + 1);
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
	* import { isFileCSS, assert } from '@universalweb/acid';
	* assert(isFileCSS('test.css'), true);
	*/
	function isFileCSS(source) {
		return source !== void 0 && source !== null && cssRegex.test(source);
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
	* import { isFileHTML, assert } from '@universalweb/acid';
	* assert(isFileHTML('test.html'), true);
	*/
	function isFileHTML(source) {
		return source !== void 0 && source !== null && htmlRegex.test(source);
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
	* import { isFileJS, assert } from '@universalweb/acid';
	* assert(isFileJS('test.js'), true);
	*/
	function isFileJS(source) {
		return source !== void 0 && source !== null && jsRegex.test(source);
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
	* import { isFileJSON, assert } from '@universalweb/acid';
	* assert(isFileJSON('test.json'), true);
	*/
	function isFileJSON(source) {
		return source !== void 0 && source !== null && jsonRegex.test(source);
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
	* import { after, assert } from '@universalweb/acid';
	* const onlyAfter = after(2, (item) => item);
	* assert(onlyAfter(1), undefined);
	* assert(onlyAfter(2), 2);
	*/
	function after(amount, callable) {
		let point = amount;
		let value;
		function onlyAfter(...args) {
			if (point !== null) point--;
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
	* import { ary, assert } from '@universalweb/acid';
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
	* import { before, assert } from '@universalweb/acid';
	* const onlyBefore = before(3, () => { return 1;});
	* assert(onlyBefore(1), 1);
	*/
	function before(amount, callable) {
		let point = amount;
		let value;
		function onlyBefore(...args) {
			if (point !== null) point--;
			if (point >= 1) value = callable(...args);
			else point = null;
			return value;
		}
		return onlyBefore;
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
	* import { eachObject, assert } from '@universalweb/acid';
	* assert(eachObject({a: 1, b: 2, c: 3}, (item) => {
	*   console.log(item);
	* }), {a: 1, b: 2, c: 3});
	*/
	function eachObject(source, iteratee, thisCall, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		if (hasValue(thisCall)) eachArray(objectKeys, (key, index, objectKeysArray, propertyCount) => {
			iteratee.call(thisCall, source[key], key, source, propertyCount, objectKeysArray, additionalArg);
		});
		else eachArray(objectKeys, (key, index, objectKeysArray, propertyCount) => {
			iteratee(source[key], key, source, propertyCount, objectKeysArray, additionalArg);
		});
		return source;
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
	* import { eachAsyncObject, assert } from '@universalweb/acid';
	* const collected = {};
	* await eachAsyncObject({a: 1, b: 2, c: 3}, async (item, key) => {
	*   collected[key] = item;
	* });
	* assert(collected, {a: 1, b: 2, c: 3});
	*/
	async function eachAsyncObject(source, iteratee, thisCall, additionalArg) {
		if (!source) return;
		const objectKeys = keys(source);
		if (hasValue(thisCall)) await eachAsyncArray(objectKeys, (key, index, array, propertyCount) => {
			return iteratee.call(thisCall, source[key], key, source, propertyCount, objectKeys, additionalArg);
		});
		else await eachAsyncArray(objectKeys, (key, index, array, propertyCount) => {
			return iteratee(source[key], key, source, propertyCount, objectKeys, additionalArg);
		});
		return source;
	}

// source/utilities/forEachAsync.js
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
	* import { forEachAsync, assert } from '@universalweb/acid';
	* const doubled = await forEachAsync([1, 2, 3], async (item) => item * 2);
	* assert(doubled, [2, 4, 6]);
	* const keyed = await forEachAsync({a: 1, b: 2}, async (item) => item + 10);
	* assert(keyed, {a: 11, b: 12});
	*/
	async function forEachAsync(source, callback) {
		const sourceIsPlainObject = isPlainObject(source);
		const values = [];
		const keys = [];
		let collectedCount = 0;
		if (sourceIsPlainObject) {
			const sourceKeys = Object.keys(source);
			const sourceKeysLength = sourceKeys.length;
			for (let index = 0; index < sourceKeysLength; index++) {
				const key = sourceKeys[index];
				values[collectedCount] = source[key];
				keys[collectedCount] = key;
				collectedCount++;
			}
		} else source.forEach((item, key) => {
			values[collectedCount] = item;
			keys[collectedCount] = key;
			collectedCount++;
		});
		if (sourceIsPlainObject) {
			const keyedResults = {};
			for (let index = 0; index < collectedCount; index++) keyedResults[keys[index]] = await callback(values[index], keys[index], source);
			return keyedResults;
		}
		const results = new Array(collectedCount);
		for (let index = 0; index < collectedCount; index++) results[index] = await callback(values[index], keys[index], source);
		return results;
	}

// source/types/isSet.js
/**
	* Checks if the value is a Set.
	*
	* @function isSet
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isSet, assert } from '@universalweb/acid';
	* assert(isSet(new Set()), true);
	* assert([new Set(), null].filter(isSet).length, 1);
	*/
	function isSet(source) {
		return source?.constructor === Set;
	}

// source/utilities/forOf.js
	function forOf(source, iteratee) {
		if (isSet(source)) {
			for (const value of source) iteratee(value, source);
			return source;
		}
		for (const [key, value] of source) iteratee(value, key, source);
		return source;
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
	* import { isGenerator, assert } from '@universalweb/acid';
	* assert(isGenerator(function* (){}), true);
	* assert([function* (){}, null].filter(isGenerator).length, 1);
	*/
	function isGenerator(source) {
		return getTypeName(source) === "GeneratorFunction";
	}

// source/utilities/forOfAsync.js
	async function forOfAsync(source, iteratee, generatorArgs) {
		if (isSet(source)) {
			for (const value of source) await iteratee(value, source);
			return source;
		}
		if (isGenerator(source)) for await (const item of source(...generatorArgs)) await iteratee(item, source);
		for (const [key, value] of source) await iteratee(value, key, source);
		return source;
	}

// source/types/isAsync.js
/**
	* Checks if an object is an async function.
	*
	* @function isAsync
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True or false.
	*
	* @example
	* import { isAsync, assert } from '@universalweb/acid';
	* assert(isAsync(async() => {}), true);
	* assert([async() => {}, null].filter(isAsync).length, 1);
	*/
	function isAsync(source) {
		return getTypeName(source) === "AsyncFunction";
	}

// source/utilities/generateLoop.js
	function generateLoop(arrayLoop, arrayLoopAsync, objectLoop, objectLoopAsync, forOfLoop, forOfLoopAsync) {
		return (source, iteratee, argument1, argument2, argument3) => {
			let returned;
			const isIterateeAsync = isAsync(iteratee);
			if (!hasValue(source) || !iteratee) return;
			else if (isArray(source)) returned = isIterateeAsync ? arrayLoopAsync : arrayLoop;
			else if (isPlainObject(source) || isFunction(source)) returned = isIterateeAsync ? objectLoopAsync : objectLoop;
			else if (forOfLoop) returned = isIterateeAsync ? forOfLoopAsync : forOfLoop;
			else if (isGenerator(source)) returned = forOfLoopAsync;
			else returned = isIterateeAsync ? objectLoopAsync : objectLoop;
			return returned(source, iteratee, argument1, argument2, argument3);
		};
	}

// source/utilities/each.js
/**
	* Iterates through the given object.
	*
	* @function each
	* @category utility
	* @type {Function}
	* @param {Array | object | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
	* @param {*} thisCall - An object to be given each time to the iteratee.
	* @param {*} additionalArg - An object to be given each time to the iteratee.
	* @returns {Array | object | Function} - The originally given object.
	*
	* @example
	* import { each, assert } from '@universalweb/acid';
	* const list = {};
	* each({a: 1, b: 2, c: 3}, (item, key) => {
	*   list[key] = item;
	* });
	* assert(list, {a: 1, b: 2, c: 3});
	*/
	const each = generateLoop(eachArray, eachAsyncArray, eachObject, eachAsyncObject, forOf, forOfAsync);

// source/functions/chain.js
/**
	* Creates a chainable set of functions over a shared `value`. Each registered method is invoked with the current `value` as the first argument, followed by user args. Returns the chain so calls compose, ending with `done()`.
	*
	* @class Chain
	* @category function
	*
	* @example
	* import { Chain, assert } from '@universalweb/acid';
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
			const thisChain = this;
			each(methods, (method, methodName) => {
				thisChain[methodName] = function chainStep(...args) {
					thisChain.value = method(thisChain.value, ...args);
					return thisChain;
				};
			});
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

// source/utilities/timer.js
	var Timers = class Timers {
		static create() {
			return new Timers();
		}
		list = /* @__PURE__ */ new Map();
		/**
		* Remove a timer that was created using the timer function.
		*
		* @param {Number} id - The id of the timer to remove.
		* @returns {undefined} - Returns nothing.
		*
		* @example
		* import { timer, hasValue, assert } from '@universalweb/acid';
		* assert(hasValue(timer(() => {}, 100)), true);
		*/
		remove(id) {
			clearTimeout(id);
			this.list.delete(id);
		}
		has(id) {
			return this.list.has(id);
		}
		get(id) {
			return this.list.get(id);
		}
		/**
		* Create a timer and add it to the list of timers.
		*
		* @type {Function}
		* @param {Function} callable - The function to be invoked.
		* @param {Number} time - The time in milliseconds.
		* @returns {Object} - Returns setTimeoutId ID.
		*
		* @example
		* import { timers, hasValue, assert } from '@universalweb/acid';
		* assert(hasValue(timers.set(() => {}, 100)), true);
		*/
		set(callable, time) {
			const id = setTimeout(() => {
				callable();
				this.remove(id);
			}, time);
			this.list.set(id, true);
			return id;
		}
		/**
		* Clear all active timers.
		*
		* @returns {undefined} - Returns undefined.
		*
		* @example
		* import { timers, assert } from '@universalweb/acid';
		* timers.clear();
		* assert(timers.list.size, 0);
		*/
		clear() {
			for (const id of this.list.keys()) this.remove(id);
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
	* @returns {Object} - Returns setTimeoutId ID.
	*
	* @example
	* import { timer, hasValue, assert } from '@universalweb/acid';
	* assert(hasValue(timer(() => {}, 100)), true);
	*/
	function timer(callable, time) {
		return timers.set(callable, time);
	}
	/**
	* Clears all timers tracked by the Timers registry.
	*
	* @function clearTimers
	* @category utility
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* import { clearTimers } from '@universalweb/acid';
	* clearTimers();
	*/
	function clearTimers() {
		timers.clear();
	}

// source/functions/debounce.js
/**
	* Debounces a callable so it only fires after `time` ms have elapsed since the last `run()` invocation. Pending invocations can be canceled via `clear()`. Each instance is weakly tracked by `Debouncer.instances`, allowing `Debouncer.clearAll()` to cancel every live debouncer without affecting other timers.
	*
	* @class Debouncer
	* @category function
	*
	* @example
	* import { Debouncer, assert } from '@universalweb/acid';
	* const result = await new Promise((resolve) => {
	*   const debouncer = Debouncer.create(() => resolve('debounced'), 0);
	*   debouncer.run();
	* });
	* assert(result, 'debounced');
	*/
	var Debouncer = class Debouncer {
		static instances = /* @__PURE__ */ new Set();
		static create(callable, time) {
			const instance = new Debouncer(callable, time);
			Debouncer.instances.add(new WeakRef(instance));
			return instance;
		}
		/**
		* Clears the pending invocation on every live `Debouncer` instance. Prunes any registry entries whose targets were garbage-collected. Other (non-debounce) timers are not touched.
		*
		* @function clearAll
		* @category function
		* @returns {Number} - Count of debouncers that were live and cleared.
		*
		* @example
		* import { Debouncer, assert } from '@universalweb/acid';
		* const debouncer = Debouncer.create(() => {}, 1000);
		* debouncer.run();
		* const cleared = Debouncer.clearAll();
		* assert(cleared >= 1, true);
		*/
		static clearAll() {
			const stillAlive = /* @__PURE__ */ new Set();
			let clearedCount = 0;
			for (const reference of Debouncer.instances) {
				const instance = reference.deref();
				if (instance) {
					instance.clear();
					stillAlive.add(reference);
					clearedCount++;
				}
			}
			Debouncer.instances = stillAlive;
			return clearedCount;
		}
		id = false;
		constructor(callable, time) {
			this.callable = callable;
			this.time = time;
		}
		run(...args) {
			if (this.id !== false) timers.remove(this.id);
			this.pendingArgs = args;
			this.id = timer(() => {
				this.callable(...this.pendingArgs);
				this.id = false;
			}, this.time);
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
	*
	* @class Throttler
	* @category function
	*
	* @example
	* import { Throttler, assert } from '@universalweb/acid';
	* let calls = 0;
	* const throttler = Throttler.create(() => { calls++; }, 50);
	* throttler.run(); throttler.run(); throttler.run();
	* assert(calls, 1);
	*/
	var Throttler = class Throttler {
		static instances = /* @__PURE__ */ new Set();
		static create(callable, time) {
			const instance = new Throttler(callable, time);
			Throttler.instances.add(new WeakRef(instance));
			return instance;
		}
		/**
		* Clears the pending trailing call on every live `Throttler` instance. Prunes registry entries whose targets were garbage-collected. Other (non-throttle) timers are not touched.
		*
		* @function clearAll
		* @category function
		* @returns {Number} - Count of throttlers that were live and cleared.
		*
		* @example
		* import { Throttler, assert } from '@universalweb/acid';
		* const throttler = Throttler.create(() => {}, 1000);
		* throttler.run();
		* const cleared = Throttler.clearAll();
		* assert(cleared >= 1, true);
		*/
		static clearAll() {
			const stillAlive = /* @__PURE__ */ new Set();
			let clearedCount = 0;
			for (const reference of Throttler.instances) {
				const instance = reference.deref();
				if (instance) {
					instance.clear();
					stillAlive.add(reference);
					clearedCount++;
				}
			}
			Throttler.instances = stillAlive;
			return clearedCount;
		}
		id = false;
		shouldThrottle = false;
		constructor(callable, time) {
			this.callable = callable;
			this.time = time;
		}
		run(...args) {
			if (this.id) {
				this.shouldThrottle = true;
				this.pendingArgs = args;
				return;
			}
			this.callable(...args);
			this.pendingArgs = args;
			this.id = timer(() => {
				if (this.shouldThrottle) {
					this.callable(...this.pendingArgs);
					this.shouldThrottle = false;
				}
				this.id = false;
			}, this.time);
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
	* import { Debouncer, Throttler, clearAllRateLimiters, assert } from '@universalweb/acid';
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
	* import { cond, assert } from '@universalweb/acid';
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
		return function(...args) {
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
	* import { constant, assert } from '@universalweb/acid';
	* const always7 = constant(7);
	* assert(always7(), 7);
	*/
	function constant(value) {
		return () => {
			return value;
		};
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
	* import { curry, assert } from '@universalweb/acid';
	* const result = curry((a, b, c) => {
	*   return [a, b, c];
	* })(1)(2)(3);
	* assert(result, [1, 2, 3]);
	*/
	function curry(callable, arity = callable.length) {
		const curries = [];
		function curried(...curryArgs) {
			curries.push(...curryArgs);
			if (curries.length === arity) {
				const result = callable(...curries);
				clearArray(curries);
				return result;
			}
			return curried;
		}
		return curried;
	}

// source/functions/curryRight.js
/**
	* Creates a function that accepts arguments of method and either invokes method returning its result, if at least arity number of arguments have been provided, or returns a function that accepts the remaining method arguments, and so on. The arity of method may be specified if method.length is not sufficient. The arguments are given in reverse order.
	*
	* @function curryRight
	* @type {Function}
	* @param {Function} callable - The function to curry.
	* @param {Number} arity - The arity of method.
	* @returns {*} - Returns the new curried function.
	*
	* @example
	* import { curryRight, assert } from '@universalweb/acid';
	* const result = curryRight((a, b, c) => {
	*   return [a, b, c];
	* })(1)(2)(3);
	* assert(result, [3, 2, 1]);
	*/
	function curryRight(callable, arity = callable.length) {
		const curries = [];
		function curried(...curryArgs) {
			curries.unshift(...curryArgs);
			if (curries.length === arity) {
				const result = callable(...curries);
				clearArray(curries);
				return result;
			}
			return curried;
		}
		return curried;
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
	* import { ifInvoke, assert } from '@universalweb/acid';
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
	* import { negate, assert } from '@universalweb/acid';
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
	* import { nthArg, assert } from '@universalweb/acid';
	* assert(nthArg(1)('a', 'b'), 'b');
	*/
	function nthArg(index = 0) {
		return (...args) => {
			return args[index];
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
	* import { once, assert } from '@universalweb/acid';
	* const onceOnly = once((item) => item);
	* onceOnly(5);
	* assert(onceOnly(3), 5);
	*/
	function once(callable) {
		let value;
		function onlyOnce(...args) {
			if (!hasValue(value)) value = callable(...args);
			return value;
		}
		return onlyOnce;
	}

// source/objects/mapAsync.js
/**
	* Asynchronously iterates through the calling object and creates an object with the results of the iteratee on every element in the calling object.
	*
	* @function mapObjectAsync
	* @category object
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function} [results = {}] - Object that will be used to assign results.
	* @returns {Object|Function|undefined} - An object of the same calling object's type.
	*
	* @example
	* import { mapAsyncObject, assert } from '@universalweb/acid';
	* assert(await mapAsyncObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, b: undefined, c: 3});
	*/
	async function mapAsyncObject(source, iteratee, results = {}) {
		if (!source) return;
		await eachAsyncObject(source, async (item, key, thisObject, propertyCount, objectKeys) => {
			results[key] = await iteratee(item, key, results, thisObject, propertyCount, objectKeys);
		});
		return results;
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
	* import { mapObject, assert } from '@universalweb/acid';
	* assert(mapObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, b: undefined, c: 3});
	*/
	function mapObject(source, iteratee, results = {}, thisCall, additionalArg) {
		if (!source) return;
		if (hasValue(thisCall)) eachObject(source, (item, key, original, propertyCount, objectKeys) => {
			results[key] = iteratee.call(thisCall, item, key, results, original, propertyCount, objectKeys, additionalArg);
		});
		else eachObject(source, (item, key, original, propertyCount, objectKeys) => {
			results[key] = iteratee(item, key, results, original, propertyCount, objectKeys, additionalArg);
		});
		return results;
	}

// source/types/cloneType.js
/**
	* Returns a new empty object of the same type.
	*
	* @function cloneType
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { cloneType, assert } from '@universalweb/acid';
	* assert(cloneType([1]), []);
	*/
	function cloneType(source, args = []) {
		const sourceType = getType(source);
		if (sourceType === Function) {
			if (sourceType.name === "function") return function() {};
		}
		return construct(sourceType, args);
	}

// source/utilities/forOfMap.js
/**
	* Iterates through (using for of) the calling object and creates an object with the results of the iteratee on every element in the calling object.
	*
	* @function forOfMap
	* @category utility
	* @type {Function}
	* @param {Map|Set|Array} source - Iterable that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, and calling object.
	* @param {Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Map|Set|Array} - An object with mapped values.
	*
	* @example
	* import { forOfMap, assert } from '@universalweb/acid';
	* assert(forOfMap([1, 2, 3], (item) => item * 2), [2, 4, 6]);
	*/
	function forOfMap(source, iteratee = returnValue, resultsObject) {
		const results = resultsObject || cloneType(source);
		if (isArray(source) || isSet(source)) {
			const isSetResults = isSet(results);
			for (const value of source) {
				const result = iteratee(value, results, source);
				if (isSetResults) results.add(result);
				else results.push(result);
			}
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for (const [key, value] of source) {
			const result = iteratee(value, key, results, source);
			if (hasSetMethod) results.set(key, result);
			else results[key] = result;
		}
		return results;
	}

// source/utilities/forOfMapAsync.js
/**
	* Asynchronously iterates (for of) through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	*
	* @function forOfMapAsync
	* @category utility
	* @type {Function}
	* @param {Map|Set|Array} source - Iterable that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, and calling object.
	* @param {Map|Set|Array} resultsObject - Object that will be used to assign results.
	* @returns {Map|Set|Array} - An object with the mapped values.
	*
	* @example
	* import { forOfMapAsync, assert } from '@universalweb/acid';
	* assert(await forOfMapAsync([1, 2, 3], async (item) => item * 2), [2, 4, 6]);
	*/
	async function forOfMapAsync(source, iteratee = returnValue, resultsObject, generatorArgs) {
		if (isGenerator(source)) {
			const resultsGenerator = [];
			for await (const item of source(...generatorArgs)) resultsGenerator.push(await iteratee(item, resultsGenerator, source));
			return resultsGenerator;
		}
		const results = resultsObject || cloneType(source);
		if (isArray(source) || isSet(source)) {
			const isSetResults = isSet(results);
			for (const value of source) {
				const result = await iteratee(value, results, source);
				if (isSetResults) results.add(result);
				else results.push(result);
			}
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for await (const [key, value] of source) {
			const result = await iteratee(value, key, results, source);
			if (hasSetMethod) results.set(key, result);
			else results[key] = result;
		}
		return results;
	}

// source/utilities/map.js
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
	* import { map, assert } from '@universalweb/acid';
	* assert(map({a: 1, b: 2, c: 3}, (item) => {
	*   return item * 2;
	* }), {a: 2, b: 4, c: 6});
	*/
	const map = generateLoop(mapArray, mapAsyncArray, mapObject, mapAsyncObject, forOfMap, forOfMapAsync);

// source/functions/over.js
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
	* import { over, assert } from '@universalweb/acid';
	* assert(over([Math.max, Math.min])(1, 2, 3, 4), [4, 1]);
	*/
	function over(iteratees) {
		return (...args) => {
			return map(iteratees, (item) => {
				return item(...args);
			});
		};
	}

// source/functions/overAsync.js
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
	* import { overAsync, assert } from '@universalweb/acid';
	* assert(await overAsync([async (...items) => Math.max(...items)])(1, 2, 3, 4), [4]);
	*/
	function overAsync(iteratees) {
		return async (...args) => {
			return map(iteratees, async (item) => {
				return item(...args);
			});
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
	* @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false.
	*
	* @example
	* import { everyObject, assert } from '@universalweb/acid';
	* const result =  everyObject({a: true, b: true, c: true}, (item) => {
	*   return item;
	* });
	* assert(result, true);
	*/
	function everyObject(source, iteratee) {
		if (!source) return;
		const objectKeys = keys(source);
		return everyArray(objectKeys, (key, index, original, propertyCount) => {
			return iteratee(source[key], key, source, propertyCount, original);
		});
	}

// source/objects/everyAsync.js
/**
	* Iterates through the given object while the iteratee returns true.
	*
	* @function everyAsyncObject
	* @category object
	* @type {Function}
	* @param {Object} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @returns {Boolean|undefined} - Returns true if all values returned are true or false if one value returns false.
	*
	* @example
	* import { everyAsyncObject, assert } from '@universalweb/acid';
	* const result =  await everyAsyncObject({a: true, b: true, c: true}, (item) => {
	*   return item;
	* });
	* assert(result, true);
	*/
	async function everyAsyncObject(source, iteratee) {
		if (!source) return;
		const objectKeys = keys(source);
		return everyAsyncArray(objectKeys, (key, index, original, propertyCount) => {
			return iteratee(source[key], key, source, propertyCount, original);
		});
	}

// source/utilities/forOfEvery.js
/**
	* Iterates (for of) through the given object while the iteratee returns true using a for of loop.
	*
	* @function forOfEvery
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @returns {Boolean} - Returns true if all values returned are true or false if one value returns false.
	*
	* @example
	* import { forOfEvery, assert } from '@universalweb/acid';
	* assert(forOfEvery([true, true, true], (item) => item), true);
	* assert(forOfEvery([true, false, true], (item) => item), false);
	*/
	function forOfEvery(source, iteratee = returnValue) {
		if (isArray(source) || isSet(source)) {
			for (const value of source) if (iteratee(value, source) === false) return false;
		} else for (const [key, value] of source) if (iteratee(value, key, source) === false) return false;
		return true;
	}

// source/utilities/forOfEveryAsync.js
/**
	* Asynchronously iterates (for of) through the given object while the iteratee returns true using a for of loop.
	*
	* @function forOfEveryAsync
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @returns {Boolean} - Returns true if all values returned are true or false if one value returns false.
	*
	* @example
	* import { forOfEveryAsync, assert } from '@universalweb/acid';
	* assert(await forOfEveryAsync([true, true, true], async (item) => item), true);
	* assert(await forOfEveryAsync([true, false, true], async (item) => item), false);
	*/
	async function forOfEveryAsync(source, iteratee = returnValue, generatorArgs) {
		if (isGenerator(source)) {
			for await (const item of source(...generatorArgs)) if (await iteratee(item, source) === false) return false;
		} else if (isArray(source) || isSet(source)) {
			for (const value of source) if (await iteratee(value, source) === false) return false;
		} else for (const [key, value] of source) if (await iteratee(value, key, source) === false) return false;
		return true;
	}

// source/utilities/every.js
/**
	* Iterates through the given object while the iteratee returns true.
	*
	* @function every
	* @category utility
	* @type {Function}
	* @param {Object | Array | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, calling array, and array length.
	* @returns {Boolean} - Returns true if all values returned are true or false if one value returns false.
	*
	* @example
	* import { every, assert } from '@universalweb/acid';
	* assert(every({a: false, b: true, c: true}, (item) => {
	*  return item;
	* }), false);
	*/
	const every = generateLoop(everyArray, everyAsyncArray, everyObject, everyAsyncObject, forOfEvery, forOfEveryAsync);

// source/functions/overEvery.js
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
	* import { overEvery, assert } from '@universalweb/acid';
	* assert(overEvery([Boolean, isFinite])('1'), true);
	*/
	function overEvery(predicates) {
		return (arg) => {
			return every(predicates, (predicate) => {
				return predicate(arg);
			});
		};
	}

// source/utilities/toPath.js
	const regexToPath = /\.|\[/;
	const regexCloseBracket = /]/g;
	const emptyString = "";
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
	* import { toPath, assert } from '@universalweb/acid';
	* assert(toPath('post.like[2]'), ['post', 'like', '2']);
	*/
	function toPath(source) {
		return source.replace(regexCloseBracket, emptyString).split(regexToPath);
	}

// source/utilities/get.js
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
	* import { get, assert } from '@universalweb/acid';
	* const objectTarget = {
	*   post: {
	*     like: ['a','b','c']
	*   }
	* };
	* assert(get('post.like[2]', objectTarget), 'c');
	*/
	function get(propertyString, target) {
		if (!target) return false;
		let link = target;
		const pathArray = isArray(propertyString) ? propertyString : toPath(propertyString);
		everyArray(pathArray, (item) => {
			link = link[item];
			return hasValue(link);
		});
		return link;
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
	* import { property, assert } from '@universalweb/acid';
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
	* import { propertyOf, assert } from '@universalweb/acid';
	* assert(propertyOf({a: {b: 5}})('a.b'), 5);
	*/
	function propertyOf(object) {
		return (path) => {
			return get(path, object);
		};
	}

// source/functions/rearged.js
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
	* import { reArg, assert } from '@universalweb/acid';
	* assert(reArg((a, b, c) => [a, b, c], [1, 2, 0])(1, 2, 3), [2, 3, 1]);
	*/
	function reArg(callable, indexes) {
		return (...args) => {
			return callable(...indexes.map((item) => {
				return args[item];
			}));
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
	* import { wrap, assert } from '@universalweb/acid';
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
	* import { apply, assert } from '@universalweb/acid';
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
	* import { isSame, assert } from '@universalweb/acid';
	* assert(isSame('foo', 'foo'), true);
	*/
	const isSame = Object.is;

// source/internal/object.js
/**
	* Returns an array of all properties (enumerable or not) found directly upon a given object.
	*
	* @function getPropNames
	* @category object
	* @ignoreTest
	* @param {Object} source - The object whose enumerable and non-enumerable own properties are to be returned.
	* @returns {Object} - An array of strings that correspond to the properties found directly upon the given object.
	*
	* @example
	* import { getPropNames, assert } from '@universalweb/acid';
	* assert(getPropNames({ 0: 'a', 1: 'b', 2: 'c' }), ['0', '1', '2']);
	*/
	const getPropNames = Object.getOwnPropertyNames;
	/**
	* Returns a property descriptor for an own property (that is, one directly present on an object and not in the object's prototype chain) of a given object.
	*
	* @function getPropDesc
	* @category object
	* @ignoreTest
	* @param {Object} target - The target object.
	* @param {String} property - The name of the property whose description is to be retrieved.
	* @returns {Object} - A property descriptor of the given property if it exists on the object, undefined otherwise.
	*
	* @example
	* getPropDesc({ bar: 42 }, 'bar');
	* // => { configurable: true, enumerable: true, value: 42, writable: true }
	*/
	const getPropDesc = Object.getOwnPropertyDescriptor;
	/**
	* Defines a new property directly on an object, or modifies an existing property on an object, and returns the object.
	*
	* @function defProp
	* @category object
	* @ignoreTest
	* @param {Object} target - The object on which to define the property.
	* @param {String} property - The name of the property whose description is to be retrieved.
	* @param {Object} descriptor - The descriptor for the property being defined or modified.
	* @returns {Object} - The object that was passed to the function.
	*
	* @example
	* defProp({}, 'key', {
	*  enumerable: false,
	*  configurable: false,
	*  writable: false,
	*  value: 'static'
	* }).key;
	* // => 'static'
	*/
	const defProp = Object.defineProperty;
	/**
	* Returns true when `source` has its own (non-inherited) property `property`. Backed by `Object.hasOwn` — safe on null-prototype objects and on objects whose own `hasOwnProperty` has been shadowed.
	*
	* @function hasProp
	* @category object
	* @ignoreTest
	* @param {Object} source - The target object.
	* @param {String|Symbol} property - The property key to check.
	* @returns {Boolean} - True when `property` exists as an own key.
	*/
	function hasProp(source, property) {
		return Object.hasOwn(source, property);
	}

// source/internal/regexTestFactory.js
	function regexTestFactory(regexType) {
		return (item) => {
			return hasValue(item) ? regexType.test(item) : false;
		};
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
	* import { add, assert } from '@universalweb/acid';
	* assert(add(1, 1), 2);
	*/
	function add(augend, addend) {
		return augend + addend;
	}

// source/math/clamp.js
/**
	* Constrains a number to lie within an inclusive range.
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
	* import { clamp, assert } from '@universalweb/acid';
	* assert(clamp(15, 0, 10), 10);
	* assert(clamp(-5, 0, 10), 0);
	* assert(clamp(5, 0, 10), 5);
	*/
	function clamp(value, lower, upper) {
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
	* import { deduct, assert } from '@universalweb/acid';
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
	* import { divide, assert } from '@universalweb/acid';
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
	* import { increment, assert } from '@universalweb/acid';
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
	* import { multiply, assert } from '@universalweb/acid';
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
	* import { calcProgress, assert } from '@universalweb/acid';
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
	* import { randomFloat, assert } from '@universalweb/acid';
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
	* import { remainder, assert } from '@universalweb/acid';
	* assert(remainder(10, 6), 4);
	*/
	function remainder(source, value) {
		return source % value;
	}

// source/math/roundTo.js
	const { round, floor, ceil } = Math;
	function withPrecision(method, value, decimals) {
		if (!decimals) return method(value);
		const factor = 10 ** decimals;
		return method(value * factor) / factor;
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
	* import { roundTo, assert } from '@universalweb/acid';
	* assert(roundTo(1.2345, 2), 1.23);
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
	* import { floorTo, assert } from '@universalweb/acid';
	* assert(floorTo(1.99, 1), 1.9);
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
	* import { ceilTo, assert } from '@universalweb/acid';
	* assert(ceilTo(1.21, 1), 1.3);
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
	* import { min, assert } from '@universalweb/acid';
	* assert(min([3, 1, 2]), 1);
	*/
	function min(numbers) {
		if (!numbers?.length) return;
		return Math.min(...numbers);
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
	* import { max, assert } from '@universalweb/acid';
	* assert(max([3, 1, 2]), 3);
	*/
	function max(numbers) {
		if (!numbers?.length) return;
		return Math.max(...numbers);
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
	* import { mean, assert } from '@universalweb/acid';
	* assert(mean([1, 2, 3, 4]), 2.5);
	*/
	function mean(numbers) {
		if (!numbers?.length) return;
		let total = 0;
		for (let index = 0; index < numbers.length; index++) total += numbers[index];
		return total / numbers.length;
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
	* import { median, assert } from '@universalweb/acid';
	* assert(median([3, 1, 2]), 2);
	*/
	function median(numbers) {
		if (!numbers?.length) return;
		const sorted = [...numbers].sort((a, b) => {
			return a - b;
		});
		const mid = sorted.length >> 1;
		if (sorted.length % 2) return sorted[mid];
		return (sorted[mid - 1] + sorted[mid]) / 2;
	}

// source/math/subtractAll.js
/**
	* Subtract all numbers in the array starting from left to right & return the difference.
	*
	* @function subtractAll
	* @category math
	* @type {Function}
	* @param {Number[]} source - Array of numbers.
	* @returns {Number} - Returns the final difference.
	*
	* @example
	* import { subtractAll, assert } from '@universalweb/acid';
	* assert(subtractAll([10, 1, 2, 3]), 4);
	*/
	function subtractAll(source) {
		return source.reduce((a, b) => {
			return a - b;
		});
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
	* import { sumAll, assert } from '@universalweb/acid';
	* assert(sumAll([10, 1, 2, 3]), 16);
	*/
	function sumAll(source) {
		return source.reduce((a, b) => {
			return a + b;
		}, 0);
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
	* import { isEven, assert } from '@universalweb/acid';
	* assert(isEven(2), true);
	* assert(isEven(1), false);
	* assert(isEven(1.5), false);
	*/
	function isEven(source) {
		return Number.isInteger(source) && (source & 1) === 0;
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
	* import { isNumberEqual, assert } from '@universalweb/acid';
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
	* import { isNumberInRange, assert } from '@universalweb/acid';
	* assert(isNumberInRange(1, 0, 2), true);
	* assert(isNumberInRange(1, 2, 5), false);
	*/
	function isNumberInRange(source, start, end) {
		return source > start && source < end;
	}

// source/numbers/isNumberNotInRange.js
/**
	* Checks if a number is within a range.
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
	* import { isNumberNotInRange, assert } from '@universalweb/acid';
	* assert(isNumberNotInRange(1, 0, 2), false);
	* assert(isNumberNotInRange(1, 2, 5), true);
	*/
	function isNumberNotInRange(source, start, end) {
		return source < start || source > end;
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
	* import { isOdd, assert } from '@universalweb/acid';
	* assert(isOdd(1), true);
	* assert(isOdd(2), false);
	* assert(isOdd(1.5), false);
	*/
	function isOdd(source) {
		return Number.isInteger(source) && (source & 1) === 1;
	}

// source/numbers/isPositive.js
/**
	* Checks if a number is negative & returns true or false.
	*
	* @function isPositive
	* @category number
	* @type {Function}
	* @param {Number} source - Number to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isPositive, assert } from '@universalweb/acid';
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
	* import { isZero, assert } from '@universalweb/acid';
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
	* import { compactKeys, assert } from '@universalweb/acid';
	* assert(compactKeys({a: 1, b: 0, c: undefined, d: false, e: null}), ['a', 'b', 'd']);
	*/
	function compactKeys(object) {
		const compactedKeys = [];
		eachObject(object, (item, key) => {
			if (hasValue(item)) compactedKeys.push(key);
		});
		return compactedKeys;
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
	* @returns {Object|Function} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { compactMapAsyncObject, assert } from '@universalweb/acid';
	* assert(await compactMapAsyncObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, c: 3});
	*/
	async function compactMapAsyncObject(source, iteratee = returnValue, results = {}) {
		await eachAsyncObject(source, async (item, key, original, propertyCount, objectKeys) => {
			const result = await iteratee(item, key, results, original, propertyCount, objectKeys);
			if (hasValue(result)) results[key] = result;
		});
		return results;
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
	* @returns {Object|Function} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { compactMapObject, assert } from '@universalweb/acid';
	* assert(compactMapObject({a: 1, b: undefined, c: 3}, (item) => {
	*   return item;
	* }), {a: 1, c: 3});
	*/
	function compactMapObject(source, iteratee = returnValue, results = {}) {
		eachObject(source, (item, key, original, propertyCount, objectKeys) => {
			const result = iteratee(item, key, results, original, propertyCount, objectKeys);
			if (hasValue(result)) results[key] = result;
		});
		return results;
	}

// source/objects/consolidate.js
	const objectAssign$1 = Object.assign;
	/**
	* Copy the values (which are not undefined or null) of all enumerable own properties from one or more source objects to a new object. It will return a new object.
	*
	* @function consolidate
	* @category object
	* @param {...Object} sources - The source object(s).
	* @returns {Object} - Returns the target object.
	*
	* @example
	* import { consolidate, assert } from '@universalweb/acid';
	* assert(consolidate({b: 2}, {a: 1}), {b: 2, a: 1});
	*/
	function consolidate(...sources) {
		return objectAssign$1({}, ...sources);
	}

// source/objects/copy.js
/**
	* Shallow copy a source plain object and return the new copy.
	*
	* @function copy
	* @category object
	* @param {...Object} source - The source object.
	* @returns {Object} - Returns the copied object.
	*
	* @example
	* import { copy, assert } from '@universalweb/acid';
	* assert(copy({a: 1, b: 2}), {a: 1, b: 2});
	*/
	function copy(target) {
		if (!target) return;
		return { ...target };
	}

// source/objects/defaults.js
/**
	* Returns a new object that fills missing keys on `target` from later source objects.
	* Existing keys on `target` (other than undefined) are preserved.
	*
	* @function defaults
	* @category object
	* @type {Function}
	* @param {Object} target - Object whose defined values take precedence.
	* @param {...Object} sources - Source objects providing fallback values.
	* @returns {Object} - A new object combining target with defaults.
	*
	* @example
	* import { defaults, assert } from '@universalweb/acid';
	* assert(defaults({a: 1}, {a: 2, b: 2}), {a: 1, b: 2});
	*/
	function defaults(target, ...sources) {
		const result = { ...target };
		const sourceCount = sources.length;
		for (let sourceIndex = 0; sourceIndex < sourceCount; sourceIndex++) {
			const source = sources[sourceIndex];
			const keys = Object.keys(source);
			const keysLength = keys.length;
			for (let index = 0; index < keysLength; index++) {
				const key = keys[index];
				if (result[key] === void 0) result[key] = source[key];
			}
		}
		return result;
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
	* @returns {Object|Function} - An object with properties that passed the test.
	*
	* @example
	* import { filterObject, assert } from '@universalweb/acid';
	* assert(filterObject({a: false, b: true, c: true}, (item) => item), {b: true, c: true});
	*/
	function filterObject(source, iteratee, results = {}) {
		eachObject(source, (item, key, original, propertyCount, objectKeys) => {
			if (iteratee(item, key, results, original, propertyCount, objectKeys) === true) results[key] = item;
		});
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
	* @returns {Object|Function} - An object with properties that passed the test.
	*
	* @example
	* import { filterAsyncObject, assert } from '@universalweb/acid';
	* assert(await filterAsyncObject({a: false, b: true, c: true}, async (item) => item), {b: true, c: true});
	*/
	async function filterAsyncObject(source, iteratee, results = {}) {
		await eachAsyncObject(source, async (item, key, original, propertyCount, objectKeys) => {
			if (await iteratee(item, key, results, original, propertyCount, objectKeys) === true) results[key] = item;
		});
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
	* import { getEntries, assert } from '@universalweb/acid';
	* assert(getEntries({b: 2, a: 1}), [['b', 2],['a', 1]]);
	*/
	function getEntries(source) {
		if (hasValue(source)) return objectEntries(source);
	}

// source/objects/hasKeys.js
	const hasOwn = Object.hasOwn;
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
	* import { hasKeys, assert } from '@universalweb/acid';
	* assert(hasKeys({a: {b: { c: 1}}}, 'a', 'a.b', 'a.b.c'), true);
	*/
	function hasKeys(source, ...properties) {
		if (!source) return;
		return everyArray(properties, (item) => {
			const pathArray = toPath(item);
			if (pathArray.length === 1) return hasOwn(source, item);
			else {
				const lastPath = pathArray.pop();
				const initialPathObject = get(pathArray, source);
				if (initialPathObject) return hasOwn(initialPathObject, lastPath);
				return false;
			}
		});
	}
	/**
	* Checks to see if an object has any of the given property names.
	*
	* @function hasAnyKeys
	* @category object
	* @type {Function}
	* @param {Object} source - Source object to check for keys.
	* @param {Array} properties - List of strings to check.
	* @returns {Boolean|undefined} - Returns true or false.
	*
	* @example
	* import { hasAnyKeys, assert } from '@universalweb/acid';
	* assert(hasAnyKeys({a: {b: { yes : 1}}}, 'no', 'nope', 'a.b.yes'), true);
	* assert(hasAnyKeys({a: {b: { yes : 1}}}, 'no', 'nope', 'a.b.noped'), false);
	*/
	function hasAnyKeys(source, ...properties) {
		if (!source) return;
		return Boolean(properties.find((item) => {
			const pathArray = toPath(item);
			if (pathArray.length === 1) return hasOwn(source, item);
			else {
				const lastPath = pathArray.pop();
				const initialPathObject = get(pathArray, source);
				if (initialPathObject) return hasOwn(initialPathObject, lastPath);
				return false;
			}
		}));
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
	* import { invert, assert } from '@universalweb/acid';
	* assert(invert({a:1}), {1:'a'});
	*/
	function invert(source, target = {}) {
		if (!source) return;
		eachObject(source, (item, key) => {
			target[item] = key;
		});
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
	* import { assert, isMatchObject } from '@universalweb/acid';
	* assert(isMatchObject({a: 1}, {a: 1}), true);
	*/
	function isMatchObject(source, target) {
		if (source === target) return true;
		const sourceKeys = keys(source);
		const targetKeys = keys(target);
		if (sourceKeys.length === targetKeys.length) return everyArray(sourceKeys, (key) => {
			return source[key] === target[key];
		});
		return false;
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
	* import { mapKeys, assert } from '@universalweb/acid';
	* assert(mapKeys({a: 1}, (value, key) => key.toUpperCase()), {A: 1});
	*/
	function mapKeys(source, iteratee) {
		const result = {};
		const keys = Object.keys(source);
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const key = keys[index];
			const value = source[key];
			result[iteratee(value, key, source)] = value;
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
	* import { mapValues, assert } from '@universalweb/acid';
	* assert(mapValues({a: 1, b: 2}, (value) => value * 10), {a: 10, b: 20});
	*/
	function mapValues(source, iteratee) {
		const result = {};
		const keys = Object.keys(source);
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const key = keys[index];
			result[key] = iteratee(source[key], key, source);
		}
		return result;
	}

// source/regexps/escapeRegex.js
	const escapeRegexRegex = /[()[\]{}*+?^$|#.,/\\\s-]/g;
	/**
	* Returns a regex-safe version of a string with special characters escaped.
	*
	* @function escapeRegex
	* @category regex
	* @type {Function}
	* @param {String} source - String to make regex-safe.
	* @returns {String} - Regex-safe version of the string.
	*
	* @example
	* import { escapeRegex, assert } from '@universalweb/acid';
	* assert(escapeRegex('.+'), '\\.\\+');
	*/
	function escapeRegex(source) {
		return source.replace(escapeRegexRegex, "\\$&");
	}

// source/regexps/arrayToRegex.js
/**
	* Convert array of strings to regex.
	*
	* @function arrayToRegex
	* @category regex
	* @type {Function}
	* @param {Object} source - Array of strings.
	* @returns {Object} - Returns a regex safe version of the string.
	*
	* @example
	* import { arrayToRegex, assert } from '@universalweb/acid';
	* assert(String(arrayToRegex(['a','b'])), String(/a|b/));
	*/
	function arrayToRegex(source, makeSafe) {
		if (makeSafe) return arrayToRegex(mapArray(source, escapeRegex));
		return RegExp(source.join("|"));
	}

// source/objects/omit.js
/**
	* Returns a clone of the given object without the given properties.
	*
	* @function omit
	* @category object
	* @type {Function}
	* @param {Object} source - Object from which keys are extracted.
	* @param {Array|RegExp|String} blacklist - List of property keys to omit from the returned object.
	* @returns {Object|undefined} - A new object with the removed.
	*
	* @example
	* import { omit, assert } from '@universalweb/acid';
	* assert(omit({a:1, b:2}, ['a']), {b:2});
	* assert(omit({a:1, b:2}, 'a'), {b:2});
	* assert(omit({1:'test', b:2}, 1), {b:2});
	*/
	function omit(source, blacklist) {
		if (!source) return {};
		if (isArray(blacklist)) {
			const blacklistRegex = arrayToRegex(blacklist);
			return filterObject(source, (item, key) => {
				return !blacklistRegex.test(key);
			});
		}
		if (isRegex(blacklist)) return filterObject(source, (item, key) => {
			return !blacklist.test(key);
		});
		if (isString(blacklist)) return filterObject(source, (item, key) => {
			return key !== blacklist;
		});
		if (isNumber(blacklist)) {
			const numberToString = blacklist.toString();
			return filterObject(source, (item, key) => {
				return key !== numberToString;
			});
		}
		if (isFunction(blacklist)) return filterObject(source, (item, key) => {
			return !blacklist(item, key);
		});
		return objectAssign({}, source);
	}

// source/objects/pick.js
/**
	* Returns a clone of the source object with the plucked properties.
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
	* import { pick, assert } from '@universalweb/acid';
	* assert(pick({a:1, b:2, c:3}, ['a','b']), {a:1, b:2});
	*/
	function pick(source, whitelist, target = {}) {
		if (!source) return;
		eachArray(whitelist, (item) => {
			target[item] = source[item];
		});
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
	* import { objectSize, assert } from '@universalweb/acid';
	* assert(objectSize({ 0: 'a', 1: 'b', 2: 'c' }), 3);
	*/
	function objectSize(source) {
		if (!source) return;
		if (isPlainObject(source)) return keys(source).length;
		const objectLengthProperty = source.length;
		if (hasValue(objectLengthProperty)) return objectLengthProperty;
		const objectSizeProperty = source.size;
		if (hasValue(objectLengthProperty)) return objectSizeProperty;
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
	* import { zipObject, assert } from '@universalweb/acid';
	* assert(zipObject(['a', 'b'], [1, 2]), { a: 1, b: 2 });
	*/
	function zipObject(properties, values) {
		const source = {};
		eachArray(properties, (item, key) => {
			source[item] = values[key];
		});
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
	* import { unZipObject, assert } from '@universalweb/acid';
	* assert(unZipObject({ a: 1, b: 2 }), [['a', 'b'], [1, 2]]);
	*/
	function unZipObject(object) {
		const objectKeys = [];
		const objectValues = [];
		eachObject(object, (item, key) => {
			objectKeys.push(key);
			objectValues.push(item);
		});
		return [objectKeys, objectValues];
	}

// source/strings/camelCase.js
	const normalizeCase$4 = /[ _-]+/g;
	/**
	* Converts a string into Camel case format.
	*
	* @function camelCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into Camel case.
	* @returns {String} - Converted string in Camel case.
	*
	* @example
	* import { camelCase, assert } from '@universalweb/acid';
	* assert(camelCase('camel case'), 'camelCase');
	*/
	function camelCase(source) {
		let result = "";
		source.replace(normalizeCase$4, " ").trim().split(" ").forEach((item, index) => {
			if (index === 0) result += item.toLowerCase();
			else result += item[0].toUpperCase() + item.slice(1).toLowerCase();
		});
		return result;
	}

// source/strings/kebabCase.js
	const normalizeCase$3 = /[ _-]+/g;
	const space$1 = /[ ]+/g;
	/**
	* Converts a string into single space sepperated words in Kebab case.
	*
	* @function kebabCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into Kebab case.
	* @returns {String} - Converted string in Kebab case.
	*
	* @example
	* import { kebabCase, assert } from '@universalweb/acid';
	* assert(kebabCase('kebab case'), 'kebab-case');
	*/
	function kebabCase(source) {
		return source.replace(/([A-Z]+)/g, " $1").replace(normalizeCase$3, " ").trim().toLowerCase().replace(space$1, "-");
	}

// source/strings/lowerCase.js
	const normalizeCase$2 = /[ _-]+/g;
	/**
	* Converts a string into single space sepperated words in lowerCase.
	*
	* @function lowerCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into upper case.
	* @returns {String} - Converted string in upper case.
	*
	* @example
	* import { lowerCase, assert } from '@universalweb/acid';
	* assert(lowerCase('lower-CASE'), 'lower case');
	*/
	function lowerCase(source) {
		return source.replace(/([A-Z]+)/g, " $1").replace(normalizeCase$2, " ").trim().toLowerCase();
	}

// source/strings/snakeCase.js
	const normalizeCase$1 = /[ _-]+/g;
	const space = /[ ]+/g;
	/**
	* Converts a string into single space sepperated words in snake case.
	*
	* @function snakeCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into snake case.
	* @returns {String} - Converted string in Snake case.
	*
	* @example
	* import { snakeCase, assert } from '@universalweb/acid';
	* assert(snakeCase('snake case'), 'snake_case');
	*/
	function snakeCase(source) {
		return source.replace(/([A-Z]+)/g, " $1").replace(normalizeCase$1, " ").trim().toLowerCase().replace(space, "_");
	}

// source/strings/upperCase.js
	const normalizeCase = /[ _-]+/g;
	/**
	* Converts a string into single space sepperated words in uppercase.
	*
	* @function upperCase
	* @category string
	* @type {Function}
	* @param {String} source - String to be converted into upper case.
	* @returns {String} - Converted string in upper case.
	*
	* @example
	* import { upperCase, assert } from '@universalweb/acid';
	* assert(upperCase('upper-case'), 'UPPER CASE');
	* assert(upperCase('upper_case'), 'UPPER CASE');
	*/
	function upperCase(source) {
		return source.replace(/([A-Z]+)/g, " $1").replace(normalizeCase, " ").trim().toUpperCase();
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
	* import { randomString, assert } from '@universalweb/acid';
	* assert(randomString(8).length, 8);
	*/
	function randomString(stringLength, alphabet = defaultAlphabet) {
		const max = alphabet.length;
		let result = "";
		for (let index = 0; index < stringLength; index++) result += alphabet[Math.floor(Math.random() * max)];
		return result;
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
	* import { insertInRange, assert } from '@universalweb/acid';
	* assert(insertInRange('A from Lucy.', 1, ' tab'), 'A tab from Lucy.');
	*/
	function insertInRange(string, index, text) {
		return string.slice(0, index) + text + string.slice(index, string.length);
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
	* import { rightString, assert } from '@universalweb/acid';
	* assert(rightString('rightString'), 'g');
	* assert(rightString('rightString', 2), 'n');
	*/
	function rightString(string, index = 1) {
		return string[string.length - index];
	}
	/**
	* Splits up a string into chunks.
	*
	* @function chunkString
	* @category string
	* @type {Function}
	* @param {String} string - String to chunked.
	* @param {Number} [size] - The max string length per chunk.
	* @returns {Array} - An array with strings that are <= size parameter.
	*
	* @example
	* import { chunkString, assert } from '@universalweb/acid';
	* assert(chunkString('chunk', 2), ['ch', 'un', 'k']);
	*/
	function chunkString(string, size) {
		return string.match(new RegExp(`(.|[\r\n]){1,${size}}`, "g"));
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
	* import { initialString, assert } from '@universalweb/acid';
	* assert(initialString('initialString', 2), 'initialStri');
	*/
	function initialString(string, index = 1) {
		return string.slice(0, index * -1);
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
	* import { restString, assert } from '@universalweb/acid';
	* assert(restString('restString', 2), 'stString');
	*/
	function restString(string, index = 1) {
		return string.substring(index);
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
	* import { replaceList, assert } from '@universalweb/acid';
	* assert(replaceList('user name was user.', ['user'], 'this'), 'this name was this.');
	*/
	function replaceList(string, words, value) {
		return string.replace(new RegExp(`\\b${words.join("|")}\\b`, "gi"), value);
	}

// source/strings/sanitize.js
	const rawURLDecodeRegex = /%(?![\da-f]{2})/gi;
	const andRegex = /&/g;
	const lessThanRegex = /</g;
	const moreThanRegex = />/g;
	const doubleQuoteRegex = /"/g;
	/**
	* Raw URL decoder.
	*
	* @function rawURLDecode
	* @category string
	* @type {Function}
	* @param {String} string - String to be replaced.
	* @returns {String} - Converted string into the decoded URI Component .
	*
	* @example
	* import { rawURLDecode, assert } from '@universalweb/acid';
	* assert(rawURLDecode('Lucy%20saw%20diamonds%20in%20the%20sky.'), 'Lucy saw diamonds in the sky.');
	*/
	function rawURLDecode(string) {
		return decodeURIComponent(string.replace(rawURLDecodeRegex, () => {
			return "%25";
		}));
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
	* import { htmlEntities, assert } from '@universalweb/acid';
	* assert(htmlEntities(`<script>console.log('Lucy & diamonds.')<\/script>`), `&lt;script&gt;console.log('Lucy &amp; diamonds.')&lt;/script&gt;`);
	*/
	function htmlEntities(string) {
		return string.replace(andRegex, "&amp;").replace(lessThanRegex, "&lt;").replace(moreThanRegex, "&gt;").replace(doubleQuoteRegex, "&quot;");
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
	* import { sanitize, assert } from '@universalweb/acid';
	* assert(sanitize(`<script>console.log('Lucy%20&%20diamonds.')<\/script>`),`&lt;script&gt;console.log('Lucy &amp; diamonds.')&lt;/script&gt;`);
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
	* import { slugify, assert } from '@universalweb/acid';
	* assert(slugify('Héllo World!'), 'hello-world');
	*/
	function slugify(source, separator = "-") {
		const replaced = source.normalize("NFKD").replace(diacriticsRegex, "").toLowerCase().replace(nonAlnumRegex, separator);
		if (separator === "-") return replaced.replace(trimDashRegex, "");
		const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		return replaced.replace(new RegExp(`^${escaped}+|${escaped}+$`, "g"), "");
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
	* import { tokenize, assert } from '@universalweb/acid';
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
	* @param {String} string - String to be broken up.
	* @returns {Array} - Array of words with word characters only.
	*
	* @example
	* import { words, assert } from '@universalweb/acid';
	* assert(words('I am Acid!'), ["I", "am", "Acid"]);
	*/
	function words(string) {
		return string.match(wordsRegEx) || [];
	}

// source/strings/truncate.js
	function truncateDown(string, maxLength, stringLength) {
		const breakAll = string.split("");
		const breakAllLength = breakAll.length;
		let item;
		let index = stringLength - maxLength;
		for (; index < breakAllLength && index >= 0; index--) {
			item = breakAll[index];
			if (item === " ") break;
		}
		return string.slice(0, index).trim();
	}
	function truncateUp(string, maxLength, stringLength) {
		const breakAll = string.split("");
		const breakAllLength = breakAll.length;
		let item;
		let index = maxLength;
		for (; index < breakAllLength && index > 0; index++) {
			item = breakAll[index];
			if (item === " ") break;
		}
		return string.substring(index, stringLength).trim();
	}
	/**
	* Truncates the string, accounting for word placement and character count.
	*
	* @function truncate
	* @type {Function}
	* @category string
	* @param {String} string - String to be truncated.
	* @param {Number} maxLength - The desired max length of the string.
	* @returns {String} - The mutated string.
	*
	* @example
	* import { truncate, assert } from '@universalweb/acid';
	* assert(truncate('Where is Lucy?', 2), 'Where is');
	*/
	function truncate(string, maxLength) {
		const stringLength = string.length;
		return stringLength > maxLength ? truncateDown(string, maxLength, stringLength) : string;
	}
	/**
	* Truncates the string, accounting for word placement and character count from the right.
	*
	* @function truncateRight
	* @type {Function}
	* @category string
	* @param {String} string - String to be truncated.
	* @param {Number} maxLength - The desired max length of the string.
	* @returns {String} - The mutated string.
	*
	* @example
	* import { truncateRight, assert } from '@universalweb/acid';
	* assert(truncateRight('Where is Lucy?', 6), 'Lucy?');
	*/
	function truncateRight(string, maxLength) {
		const stringLength = string.length;
		return stringLength > maxLength ? truncateUp(string, maxLength, stringLength) : string;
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
	* import { upperFirstLetter, assert } from '@universalweb/acid';
	* assert(upperFirstLetter('upper'), 'U');
	*/
	function upperFirstLetter(string) {
		return string[0].toUpperCase();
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
	* import { upperFirst, assert } from '@universalweb/acid';
	* assert(upperFirst('upper'), 'Upper');
	*/
	function upperFirst(string) {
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
	* import { upperFirstOnly, assert } from '@universalweb/acid';
	* assert(upperFirstOnly('upper'), 'Upper');
	*/
	function upperFirstOnly(string) {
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
	* import { upperFirstAll, assert } from '@universalweb/acid';
	* assert(upperFirstAll('uPPer'), 'UPPer');
	*/
	function upperFirstAll(string) {
		return string.replace(getWords, (match) => {
			return upperFirst(match);
		});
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
	* import { upperFirstOnlyAll, assert } from '@universalweb/acid';
	* assert(upperFirstOnlyAll('this is'), 'This Is');
	*/
	function upperFirstOnlyAll(string) {
		return string.replace(getWords, (match) => {
			return upperFirstOnly(match);
		});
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
	* import { getChild, assert } from '@universalweb/acid';
	* class Parent {}
	* class Child extends Parent {}
	* const child = new Child();
	* assert(getChild(child), Child);
	*/
	function getChild(source) {
		if (source === null || source === void 0) return null;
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
	* import { getParent, assert } from '@universalweb/acid';
	* class Parent {}
	* class Child extends Parent {}
	* assert(getParent(Child.prototype), Parent.prototype);
	*/
	function getParent(source) {
		if (source === null || source === void 0) return null;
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
	* import { isArguments, assert } from '@universalweb/acid';
	* assert(isArguments((function() { return arguments;})()), true);
	* assert(isArguments([]), false);
	*/
	const objectArguments = "[object Arguments]";
	function isArguments(source) {
		return hasValue(source) ? source.toString() === objectArguments : false;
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
	* import { isArrayBuffer, assert } from '@universalweb/acid';
	* assert(isArrayBuffer(new ArrayBuffer()), true);
	* assert([new ArrayBuffer(), null].filter(isArrayBuffer).length, 1);
	*/
	function isArrayBuffer(source) {
		return source?.constructor === ArrayBuffer;
	}

// source/types/isMap.js
/**
	* Checks if the value is a Map.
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
	*/
	function isMap(source) {
		return source?.constructor === Map;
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
	* import { noValue, assert } from '@universalweb/acid';
	* assert(noValue(null), true);
	* assert(noValue(undefined), true);
	* assert(noValue(1), false);
	* assert(noValue(0), false);
	*/
	function noValue(source) {
		return !hasValue(source);
	}

// source/types/isArrayLike.js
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
	* import { isArrayLike, assert } from '@universalweb/acid';
	* assert(isArrayLike([]), true);
	* assert(isArrayLike(2), false);
	*/
	function isArrayLike(source, strictFlag) {
		if (noValue(source) || isFunction(source)) return false;
		if (isArray(source) || isTypedArray(source)) return true;
		const sourceLength = source.length;
		if (noValue(sourceLength) || !isNumber(sourceLength) || sourceLength < 0) return false;
		if (strictFlag) {
			const indexes = keys(source);
			if (indexes) return every(indexes, (value, index) => {
				return index >= 0 && isNumber(index);
			});
			return false;
		}
		return true;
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
	* import { isBigInt, assert } from '@universalweb/acid';
	* assert(isBigInt(BigInt(123)), true);
	* assert([BigInt(123), null].filter(isBigInt).length, 1);
	*/
	function isBigInt(source) {
		return source?.constructor === BigInt;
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
	* import { isBoolean, assert } from '@universalweb/acid';
	* assert(isBoolean(true), true);
	* assert([true, null].filter(isBoolean).length, 1);
	*/
	function isBoolean(source) {
		return source?.constructor === Boolean;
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
	* import { isChild, construct, assert } from '@universalweb/acid';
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

// source/types/isCloneable.js
	const constructorNames = RegExp("Array|ArrayBuffer|Boolean|DataView|Date|Map|Object|Boolean|Number|BigInt|String|RegExp|Set|Error|EvalError|RangeError|ReferenceError|SyntaxError|TypeError|URIError");
	/**
	* Checks if the value is a structured-cloneable type.
	*
	* @function isCloneable
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isCloneable, assert } from '@universalweb/acid';
	* assert(isCloneable(function (){}), false);
	*/
	function isCloneable(source) {
		if (hasValue(source)) {
			const constructorName = source?.constructor?.name;
			return constructorNames.test(constructorName);
		}
		return false;
	}

// source/types/isConstructorFactory.js
	function isConstructorFactory(source) {
		if (!source) return () => {
			return false;
		};
		return (target) => {
			return target?.constructor === source || false;
		};
	}

// source/types/isDeno.js
	const isDeno = typeof globalThis.Deno !== "undefined";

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
	* import { isEmpty, assert } from '@universalweb/acid';
	* assert(isEmpty([]), true);
	*/
	function isEmpty(source) {
		if (isString(source) || isArray(source)) return !hasLength(source);
		else if (isPlainObject(source)) return !objectSize(source);
		return !hasValue(source);
	}

// source/types/isError.js
/**
	* Checks if the value is an Error object.
	*
	* @function isError
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isError, assert } from '@universalweb/acid';
	* assert(isError(new Error()), true);
	* assert([new Error(), null].filter(isError).length, 1);
	*/
	function isError(source) {
		return source?.constructor === Error;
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
	* import { isF32, assert } from '@universalweb/acid';
	* assert(isF32(new Float32Array()), true);
	* assert([new Float32Array(), null].filter(isF32).length, 1);
	*/
	function isF32(source) {
		return source?.constructor === Float32Array;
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
	* import { isF64, assert } from '@universalweb/acid';
	* assert(isF64(new Float64Array()), true);
	* assert([new Float64Array(), null].filter(isF64).length, 1);
	*/
	function isF64(source) {
		return source?.constructor === Float64Array;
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
	* import { isFalse, assert } from '@universalweb/acid';
	* assert(isFalse(1), false);
	* assert(isFalse(true), false);
	* assert(isFalse(false), true);
	*/
	function isFalse(source) {
		return source === false;
	}

// source/types/isFalsy.js
/**
	* Check if a value is isFalsy which are false, null, 0, "", undefined, and NaN.
	*
	* @function isFalsy
	* @category type
	* @type {Function}
	* @param {*} source - Item to be isFalsy checked.
	* @param {*} [returnIfTrue = true] - Item to be returned if item is isFalsy.
	* @returns {Boolean|*} - Returns true if the item is isFalsy or returnIfTrue if provided otherwise returns false.
	*
	* @example
	* import { isFalsy, assert } from '@universalweb/acid';
	* assert(isFalsy(0), true);
	* assert(isFalsy(1), false);
	*/
	function isFalsy(source, returnIfTrue = true) {
		return Boolean(source) === false && returnIfTrue;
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
	* import { isFloat, assert } from '@universalweb/acid';
	* assert(isFloat(1.01), true);
	* assert(isFloat(1), false);
	*/
	function isFloat(source) {
		return Number.isFinite(source) && !Number.isInteger(source);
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
	* import { isI8, assert } from '@universalweb/acid';
	* assert(isI8(new Int8Array()), true);
	* assert([new Int8Array(), null].filter(isI8).length, 1);
	*/
	function isI8(source) {
		return source?.constructor === Int8Array;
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
	* import { isI16, assert } from '@universalweb/acid';
	* assert(isI16(new Int16Array()), true);
	* assert([new Int16Array(), null].filter(isI16).length, 1);
	*/
	function isI16(source) {
		return source?.constructor === Int16Array;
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
	* import { isI32, assert } from '@universalweb/acid';
	* assert(isI32(new Int32Array()), true);
	* assert([new Int32Array(), null].filter(isI32).length, 1);
	*/
	function isI32(source) {
		return source?.constructor === Int32Array;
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
	* import { isIndexable, assert } from '@universalweb/acid';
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
	* import { isIterable, assert } from '@universalweb/acid';
	* assert(isIterable([]), true);
	* assert(isIterable(new Int8Array()), true);
	* assert(isIterable('test'), true);
	* assert(isIterable({}), false);
	*/
	function isIterable(source) {
		return hasValue(source) && typeof source[Symbol.iterator] === "function";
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
	* import { isPromise, assert } from '@universalweb/acid';
	* assert(isPromise(new Promise(() => {})), true)
	*/
	function isPromise(source) {
		if (source) return source instanceof Promise;
		return false;
	}

// source/types/isKindAsync.js
/**
	* Checks if an object is a kind of async object such as async function, promise, or generator.
	*
	* @function isKindAsync
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - True or false.
	*
	* @example
	* import { isKindAsync, assert } from '@universalweb/acid';
	* assert(isKindAsync(async() => {}), true);
	*/
	function isKindAsync(source) {
		if (source) return isPromise(source) || isAsync(source) || isGenerator(source);
		return false;
	}

// source/types/isNode.js
	const isNodejs = typeof globalThis.process !== "undefined" && process.versions && process.versions.node;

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
	* import { isParent, construct, assert } from '@universalweb/acid';
	* class ParentClass {}
	* class OtherClass {}
	* const child1 = construct(ParentClass);
	* const other = construct(OtherClass);
	* assert(isParent(child1, ParentClass), true);
	* assert(isParent(other, ParentClass), false);
	* assert(isParent(ParentClass, child1), false);
	*/
	function isParent(sourceParent, targetChild) {
		if (!sourceParent || !targetChild || !targetChild.call) return false;
		return sourceParent instanceof targetChild;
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
	* import { isPrimitive, assert } from '@universalweb/acid';
	* assert(isPrimitive(1), true);
	* assert(isPrimitive(() => {}), false);
	*/
	function isPrimitive(source) {
		const sourceType = typeof source;
		return source === null || source === void 0 || sourceType !== "object" && sourceType !== "function";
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
	* import { isRelated, construct, assert } from '@universalweb/acid';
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
		if (targetOne.call) return targetTwo instanceof targetOne;
		if (targetTwo.call) return targetOne instanceof targetTwo;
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
	* import { isSafeInt, assert } from '@universalweb/acid';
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
	* import { isSameType, assert } from '@universalweb/acid';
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
	* import { isTrue, assert } from '@universalweb/acid';
	* assert(isTrue(1), false);
	* assert(isTrue(true), true);
	* assert(isTrue(false), false);
	*/
	function isTrue(source) {
		return source === true;
	}

// source/types/isTruthy.js
/**
	* Check if a value is isTruthy which is anything but false, null, 0, "", undefined, and NaN.
	*
	* @function isTruthy
	* @category type
	* @type {Function}
	* @param {*} source - Item to be isTruthy checked.
	* @param {*} [returnIfTrue = true] - Item to be returned if item is isTruthy.
	* @returns {Boolean|*} - Returns true if the item is isTruthy or returnIfTrue if provided otherwise returns false.
	*
	* @example
	* import { isTruthy, assert } from '@universalweb/acid';
	* assert(isTruthy(1), true);
	* assert(isTruthy(0), false);
	*/
	function isTruthy(source, returnIfTrue = true) {
		return Boolean(source) && returnIfTrue;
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
	* import { isU8, assert } from '@universalweb/acid';
	* assert(isU8(new Uint8Array()), true);
	* assert([new Uint8Array(), null].filter(isU8).length, 1);
	*/
	function isU8(source) {
		return source?.constructor === Uint8Array;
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
	* import { isU8C, assert } from '@universalweb/acid';
	* assert(isU8C(new Uint8ClampedArray()), true);
	* assert([new Uint8ClampedArray(), null].filter(isU8C).length, 1);
	*/
	function isU8C(source) {
		return source?.constructor === Uint8ClampedArray;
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
	* import { isU16, assert } from '@universalweb/acid';
	* assert(isU16(new Uint16Array()), true);
	* assert([new Uint16Array(), null].filter(isU16).length, 1);
	*/
	function isU16(source) {
		return source?.constructor === Uint16Array;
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
	* import { isU32, assert } from '@universalweb/acid';
	* assert(isU32(new Uint32Array()), true);
	* assert([new Uint32Array(), null].filter(isU32).length, 1);
	*/
	function isU32(source) {
		return source?.constructor === Uint32Array;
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
	* import { isWeakMap, assert } from '@universalweb/acid';
	* assert(isWeakMap(new WeakMap()), true);
	* assert([new WeakMap(), null].filter(isWeakMap).length, 1);
	*/
	function isWeakMap(source) {
		return source?.constructor === WeakMap;
	}

// source/types/notEmpty.js
/**
	* Checks if the value is empty.
	*
	* @function notEmpty
	* @category type
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { notEmpty, assert } from '@universalweb/acid';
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
	* import { sameClass, assert } from '@universalweb/acid';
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
	* import { sameType, assert } from '@universalweb/acid';
	* assert(sameType(1, 2), true);
	* assert(sameType(1, '2'), false);
	*/
	function sameType(source, target) {
		return typeof source === typeof target;
	}

// source/utilities/arraysToObject.js
/**
	* Takes all but the last item in the array.
	*
	* @function arraysToObject
	* @type {Function}
	* @category utility
	* @param {Array} source - Array to have items extracted from.
	* @param {Array} properties - Array to have items extracted from.
	* @returns {Array} - Returns a completely flattened array.
	*
	* @example
	* import { arraysToObject, assert } from '@universalweb/acid';
	* assert(arraysToObject([1, 2, 3], ['a', 'b', 'c']), {a:1, b:2, c: 3});
	*/
	function arraysToObject(source, properties) {
		const sortedObject = {};
		eachArray(source, (item, key) => {
			sortedObject[properties[key]] = item;
		});
		return sortedObject;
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
	* import { jsonParse, assert } from '@universalweb/acid';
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
	* import { jsonParseTry, assert } from '@universalweb/acid';
	* assert(jsonParseTry('not json'), undefined);
	* assert(jsonParseTry('{"a":1}'), {a: 1});
	*/
	function jsonParseTry(source, reviver) {
		if (source) try {
			return jsonParse(source, reviver);
		} catch (error) {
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
	* import { stringify, assert } from '@universalweb/acid';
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
	* import { notEqual, assert } from '@universalweb/acid';
	* assert(notEqual({a: [1,2,3]}, {a: [1,3,3]}), true);
	*/
	function notEqual(source, target) {
		return isFalse(isEqual(source, target));
	}

// source/utilities/assert.js
	function createAssertError(source, expected, localOptions) {
		const options = globalThis.options || localOptions;
		let errorTitle;
		if (isFunction(options)) errorTitle = `${options.name} : ${options.constructor.name}`;
		else if (options) errorTitle = `${options.title || options.method.name} -> ${options.file}`;
		return new Error(`Test Failed: ${errorTitle}\n\t\t\tResult: ${stringify(source)}\n\t\t\tExpected: ${stringify(expected)}`, options);
	}
	async function unwrap(value) {
		if (isPromise(value) || isKindAsync(value)) return await value;
		return value;
	}
	const classPattern = /^class[\s{]/;
	function isClassConstructor(target) {
		return typeof target === "function" && classPattern.test(Function.prototype.toString.call(target));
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
	* import { assertAsync } from '@universalweb/acid';
	* await assertAsync(Promise.resolve(2), 2);
	* await assertAsync(Promise.resolve(2), Promise.resolve(2));
	* await assertAsync(Promise.resolve(3), async (value) => value === 3);
	*/
	async function assertAsync(sourceArg, expected, options) {
		const source = await unwrap(sourceArg);
		if (source === expected) return true;
		if (isPredicate(expected)) {
			if (await expected(source, options) === false) return createAssertError(source, expected, options);
			return true;
		}
		const expectedValue = await unwrap(expected);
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
	* import { assert } from '@universalweb/acid';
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
	* import { assert, bindAll } from '@universalweb/acid';
	* const bounded = bindAll([function () { return this;}], 'Bounded');
	* assert(bounded[0](), 'Bounded');
	*/
	function bindAll(collection, bindThis, targetAssign) {
		const results = map(collection, (item) => {
			return isFunction(item) ? item.bind(bindThis) : item;
		});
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
	* import { cacheNativeMethod, assert } from '@universalweb/acid';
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
	* import { clear, assert } from '@universalweb/acid';
	* assert(clear([1, 2, 3]), []);
	*/
	function clear(source) {
		if (source) {
			if (isBuffer(source)) return clearBuffer(source);
			else if (isArray(source)) return clearArray(source);
			else if (source.clear) source.clear();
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
	* import { clone, assert } from '@universalweb/acid';
	* assert(clone({a:{b:[2]}}), {a:{b:[2]}});
	*/
	const structuredCloneSafe = globalThis.structuredClone;
	function clone(source) {
		return structuredCloneSafe(source);
	}

// source/utilities/compact.js
/**
	* Creates an array with all isFalsy values removed. The values false, null, 0, "", undefined, and NaN are isFalsy.
	*
	* @function compact
	* @category utility
	* @type {Function}
	* @param {Array|Object} source - Array or Object to be compacted.
	* @returns {Array|Object} - A new object or array containing the filtered values.
	*
	* @example
	* import { compact, assert } from '@universalweb/acid';
	* assert(compact([1,'B', 'Cat', false, null, 0 , '', undefined, NaN]), [1, 'B', 'Cat']);
	*/
	function compact(source) {
		if (isPlainObject(source)) {
			const sourceKeys = keys(source);
			const sourceKeysLength = sourceKeys.length;
			const targetObject = {};
			for (let index = 0; index < sourceKeysLength; index++) {
				const keyName = sourceKeys[index];
				const item = source[keyName];
				if (isTruthy(item)) targetObject[keyName] = item;
			}
			return targetObject;
		}
		return source.filter((item) => {
			return isTruthy(item);
		});
	}

// source/utilities/forOfCompactMap.js
/**
	* Iterates (for of) through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	*
	* @function forOfCompactMap
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { forOfCompactMap, assert } from '@universalweb/acid';
	* assert(forOfCompactMap([1, null, 2, undefined, 3], (item) => item), [1, 2, 3]);
	*/
	function forOfCompactMap(source, iteratee = returnValue, resultsObject) {
		const results = resultsObject || cloneType(source);
		if (isArray(source) || isSet(source)) {
			const isSetResults = isSet(results);
			for (const value of source) {
				const result = iteratee(value, results, source);
				if (hasValue(result)) {
					if (isSetResults) results.add(result);
					else results.push(result);
				}
			}
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for (const [key, value] of source) {
			const result = iteratee(value, key, results, source);
			if (hasValue(result)) {
				if (hasSetMethod) results.set(key, result);
				else results[key] = result;
			}
		}
		return results;
	}

// source/utilities/forOfCompactMapAsync.js
/**
	* Asynchronously iterates (for of) through the calling object and creates an object with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	*
	* @function forOfCompactMapAsync
	* @category utility
	* @type {Function}
	* @param {Object|Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array} - An object with mapped properties that are not null or undefined.
	*
	* @example
	* import { forOfCompactMapAsync, assert } from '@universalweb/acid';
	* assert(await forOfCompactMapAsync([1, null, 2, undefined, 3], async (item) => item), [1, 2, 3]);
	*/
	async function forOfCompactMapAsync(source, iteratee = returnValue, resultsObject, generatorArgs) {
		if (isGenerator(source)) {
			const resultsGenerator = [];
			for await (const item of source(...generatorArgs)) {
				const result = await iteratee(item, resultsGenerator, source);
				if (hasValue(result)) resultsGenerator.push(result);
			}
			return resultsGenerator;
		}
		const results = resultsObject || cloneType(source);
		if (isArray(source) || isSet(source)) {
			const isSetResults = isSet(results);
			for (const value of source) {
				const result = await iteratee(value, results, source);
				if (hasValue(result)) {
					if (isSetResults) results.add(result);
					else results.push(result);
				}
			}
			return results;
		}
		const hasSetMethod = isFunction(results.set);
		for await (const [key, value] of source) {
			const result = await iteratee(value, key, results, source);
			if (hasValue(result)) {
				if (hasSetMethod) results.set(key, result);
				else results[key] = result;
			}
		}
		return results;
	}

// source/utilities/compactMap.js
/**
	* Iterates through the calling object and creates a new object based on the calling object's type with the results, (excludes results which are null or undefined), of the iteratee on every element in the calling object.
	*
	* @function compactMap
	* @category utility
	* @type {Function}
	* @param {Array | object | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
	* @param {Object | Function} [results = {}] - Object that will be used to assign results.
	* @returns {Array | object | Function} - A new object of the same calling object's type.
	*
	* @example
	* import { compactMap, assert } from '@universalweb/acid';
	* assert(compactMap({a: null, b: 2, c: 3}, (item) => {
	*   return item;
	* }), {b: 2, c: 3});
	*/
	const compactMap = generateLoop(compactMapArray, compactMapAsyncArray, compactMapObject, compactMapAsyncObject, forOfCompactMap, forOfCompactMapAsync);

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
	* import { concurrent, assert } from '@universalweb/acid';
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
			results[index] = source[index].call(thisBind, ...args, index, results, callable);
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
	* @returns {Promise|Array|undefined} - The array from Promise.all.
	*
	* @example
	* import { concurrentEach, has, assert } from '@universalweb/acid';
	* const results = await concurrentEach([1, 2, 3], async (item) => {
	*   return item * 2;
	* });
	* assert(has(results, [2, 4, 6]), true);
	*/
	async function concurrentEach(source, iteratee, thisBind) {
		if (!source) return;
		if (isArray(source)) return concurrentEachArray(source, iteratee, thisBind);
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
	* import { concurrentStatus, assert } from '@universalweb/acid';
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
	* import { delay } from '@universalweb/acid';
	* await delay(100);
	*/
	function delay(ms, value) {
		return new Promise((resolve) => {
			setTimeout(() => {
				return resolve(value);
			}, ms);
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
	* import { nextFrame } from '@universalweb/acid';
	* await nextFrame();
	*/
	const raf = globalThis.requestAnimationFrame;
	function nextFrame() {
		if (raf) return new Promise((resolve) => {
			return raf(resolve);
		});
		return new Promise((resolve) => {
			return setTimeout(resolve, 0);
		});
	}

// source/utilities/everyArg.js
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
	* import { everyArg, isNumber, assert } from '@universalweb/acid';
	* const allNumbers = everyArg(isNumber);
	* assert(allNumbers(1, 2, 3), true);
	* assert(allNumbers(1, 'a'), false);
	*/
	function everyArg(...methods) {
		if (isAsync(methods[0])) return async function(...args) {
			return every(methods, async (method) => {
				return every(args, async (item) => {
					return method(item);
				});
			});
		};
		return function(...args) {
			return every(methods, (method) => {
				return every(args, (item) => {
					return method(item);
				});
			});
		};
	}

// source/utilities/forOfFilter.js
/**
	* Iterates (for of) through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
	*
	* @function forOfFilter
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array} - An object with mapped properties.
	*
	* @example
	* import { forOfFilter, assert } from '@universalweb/acid';
	* assert(forOfFilter([1, 2, 3, 4], (item) => item % 2 === 0), [2, 4]);
	*/
	function forOfFilter(source, iteratee = returnValue, resultsObject) {
		const results = resultsObject || cloneType(source);
		if (isArray(source) || isSet(source)) {
			const isSetResults = isSet(results);
			for (const value of source) if (iteratee(value, results, source) === true) {
				if (isSetResults) results.add(value);
				else results.push(value);
			}
		} else {
			const hasSetMethod = isFunction(results.set);
			for (const [key, value] of source) if (iteratee(value, key, results, source) === true) {
				if (hasSetMethod) results.set(key, value);
				else results[key] = value;
			}
		}
		return results;
	}

// source/utilities/forOfFilterAsync.js
/**
	* Asynchronously iterates (for of)through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
	*
	* @function forOfFilterAsync
	* @category utility
	* @type {Function}
	* @param {Object|Function|Class|Map|Set|Array} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created object, calling object, key count, and array of keys.
	* @param {Object|Function|Class|Map|Set|Array} resultsObject - Object that will be used to assign results else source is type cloned.
	* @returns {Object|Function|Class|Map|Set|Array} - An object with mapped properties.
	*
	* @example
	* import { forOfFilterAsync, assert } from '@universalweb/acid';
	* assert(await forOfFilterAsync([1, 2, 3, 4], async (item) => item % 2 === 0), [2, 4]);
	*/
	async function forOfFilterAsync(source, iteratee = returnValue, resultsObject, generatorArgs) {
		if (isGenerator(source)) {
			const resultsGenerator = [];
			for await (const item of source(...generatorArgs)) if (await iteratee(item, resultsGenerator, source) === true) resultsGenerator.push(item);
			return resultsGenerator;
		}
		const results = resultsObject || cloneType(source);
		if (isArray(source) || isSet(source)) {
			const isSetResults = isSet(results);
			for (const value of source) if (await iteratee(value, results, source) === true) {
				if (isSetResults) results.add(value);
				else results.push(value);
			}
		} else {
			const hasSetMethod = isFunction(results.set);
			for await (const [key, value] of source) if (await iteratee(value, key, results, source) === true) {
				if (hasSetMethod) results.set(key, value);
				else results[key] = value;
			}
		}
		return results;
	}

// source/utilities/filter.js
/**
	* Iterates through the calling object and creates a new object of the same calling object's type with all elements that pass the test implemented by the iteratee.
	*
	* @function filter
	* @category utility
	* @type {Function}
	* @param {Array | object | Function} source - Object that will be looped through.
	* @param {Function} iteratee - Transformation function which is passed item, key, the newly created map object and arguments unique to mapArray or mapObject depending on the object type.
	* @param {Object | Function} [results = {}] - Object that will be used to assign results.
	* @returns {Array | object | Function} - A new object of the same calling object's type.
	*
	* @example
	* import { filter, assert } from '@universalweb/acid';
	* assert(filter({a: false, b: true, c: true}, (item) => {
	*   return item;
	* }), {b: true, c: true});
	*/
	const filter = generateLoop(filterArray, filterAsyncArray, filterObject, filterAsyncObject, forOfFilter, forOfFilterAsync);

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
	* import { flow, increment, deduct, assert } from '@universalweb/acid';
	* assert(flow(increment, increment, deduct)(0), 1);
	*/
	function flow(...methods) {
		return function flowComposed(arg) {
			let value = arg;
			eachArray(methods, (item) => {
				value = item(value);
			});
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
	* import { flowRight, increment, deduct, assert } from '@universalweb/acid';
	* assert(flowRight(increment, increment, deduct)(0), 1);
	*/
	function flowRight(...methods) {
		return function flowRightComposed(arg) {
			let value = arg;
			eachRight(methods, (item) => {
				value = item(value);
			});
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
	* import { flowAsync, increment, assert } from '@universalweb/acid';
	* assert(await flowAsync(async (item) => increment(item), async (item) => increment(item))(0), 2);
	*/
	function flowAsync(...methods) {
		return async function flowAsyncComposed(arg) {
			let value = arg;
			await eachAsyncArray(methods, async (item) => {
				value = await item(value);
			});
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
	* import { flowAsyncRight, increment, assert } from '@universalweb/acid';
	* assert(await flowAsyncRight(async (item) => increment(item), async (item) => increment(item))(0), 2);
	*/
	function flowAsyncRight(...methods) {
		return async function flowAsyncRightComposed(arg) {
			let value = arg;
			await eachRightAsync(methods, async (item) => {
				value = await item(value);
			});
			return value;
		};
	}

// source/utilities/forCompactMap.js
/**
	* Iterates source via forEach, cloning the source's type, and pushes/sets each non-null/undefined returned value onto the clone.
	*
	* @function forCompactMap
	* @category utility
	* @type {Function}
	* @param {Array|Object|Map|Set} source - Object that will be looped through.
	* @param {Function} callback - Transformation function returning the new value.
	* @returns {Array|Object|Map|Set} - A new collection of the same type containing the mapped values.
	*
	* @example
	* import { forCompactMap, assert } from '@universalweb/acid';
	* assert(forCompactMap([1, 2, null, 3], (item) => item), [1, 2, 3]);
	*/
	function forCompactMap(source, callback) {
		const cloned = cloneType(source);
		if (isFunction(cloned.push) || isFunction(cloned.add)) {
			const isSetCloned = isSet(cloned);
			source.forEach((item) => {
				const result = callback(item, cloned);
				if (hasValue(result)) {
					if (isSetCloned) cloned.add(result);
					else cloned.push(result);
				}
			});
		} else if (isFunction(cloned.set)) source.forEach((item, key) => {
			const result = callback(item, key, cloned);
			if (hasValue(result)) cloned.set(key, result);
		});
		else source.forEach((item, key) => {
			const result = callback(item, key, cloned);
			if (hasValue(result)) cloned[key] = result;
		});
		return cloned;
	}

// source/utilities/forMap.js
	function forMap(source, callback) {
		const cloned = cloneType(source);
		if (isFunction(cloned.push) || isFunction(cloned.add)) {
			const isSetCloned = isSet(cloned);
			source.forEach((item) => {
				const result = callback(item, cloned);
				if (isSetCloned) cloned.add(result);
				else cloned.push(result);
			});
		} else if (isFunction(cloned.set)) source.forEach((item, key) => {
			const result = callback(item, key, cloned);
			cloned.set(key, result);
		});
		else source.forEach((item, key) => {
			const result = callback(item, key, cloned);
			cloned[key] = result;
		});
		return cloned;
	}

// source/utilities/has.js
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
	* import { has, assert } from '@universalweb/acid';
	* assert(has('Hello World', 'Hello'), true);
	* assert(has(['Hello', 'World'], 'Hello'), true);
	*/
	function has(source, search, position) {
		if (noValue(source) || noValue(search)) return false;
		if (source === search) return true;
		if (isString(source)) {
			if (isString(search)) return source.includes(search, position);
			if (isRegex(search)) return search.test(source);
			if (isFunction(search)) return search(source);
			if (isArray(search)) return everyArray(search, (item) => {
				return has(source, item);
			});
			return every(search, (item) => {
				return has(source, item);
			});
		}
		if (isArray(source)) {
			if (isRegex(search)) return source.some((item) => {
				return search.test(item);
			});
			if (isFunction(search)) return source.some(search);
			if (isArray(search)) return everyArray(search, (item) => {
				return has(source, item);
			});
			return source.includes(search, position);
		}
		if (isPlainObject(source)) {
			const keys = Object.keys(source);
			const keysLength = keys.length;
			if (isRegex(search)) {
				for (let index = 0; index < keysLength; index++) if (search.test(source[keys[index]])) return true;
				return false;
			}
			if (isFunction(search)) {
				for (let index = 0; index < keysLength; index++) {
					const key = keys[index];
					if (search(source[key], key, source)) return true;
				}
				return false;
			}
			if (isPlainObject(search)) return everyObject(search, (item, key) => {
				return source[key] === item;
			});
			for (let index = 0; index < keysLength; index++) if (source[keys[index]] === search) return true;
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
	* import { hasDot, assert } from '@universalweb/acid';
	* assert(hasDot('test.js'), true);
	*/
	function hasDot(source) {
		return source !== void 0 && source !== null && dotRegex.test(source);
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
	* import { ifNotAssign, assert } from '@universalweb/acid';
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
	* import { ifValue, assert } from '@universalweb/acid';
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
	* import { inAsync, assert } from '@universalweb/acid';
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
			results[index] = await source[index].call(thisBind, ...args, index, callable);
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
	* import { inSync, assert } from '@universalweb/acid';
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
	var Intervals = class Intervals {
		static create() {
			return new Intervals();
		}
		list = /* @__PURE__ */ new Map();
		/**
		* Remove a setInterval that was created using the intervals function.
		*
		* @param {Number} id - The id of the setInterval to remove.
		* @returns {undefined} - Returns nothing.
		*
		* @example
		* import { intervals } from '@universalweb/acid';
		* const id = intervals.set(() => {}, 100);
		* intervals.remove(id);
		*/
		remove(id) {
			clearInterval(id);
			this.list.delete(id);
		}
		has(id) {
			return this.list.has(id);
		}
		get(id) {
			return this.list.get(id);
		}
		/**
		* Create a setInterval & add it to the list of interval timers.
		*
		* @type {Function}
		* @param {Function} callable - The function to be invoked.
		* @param {Number} time - The time in milliseconds.
		* @returns {Object} - Returns setTimeoutId ID.
		*
		* @example
		* import { intervals } from '@universalweb/acid';
		* const id = intervals.set(() => {}, 100);
		* intervals.remove(id);
		*/
		set(callable, time) {
			const id = setInterval(callable, time);
			this.list.set(id, true);
			return id;
		}
		/**
		* Clear all active setIntervals.
		*
		* @returns {undefined} - Returns undefined.
		*
		* @example
		* import { intervals } from '@universalweb/acid';
		* intervals.clear();
		*/
		clear() {
			for (const id of this.list.keys()) this.remove(id);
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
	* @returns {Object} - Returns setInterval ID.
	*
	* @example
	* import { interval, clearIntervals } from '@universalweb/acid';
	* const id = interval(() => {}, 100);
	* clearIntervals();
	*/
	function interval(callable, time) {
		return intervals.set(callable, time);
	}
	/**
	* Clears all intervals tracked by the Intervals registry.
	*
	* @function clearIntervals
	* @category utility
	* @returns {undefined} - Returns undefined.
	*
	* @example
	* import { clearIntervals } from '@universalweb/acid';
	* clearIntervals();
	*/
	function clearIntervals() {
		intervals.clear();
	}

// source/utilities/memoize.js
/**
	* Caches the result of a function by argument key. The cache lives on `instance.cache` (a Map). By default the first argument is the cache key; pass a `resolver` to customize.
	*
	* @class Memoizer
	* @category utility
	*
	* @example
	* import { Memoizer, assert } from '@universalweb/acid';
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
	globalThis.structuredClone;
	function merge(target, ...sources) {
		each(sources, (currentSource) => {
			each(currentSource, (sourceItem, sourceKey) => {
				if (target[sourceKey]) {
					if (isPlainObject(sourceItem) || isArray(sourceItem)) return merge(target[sourceKey], sourceItem);
				}
				target[sourceKey] = sourceItem;
			});
		});
		return target;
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
	* import { Model, model, assert } from '@universalweb/acid';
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
	* import { model, assert } from '@universalweb/acid';
	* model('test', {a: 1});
	* assert(model('test'), {a: 1});
	*/
	function model(modelName, modelSource) {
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
	* import { noop, assert } from '@universalweb/acid';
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
	* import { overArgs, assert } from '@universalweb/acid';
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
	* import { pair, assert } from '@universalweb/acid';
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
	* import { promise, assert } from '@universalweb/acid';
	* assert(await promise((resolve) => resolve(42)), 42);
	*/
	function promise(callback) {
		return new Promise(callback);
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
	* @returns {Array} - Returns an array of properties.
	*
	* @example
	* import { propertyMatch, assert } from '@universalweb/acid';
	* assert(propertyMatch({
	*   a: 1,
	*   b: 2
	* }, {
	*   a: 1,
	*   b: 2
	* }, ['a', 'b']), true);
	*/
	function propertyMatch(source, compared, properties = keys(source)) {
		return everyArray(properties, (property) => {
			return isEqual(source[property], compared[property]);
		});
	}

// source/utilities/retry.js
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
	* import { retry, assert } from '@universalweb/acid';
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
	* import { withTimeout, delay, assert } from '@universalweb/acid';
	* assert(await withTimeout(delay(10, 'fast'), 100), 'fast');
	*/
	function withTimeout(target, ms, message = "Timed out") {
		const targetPromise = typeof target === "function" ? target() : target;
		return new Promise((resolve, reject) => {
			const id = setTimeout(() => {
				return reject(new Error(message));
			}, ms);
			targetPromise.then((value) => {
				clearTimeout(id);
				resolve(value);
			}, (error) => {
				clearTimeout(id);
				reject(error);
			});
		});
	}

// source/utilities/set.js
/**
	* Travels down an object based on a path string and sets a value on the last segment.
	* Auto-creates missing intermediate objects (or arrays when the next segment is a numeric index).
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
	* import { set, assert } from '@universalweb/acid';
	* const objectTarget = { post: { like: ['a', 'b', 'c'] } };
	* set(objectTarget, 'post.like[2]', 'g');
	* assert(objectTarget.post.like[2], 'g');
	*/
	function set(target, propertyString, value) {
		if (!target) return target;
		const pathArray = isArray(propertyString) ? propertyString : toPath(propertyString);
		const lastIndex = pathArray.length - 1;
		let link = target;
		for (let index = 0; index < lastIndex; index++) {
			const key = pathArray[index];
			if (link[key] === void 0 || link[key] === null) {
				const nextKey = pathArray[index + 1];
				link[key] = /^\d+$/.test(nextKey) ? [] : {};
			}
			link = link[key];
		}
		link[pathArray[lastIndex]] = value;
		return target;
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
	* import { setKey, assert } from '@universalweb/acid';
	* assert(setKey({}, 'a', 1).a, 1);
	* const map = new Map();
	* setKey(map, 'k', 2);
	* assert(map.get('k'), 2);
	*/
	function setKey(source, key, value) {
		if (key && isPlainObject(source)) source[key] = value;
		else if (isNumber(key) && isArray(source)) source[key] = value;
		else if (source.set) source.set(key, value);
		else if (source.push) source.push(value);
		else if (source.add) source.add(value);
		else source[key] = value;
		return source;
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
	* import { setValue, assert } from '@universalweb/acid';
	* const arr = [];
	* setValue(arr, 'x');
	* assert(arr, ['x']);
	*/
	function setValue(source, value, key) {
		if (isNumber(key) && isArray(source)) source[key] = value;
		else if (source.push) source.push(value);
		else if (source.add) source.add(value);
		else source[key] = value;
		return source;
	}

// source/utilities/store.js
	const proxyHandler = {
		get(proxySource, property) {
			return proxySource[property];
		},
		set(proxySource, property, value) {
			proxySource[property] = isPlainObject(value) ? Store.create(value) : value;
			return true;
		}
	};
	/**
	* Reactive store backed by a Proxy. Nested plain-object branches are wrapped recursively so writes anywhere in the tree go through `proxyHandler`. Read `.data` to interact with the proxied tree; `.source` exposes the underlying object.
	*
	* @class Store
	* @category utility
	*
	* @example
	* import { Store, assert } from '@universalweb/acid';
	* const store = Store.create({a: 1});
	* store.data.a = 2;
	* assert(store.source.a, 2);
	*/
	var Store = class Store {
		static create(source = {}) {
			return new Store(source);
		}
		constructor(source = {}) {
			this.source = source;
			if (!isPlainObject(source)) return;
			eachObject(source, (value, key) => {
				if (isPlainObject(value)) source[key] = Store.create(value);
			});
			this.data = new Proxy(source, proxyHandler);
		}
	};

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
	* import { stubArray, assert } from '@universalweb/acid';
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
	* import { stubFalse, assert } from '@universalweb/acid';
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
	* import { stubObject, assert } from '@universalweb/acid';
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
	* import { stubString, assert } from '@universalweb/acid';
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
	* import { stubTrue, assert } from '@universalweb/acid';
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
	* import { times, assert } from '@universalweb/acid';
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
	* import { timesMap, assert } from '@universalweb/acid';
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
	* import { timesAsync, assert } from '@universalweb/acid';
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
	* import { timesMapAsync, assert } from '@universalweb/acid';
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
	* import { toggle, assert } from '@universalweb/acid';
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
	* Creates a unique numerical recyclable ID generator. The IDs are numerically ascending however freed ids are recycled when available.
	*
	* @class UniqID
	* @type {Class}
	* @category utility
	* @returns {UniqID} - Returns a new instance of UniqID.
	*
	* @example
	* import { UniqID, assert } from '@universalweb/acid';
	* const gen = UniqID.create();
	* assert(gen.get(), 0);
	* assert(gen.get(), 1);
	* gen.free(0);
	* assert(gen.get(), 0);
	*/
	var UniqID = class UniqID {
		static create() {
			return new UniqID();
		}
		totalActive = 0;
		freed = [];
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
		* import { UniqID, assert } from '@universalweb/acid';
		* const gen = UniqID.create();
		* assert(gen.get(), 0);
		*/
		get() {
			let result = this.freed.shift();
			if (hasValue(result)) this.totalFree--;
			else {
				result = this.totalActive;
				this.totalActive++;
			}
			return result;
		}
		/**
		* Frees an UID so that it may be recycled for later use.
		*
		* @function free
		* @class UniqID
		* @category utility
		* @type {Function}
		* @param {Number} id - Number to be freed.
		* @returns {undefined} - Nothing is returned.
		*
		* @example
		* import { UniqID, assert } from '@universalweb/acid';
		* const gen = UniqID.create();
		* assert(gen.get(), 0);
		* gen.free(0);
		* assert(gen.get(), 0);
		*/
		free(id) {
			this.freed.push(id);
			this.totalFree++;
			const isActive = this.totalActive > 0;
			const shouldReset = this.totalActive === this.totalFree;
			if (isActive && shouldReset) this.reset();
		}
		reset() {
			this.totalActive = 0;
			this.freed.length = 0;
			this.totalFree = 0;
		}
	};
	/**
	* A built in constructed instance of UniqID. Creates a unique numerical recyclable ID. The IDs are numerically ascending however freed ids are recycled when available.
	*
	* @function uniqID
	* @category utility
	*
	* @example
	* import { uniqID, assert } from '@universalweb/acid';
	* assert(uniqID.get(), 0);
	* assert(uniqID.get(), 1);
	* uniqID.free(0);
	* assert(uniqID.get(), 0);
	*/
	const uniqID = UniqID.create();

// source/utilities/uuid.js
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
	* import { uuid, assert } from '@universalweb/acid';
	* assert(uuid().length, 36);
	*/
	const cryptoRef = globalThis.crypto;
	const hasNativeUUID = typeof cryptoRef?.randomUUID === "function";
	function uuid() {
		if (hasNativeUUID) return cryptoRef.randomUUID();
		return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
			const random = Math.random() * 16 | 0;
			return (char === "x" ? random : random & 3 | 8).toString(16);
		});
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
	* import { VirtualStorage, assert } from '@universalweb/acid';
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
			this.isMap = initialObject instanceof Map;
		}
		/**
		* Get an item from the virtual storage.
		*
		* @param {String} key - The key used to store the data.
		* @returns {*} - Stored value or undefined.
		*
		* @example
		* import { VirtualStorage, assert } from '@universalweb/acid';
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
		* import { VirtualStorage, assert } from '@universalweb/acid';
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
		* import { VirtualStorage, assert } from '@universalweb/acid';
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
		* import { VirtualStorage, assert } from '@universalweb/acid';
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
	* import { isAgent, assert } from '@universalweb/acid';
	* assert(isAgent('NotThere'), false);
	*/
	function isAgent(source) {
		return hasValue(source) ? isAgent[source] : keys(isAgent);
	}
	const userAgent = globalThis.navigator?.userAgentData;
	if (userAgent) {
		eachObject(userAgent, (value, key) => {
			if (isBoolean(value) && value) isAgent[key] = value;
		});
		eachArray(userAgent.brands, (value) => {
			isAgent[value.brand] = value.version;
		});
	} else if (globalThis.navigator?.userAgent) {
		let userAgentNormalized = globalThis.navigator.userAgent.toLowerCase();
		userAgentNormalized = userAgentNormalized.replace(/_/g, ".");
		userAgentNormalized = userAgentNormalized.replace(/[#_,;()]/g, "");
		const userAgentSplit = userAgentNormalized.split(/ |\//);
		eachArray(userAgentSplit, (item) => {
			isAgent[item] = true;
		});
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
		if (isArray(object)) return zipObject(object, mapArray(object, (item) => {
			return node.getAttribute(item);
		}));
		eachObject(object, (item, key) => {
			node.setAttribute(key, item);
		});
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
	* import { copyToClipboard } from '@universalweb/acid';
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
	* @returns {Promise<String>}
	*
	* @example
	* import { readFromClipboard } from '@universalweb/acid';
	* const text = await readFromClipboard();
	*/
	function readFromClipboard() {
		return navigator.clipboard.readText();
	}

// source/browser/console.js
	function generateTheme(color, bg) {
		return `color:${color};background:${bg};`;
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
		if (themeName === "alert" || themeName === "warning") return console.trace(`%c${data}`, `${themes[themeName]}font-size:13px;padding:2px 5px;border-radius:2px;`);
		console.log(`%c${data}`, `${themes[themeName]}font-size:13px;padding:2px 5px;border-radius:2px;`);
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
	* import { getCookie } from '@universalweb/acid';
	* getCookie('session');
	*/
	function getCookie(cookieName) {
		const prefix = `${cookieName}=`;
		const cookieEntries = document.cookie.split("; ");
		for (const cookieEntry of cookieEntries) if (cookieEntry.startsWith(prefix)) return decodeURIComponent(cookieEntry.slice(prefix.length));
	}
	/**
	* Sets a document cookie. Defaults to path '/'. Pass options to control expires/maxAge/sameSite/secure.
	*
	* @function setCookie
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {String} cookieName - Cookie name.
	* @param {String} cookieValue - Cookie value (will be URI-encoded).
	* @param {Object} [options]
	* @param {Number} [options.maxAge] - Max-age in seconds.
	* @param {Date} [options.expires] - Expiry date.
	* @param {String} [options.path='/'] - Cookie path.
	* @param {String} [options.domain] - Cookie domain.
	* @param {String} [options.sameSite] - SameSite policy.
	* @param {Boolean} [options.secure] - Secure flag.
	* @returns {undefined}
	*
	* @example
	* import { setCookie } from '@universalweb/acid';
	* setCookie('lang', 'en', { maxAge: 3600 });
	*/
	function setCookie(cookieName, cookieValue, options = {}) {
		let cookieString = `${cookieName}=${encodeURIComponent(cookieValue)}`;
		const { maxAge, expires, path = "/", domain, sameSite, secure } = options;
		if (maxAge !== void 0) cookieString += `; Max-Age=${maxAge}`;
		if (expires) cookieString += `; Expires=${expires.toUTCString()}`;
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
	* import { removeCookie } from '@universalweb/acid';
	* removeCookie('session');
	*/
	function removeCookie(cookieName, options = {}) {
		setCookie(cookieName, "", {
			...options,
			maxAge: 0
		});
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
		if (state === "interactive" || state === "completed" || state === "complete") return callable ? callable() : true;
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
	if (typeof globalThis.window !== "undefined") {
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
	* import { download } from '@universalweb/acid';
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
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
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
	* import { importNamed, getNamedImport, resolveNamedImport, assert } from '@universalweb/acid';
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
	* import { importNamed, getNamedImport, assert } from '@universalweb/acid';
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
	* import { resolveNamedImport, assert } from '@universalweb/acid';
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
	* import { importMap, resolveNamedImport, assert } from '@universalweb/acid';
	* importMap({ imports: { uuid: 'https://esm.sh/uuid' } });
	* assert(resolveNamedImport('uuid'), 'https://esm.sh/uuid');
	*/
	function importMap(mapSpec, options = {}) {
		if (!mapSpec || !mapSpec.imports) return null;
		eachObject(mapSpec.imports, (url, importName) => {
			namedSources.set(importName, url);
		});
		const { append = false } = options;
		if (!append || typeof globalThis.document === "undefined") return null;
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
	const regexSpace = /\s/;
	/**
	* Wrapper around getElementsByClassName.
	*
	* @function getByClass
	* @category browser
	* @ignoreTest
	* @type {Function}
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
	* @type {Function}
	* @returns {Node} - Returns a DOM node.
	*
	* @example
	* selector('#node');
	* // => <div id="node"></div>
	*/
	function selector(select, context = document) {
		switch (select[0]) {
			case poundString:
				if (!regexSpace.test(select)) return getById(restString(select), context);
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
	function nodeAttachLoadingEvents(node) {
		return promise((accept) => {
			eventAdd(node, "load", accept, true);
			eventAdd(node, "error", accept, true);
			append(querySelector("head"), node);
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
		const src = hasDot(url) && url || `${url}.js`;
		return nodeAttachLoadingEvents(nodeAttribute(createScriptElement(), {
			async: "",
			src
		}));
	}

// source/browser/is.js
/**
	* Checks if value is a plain DOM Node.
	*
	* @function isDom
	* @category browser
	* @ignoreTest
	* @param {*} source - Object to be checked.
	* @returns {Boolean} - Returns true or false.
	*
	* @example
	* import { isDom, assert } from '@universalweb/acid';
	* assert(isDom(document.querySelectorAll('head')), true);
	*/
	function isDom(source) {
		return source && source.nodeType !== 9;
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
	function isHTMLCollection(source) {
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
	function isNodeList(source) {
		return source?.constructor === NodeList;
	}

// source/browser/isEnter.js
/**
	* Checks if the keycode of the event is strictly equal to 13.
	*
	* @function isEnter
	* @category browser
	* @ignoreTest
	* @type {Function}
	* @param {Object} eventObject - Object to be checked.
	* @returns {Boolean} - Returns true if the keycode property of the object equals 13.
	*
	* @example
	* import { isEnter, assert } from '@universalweb/acid';
	* assert(isEnter({ keyCode: 13 }), true);
	* assert(isEnter({ keyCode: 27 }), false);
	*/
	function isEnter(eventObject) {
		return eventObject.keyCode === 13;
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
	* import { parseQuery, assert } from '@universalweb/acid';
	* assert(parseQuery('?a=1&b=2'), {a: '1', b: '2'});
	*/
	function parseQuery(source) {
		const input = source ?? globalThis.location?.search ?? "";
		const result = {};
		const params = new URLSearchParams(input.startsWith("?") ? input.slice(1) : input);
		for (const [key, value] of params) if (key in result) {
			const existing = result[key];
			result[key] = Array.isArray(existing) ? [...existing, value] : [existing, value];
		} else result[key] = value;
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
	* import { stringifyQuery, assert } from '@universalweb/acid';
	* assert(stringifyQuery({a: 1, b: [2, 3]}), 'a=1&b=2&b=3');
	*/
	function stringifyQuery(source) {
		const params = new URLSearchParams();
		const keys = Object.keys(source);
		const keysLength = keys.length;
		for (let index = 0; index < keysLength; index++) {
			const key = keys[index];
			const value = source[key];
			if (value === null || value === void 0) continue;
			if (Array.isArray(value)) {
				const valueLength = value.length;
				for (let valueIndex = 0; valueIndex < valueLength; valueIndex++) params.append(key, value[valueIndex]);
			} else params.append(key, value);
		}
		return params.toString();
	}

// source/browser/storage.js
/**
	* LocalStorage Module..
	*
	* @module browser/storage
	*/
	let hasLocal;
	function hasStorage(storeCheck) {
		try {
			storeCheck().removeItem("TESTING");
			hasLocal = true;
		} catch (e) {
			hasLocal = false;
		}
	}
	hasStorage(() => {
		return localStorage;
	});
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
	* import { BrowserStorage, assert } from '@universalweb/acid';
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
		* import { BrowserStorage, assert } from '@universalweb/acid';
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
		* import { BrowserStorage, assert } from '@universalweb/acid';
		* const storageBrowserStorage = BrowserStorage.create();
		* storageBrowserStorage.setItem('key', 'value');
		* assert(storageBrowserStorage.getItem('key'), 'value');
		*/
		getItem(key) {
			const item = this.storage.getItem(key);
			if (hasValue(item)) return item;
			if (!hasValue(item) && this.hasLocal) return this.local.getItem(key);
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
		* import { BrowserStorage, assert } from '@universalweb/acid';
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
		* import { BrowserStorage, assert } from '@universalweb/acid';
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
	* @class BUFFER
	* @category buffer
	* @ignoreTest
	*
	* @example
	* import { BUFFER } from '@universalweb/acid';
	* const buf = BUFFER.from('hi', 'utf-8');
	* buf.toString('hex');
	*/
	var BUFFER = class BUFFER extends Uint8Array {
		static from(value, encodingOrOffset, viewLength) {
			if (typeof value === "string") {
				const bytes = encodeString(value, encodingOrOffset);
				return new BUFFER(bytes.buffer, bytes.byteOffset, bytes.byteLength);
			}
			if (value instanceof ArrayBuffer) {
				const offset = encodingOrOffset ?? 0;
				const view = viewLength === void 0 ? new Uint8Array(value, offset) : new Uint8Array(value, offset, viewLength);
				return new BUFFER(view.buffer, view.byteOffset, view.byteLength);
			}
			if (ArrayBuffer.isView(value)) {
				const view = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
				return new BUFFER(view.buffer, view.byteOffset, view.byteLength);
			}
			if (Array.isArray(value) || value && typeof value.length === "number") return new BUFFER(Uint8Array.from(value).buffer);
			throw new TypeError("Unsupported BUFFER.from input");
		}
		static alloc(size, fill = 0) {
			const buffer = new BUFFER(size);
			if (fill !== 0) buffer.fill(fill);
			return buffer;
		}
		static allocUnsafe(size) {
			return new BUFFER(size);
		}
		/**
		* Identifies a Buffer or BUFFER polyfill instance. Works whether or not the polyfill has been installed onto `globalThis.Buffer` — it directly checks against the `BUFFER` class and falls back to any pre-existing `globalThis.Buffer.isBuffer` (Node's native check) when present and distinct.
		*
		* @function isBuffer
		* @category buffer
		* @ignoreTest
		* @param {*} value - Value to test.
		* @returns {Boolean} - True when `value` is a Buffer/BUFFER instance.
		*/
		static isBuffer(value) {
			if (value instanceof BUFFER) return true;
			const nativeBuffer = globalThis.Buffer;
			if (nativeBuffer && nativeBuffer !== BUFFER && typeof nativeBuffer.isBuffer === "function") return nativeBuffer.isBuffer(value);
			return false;
		}
		static byteLength(value, encoding = "utf-8") {
			if (typeof value !== "string") return value?.byteLength ?? value?.length ?? 0;
			return encodeString(value, encoding).length;
		}
		static concat(buffers, totalLength) {
			const buffersLength = buffers.length;
			let runningTotal = totalLength;
			if (runningTotal === void 0) {
				runningTotal = 0;
				for (let bufferIndex = 0; bufferIndex < buffersLength; bufferIndex++) runningTotal += buffers[bufferIndex].length;
			}
			const target = new BUFFER(runningTotal);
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
			if (typeof offsetOrEncoding === "number") {
				offset = offsetOrEncoding;
				if (typeof lengthOrEncoding === "number") {
					maxLength = lengthOrEncoding;
					if (typeof finalEncoding === "string") encoding = finalEncoding;
				} else if (typeof lengthOrEncoding === "string") encoding = lengthOrEncoding;
			} else if (typeof offsetOrEncoding === "string") encoding = offsetOrEncoding;
			const bytes = encodeString(text, encoding);
			const writeLength = Math.min(bytes.length, maxLength, this.length - offset);
			this.set(bytes.subarray(0, writeLength), offset);
			return writeLength;
		}
		equals(other) {
			if (!(other instanceof Uint8Array)) return false;
			if (this.length !== other.length) return false;
			const selfLength = this.length;
			for (let byteIndex = 0; byteIndex < selfLength; byteIndex++) if (this[byteIndex] !== other[byteIndex]) return false;
			return true;
		}
	};
	/**
	* Installs `BUFFER` as `globalThis.Buffer` when no Buffer implementation is already present. Returns the active Buffer (existing or shim).
	*
	* @function installBufferPolyfill
	* @category buffer
	* @ignoreTest
	* @type {Function}
	* @returns {Function} - The active Buffer constructor on `globalThis`.
	*
	* @example
	* import { installBufferPolyfill } from '@universalweb/acid';
	* const ActiveBuffer = installBufferPolyfill();
	*/
	function installBufferPolyfill() {
		globalThis.Buffer ||= BUFFER;
		return globalThis.Buffer;
	}
	installBufferPolyfill();

exports.BUFFER = BUFFER;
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
exports.createFragment = createFragment;
exports.curry = curry;
exports.curryRight = curryRight;
exports.deduct = deduct;
exports.defProp = defProp;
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
exports.getParent = getParent;
exports.getPropDesc = getPropDesc;
exports.getPropNames = getPropNames;
exports.groupBy = groupBy;
exports.has = has;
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
exports.isArrayLike = isArrayLike;
exports.isAsync = isAsync;
exports.isBigInt = isBigInt;
exports.isBoolean = isBoolean;
exports.isBuffer = isBuffer;
exports.isChild = isChild;
exports.isCloneable = isCloneable;
exports.isConstructor = isType;
exports.isType = isType;
exports.isConstructorFactory = isConstructorFactory;
exports.isDate = isDate;
exports.isDeno = isDeno;
exports.isDocumentReady = isDocumentReady;
exports.isDom = isDom;
exports.isEmpty = isEmpty;
exports.isEnter = isEnter;
exports.isEqual = isEqual;
exports.isError = isError;
exports.isEven = isEven;
exports.isF32 = isF32;
exports.isF64 = isF64;
exports.isFalse = isFalse;
exports.isFalsy = isFalsy;
exports.isFileCSS = isFileCSS;
exports.isFileHTML = isFileHTML;
exports.isFileJS = isFileJS;
exports.isFileJSON = isFileJSON;
exports.isFloat = isFloat;
exports.isFunction = isFunction;
exports.isGenerator = isGenerator;
exports.isHTMLCollection = isHTMLCollection;
exports.isI16 = isI16;
exports.isI32 = isI32;
exports.isI8 = isI8;
exports.isIndexable = isIndexable;
exports.isIterable = isIterable;
exports.isKindAsync = isKindAsync;
exports.isMap = isMap;
exports.isMatchArray = isMatchArray;
exports.isMatchObject = isMatchObject;
exports.isNegative = isNegative;
exports.isNodeList = isNodeList;
exports.isNodejs = isNodejs;
exports.isNotArray = isNotArray;
exports.isNotNumber = isNotNumber;
exports.isNotString = isNotString;
exports.isNull = isNull;
exports.isNumber = isNumber;
exports.isNumberEqual = isNumberEqual;
exports.isNumberInRange = isNumberInRange;
exports.isNumberNotInRange = isNumberNotInRange;
exports.isOdd = isOdd;
exports.isParent = isParent;
exports.isPlainObject = isPlainObject;
exports.isPositive = isPositive;
exports.isPrimitive = isPrimitive;
exports.isPromise = isPromise;
exports.isRegex = isRegex;
exports.isRelated = isRelated;
exports.isSafeInt = isSafeInt;
exports.isSame = isSame;
exports.isSameType = isSameType;
exports.isSet = isSet;
exports.isString = isString;
exports.isTrue = isTrue;
exports.isTruthy = isTruthy;
exports.isTypeNameFactory = isTypeNameFactory;
exports.isTypedArray = isTypedArray;
exports.isU16 = isU16;
exports.isU32 = isU32;
exports.isU8 = isU8;
exports.isU8C = isU8C;
exports.isUndefined = isUndefined;
exports.isWeakMap = isWeakMap;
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
exports.mapKeys = mapKeys;
exports.mapObject = mapObject;
exports.mapRightArray = mapRightArray;
exports.mapValues = mapValues;
exports.mapWhile = mapWhile;
exports.max = max;
exports.mean = mean;
exports.median = median;
exports.merge = merge;
exports.min = min;
exports.model = model;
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
exports.themes = themes;
exports.timer = timer;
exports.timers = timers;
exports.times = times;
exports.timesAsync = timesAsync;
exports.timesMap = timesMap;
exports.timesMapAsync = timesMapAsync;
exports.toArray = toArray;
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