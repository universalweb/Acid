/**
 * <i0-component name="textarea" tag="ui-textarea" version="1.3.0">
 *
 * NAME: textarea
 * TAG: ui-textarea
 * VERSION: 1.3.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-textarea — A multi-line text field, styled like the single-line
 * input. It shares the shell language of ui-input (tone / size /
 * disabled / readonly / invalid). Emits textarea:input and
 * textarea:change with { value }. aria names the native textarea, so a
 * ui-field around it names it with the field label.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-field .state.label=${'Notes'}>
 *     <ui-textarea .state.rows=${3}></ui-textarea>
 *   </ui-field>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UITextarea } from './index.js';
 *   const host = new UITextarea();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { composeAria, FormControl } from 'uwc';
const TEXTAREA_OWNED_ARIA = ['invalid'];
export class UITextarea extends FormControl {
	static url = import.meta.url;
	static styles = {
		textarea: './index.css',
	};
	static attrs = {
		spellcheck: 'true',
	};
	static state = {
		placeholder: '',
		readonly: false,
		invalid: false,
		tone: 'default',
		size: 'md',
		rows: 4,
		maxlength: 0,
		minlength: 0,
		// Hover hint — never native title.
		tooltip: '',
		// Auto-grow with content when true.
		autoResize: false,
		/*
		 * Screen-reader attributes for the native textarea, as on ui-input.
		 * ui-field writes its label here. invalid stays owned.
		 */
		aria: {},
	};
	/**
	 * Screen-reader attributes for the native textarea.
	 * @returns {object} Normalized aria suffix map.
	 */
	textareaAria() {
		return composeAria({
			invalid: this.state.invalid ? 'true' : 'false',
		}, this.state.aria, TEXTAREA_OWNED_ARIA);
	}
	/**
	 * Null and undefined are an empty field.
	 * @param {*} next - The next value.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.value = String(next ?? '');
	}
	/**
	 * The native textarea. The bubble focuses it.
	 * @returns {HTMLTextAreaElement|null} The field.
	 */
	validityAnchor() {
		return this.refs.input ?? null;
	}
	focus() {
		this.refs.input?.focus();
	}
	blur() {
		this.refs.input?.blur();
	}
	handleInput(domEvent) {
		domEvent.stopPropagation();
		this.state.value = domEvent.target.value;
		if (this.state.autoResize) {
			this.fitHeight();
		}
		this.emit('textarea:input', {
			value: this.state.value,
		});
	}
	handleChange(domEvent) {
		domEvent.stopPropagation();
		this.emit('textarea:change', {
			value: domEvent.target.value,
		});
	}
	fitHeight() {
		const field = this.refs.input;
		if (!field) {
			return;
		}
		field.style.blockSize = 'auto';
		field.style.blockSize = `${field.scrollHeight}px`;
	}
	onConnect() {
		super.onConnect();
		this.observe('value', this.handleValueChange);
	}
	/*
	 * A value set from code (a sent draft being emptied) changes the height
	 * too. The fit waits a turn, so the field already holds the new words.
	 */
	handleValueChange() {
		if (this.state.autoResize) {
			this.setTimeout(this.fitLater, 0);
		}
	}
	fitLater(component) {
		component.fitHeight();
	}
	onRendered() {
		if (this.state.autoResize) {
			this.fitHeight();
		}
	}
	renderTone() {
		if (this.state.invalid) {
			return 'error';
		}
		return this.state.tone;
	}
	render() {
		this.html`
			<div class="textarea-shell" data-tone=${this.renderTone} data-size=${this.state.size}
				?data-disabled=${this.controlDisabled}
				?data-readonly=${this.state.readonly}
				?data-invalid=${this.state.invalid}>
				<textarea #input class="textarea-control" dir="auto"
					name=${this.state.name}
					placeholder=${this.state.placeholder}
					rows=${this.state.rows}
					tooltip=${this.state.tooltip}
					$value="value"
					?required=${this.state.required}
					?disabled=${this.controlDisabled}
					?readonly=${this.state.readonly}
					aria=${this.textareaAria()}
					spellcheck=${this.attrs.spellcheck}
					@input=${this.handleInput}
					@change=${this.handleChange}></textarea>
			</div>
		`;
	}
}
customElements.define('ui-textarea', UITextarea);
