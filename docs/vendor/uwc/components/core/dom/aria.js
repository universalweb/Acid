import { isArray, isPlainObject } from '../utilities.js';
const EMPTY_ARIA = Object.freeze({});
/**
 * ARIA suffix for one object key. A leading `aria-` is stripped and the
 * rest is lower-cased, so `describedBy` and `aria-describedby` are one key.
 * @param {string} key - Author key.
 * @returns {string} Suffix, or '' when the key is empty.
 */
export function ariaKey(key) {
	if (typeof key !== 'string' || key === '') {
		return '';
	}
	let suffix = key.toLowerCase();
	if (suffix.startsWith('aria-')) {
		suffix = suffix.slice(5);
	}
	return suffix;
}
/**
 * Attribute text for one ARIA value. Null, undefined and '' remove the
 * attribute. False is the string "false". An id list is joined with spaces.
 * @param {unknown} value - Author value.
 * @returns {string|null} Text to write, or null to omit the key.
 */
export function ariaAttributeValue(value) {
	if (value === null || value === undefined || value === '') {
		return null;
	}
	if (isArray(value)) {
		const parts = [];
		const count = value.length;
		for (let index = 0; index < count; index += 1) {
			const part = value[index];
			if (part === null || part === undefined || part === '') {
				continue;
			}
			parts.push(String(part));
		}
		if (parts.length === 0) {
			return null;
		}
		return parts.join(' ');
	}
	if (isPlainObject(value)) {
		return null;
	}
	return String(value);
}
/**
 * A plain record, or a frozen empty object when the value is not one.
 * `this.state = obj` is a shallow replace, so `state.aria` may be missing.
 * @param {unknown} value - Candidate record.
 * @returns {object} Record to read.
 */
function ariaRecord(value) {
	if (isPlainObject(value)) {
		return value;
	}
	return EMPTY_ARIA;
}
/**
 * Owned suffixes. The author cannot write these keys.
 * @param {Array<string>|null|undefined} ownedKeys - Component-owned names.
 * @returns {Set<string>} Normalized suffixes.
 */
function ownedNameSet(ownedKeys) {
	const owned = new Set();
	if (!isArray(ownedKeys)) {
		return owned;
	}
	const count = ownedKeys.length;
	for (let index = 0; index < count; index += 1) {
		const suffix = ariaKey(ownedKeys[index]);
		if (suffix) {
			owned.add(suffix);
		}
	}
	return owned;
}
/**
 * Stage one record. A null value stages null so a later pass can drop the key.
 * Owned suffixes are skipped when `skip` is set.
 * @param {object} staged - Suffix → string or null.
 * @param {object} source - Input record.
 * @param {Set<string>|null} skip - Suffixes to leave untouched.
 * @returns {void}
 */
function stageAria(staged, source, skip) {
	const keys = Object.keys(source);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const suffix = ariaKey(keys[index]);
		if (!suffix || (skip && skip.has(suffix))) {
			continue;
		}
		staged[suffix] = ariaAttributeValue(source[keys[index]]);
	}
}
/**
 * Last computed value for one owned suffix.
 * @param {object} source - Computed record.
 * @param {string} suffix - Normalized suffix.
 * @returns {string|null|undefined} Written text, null to remove, undefined if absent.
 */
function ownedValue(source, suffix) {
	const keys = Object.keys(source);
	const count = keys.length;
	let found;
	for (let index = 0; index < count; index += 1) {
		if (ariaKey(keys[index]) !== suffix) {
			continue;
		}
		found = ariaAttributeValue(source[keys[index]]);
	}
	return found;
}
/**
 * Stage owned keys from the computed record. Absent and empty values stage
 * null, so the author cannot introduce them either.
 * @param {object} staged - Suffix → string or null.
 * @param {object} computed - Computed record.
 * @param {Set<string>} owned - Owned suffixes.
 * @returns {void}
 */
function stageOwned(staged, computed, owned) {
	const names = [...owned];
	const count = names.length;
	for (let index = 0; index < count; index += 1) {
		const suffix = names[index];
		staged[suffix] = ownedValue(computed, suffix) ?? null;
	}
}
/**
 * Drop staged nulls. "false" and "0" stay.
 * @param {object} staged - Suffix → string or null.
 * @returns {object} Suffix → string.
 */
function writtenAria(staged) {
	const merged = {};
	const keys = Object.keys(staged);
	const count = keys.length;
	for (let index = 0; index < count; index += 1) {
		const written = staged[keys[index]];
		if (written === null) {
			continue;
		}
		merged[keys[index]] = written;
	}
	return merged;
}
/**
 * Merge screen-reader attributes. Computed defaults, then the author, then
 * the component's own keys from the computed record.
 * @param {object|null|undefined} computed - Component defaults.
 * @param {object|null|undefined} authored - `state.aria`. A non-object is ignored.
 * @param {Array<string>|null|undefined} ownedKeys - Keys the author cannot override.
 * @returns {object} Normalized suffix → string.
 */
export function composeAria(computed, authored, ownedKeys) {
	const owned = ownedNameSet(ownedKeys);
	const computedRecord = ariaRecord(computed);
	const staged = {};
	stageAria(staged, computedRecord, null);
	stageAria(staged, ariaRecord(authored), owned);
	stageOwned(staged, computedRecord, owned);
	return writtenAria(staged);
}
/**
 * A `{ label }` for a child's `.state.aria=`, the same object while the label
 * holds, so a patch pass hands the child no new value. The caller keeps the
 * object it was handed and passes it back.
 * @param {object|null} cached - The object this returned last time, or null.
 * @param {string} label - The accessible name.
 * @returns {{label: string}} The cached object, or a new one for a new label.
 */
export function stableAria(cached, label) {
	if (cached?.label === label) {
		return cached;
	}
	return {
		label,
	};
}
/**
 * Points an ARIA relationship at an element, not an id string. An IDREF cannot
 * cross a shadow boundary, so a relationship between parts in different roots
 * (an input and a listbox) rides the element reflection property instead.
 * @param {Element} host - The element carrying the relationship.
 * @param {string} property - The reflection property, e.g. ariaControlsElements.
 * @param {Element|Element[]|null} target - What it points at; null clears it.
 * @returns {boolean} True when the property existed and was assigned.
 */
export function linkAriaElement(host, property, target) {
	if (!host || !(property in host)) {
		return false;
	}
	host[property] = target;
	return true;
}
