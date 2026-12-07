/*
 * The criteria contract between ui-filter-bar and a collection's
 * keep-predicate. A multi-value filter (a multi-select, or a toggle group
 * with multiple) reports { values, match }: 'any' keeps a row that holds at
 * least one selected value, 'all' only a row that holds every one. An empty
 * selection keeps every row. Every other kind reports its plain value.
 */
import { isArray } from '../utilities.js';
// thisArg callback for every / some: the row's held values are `this`.
function heldBy(value) {
	return this.includes(value);
}
/**
 * The mode a multi-value filter uses.
 * @param {string} mode - A match mode. Anything but 'all' is 'any'.
 * @returns {'any'|'all'} The mode a multi-value filter uses.
 */
export function selectionMatchMode(mode) {
	return mode === 'all' ? 'all' : 'any';
}
/**
 * Whether the filter holds several values at once.
 * @param {{ type?: string, multiple?: boolean }} descriptor - A ui-filter-bar descriptor, or a filter item's state.
 * @returns {boolean} True when the filter holds several values at once.
 */
export function isMultiValueFilter(descriptor) {
	return descriptor?.multiple === true || descriptor?.type === 'multi-select';
}
/**
 * Whether a row's field passes a multi-value criterion.
 * @param {*} itemValue - The row's field: an array (tags) or a single value.
 * @param {{ values?: Array, match?: string }} [criterion] - The filter's { values, match }.
 * @returns {boolean} True when the row stays.
 */
export function matchSelection(itemValue, criterion) {
	const selected = criterion?.values;
	if (!isArray(selected) || selected.length === 0) {
		return true;
	}
	const held = isArray(itemValue) ? itemValue : [itemValue];
	if (selectionMatchMode(criterion.match) === 'all') {
		return selected.every(heldBy, held);
	}
	return selected.some(heldBy, held);
}
