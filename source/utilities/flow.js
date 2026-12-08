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
 *
 * @example
 * import { flow, assert } from '@universalweb/acid';
 * function addOne(item) {
 * 	return item + 1;
 * }
 * function double(item) {
 * 	return item * 2;
 * }
 * assert(flow(addOne, double)(1), 4);
 */
export function flow(...methods) {
	return function flowComposed(arg) {
		let value = arg;
		const methodCount = methods.length;
		for (let index = 0; index < methodCount; index++) {
			const method = methods[index];
			value = method(value);
		}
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
 *
 * @example
 * import { flowRight, assert } from '@universalweb/acid';
 * function addOne(item) {
 * 	return item + 1;
 * }
 * function double(item) {
 * 	return item * 2;
 * }
 * assert(flowRight(addOne, double)(1), 3);
 */
export function flowRight(...methods) {
	return function flowRightComposed(arg) {
		let value = arg;
		const methodCount = methods.length;
		for (let index = methodCount - 1; index >= 0; index--) {
			const method = methods[index];
			value = method(value);
		}
		return value;
	};
}
