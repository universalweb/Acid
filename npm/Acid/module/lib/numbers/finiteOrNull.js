import { isFiniteNumber } from '../types/isFiniteNumber.js';
import { noValue } from '../types/noValue.js';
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
export function finiteOrNull(source) {
	if (noValue(source) || source === '') {
		return null;
	}
	const number = Number(source);
	if (isFiniteNumber(number) === false) {
		return null;
	}
	return number;
}
