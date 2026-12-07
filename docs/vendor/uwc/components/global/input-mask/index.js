/**
 * <i0-component name="input-mask" tag="ui-input-mask" version="1.1.0">
 *
 * NAME: input-mask
 * TAG: ui-input-mask
 * VERSION: 1.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Pattern mask over ui-input. mask is required. 9 is a digit, a is a
 * letter, * is alphanumeric, and any other character is a literal. ?
 * marks the rest optional and is not a slot. The field rejects a
 * character that does not fit, and an empty mask accepts nothing.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-input-mask .state.mask=${'999-99-9999'} .state.slotChar=${'_'}
 *     @input-mask:complete=${this.onDone}></ui-input-mask>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIInputMask } from './index.js';
 *   const host = new UIInputMask({ mask: '(999) 999-9999' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * input-mask:input { value:string, unmaskedValue:string }
 * input-mask:change { value:string, unmaskedValue:string }
 * input-mask:complete { value:string, unmaskedValue:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/input/index.js';
import { FormControl } from 'uwc';
import { isTrue } from 'uwc/core/utilities.js';
import { MaskBuffer } from './maskBuffer.js';
function editKind(inputType) {
	if (
		inputType === 'insertText' ||
		inputType === 'insertReplacementText' ||
		inputType === 'insertFromPaste' ||
		inputType === 'insertFromDrop' ||
		inputType === 'insertFromYank'
	) {
		return 'insert';
	}
	if (inputType === 'deleteByCut' || inputType === 'deleteByDrag' || inputType === 'deleteContent') {
		return 'range';
	}
	const token = inputType ? String(inputType) : '';
	if (token.startsWith('delete') && token.endsWith('Backward')) {
		return 'backward';
	}
	if (token.startsWith('delete') && token.endsWith('Forward')) {
		return 'forward';
	}
	return '';
}
export class UIInputMask extends FormControl {
	static url = import.meta.url;
	static styles = {
		inputMask: './index.css',
	};
	static state = {
		mask: '',
		slotChar: '_',
		autoClear: true,
		placeholder: '',
		size: 'md',
		invalid: false,
		readonly: false,
		/*
		 * Text constraints, forwarded to the inner field.
		 * A length of zero is unset.
		 */
		minlength: 0,
		maxlength: 0,
		pattern: '',
		autocomplete: '',
		/* An author keyboard hint. Empty lets the mask pick: digits for a numeric mask. */
		inputmode: '',
	};
	maskBuffer = null;
	completed = false;
	focusValue = '';
	focusRawValue = '';
	composing = false;
	focusTimer = null;
	get unmaskedValue() {
		return this.maskBuffer ? this.maskBuffer.unmasked() : '';
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'mask',
			'slotChar',
		], this.rebuildMask);
		this.observe('value', this.handleValueWrite);
		this.rebuildMask();
	}
	/**
	 * The keyboard hint for the field. An author inputmode wins; otherwise a numeric mask asks for digits.
	 * @returns {string} The inputmode token.
	 */
	inputMode() {
		if (this.state.inputmode) {
			return this.state.inputmode;
		}
		if (MaskBuffer.numeric(this.state.mask)) {
			return 'numeric';
		}
		return 'text';
	}
	payload() {
		return {
			value: this.state.value,
			unmaskedValue: this.unmaskedValue,
		};
	}
	/**
	 * The inner ui-input, whose report is this control's validity.
	 * @returns {FormControl|null} The field, or null before the first render.
	 */
	nestedControl() {
		return this.refs.field ?? null;
	}
	nativeInput() {
		return this.nestedControl()?.refs?.input ?? null;
	}
	fieldFocused(native) {
		return native?.getRootNode()?.activeElement === native;
	}
	slotCharValue() {
		const slotChar = this.state.slotChar;
		if (!slotChar) {
			return '_';
		}
		return String(slotChar);
	}
	rebuildMask() {
		this.maskBuffer = new MaskBuffer(this.state.mask, this.slotCharValue());
		this.applyProgrammatic(this.state.value);
	}
	/*
	 * Compare the live state value, not the observe argument. A late callback
	 * from an older keystroke must not overwrite the buffer the field already shows.
	 */
	handleValueWrite() {
		if (!this.maskBuffer || this.state.value === this.maskBuffer.text()) {
			return;
		}
		this.applyProgrammatic(this.state.value);
	}
	applyProgrammatic(value) {
		this.maskBuffer.fill(value ?? '');
		let shown = this.maskBuffer.text();
		if (this.fieldFocused(this.nativeInput()) !== true) {
			shown = this.maskBuffer.commit(isTrue(this.state.autoClear));
		}
		this.writeShown(shown, null, true);
	}
	writeShown(shown, caret, silent) {
		const native = this.nativeInput();
		const previous = this.state.value;
		const changed = shown !== previous;
		if (native) {
			native.value = shown;
		}
		if (caret !== null && caret !== undefined && native && this.fieldFocused(native)) {
			native.setSelectionRange(caret, caret);
		}
		if (changed) {
			this.state.value = shown;
		}
		if (silent === true) {
			this.completed = this.maskBuffer.isComplete();
			this.recordFocusValues();
			return;
		}
		if (changed) {
			this.emit('input-mask:input', this.payload());
		}
		this.emitComplete();
	}
	emitComplete() {
		const complete = this.maskBuffer.isComplete();
		if (complete && this.completed !== true) {
			this.completed = true;
			this.emit('input-mask:complete', this.payload());
			return;
		}
		if (complete !== true) {
			this.completed = false;
		}
	}
	handleBeforeInput(domEvent) {
		if (isTrue(this.state.readonly) || this.controlDisabled()) {
			return;
		}
		if (domEvent.isComposing === true || domEvent.inputType === 'insertCompositionText') {
			return;
		}
		const native = this.nativeInput();
		if (!native || !this.maskBuffer) {
			return;
		}
		const begin = native.selectionStart ?? 0;
		const end = native.selectionEnd ?? begin;
		const kind = editKind(domEvent.inputType);
		switch (kind) {
			case 'insert': {
				const text = domEvent.data ?? domEvent.dataTransfer?.getData('text/plain') ?? '';
				if (text === '') {
					return;
				}
				const result = this.maskBuffer.insert(text, begin, end);
				domEvent.preventDefault();
				if (result.accepted === true) {
					this.writeShown(this.maskBuffer.text(), result.caret, false);
				}
				break;
			}
			case 'backward': {
				const caret = this.maskBuffer.remove(begin, end, false);
				domEvent.preventDefault();
				this.writeShown(this.maskBuffer.text(), caret, false);
				break;
			}
			case 'forward': {
				const caret = this.maskBuffer.remove(begin, end, true);
				domEvent.preventDefault();
				this.writeShown(this.maskBuffer.text(), caret, false);
				break;
			}
			case 'range': {
				const caret = this.maskBuffer.remove(begin, end);
				domEvent.preventDefault();
				this.writeShown(this.maskBuffer.text(), caret, false);
				break;
			}
			default: {
				break;
			}
		}
	}
	handleCompositionStart() {
		this.composing = true;
	}
	handleCompositionEnd() {
		this.composing = false;
		this.refillFromField();
	}
	handleFieldInput() {
		if (this.composing === true) {
			return;
		}
		const native = this.nativeInput();
		const value = native?.value ?? '';
		if (value === this.state.value) {
			return;
		}
		this.refillFromField();
	}
	refillFromField() {
		const native = this.nativeInput();
		if (!this.maskBuffer) {
			return;
		}
		const caret = this.maskBuffer.fill(native?.value ?? '');
		this.writeShown(this.maskBuffer.text(), caret, false);
	}
	/*
	 * Focus and a silent write share this baseline.
	 * Blur compares the masked text. Escape compares the raw slots.
	 */
	recordFocusValues() {
		this.focusValue = this.state.value;
		this.focusRawValue = this.unmaskedValue;
	}
	handleFocus() {
		this.recordFocusValues();
		if (isTrue(this.state.readonly)) {
			return;
		}
		if (this.state.value === '') {
			return;
		}
		(this.focusTimer ??= this.createTimeout(this.placeFocusCaret, 0)).run();
	}
	placeFocusCaret(component) {
		const host = component || this;
		const native = host.nativeInput();
		if (!native || host.fieldFocused(native) !== true || !host.maskBuffer) {
			return;
		}
		const caret = host.maskBuffer.peekCaret(host.state.value);
		const end = caret ?? 0;
		if (end === host.maskBuffer.size) {
			native.setSelectionRange(0, end);
			return;
		}
		native.setSelectionRange(end, end);
	}
	handleBlur() {
		if (!this.maskBuffer) {
			return;
		}
		const shown = this.maskBuffer.commit(isTrue(this.state.autoClear));
		if (shown !== this.state.value) {
			this.writeShown(shown, null, false);
		}
		if (this.state.value !== this.focusValue) {
			this.emit('input-mask:change', this.payload());
		}
	}
	handleKeyDown(domEvent) {
		if (domEvent.key !== 'Escape' || domEvent.isComposing === true || domEvent.repeat === true) {
			return;
		}
		if (!this.maskBuffer || this.unmaskedValue === this.focusRawValue) {
			return;
		}
		const caret = this.maskBuffer.fill(this.focusValue);
		this.writeShown(this.maskBuffer.text(), null, false);
		const native = this.nativeInput();
		if (native && this.fieldFocused(native)) {
			native.setSelectionRange(0, caret ?? 0);
		}
		domEvent.preventDefault();
	}
	render() {
		this.html`
			<ui-input #field
				spellcheck="false"
				.state.value=${this.state.value}
				.state.name=${this.state.name}
				.state.placeholder=${this.state.placeholder}
				.state.size=${this.state.size}
				.state.disabled=${this.controlDisabled}
				.state.required=${this.state.required}
				.state.invalid=${this.state.invalid}
				.state.readonly=${this.state.readonly}
				.state.minlength=${this.state.minlength}
				.state.maxlength=${this.state.maxlength}
				.state.pattern=${this.state.pattern}
				.state.autocomplete=${this.state.autocomplete}
				.state.inputmode=${this.inputMode}
				.state.placeholderCase=${'none'}
				@beforeinput=${this.handleBeforeInput}
				@compositionstart=${this.handleCompositionStart}
				@compositionend=${this.handleCompositionEnd}
				@input:input=${this.handleFieldInput}
				@input:focus=${this.handleFocus}
				@input:blur=${this.handleBlur}
				@keydown=${this.handleKeyDown}></ui-input>
		`;
	}
}
customElements.define('ui-input-mask', UIInputMask);
