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
 *
 * @example
 * import { flowAsync, assert } from '@universalweb/acid';
 * function addOne(item) {
 * 	return item + 1;
 * }
 * function double(item) {
 * 	return item * 2;
 * }
 * assert(await flowAsync(addOne, double)(1), 4);
 */
export function flowAsync(...methods) {
	return async function flowAsyncComposed(arg) {
		let value = arg;
		const methodCount = methods.length;
		for (let index = 0; index < methodCount; index++) {
			const method = methods[index];
			value = await method(value);
		}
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
 *
 * @example
 * import { flowAsyncRight, assert } from '@universalweb/acid';
 * function addOne(item) {
 * 	return item + 1;
 * }
 * function double(item) {
 * 	return item * 2;
 * }
 * assert(await flowAsyncRight(addOne, double)(1), 3);
 */
export function flowAsyncRight(...methods) {
	return async function flowAsyncRightComposed(arg) {
		let value = arg;
		const methodCount = methods.length;
		for (let index = methodCount - 1; index >= 0; index--) {
			const method = methods[index];
			value = await method(value);
		}
		return value;
	};
}
