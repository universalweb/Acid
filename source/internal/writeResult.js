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
// A data key '__proto__' written with = runs the inherited setter: it swaps the target's prototype or is dropped.
// defineProperty makes it an ordinary own entry; every other key keeps plain assignment.
export function assignOwnProperty(target, key, value) {
	if (String(key) === '__proto__') {
		Object.defineProperty(target, key, {
			value,
			writable: true,
			enumerable: true,
			configurable: true,
		});
	} else {
		target[key] = value;
	}
}
export function assignEntry(results, key, value, hasSetMethod) {
	if (hasSetMethod) {
		results.set(key, value);
	} else {
		assignOwnProperty(results, key, value);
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
