/**
 * <i0-component name="input" tag="ui-input" version="1.5.0">
 *
 * NAME: input
 * TAG: ui-input
 * VERSION: 1.5.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-input — a styled text field over a native <input>. value,
 * placeholder, type, name and the native constraints (maxlength,
 * minlength, pattern, autocomplete, inputmode) pass through, alongside
 * tone, size, disabled and readonly. icon and trailicon draw inside the
 * shell. aria is the screen-reader object on the native input. invalid
 * stays on the component. A date reports '' for text that is not a real
 * day, as the native date input does.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-input
 *   .state.type=${'email'}
 *   .state.placeholder=${'you@example.com'}
 *   .state.autocomplete=${'username'}
 *   .state.value=${this.state.email}
 *   @input:input=${this.handleEmail}></ui-input>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // input:input detail.data is value.
 * static state = {
 *   email: '',
 * };
 * handleEmail(domEvent) {
 *   this.state.email = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * input:input { value:string }
 * input:change { value:string }
 * input:focus
 * input:blur
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { composeAria, FormControl, isIsoDay } from 'uwc';
import { isSlotFilled, slotHolds } from 'uwc/core/dom/slots.js';
import { isTextFieldType } from 'uwc/core/forms/implicitSubmission.js';
const NATIVE_FLAGS = [
	'valueMissing',
	'typeMismatch',
	'patternMismatch',
	'tooLong',
	'tooShort',
	'rangeUnderflow',
	'rangeOverflow',
	'stepMismatch',
	'badInput',
];
const INPUT_OWNED_ARIA = ['invalid'];
const PLACEHOLDER_CASES = new Set([
	'upper',
	'first',
	'lower',
	'none',
]);
/*
 * These types take no dir. A date or a range is not words. Password is here
 * because its direction would show which script the hidden value starts with.
 */
