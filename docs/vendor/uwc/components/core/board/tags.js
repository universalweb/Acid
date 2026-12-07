/*
 * A card's tag list: the key of each tag row, and the remove and add steps
 * that a card and its edit form share. Each step returns the next list, or
 * null when the list would not change, so the caller keeps its own guards,
 * its write (an edit event or its own state) and its focus follow.
 */
import { isArray } from '../utilities.js';
/**
 * A tag list from a loose value.
 * @param {*} value - A card's tags.
 * @returns {Array} The array, or an empty one.
 */
export function tagsOf(value) {
	return isArray(value) ? value : [];
}
/**
 * The key of one tag row: the tag and its place, so a repeated tag keeps a row of its own.
 * @param {*} tag - The tag.
 * @param {number} index - Its place in the list.
 * @returns {string} The row key.
 */
export function tagKey(tag, index) {
	return `${String(tag)}#${String(index)}`;
}
/**
 * The list without a tag. Every copy of it goes.
 * @param {Array} list - The tags.
 * @param {*} removed - The tag to drop.
 * @returns {Array|null} The next list, or null when the tag was not there.
 */
export function withoutTag(list, removed) {
	const next = [];
	const count = list.length;
	for (let index = 0; index < count; index += 1) {
		if (list[index] !== removed) {
			next.push(list[index]);
		}
	}
	return next.length === count ? null : next;
}
/**
 * The list with one more tag at its end.
 * @param {Array} list - The tags.
 * @param {string} raw - The typed tag, already trimmed.
 * @returns {Array|null} The next list, or null when the tag is blank or already there.
 */
export function withTag(list, raw) {
	if (!raw || list.includes(raw)) {
		return null;
	}
	return [...list, raw];
}
