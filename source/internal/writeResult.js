import { hasValue } from '../types/hasValue.js';
import { isFunction } from '../types/isFunction.js';
/*
	The callers read the add-or-push flag (isAddCollection) and the Map flag once, before their loop:
	a results object can gain its own "set" key while it is being filled.
*/
export function isAddCollection(results) {
	return isFunction(results.add) && !isFunction(results.push);
}
export function appendValue(results, value, isAddResults) {
	if (isAddResults) {
		results.add(value);
	} else {
		results.push(value);
	}
}
export function assignEntry(results, key, value, hasSetMethod) {
	if (hasSetMethod) {
		results.set(key, value);
	} else {
		results[key] = value;
	}
}
export function appendDefinedValue(results, value, isAddResults) {
	if (hasValue(value)) {
		appendValue(results, value, isAddResults);
	}
}
export function assignDefinedEntry(results, key, value, hasSetMethod) {
	if (hasValue(value)) {
		assignEntry(results, key, value, hasSetMethod);
	}
}
