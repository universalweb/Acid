import { isBigInt } from '../types/isBigInt.js';
import { isSymbol } from '../types/isSymbol.js';
import { noValue } from '../types/noValue.js';
// Object.keys and Object.hasOwn throw on null, undefined, a symbol, and a bigint.
export function isUnkeyed(source) {
	return noValue(source) || isSymbol(source) || isBigInt(source);
}
