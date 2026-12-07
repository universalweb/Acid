/**
 * <i0-component name="pin-input" tag="ui-pin-input" version="1.1.2">
 *
 * NAME: pin-input
 * TAG: ui-pin-input
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-pin-input — A PIN or one-time code entry with one box per
 * character, that moves on as you type and fills from a paste. It has N
 * single-character boxes with backspace-to-previous, arrow nav,
 * SMS-autofill distribution, a filter for digits, letters or both, and
 * masking. Use case: wallet unlock / one-time codes.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-pin-input
 *   .state.length=${this.state.length}
 *   .state.type=${'numeric'}
 *   .state.value=${this.state.code}
 *   @pin-input:input=${this.handleCode}
 *   @pin-input:complete=${this.handleComplete}></ui-pin-input>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // pin-input:input detail.data is value.
 * // pin-input:complete detail.data is value. It fires when every box is filled and autosubmit is on.
 * static state = {
 *   length: 6,
 *   code: '',
 *   done: false,
 * };
 * handleCode(domEvent) {
 *   this.state.code = domEvent.detail.data.value;
 * }
 * handleComplete() {
 *   this.state.done = true;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * pin-input:input { value:string }
 * pin-input:complete { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { componentHTML, FormControl } from 'uwc';
import { fillText, mergeWords } from 'uwc/core/format/text.js';
import { characterSetTest } from 'uwc/core/utilities.js';
/* The words a box is named by. {0} is its place, from 1. A host replaces any of them through words. */
const PIN_WORDS = Object.freeze({
	digit: 'Digit {0}',
	letter: 'Letter {0}',
	character: 'Character {0}',
});
/* The word that names a box of each type. Every other type names a character. */
const BOX_WORDS = new Map([
	['numeric', 'digit'],
	['alphabetic', 'letter'],
]);
export class UIPinInput extends FormControl {
	static url = import.meta.url;
	static styles = {
		pin: './index.css',
	};
	static defaultWords = PIN_WORDS;
	static state = {
		length: 6,
		// numeric (digits), alphabetic (letters), alphanumeric (both) or text (any character).
		/* eslint-disable-next-line no-restricted-syntax -- public state key */
		type: 'numeric',
		// none keeps each letter as typed. upper and lower change it in the value.
		letterCase: 'none',
		masked: false,
		// Emit pin-input:complete when every box is filled.
		autosubmit: true,
		// The host's words over PIN_WORDS, one key at a time.
		words: {},
		// Structural keys only — never holds digit values (uncontrolled inputs).
		boxes: [],
	};
	onConnect() {
		super.onConnect();
		this.syncBoxes();
		// Async so the list remount lands before reflectValue re-pushes digits.
		this.observeAsync('length', this.handleLengthChange);
		this.observe([
			'masked',
			'type',
			'letterCase',
			'words',
			'disabled',
			'formDisabled',
		], this.syncBoxAttrs);
	}
	/**
	 * The first box. The bubble focuses it.
	 * @returns {HTMLInputElement|null} The field.
	 */
	validityAnchor() {
		return this.boxAt(0);
	}
	/* Rebuild the keyed box list when length changes (structure only). */
	syncBoxes() {
		const count = Math.max(0, Number(this.state.length) || 0);
		const prev = this.state.boxes;
		if (prev.length === count) {
			return;
		}
		const next = [];
		for (let index = 0; index < count; index += 1) {
			next.push({
				id: index,
			});
		}
		this.state.boxes = next;
	}
	handleLengthChange() {
		this.syncBoxes();
		// After the list remounts empty inputs, re-push any controlled value.
		this.reflectValue(this.state.value);
	}
	/* Mid-session masked/type/letterCase/words/disabled — patch live inputs; do not rebuild. */
	syncBoxAttrs() {
		const count = this.state.boxes.length;
		const inputType = this.state.masked ? 'password' : 'text';
		const inputMode = this.boxInputMode();
		const capitalize = this.boxCapitalize();
		const word = this.boxWord();
		const disabled = this.controlDisabled();
		for (let index = 0; index < count; index += 1) {
			const box = this.boxAt(index);
			if (!box) {
				continue;
			}
			box.type = inputType;
			box.inputMode = inputMode;
			box.setAttribute('autocapitalize', capitalize);
			box.setAttribute('aria-label', fillText(word, index + 1));
			box.disabled = disabled;
		}
	}
	/* The keyboard a box asks for: numbers for numeric, letters for every other type. */
	boxInputMode() {
		return this.state.type === 'numeric' ? 'numeric' : 'text';
	}
	/* upper asks the keyboard for capitals. Any other case leaves its shift alone. */
	boxCapitalize() {
		return this.state.letterCase === 'upper' ? 'characters' : 'off';
	}
	/* The word every box is named by, for what the boxes take. {0} is the box's place. */
	boxWord() {
		const words = mergeWords(this.constructor.defaultWords, this.state.words);
		return words[BOX_WORDS.get(this.state.type) ?? 'character'];
	}
	/**
	 * The characters of a text that the boxes take, in order, in the case the
	 * value keeps. Typing, a paste and autofill all pass through it.
	 * @param {string} text - Characters that landed in a box or on the row.
	 * @returns {string} The characters kept.
	 */
	acceptedCharacters(text) {
		const characterTest = characterSetTest(this.state.type);
		const source = String(text ?? '');
		const count = source.length;
		let kept = '';
		for (let index = 0; index < count; index += 1) {
			const character = source.charAt(index);
			if (!characterTest || characterTest.test(character)) {
				kept += character;
			}
		}
		switch (this.state.letterCase) {
			case 'upper': {
				return kept.toUpperCase();
			}
			case 'lower': {
				return kept.toLowerCase();
			}
			default: {
				return kept;
			}
		}
	}
	boxAt(index) {
		return this.refs.boxes?.querySelector(`input[data-index="${index}"]`);
	}
	readBoxes() {
		const count = this.state.length;
		let out = '';
		for (let index = 0; index < count; index += 1) {
			out += this.boxAt(index)?.value ?? '';
		}
		return out;
	}
	// Read the boxes → publish to state.value (echo-guarded by reflectValue) + notify.
	syncValue() {
		const value = this.readBoxes();
		this.state.value = value;
		this.emit('pin-input:input', {
			value,
		});
		if (value.length === this.state.length && this.state.autosubmit) {
			this.emit('pin-input:complete', {
				value,
			});
		}
	}
	// External / programmatic value → boxes (the state→box direction, for `$value` /
	// `.value=` sets). State observers fire ASYNC, so an echo from our own typing can
	// arrive a tick late carrying a STALE intermediate value; don't let it fight the
	// user — while a box is focused, typing owns the boxes (box→state) and we never
	// write back. EXCEPTION: an empty value is a RESET (the wallet failed-attempt path:
	// validate → wrong → `state.value=''` while the last box still has focus); clearing
	// is always safe, and a typing-origin '' echo no-ops on the readBoxes() check below.
	reflectValue(next) {
		const value = String(next ?? '');
		if (value !== '' && this.refs.boxes?.contains(this.shadowRoot.activeElement)) {
			return;
		}
		if (value === this.readBoxes()) {
			return;
		}
		const count = this.state.length;
		for (let index = 0; index < count; index += 1) {
			const box = this.boxAt(index);
			if (box) {
				box.value = value[index] ?? '';
			}
		}
	}
	// Empty every box and return focus to the first — the discoverable reset for a
	// failed PIN attempt. (`state.value=''` also clears via reflectValue, but without
	// the refocus a consumer almost always wants.)
	clear() {
		const count = this.state.length;
		for (let index = 0; index < count; index += 1) {
			const box = this.boxAt(index);
			if (box) {
				box.value = '';
			}
		}
		this.syncValue();
		this.boxAt(0)?.focus();
	}
	onMount() {
		super.onMount();
		// Boxes exist now; immediate push of any caller-supplied value into them.
		this.observe('value', this.reflectValue, {
			immediate: true,
		});
		this.syncBoxAttrs();
	}
	/*
	 * A key the boxes do not take never lands, so the character a box holds
	 * stays. Focus selects that character, and a refused key would replace it
	 * before the filter emptied the box. A paste and autofill are filtered when
	 * they land.
	 */
	handleBeforeInput(domEvent) {
		if (domEvent.inputType !== 'insertText' || !domEvent.data) {
			return;
		}
		if (this.acceptedCharacters(domEvent.data) === '') {
			domEvent.preventDefault();
		}
	}
	handleInput(domEvent) {
		const box = domEvent.target;
		const index = Number(box.dataset.index);
		const chars = this.acceptedCharacters(box.value);
		if (chars.length > 1) {
			// Several chars landed in one box (SMS one-time-code autofill, or a paste
			// the browser routed as input) → spread across the boxes from here.
			box.value = '';
			this.distribute(chars, index);
			return;
		}
		box.value = chars;
		this.syncValue();
		if (chars && index < this.state.length - 1) {
			this.boxAt(index + 1)?.focus();
		}
	}
	handleKey(domEvent) {
		const box = domEvent.target;
		const index = Number(box.dataset.index);
		const last = this.state.length - 1;
		switch (domEvent.key) {
			case 'Backspace': {
				domEvent.preventDefault();
				if (box.value) {
					// Clear the current box; focus stays so a second Backspace steps back.
					box.value = '';
				} else if (index > 0) {
					const previous = this.boxAt(index - 1);
					if (previous) {
						previous.value = '';
						previous.focus();
					}
				}
				this.syncValue();
				break;
			}
			case 'ArrowLeft':
				domEvent.preventDefault();
				if (index > 0) {
					this.boxAt(index - 1)?.focus();
				}
				break;
			case 'ArrowRight':
				domEvent.preventDefault();
				if (index < last) {
					this.boxAt(index + 1)?.focus();
				}
				break;
			case 'Home':
				domEvent.preventDefault();
				this.boxAt(0)?.focus();
				break;
			case 'End':
				domEvent.preventDefault();
				this.boxAt(last)?.focus();
				break;
			default:
				break;
		}
	}
	handlePaste(domEvent) {
		domEvent.preventDefault();
		const text = domEvent.clipboardData?.getData('text') ?? '';
		this.distribute(text, Number(domEvent.target.dataset.index) || 0);
	}
	// Spread a multi-char string across the boxes from `start`, then focus the box
	// after the last filled one (or the final box). Shared by paste + autofill.
	distribute(text, start) {
		const chars = this.acceptedCharacters(text);
		const count = this.state.length;
		let index = start;
		for (let charIndex = 0; charIndex < chars.length && index < count; charIndex += 1) {
			const box = this.boxAt(index);
			if (box) {
				box.value = chars[charIndex];
			}
			index += 1;
		}
		this.syncValue();
		this.boxAt(Math.min(index, count - 1))?.focus();
	}
	selectBoxText(domEvent) {
		// Select the box content so the next keystroke OVERWRITES — without this a
		// maxlength=1 filled box silently swallows the keypress (no input event).
		// A click runs it too: a click on a box that has focus drops the selection.
		domEvent.target.select?.();
	}
	/*
	 * The boxes sit in a form of their own, so Chrome never pairs a masked box
	 * with the page's other inputs as a login. That form sends nothing; the host
	 * publishes the value through FormControl.
	 */
	handleFormSubmit(domEvent) {
		domEvent.preventDefault();
	}
	/* Light html row — never interpolates value (uncontrolled). Attrs seed once;
	   masked/type/letterCase/words/disabled updates use syncBoxAttrs. A code
	   reads left to right, so the box's direction is fixed and never follows
	   the value. A code is not a word, so the keyboard neither corrects nor
	   spell-checks it. */
	boxRow(item) {
		return componentHTML`<input class="pin-box" dir="ltr" data-index=${item.id} type=${this.state.masked ? 'password' : 'text'} inputmode=${this.boxInputMode()} autocapitalize=${this.boxCapitalize()} autocorrect="off" spellcheck="false" maxlength="1" aria-label=${fillText(this.boxWord(), item.id + 1)} autocomplete=${item.id === 0 ? 'one-time-code' : 'off'} ?disabled=${this.controlDisabled()}>`;
	}
	boxKey(item) {
		return item.id;
	}
	render() {
		this.html`
			<form class="pin-form" novalidate @submit=${this.handleFormSubmit}>
				<div #boxes class="pin-row" data-direction="row" data-wrap data-align="center" data-gap="sm" role="group"
					@beforeinput=${this.handleBeforeInput} @input=${this.handleInput} @keydown=${this.handleKey}
					@paste=${this.handlePaste} @focusin=${this.selectBoxText} @click=${this.selectBoxText}>
					${this.list('boxes', this.boxRow, this.boxKey)}
				</div>
			</form>
		`;
	}
}
customElements.define('ui-pin-input', UIPinInput);
