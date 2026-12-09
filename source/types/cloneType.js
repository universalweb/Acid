import { construct } from '../classes/construct.js';
import { getType } from './getType.js';
import { isBuffer } from './isBuffer.js';
import { isFunction } from './isFunction.js';
function emptyFunction() {}
async function emptyAsyncFunction() {}
function* emptyGeneratorFunction() {}
async function* emptyAsyncGeneratorFunction() {}
// Constructing any of these types compiles code at runtime, which a CSP without unsafe-eval blocks.
const emptyByConstructor = new Map([
	[emptyFunction.constructor, emptyFunction],
	[emptyAsyncFunction.constructor, emptyAsyncFunction],
	[emptyGeneratorFunction.constructor, emptyGeneratorFunction],
	[emptyAsyncGeneratorFunction.constructor, emptyAsyncGeneratorFunction],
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
 * import { cloneType, assert } from '@universalweb/acid';
 * assert(cloneType([1]), []);
 *
 * @example
 * import { cloneType, assert } from '@universalweb/acid';
 * assert(cloneType(function payload() {}).name, 'emptyFunction');
 * assert(cloneType(async () => {}).name, 'emptyAsyncFunction');
 * assert(cloneType(function* () {}).name, 'emptyGeneratorFunction');
 * assert(cloneType(async function* () {}).name, 'emptyAsyncGeneratorFunction');
 * assert(cloneType(Function.prototype).name, 'emptyFunction');
 * assert(cloneType(Buffer.from('ab')).length, 0);
 * assert(cloneType(Buffer.from('ab'), [3]).length, 3);
 */
export function cloneType(source, args = []) {
	const sourceType = getType(source);
	const emptyCallable = emptyByConstructor.get(sourceType);
	if (emptyCallable || isFunction(source)) {
		return emptyCallable ?? emptyFunction;
	}
	// The Buffer constructor is deprecated (DEP0005) and throws without arguments; alloc builds the zero-filled Buffer.
	if (isBuffer(source)) {
		return sourceType.alloc(args[0] ?? 0);
	}
	return construct(sourceType, args);
}
