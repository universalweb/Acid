import { isAsyncGenerator } from '../types/isAsyncGenerator.js';
import { isGenerator } from '../types/isGenerator.js';
export function isAnyGenerator(source) {
	return isGenerator(source) || isAsyncGenerator(source);
}
