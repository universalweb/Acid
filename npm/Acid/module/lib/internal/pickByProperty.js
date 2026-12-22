import { hasValue } from '../types/hasValue.js';
import { isFunction } from '../types/isFunction.js';
import { noValue } from '../types/noValue.js';
// Items without a value (or with NaN) at propertyName are skipped, and only a strictly better value replaces the pick. A function propertyName computes the value from the item.
export function pickByProperty(collection, propertyName, pickHighest) {
	const readsWithFunction = isFunction(propertyName);
	const collectionLength = collection.length;
	let pickedItem;
	let pickedValue;
	for (let index = 0; index < collectionLength; index++) {
		const item = collection[index];
		const value = readsWithFunction ? propertyName(item) : item?.[propertyName];
		if (hasValue(value) && !Number.isNaN(value) && (noValue(pickedValue) || (pickHighest ? value > pickedValue : value < pickedValue))) {
			pickedItem = item;
			pickedValue = value;
		}
	}
	return pickedItem;
}
