import { isTruthy } from '../types/isTruthy.js';
export function countByPresence(collection, propertyName, present) {
	if (!collection) {
		return 0;
	}
	const itemCount = collection.length;
	let count = 0;
	for (let index = 0; index < itemCount; index++) {
		if (isTruthy(collection[index][propertyName]) === present) {
			count++;
		}
	}
	return count;
}
