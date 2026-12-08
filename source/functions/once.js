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
 *
 * @example
 * import { once, assert } from '@universalweb/acid';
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
 * import { once, assert } from '@universalweb/acid';
 * function readBase(offset) {
 * 	return this.base + offset;
 * }
 * const onceHolder = { base: 10, read: once(readBase) };
 * assert(onceHolder.read(5), 15);
 * assert(onceHolder.read(7), 15);
 */
export function once(callable) {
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
