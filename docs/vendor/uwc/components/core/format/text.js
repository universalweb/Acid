/*
	DESCRIPTION: Display text read from loose host values. A component that
	paints a record the host hands it reads every text field through these,
	so a missing, non-string, or blank field hides its spot without a second
	guard. Dates stay with time/locale.js and numbers with number.js.
	── USAGE ────────────────────────────────────────────────────────────
	  textOf(null) → ''
	  blank('  ') → true
	  ['Laptop', '', 'macOS'].filter(isFilled) → ['Laptop', 'macOS']
	  firstLine('Title\nBody') → Title
	  lastSegment('/Users/ada/projects/uwc') → uwc
	  lastSegment('memory://record/p2xq7vbm') → p2xq7vbm
	  truncateText('Network node', 7) → Network…
	  fillText('Moved {0} to {1}.', 'Pump', 'Done') → Moved Pump to Done.
	  mergeWords(CARD_WORDS, { editCard: 'Modifier' }) → CARD_WORDS with editCard replaced
─────────────────────────────────────────────────────────────────────
*/
import { isPlainObject, isString } from '../utilities.js';
/* A numbered slot in a message: {0}, {1}, … */
const TEXT_SLOT = /\{(\d+)\}/g;
/**
 * A string, or '' for every other value.
 * @param {*} value - Candidate text.
 * @returns {string} The string, or ''.
 */
export function textOf(value) {
	return isString(value) ? value : '';
}
/**
 * Missing text, or text that is only whitespace.
 * @param {*} value - Candidate text.
 * @returns {boolean} True when there is nothing to show.
 */
export function blank(value) {
	return textOf(value).trim() === '';
}
/**
 * Text with something to show: the inverse of blank, for a filter.
 * @param {*} value - Candidate text.
 * @returns {boolean} True when the text has a character that is not whitespace.
 */
export function isFilled(value) {
	return blank(value) === false;
}
/**
 * The first line of a body. A missing body is ''.
 * @param {*} value - Body text.
 * @returns {string} Text before the first line break.
 */
export function firstLine(value) {
	const text = textOf(value);
	const breakAt = text.indexOf('\n');
	if (breakAt === -1) {
		return text;
	}
	return text.slice(0, breakAt);
}
/**
 * The last segment of a path or a URI: a folder or file name, or the id at
 * the end of a record link. Either slash splits.
 * @param {*} value - A POSIX or Windows path, or a URI.
 * @returns {string} The last segment, or '' when there is none.
 */
export function lastSegment(value) {
	return textOf(value).split(/[\\/]/).filter(Boolean)
		.at(-1) ?? '';
}
/**
 * Text cut to a character budget: its first maxLength characters and an
 * ellipsis, or the whole text when it fits. Text a box cuts at its own width
 * takes the .truncate class instead; this is for a fixed budget, such as a
 * preview, an SVG label or a payload field.
 * @param {*} value - Text to cut.
 * @param {number} maxLength - Most characters of the text kept before the ellipsis.
 * @returns {string} The text, or its first maxLength characters and an ellipsis.
 */
export function truncateText(value, maxLength) {
	const text = textOf(value);
	if (text.length <= maxLength) {
		return text;
	}
	return `${text.slice(0, Math.max(0, maxLength))}…`;
}
/**
 * The value a numbered slot takes, or the slot as written when no value was
 * passed for it.
 * @param {Array<*>} values - Slot values, in slot order.
 * @param {string} slot - The slot as written, such as {1}.
 * @param {string} position - Its number.
 * @returns {string} Text for the slot.
 */
function slotText(values, slot, position) {
	const index = Number(position);
	if (index < values.length) {
		return String(values[index]);
	}
	return slot;
}
/**
 * A message with its numbered slots filled: {0} takes the first value, {1}
 * the next, and a slot written twice is filled twice. Every slot is filled
 * in one pass, so a value that itself holds a slot, such as a card named
 * Fix {1}, is never filled again.
 * @param {*} template - Message text. A missing message is ''.
 * @param {...*} values - Slot values, in slot order.
 * @returns {string} The filled message.
 */
export function fillText(template, ...values) {
	return String(template ?? '').replace(TEXT_SLOT, (slot, position) => {
		return slotText(values, slot, position);
	});
}
/**
 * The words a component paints: its defaults, with each string override for
 * a key the defaults hold. A key the defaults do not hold, and a value that
 * is not a string, are ignored, so one flat map can serve a family of
 * components. With nothing to override, the defaults object itself comes
 * back, so a component that reads its words on every render allocates
 * nothing.
 * @param {object} defaults - The component's default words, frozen.
 * @param {object} [strings] - A host's overrides by key.
 * @returns {object} The words to paint.
 */
export function mergeWords(defaults, strings) {
	if (!isPlainObject(strings)) {
		return defaults;
	}
	let merged = defaults;
	for (const key in strings) {
		if (Object.hasOwn(strings, key) && overridesWord(defaults, key, strings[key])) {
			if (merged === defaults) {
				merged = {
					...defaults,
				};
			}
			merged[key] = strings[key];
		}
	}
	return merged;
}
/**
 * Whether `word` replaces the default word under `key`.
 * @param {object} defaults - Default words.
 * @param {string} key - Word key.
 * @param {*} word - The host's word.
 * @returns {boolean} True for a string that differs from a default the map holds.
 */
function overridesWord(defaults, key, word) {
	return isString(word) && Object.hasOwn(defaults, key) && word !== defaults[key];
}