const NO_DIR_TYPE = new Set([
	'number',
	'range',
	'checkbox',
	'radio',
	'color',
	'date',
	'time',
	'file',
	'hidden',
	'password',
]);
export class UIInput extends FormControl {
	static url = import.meta.url;
	static styles = {
		input: './index.css',
		slottedFace: './slotted-face.css',
	};
	/*
	 * `spellcheck` rides the reactive HOST-attribute channel (`this.attrs.spellcheck`,
	 * set as `<ui-input spellcheck="false">`), not state — the key shadows
	 * HTMLElement.prototype.spellcheck, so a state key would invite a bare
	 * `.spellcheck=` binding that silently sets the native DOM prop. Declared a
	 * STRING (enumerated `"true"`/`"false"`), NOT a boolean: boolean attrs are
	 * presence-only (add/remove, like `disabled`) — which would make the intended
	 * `spellcheck="false"` read as "present → on", the inverse of intent.
	 */
	static attrs = {
		spellcheck: 'true',
	};
	static state = {
		placeholder: '',
		// Native <input type>. Name is the HTML attr; eslint bans `type` as a
		// JS identifier because it shadows the global — keep the attr name.
		/* eslint-disable-next-line no-restricted-syntax -- native input type attr */
		type: 'text',
		readonly: false,
		tone: 'default',
		size: 'md',
		autocomplete: '',
		inputmode: '',
		maxlength: 0,
		minlength: 0,
		pattern: '',
		// Native constraint attrs (number / date / file).
		accept: '',
		min: '',
		max: '',
		step: '',
		multiple: false,
		/* Author screen-reader attributes. invalid stays on the component. */
		aria: {},
		// Invalid chrome (aria-invalid); also forces tone=error when true.
		invalid: false,
		// Hover hint. `tooltip`, never `title` — `title` is a native HTMLElement property
		// that a `.title=` binding would hijack before it reached state (the button footgun).
		tooltip: '',
		// ::placeholder text-transform. Enumerated dim → data-placeholder-case.
		placeholderCase: 'upper',
		/* Leading glyph. Empty builds none. The field is named by its label. */
		icon: '',
		/* Trailing glyph. The same key ui-button uses. Empty builds none. */
		trailicon: '',
		/*
		 * Event feature prefix (tag minus `ui-`). Presets override so
		 * date-input/time-input emit `date-input:change` / `time-input:change`
		 * without forking handleInput. Default keeps `input:input`.
		 */
		feature: 'input',
	};
	/*
	 * True while this shadow owns the face. A light `<input slot="input">`
	 * is the credential field, so the shadow input must not sit beside it.
	 */
	ownFace = true;
	/* Slot assignment is not state. slotchange copies it here. */
	leadingFilled = false;
	trailingFilled = false;
	/* A ui-input-addon pads itself, so the shell drops its own padding on a side that holds one. */
	leadingAddon = false;
	trailingAddon = false;
	/* The model value the light input was last brought in line with. null is not yet. */
	slottedShown = null;
	eventName(action) {
		return `${this.state.feature || 'input'}:${action}`;
	}
	placeholderCaseToken() {
		if (PLACEHOLDER_CASES.has(this.state.placeholderCase)) {
			return this.state.placeholderCase;
		}
		return 'upper';
	}
	/**
	 * A positive limit, or '' when the constraint is unset.
	 * Zero is unset: a native maxlength of 0 rejects every character.
	 * @param {number|string} value - The state limit.
	 * @returns {string} The attribute value.
	 */
	countAttr(value) {
		const count = Number(value);
		if (Number.isFinite(count) && count > 0) {
			return String(count);
		}
		return '';
	}
	/**
	 * The native input. A slotted light input wins, otherwise the shadow face.
	 * The bubble focuses it.
	 * @returns {HTMLInputElement|null} The field.
	 */
	validityAnchor() {
		return this.slottedField() ?? this.refs.input ?? null;
	}
	/**
	 * The light input is the form control. Publishing the host as well
	 * would submit a second value under the same name.
	 * @returns {boolean} False while a slotted input is the face.
	 */
	isFormControl() {
		if (this.slottedField()) {
			return false;
		}
		return super.isFormControl();
	}
	/**
	 * A text-like type is a text field of the form, as the native input of
	 * that type is. A slotted light input is the field itself, and the
	 * browser counts it.
	 * @returns {boolean} True while the shadow field takes text.
	 */
	blocksImplicitSubmission() {
		return this.isFormControl() === true && isTextFieldType(this.state.type || 'text');
	}
	/**
	 * A date is one real ISO day or '', as the native date input reports. Every other type returns the model.
	 * @returns {*} The model.
	 */
	readValue() {
		const held = super.readValue();
		if (this.state.type === 'date' && (isIsoDay(held) !== true || held.length !== 10)) {
			return '';
		}
		return held;
	}
	/**
	 * Number and range read as a number. Date reads as a date. Every other type has neither.
	 * @returns {string} 'number', 'date', or ''.
	 */
	valueKind() {
		switch (this.state.type) {
			case 'number': {
				return 'number';
			}
			case 'range': {
				return 'number';
			}
			case 'date': {
				return 'date';
			}
			default: {
				return '';
			}
		}
	}
	/**
	 * The model lands before the native input does.
	 * A focused field already holds the keystroke, so leave it.
	 * @param {HTMLInputElement} field - The native input.
	 * @returns {void}
	 */
	alignNative(field) {
		const shown = this.state.value == null ? '' : String(this.state.value);
		if (field.value === shown || this.fieldFocused(field)) {
			return;
		}
		field.value = shown;
	}
	/**
	 * Bring the light input in line with the model, once for each value the
	 * model takes. A password manager can fill a light input without an
	 * input event. A value that differs while the model has said nothing
	 * new is that fill, and it is left alone: the form reads the input.
	 * @param {HTMLInputElement} field - The slotted input.
	 * @returns {void}
	 */
	alignSlotted(field) {
		const shown = this.state.value == null ? '' : String(this.state.value);
		if (shown === this.slottedShown) {
			return;
		}
		this.alignNative(field);
		if (field.value === shown) {
			this.slottedShown = shown;
		}
	}
	/**
	 * Bring whichever input is the face in line with the model.
	 * @param {HTMLInputElement} field - The slotted input or the shadow one.
	 * @returns {void}
	 */
	alignField(field) {
		if (field === this.slottedField()) {
			this.alignSlotted(field);
			return;
		}
		this.alignNative(field);
	}
	/**
	 * The caret's root is the shadow root, the document, or an outer
	 * shadow that contains this light input. The document is the wrong
	 * question once a preview nests the host.
	 * @param {HTMLInputElement} field - The native input.
	 * @returns {boolean} True while that field holds the caret.
	 */
	fieldFocused(field) {
		return field.getRootNode()?.activeElement === field;
	}
	/**
	 * Mirror the native input's constraint flags and message.
	 * @returns {{flags: object, message: string}|null} The report, or null when valid.
	 */
	validityFlags() {
		const field = this.validityAnchor();
		if (!field || !field.validity) {
			return super.validityFlags();
		}
		this.alignField(field);
		const native = field.validity;
		const flags = {};
		const count = NATIVE_FLAGS.length;
		let found = false;
		for (let index = 0; index < count; index += 1) {
			const flag = NATIVE_FLAGS[index];
			if (native[flag] === true) {
				flags[flag] = true;
				found = true;
			}
		}
		if (found !== true) {
			return null;
		}
		return {
			flags,
			message: field.validationMessage || '',
		};
	}
	onConnect() {
		super.onConnect();
		this.on('input', this.handleSlottedEvent);
		this.on('change', this.handleSlottedEvent);
		this.observe([
			'value',
			'disabled',
			'readonly',
			'invalid',
			'aria',
			'formDisabled',
			'placeholderCase',
		], this.syncSlottedFace);
	}
	onRendered() {
		this.syncFormControl();
		this.syncSlottedFace();
		this.syncAdornmentFill();
	}
	/**
	 * Move focus to the native input, slotted or in the shadow face.
	 * @param {FocusOptions} [options] - Native focus options, such as preventScroll.
	 * @returns {void}
	 */
	focus(options) {
		this.validityAnchor()?.focus(options);
	}
	blur() {
		this.validityAnchor()?.blur();
	}
	select() {
		this.validityAnchor()?.select();
	}
	/**
	 * The first assigned input, including one forwarded through a nested slot.
	 * @param {HTMLSlotElement|null} slot - The input slot.
	 * @returns {HTMLInputElement|null} The assigned light input.
	 */
	fieldFromSlot(slot) {
		const assigned = slot?.assignedElements({
			flatten: true,
		}) ?? [];
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			const node = assigned[index];
			if (node.localName === 'input') {
				return node;
			}
		}
		return null;
	}
	/**
	 * The light input assigned to this face.
	 * @returns {HTMLInputElement|null} The slotted face, or null.
	 */
	slottedField() {
		return this.fieldFromSlot(this.refs.input_slot);
	}
	/**
	 * Drop the shadow face once a light input is assigned.
	 * @param {Event} domEvent - slotchange.
	 * @returns {void}
	 */
	onInputSlot(domEvent) {
		const field = this.fieldFromSlot(domEvent?.target);
		const brought = field != null;
		/* Another input, or none: whatever is assigned now has not been brought in line. */
		this.slottedShown = null;
		if (brought) {
			/* The light input submits itself, so the host leaves the form through the one sync. */
			this.syncFormControl();
		}
		if (brought === (this.ownFace === false)) {
			this.syncSlottedFace();
			return;
		}
		this.ownFace = !brought;
		this.invalidateRender();
	}
	/**
	 * The shadow face takes its type from the template binding.
	 * A light face is not in that template. data-type is mirrored
	 * from field.type by syncSlottedFace, so this does not write it.
	 * @param {string} kind - The native type to show.
	 * @returns {void}
	 */
	setSlottedType(kind) {
		const field = this.slottedField();
		if (!field || !kind) {
			return;
		}
		if (field.type !== kind) {
			field.type = kind;
		}
		this.syncSlottedFace();
	}
	/**
	 * Author type, name, id, autocomplete and required stay put.
	 * The shell still owns the screen-reader name and the blocked flags.
	 * @returns {void}
	 */
	syncSlottedFace() {
		const field = this.slottedField();
		if (!field) {
			return;
		}
		const blocked = this.controlDisabled() === true;
		if (field.disabled !== blocked) {
			field.disabled = blocked;
		}
		const frozen = this.state.readonly === true;
		if (field.readOnly !== frozen) {
			field.readOnly = frozen;
		}
		const kind = field.type || '';
		if (field.getAttribute('data-type') !== kind) {
			field.setAttribute('data-type', kind);
		}
		const placeholderCase = this.placeholderCaseToken();
		if (field.getAttribute('data-placeholder-case') !== placeholderCase) {
			field.setAttribute('data-placeholder-case', placeholderCase);
		}
		this.writeSlottedAria(field);
		this.alignSlotted(field);
	}
	/**
	 * Write the screen-reader map onto the light input.
	 * @param {HTMLInputElement} field - The slotted input.
	 * @returns {void}
	 */
	writeSlottedAria(field) {
		const aria = this.inputAria();
		const previous = this.slottedAriaKeys;
		const nextKeys = [];
		const keys = Object.keys(aria);
		const count = keys.length;
		for (let index = 0; index < count; index += 1) {
			const suffix = keys[index];
			const written = aria[suffix];
			if (written == null || written === '') {
				continue;
			}
			const attributeName = `aria-${suffix}`;
			nextKeys.push(attributeName);
			if (field.getAttribute(attributeName) !== String(written)) {
				field.setAttribute(attributeName, String(written));
			}
		}
		if (previous) {
			const staleCount = previous.length;
			for (let index = 0; index < staleCount; index += 1) {
				const attributeName = previous[index];
				if (!nextKeys.includes(attributeName)) {
					field.removeAttribute(attributeName);
				}
			}
		}
		this.slottedAriaKeys = nextKeys;
	}
	/**
	 * The light input belongs to the author. Its event must reach the form.
	 * The namespaced event still fires for the shell.
	 * @param {Event} domEvent - input or change from the slotted field.
	 * @returns {void}
	 */
	handleSlottedEvent(domEvent) {
		const field = this.slottedField();
		if (!field || domEvent.target !== field) {
			return;
		}
		const action = domEvent.type === 'change' ? 'change' : 'input';
		const value = field.value;
		if (this.state.value !== value) {
			this.state.value = value;
		}
		this.emit(this.eventName(action), {
			value,
		});
		this.syncFormControl();
	}
	handleInput(domEvent) {
		// Absorb the native event: `input`/`change` are composed:true, so they leak out
		// of this shadow and reach consumers ALONGSIDE our namespaced re-emit.
		// stopPropagation (NOT stopImmediate) blocks only bubbling; the same-element
		// `$value` @bind still fires, so state.value tracks.
		domEvent.stopPropagation();
		this.emit(this.eventName('input'), {
			value: domEvent.target.value,
		});
		this.syncFormControl();
	}
	handleChange(domEvent) {
		domEvent.stopPropagation();
		this.emit(this.eventName('change'), {
			value: domEvent.target.value,
		});
		this.syncFormControl();
	}
	/*
	 * Enter in a text-like field submits the form, as on a native field. A
	 * wrapper's form is found through its host.
	 */
	handleFieldKeydown(domEvent) {
		if (isTextFieldType(this.state.type || 'text')) {
			this.submitOnEnter(domEvent);
		}
	}
	handleFocus() {
		this.emit(this.eventName('focus'), {});
	}
	handleBlur() {
		this.emit(this.eventName('blur'), {});
	}
	/**
	 * The glyph uses the field size when that size is sm or lg.
	 * @returns {string} The icon size token.
	 */
	fieldIconSize() {
		if (this.state.size === 'sm' || this.state.size === 'lg') {
			return this.state.size;
		}
		return 'md';
	}
	/* One literal caches one element, so these two are not merged. */
	/**
	 * The leading glyph. Nothing is built while icon is empty.
	 * @returns {Node|string} The icon, or nothing.
	 */
	leadingGlyph() {
		if (this.state.icon === '') {
			return '';
		}
		return this.htmlElement`
			<ui-icon aria-hidden="true" .state.name=${this.state.icon} .state.size=${this.fieldIconSize()}></ui-icon>
		`;
	}
	/**
	 * The trailing glyph. Nothing is built while trailicon is empty.
	 * @returns {Node|string} The icon, or nothing.
	 */
	trailingGlyph() {
		if (this.state.trailicon === '') {
			return '';
		}
		return this.htmlElement`
			<ui-icon aria-hidden="true" .state.name=${this.state.trailicon} .state.size=${this.fieldIconSize()}></ui-icon>
		`;
	}
	/**
	 * Show a side cell only while it holds a glyph or an assigned node.
	 * An empty cell is still a flex item, and the shell gap would open
	 * beside the text. A side that holds a ui-input-addon, forwarded
	 * through a wrapper's slot included, flags the shell, which drops its
	 * padding there so the addon meets the rim.
	 * @returns {void}
	 */
	syncAdornmentFill() {
		const leading = isSlotFilled(this.refs.leading_slot);
		const trailing = isSlotFilled(this.refs.trailing_slot);
		const leadingAddon = slotHolds(this.refs.leading_slot, 'ui-input-addon');
		const trailingAddon = slotHolds(this.refs.trailing_slot, 'ui-input-addon');
		if (leading === this.leadingFilled && trailing === this.trailingFilled &&
			leadingAddon === this.leadingAddon && trailingAddon === this.trailingAddon) {
			return;
		}
		this.leadingFilled = leading;
		this.trailingFilled = trailing;
		this.leadingAddon = leadingAddon;
		this.trailingAddon = trailingAddon;
		this.invalidateRender();
	}
	handleAdornmentSlot() {
		this.syncAdornmentFill();
	}
	renderTone() {
		if (this.state.invalid) {
			return 'error';
		}
		return this.state.tone;
	}
	/**
	 * Screen-reader attributes for the native input. invalid stays owned.
	 * @returns {object} Normalized aria suffix map.
	 */
	inputAria() {
		return composeAria({
			invalid: this.state.invalid ? 'true' : 'false',
		}, this.state.aria, INPUT_OWNED_ARIA);
	}
	/*
	 * The leading and trailing cells stay hidden attributes (keep:slot): each
	 * holds the slot whose slotchange raises leadingFilled or trailingFilled,
	 * which its condition reads, so an absent cell could never return.
	 */
	render() {
		this.html`
			<div
				class="field-shell"
				data-direction="row"
				data-align="center"
				data-gap="sm"
				data-tone=${this.renderTone}
				data-size=${this.state.size}
				?data-disabled=${this.controlDisabled}
				?data-readonly=${this.state.readonly}
				?data-invalid=${this.state.invalid}
				?data-leading-addon=${this.leadingAddon}
				?data-trailing-addon=${this.trailingAddon}>
				<span class="field-leading" #leading ?hidden=${this.state.icon === '' && this.leadingFilled !== true}>
					${this.leadingGlyph}
					<slot name="leading" #leading_slot @slotchange=${this.handleAdornmentSlot}></slot>
				</span>
				<slot name="input" #input_slot @slotchange=${this.onInputSlot}></slot>
				${this.nativeFace()}
				<span class="field-trailing" #trailing ?hidden=${this.state.trailicon === '' && this.trailingFilled !== true}>
					${this.trailingGlyph}
					<slot name="trailing" #trailing_slot @slotchange=${this.handleAdornmentSlot}></slot>
				</span>
			</div>
		`;
	}
	/*
	 * auto follows the first strong letter. null drops the attribute for a
	 * type in NO_DIR_TYPE.
	 */
	fieldDir() {
		if (NO_DIR_TYPE.has(this.state.type)) {
			return null;
		}
		return 'auto';
	}
	/**
	 * The shadow face. Absent while a slotted input is assigned.
	 * @returns {Node|string} The input, or nothing.
	 */
	nativeFace() {
		if (this.ownFace === false) {
			return '';
		}
		return this.htmlElement`
			<input #input
				dir=${this.fieldDir}
				class="field-control"
				data-type=${this.state.type}
				data-placeholder-case=${this.placeholderCaseToken}
				type=${this.state.type}
				name=${this.state.name}
				placeholder=${this.state.placeholder}
				autocomplete=${this.state.autocomplete}
				inputmode=${this.state.inputmode}
				accept=${this.state.accept}
				min=${this.state.min}
				max=${this.state.max}
				step=${this.state.step}
				minlength=${this.countAttr(this.state.minlength)}
				maxlength=${this.countAttr(this.state.maxlength)}
				pattern=${this.state.pattern}
				tooltip=${this.state.tooltip}
				$value="value"
				?multiple=${this.state.multiple}
				?required=${this.state.required}
				?disabled=${this.controlDisabled}
				?readonly=${this.state.readonly}
				aria=${this.inputAria()}
				spellcheck=${this.attrs.spellcheck}
				@input=${this.handleInput}
				@change=${this.handleChange}
				@keydown=${this.handleFieldKeydown}
				@focus=${this.handleFocus}
				@blur=${this.handleBlur}>
		`;
	}
}
customElements.define('ui-input', UIInput);
