import { hasValue } from '../types/hasValue.js';
/*
	The callers read the Set or Map flag once, before their loop: a results object
	can gain its own "set" key while it is being filled.
*/
export function appendValue(results, value, isSetResults) {
	if (isSetResults) {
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
export function appendDefinedValue(results, value, isSetResults) {
	if (hasValue(value)) {
		appendValue(results, value, isSetResults);
	}
}
export function assignDefinedEntry(results, key, value, hasSetMethod) {
	if (hasValue(value)) {
		assignEntry(results, key, value, hasSetMethod);
	}
}
