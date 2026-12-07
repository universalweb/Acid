/*
	DOM-free mask buffer. The loops follow the mask buffer: a slot is 9, a, or *,
	any other character is a literal, and ? starts the optional tail.
	A rejected insert restores the buffer, so a bad character never deletes a selection.
*/
import { characterSetTest } from 'uwc/core/utilities.js';
const SLOT_PATTERN = {
	9: characterSetTest('numeric'),
	a: characterSetTest('alphabetic'),
	'*': characterSetTest('alphanumeric'),
};
function isSlotToken(character) {
	return Object.hasOwn(SLOT_PATTERN, character);
}
export class MaskBuffer {
	/**
	 * True when every slot is a digit. Literals and ? do not count.
	 * An empty mask has no slots.
	 * @param {string} mask - Pattern.
	 * @returns {boolean} Whether the mask is digits only.
	 */
	static numeric(mask) {
		const source = mask ? String(mask) : '';
		const count = source.length;
		let slots = 0;
		for (let index = 0; index < count; index += 1) {
			const character = source.charAt(index);
			if (character === '?') {
				continue;
			}
			if (character === '9') {
				slots += 1;
				continue;
			}
			if (isSlotToken(character)) {
				return false;
			}
		}
		return slots > 0;
	}
	/**
	 * Build the slot tests and the placeholder buffer.
	 * @param {string} mask - Pattern.
	 * @param {string} slotChar - Placeholder. A longer string maps by position.
	 */
	constructor(mask, slotChar) {
		this.slotChar = slotChar ?? '_';
		this.tests = [];
		this.buffer = [];
		this.size = 0;
		this.partialPosition = 0;
		this.firstSlot = null;
		this.lastRequiredSlot = undefined;
		this.defaultBuffer = '';
		this.shown = '';
		this.build(mask);
	}
	/**
	 * Placeholder at one buffer or mask index.
	 * Past the end of a multi-character slotChar, the first character repeats.
	 * @param {number} position - Index.
	 * @returns {string} One character.
	 */
	placeholderAt(position) {
		if (position < this.slotChar.length) {
			return this.slotChar.charAt(position);
		}
		return this.slotChar.charAt(0);
	}
	/**
	 * Next slot after `position`, or `size` when none remain.
	 * @param {number} position - Index before the search.
	 * @returns {number} Slot index.
	 */
	seekNext(position) {
		let next = position + 1;
		while (next < this.size && !this.tests[next]) {
			next += 1;
		}
		return next;
	}
	/**
	 * Previous slot before `position`, or -1 when none remain.
	 * @param {number} position - Index after the search start.
	 * @returns {number} Slot index.
	 */
	seekPrev(position) {
		let next = position - 1;
		while (next >= 0 && !this.tests[next]) {
			next -= 1;
		}
		return next;
	}
	/**
	 * Visible text. An all-placeholder buffer is empty.
	 * A committed optional tail is the trimmed string, not the leftover placeholders.
	 * @returns {string} Field text.
	 */
	text() {
		return this.shown;
	}
	/**
	 * Required slots are filled.
	 * @returns {boolean} Whether the required part is complete.
	 */
	isComplete() {
		for (let index = this.firstSlot; index <= this.lastRequiredSlot; index += 1) {
			if (this.tests[index] && this.buffer[index] === this.placeholderAt(index)) {
				return false;
			}
		}
		return true;
	}
	/**
	 * Slot characters only.
	 * @returns {string} Raw value.
	 */
	unmasked() {
		const chars = [];
		const count = this.buffer.length;
		for (let index = 0; index < count; index += 1) {
			const character = this.buffer[index];
			if (this.tests[index] && character !== this.placeholderAt(index)) {
				chars.push(character);
			}
		}
		return chars.join('');
	}
	/**
	 * Insert text at a selection. Nothing accepted restores the previous buffer.
	 * @param {string} text - Characters to try, in order.
	 * @param {number} begin - Selection start.
	 * @param {number} end - Selection end.
	 * @returns {{ accepted: boolean, caret: number }} Caret after the last accepted character.
	 */
	insert(text, begin, end) {
		const snapshot = this.buffer.slice();
		const shownSnapshot = this.shown;
		let cursor = begin;
		if (end > begin) {
			this.clearBuffer(begin, end);
			this.shiftLeft(begin, end - 1);
			cursor = begin;
		}
		let accepted = false;
		let caret = cursor;
		const source = text ?? '';
		const charCount = source.length;
		for (let index = 0; index < charCount; index += 1) {
			const position = this.seekNext(cursor - 1);
			if (position >= this.size) {
				continue;
			}
			const character = source.charAt(index);
			const slotTest = this.tests[position];
			if (slotTest && slotTest.test(character)) {
				this.shiftRight(position);
				this.buffer[position] = character;
				cursor = this.seekNext(position);
				caret = cursor;
				accepted = true;
			}
		}
		if (accepted !== true) {
			this.buffer = snapshot;
			this.shown = shownSnapshot;
			return {
				accepted: false,
				caret: begin,
			};
		}
		this.syncShown();
		return {
			accepted: true,
			caret,
		};
	}
	/**
	 * Delete a range. A collapsed caret deletes one slot backward or forward.
	 * A begin that falls before the first slot changes nothing.
	 * @param {number} begin - Selection start.
	 * @param {number} end - Selection end.
	 * @param {boolean} forward - True for Delete, false for Backspace.
	 * @returns {number} Caret after the delete.
	 */
	remove(begin, end, forward) {
		let start = begin;
		let rangeEnd = end;
		if (rangeEnd === start) {
			if (forward === true) {
				start = this.seekNext(start - 1);
				rangeEnd = this.seekNext(start);
			} else if (forward === false) {
				start = this.seekPrev(start);
			} else {
				return begin;
			}
		}
		if (start < 0) {
			return begin;
		}
		this.clearBuffer(start, rangeEnd);
		this.shiftLeft(start, rangeEnd - 1);
		this.syncShown();
		const floor = this.firstSlot === null ? 0 : this.firstSlot;
		return Math.max(floor, start);
	}
	/**
	 * Read text into the buffer, skipping characters that do not match.
	 * @param {string} text - Raw or already masked text.
	 * @returns {number} Caret at the first unfilled slot.
	 */
	fill(text) {
		return this.check(text ?? '', true, false);
	}
	/**
	 * Caret fill would place, without keeping the rewrite.
	 * Focus only moves the caret; the field text stays as it is.
	 * @param {string} text - Current field text.
	 * @returns {number} Caret index.
	 */
	peekCaret(text) {
		const snapshot = this.buffer.slice();
		const shown = this.shown;
		const caret = this.fill(text);
		this.buffer = snapshot;
		this.shown = shown;
		return caret;
	}
	/**
	 * Blur rule. Incomplete plus autoClear, or an empty buffer, clears.
	 * A finished required part drops an unfilled optional tail.
	 * @param {boolean} autoClear - Clear an incomplete value.
	 * @returns {string} Text to show.
	 */
	commit(autoClear) {
		this.check(this.shown, false, autoClear === true);
		return this.shown;
	}
	build(mask) {
		const source = mask ? String(mask) : '';
		const count = source.length;
		this.tests = [];
		this.size = count;
		this.partialPosition = count;
		this.firstSlot = null;
		this.lastRequiredSlot = undefined;
		for (let index = 0; index < count; index += 1) {
			const character = source.charAt(index);
			if (character === '?') {
				this.size -= 1;
				this.partialPosition = index;
				continue;
			}
			if (isSlotToken(character)) {
				this.tests.push(SLOT_PATTERN[character]);
				if (this.firstSlot === null) {
					this.firstSlot = this.tests.length - 1;
				}
				if (index < this.partialPosition) {
					this.lastRequiredSlot = this.tests.length - 1;
				}
				continue;
			}
			this.tests.push(null);
		}
		this.buffer = [];
		for (let index = 0; index < count; index += 1) {
			const character = source.charAt(index);
			if (character === '?') {
				continue;
			}
			if (isSlotToken(character)) {
				this.buffer.push(this.placeholderAt(index));
				continue;
			}
			this.buffer.push(character);
		}
		this.defaultBuffer = this.buffer.join('');
		this.shown = '';
	}
	clearBuffer(start, end) {
		const limit = end < this.size ? end : this.size;
		for (let index = start; index < limit; index += 1) {
			if (index >= 0 && this.tests[index]) {
				this.buffer[index] = this.placeholderAt(index);
			}
		}
	}
	shiftLeft(begin, end) {
		if (begin < 0) {
			return;
		}
		let next = this.seekNext(end);
		for (let index = begin; index < this.size; index += 1) {
			if (!this.tests[index]) {
				continue;
			}
			if (next < this.size && this.tests[index].test(this.buffer[next])) {
				this.buffer[index] = this.buffer[next];
				this.buffer[next] = this.placeholderAt(next);
			} else {
				break;
			}
			next = this.seekNext(next);
		}
	}
	shiftRight(position) {
		let carried = this.placeholderAt(position);
		for (let index = position; index < this.size; index += 1) {
			if (!this.tests[index]) {
				continue;
			}
			const next = this.seekNext(index);
			const displaced = this.buffer[index];
			this.buffer[index] = carried;
			if (next < this.size && this.tests[next].test(displaced)) {
				carried = displaced;
				continue;
			}
			break;
		}
	}
	syncShown() {
		const joined = this.buffer.join('');
		this.shown = joined === this.defaultBuffer ? '' : joined;
	}
	check(source, allow, autoClear) {
		const text = source ?? '';
		const characterCount = text.length;
		let lastMatch = -1;
		let index = 0;
		let readIndex = 0;
		for (; index < this.size; index += 1) {
			if (this.tests[index]) {
				this.buffer[index] = this.placeholderAt(index);
				while (readIndex < characterCount) {
					const character = text.charAt(readIndex);
					readIndex += 1;
					if (this.tests[index].test(character)) {
						this.buffer[index] = character;
						lastMatch = index;
						break;
					}
				}
				if (readIndex >= characterCount && this.buffer[index] === this.placeholderAt(index)) {
					this.clearBuffer(index + 1, this.size);
					break;
				}
				continue;
			}
			if (this.buffer[index] === text.charAt(readIndex)) {
				readIndex += 1;
			}
			if (index < this.partialPosition) {
				lastMatch = index;
			}
		}
		const caret = this.partialPosition ? index : this.firstSlot;
		if (allow === true) {
			this.syncShown();
			return caret;
		}
		if (lastMatch + 1 < this.partialPosition) {
			if (autoClear === true || this.buffer.join('') === this.defaultBuffer) {
				this.clearBuffer(0, this.size);
				this.shown = '';
				return caret;
			}
			this.syncShown();
			return caret;
		}
		this.shown = this.buffer.join('').substring(0, lastMatch + 1);
		return caret;
	}
}
