import { isArray } from '../types/isArray.js';
import { isSet } from '../types/isSet.js';
import { isTypedArray } from '../types/isTypedArray.js';
export function isValueCollection(source) {
	return isArray(source) || isSet(source) || isTypedArray(source);
}
