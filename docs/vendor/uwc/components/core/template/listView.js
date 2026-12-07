/*
 * Source index of a list view slot.
 * A filtered view records each kept row's raw index on `sourceIndices`.
 * A view without that list uses the slot itself, so an unfiltered list
 * is unchanged.
 *
 * Module: core/template/listView
 * Author: Thomas Marchi
 * Date: 2026-11-16
 */
/**
 * Key index for view slot `index`. The raw source index when the view is
 * filtered, otherwise the slot.
 * @param {Array|null|undefined} view - A list view. A filtered view has `sourceIndices`.
 * @param {number} index - Slot in that view.
 * @returns {number} The index `keyFn` should receive.
 */
export function viewKeyIndex(view, index) {
	return view?.sourceIndices?.[index] ?? index;
}
/**
 * Raw indexes for the contiguous window `[start, end)`. Null when the
 * view is not filtered, so the mount keeps `keyIndexOffset` alone.
 * @param {Array|null|undefined} view - A list view.
 * @param {number} start - First view slot.
 * @param {number} end - End view slot, exclusive.
 * @returns {number[]|null} The raw indexes, or null.
 */
export function viewWindowIndices(view, start, end) {
	const indices = view?.sourceIndices;
	if (!indices) {
		return null;
	}
	return indices.slice(start, end);
}
