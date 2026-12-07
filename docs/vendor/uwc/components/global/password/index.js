/**
 * <i0-component name="password" tag="ui-password" version="1.4.0">
 *
 * NAME: password
 * TAG: ui-password
 * VERSION: 1.4.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Password field composing ui-input. A reveal toggle (a ui-icon-button
 * named Show password or Hide password, both renamable), and an
 * optional strength meter (ui-progress-bar) and feedback panel.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-password .state.toggleMask=${true} .state.feedback=${true}
 *     @password:change=${this.onSecret}></ui-password>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIPassword } from './index.js';
 *   const host = new UIPassword({ toggleMask: true, feedback: true });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * password:input { value:string, strength:string }
 * password:change { value:string, strength:string }
 * password:reveal { revealed }
 * password:strength { level:string, value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import 'uwc/input/index.js';
import 'uwc/progress-bar/index.js';
import { componentHTML, composeAria, FormControl } from 'uwc';
import { hasValue, isArray, isTrue } from 'uwc/core/utilities.js';
const DEFAULT_MEDIUM = '^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})';
const DEFAULT_STRONG = '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})';
const STRENGTH_FILL = {
	prompt: 0,
	weak: 33,
	medium: 66,
	strong: 100,
};
const STRENGTH_TONE = {
	prompt: 'neutral',
	weak: 'danger',
	medium: 'warning',
	strong: 'success',
};
function testPattern(source, value) {
	if (!hasValue(source) || source === '') {
		return false;
	}
	try {
		return new RegExp(source).test(value);
	} catch {
		return false;
	}
}
export class UIPassword extends FormControl {
	static url = import.meta.url;
	static styles = {
		password: './index.css',
		slottedFace: '../input/slotted-face.css',
	};
	static state = {
		placeholder: '',
		/* The placeholder's case, as ui-input takes it. Empty keeps none: a password placeholder keeps its own case. */
		placeholderCase: '',
		/* Signup passes new-password. Login keeps the default. */
		autocomplete: 'current-password',
		/*
		 * Text constraints, forwarded to the inner field.
		 * A length of zero is unset.
		 */
		minlength: 0,
		maxlength: 0,
		pattern: '',
		inputmode: '',
		readonly: false,
		/* The field's leading icon. Empty draws none. */
		icon: '',
		/* The field's screen-reader object. A ui-field around the password writes its label here. */
		aria: {},
		size: 'md',
		invalid: false,
		toggleMask: true,
		revealed: false,
		/* The eye's name while the password is masked, and while it is shown. */
		showLabel: 'Show password',
		hideLabel: 'Hide password',
		feedback: true,
		promptLabel: 'Enter a password',
		weakLabel: 'Weak',
		mediumLabel: 'Medium',
		strongLabel: 'Strong',
		mediumRegex: DEFAULT_MEDIUM,
		strongRegex: DEFAULT_STRONG,
		rules: [],
		meterState: {
			value: 0,
			min: 0,
			max: 100,
			tone: 'neutral',
			size: 'sm',
			showValue: false,
			animated: false,
			label: 'Password strength',
		},
	};
	lastStrength = 'prompt';
	pendingCaret = null;
	caretTimer = null;
	get strengthLevel() {
		const value = this.state.value;
		if (!hasValue(value) || value === '') {
			return 'prompt';
		}
		if (testPattern(this.state.strongRegex, value)) {
			return 'strong';
		}
		if (testPattern(this.state.mediumRegex, value)) {
			return 'medium';
		}
		return 'weak';
	}
	get strengthText() {
		const level = this.strengthLevel;
		if (level === 'strong') {
			return this.state.strongLabel;
		}
		if (level === 'medium') {
			return this.state.mediumLabel;
		}
		if (level === 'weak') {
			return this.state.weakLabel;
		}
		return this.state.promptLabel;
	}
	/*
	 * The eye's name says what a press does, so it carries no pressed state:
	 * a reader would hear Hide password, pressed.
	 */
	get revealLabel() {
		if (isTrue(this.state.revealed)) {
			return this.state.hideLabel;
		}
		return this.state.showLabel;
	}
	get placeholderCaseToken() {
		return this.state.placeholderCase || 'none';
	}
	get revealIcon() {
		if (isTrue(this.state.revealed)) {
			return 'eye-off';
		}
		return 'eye';
	}
	get inputKind() {
		if (isTrue(this.state.revealed)) {
			return 'text';
		}
		return 'password';
	}
	get hideToggle() {
		return !isTrue(this.state.toggleMask);
	}
	/* The feedback stays a hidden attribute (keep:live): it is the aria-live polite region, which has to be in the tree before its text appears. */
	get hideFeedback() {
		return !isTrue(this.state.feedback);
	}
	get hideRules() {
		return !isArray(this.state.rules) || this.state.rules.length === 0;
	}
	onConnect() {
		super.onConnect();
		this.observe([
			'value',
			'mediumRegex',
			'strongRegex',
		], this.syncMeter);
		this.observe([
			'revealed',
			'feedback',
		], this.syncHost);
		this.syncMeter();
		this.syncHost();
	}
	onRendered() {
		this.syncHost();
	}
	syncHost() {
		this.toggleAttribute('data-revealed', isTrue(this.state.revealed));
		this.toggleAttribute('data-feedback', isTrue(this.state.feedback));
		const face = this.nestedControl();
		if (!face) {
			return;
		}
		face.setSlottedType(this.inputKind);
	}
	syncMeter() {
		const level = this.strengthLevel;
		const meter = this.state.meterState;
		const fill = STRENGTH_FILL[level] ?? 0;
		const tone = STRENGTH_TONE[level] || 'neutral';
		if (meter.value !== fill) {
			meter.value = fill;
		}
		if (meter.tone !== tone) {
			meter.tone = tone;
		}
		this.syncHost();
		if (level === this.lastStrength) {
			return;
		}
		this.lastStrength = level;
		this.emit('password:strength', {
			level,
			value: this.state.value,
		});
	}
	payload() {
		return {
			value: this.state.value,
			strength: this.strengthLevel,
		};
	}
	handleInput(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value ?? '';
		if (value === this.state.value) {
			return;
		}
		this.state.value = value;
		this.emit('password:input', this.payload());
	}
	handleChange(domEvent) {
		domEvent.stopPropagation();
		const value = domEvent.detail?.data?.value ?? '';
		if (value === this.state.value) {
			return;
		}
		this.state.value = value;
		this.emit('password:change', this.payload());
	}
	/**
	 * The inner ui-input. It shows the password, carries its type, and its
	 * report is this control's validity.
	 * @returns {FormControl|null} The field, or null before the first render.
	 */
	nestedControl() {
		return this.refs.field ?? null;
	}
	nativeInput() {
		const face = this.nestedControl();
		if (face && typeof face.validityAnchor === 'function') {
			return face.validityAnchor();
		}
		return null;
	}
	/**
	 * A light input slotted through is the form control. Publishing the
	 * wrapper as well would put a second control in its form.
	 * @returns {boolean} False while a slotted input is the face.
	 */
	isFormControl() {
		if (this.nestedControl()?.slottedField()) {
			return false;
		}
		return super.isFormControl();
	}
	/**
	 * Put the mask back at once, for a form about to send or save the
	 * password. The observer on revealed would do it a microtask later,
	 * which is after a save that runs in the same task.
	 * @returns {void}
	 */
	mask() {
		if (!isTrue(this.state.revealed)) {
			return;
		}
		this.setRevealed(false);
		this.syncHost();
	}
	/**
	 * The screen-reader map for the inner field. Read while rendering and
	 * built anew each time, so a later write to one key (a ui-field's
	 * label) reaches the field.
	 * @returns {object} The author's map.
	 */
	fieldAria() {
		return composeAria(null, this.state.aria);
	}
	setRevealed(next) {
		const revealed = next === true;
		if (revealed === isTrue(this.state.revealed)) {
			return;
		}
		const native = this.nativeInput();
		this.pendingCaret = {
			start: native?.selectionStart ?? null,
			end: native?.selectionEnd ?? null,
		};
		this.state.revealed = revealed;
		this.emit('password:reveal', {
			revealed,
		});
		(this.caretTimer ??= this.createTimeout(this.restoreCaret, 0)).run();
	}
	restoreCaret(component) {
		const host = component || this;
		const native = host.nativeInput();
		const caret = host.pendingCaret;
		if (!native || !caret || caret.start == null) {
			return;
		}
		native.setSelectionRange(caret.start, caret.end);
	}
	handleReveal() {
		if (this.controlDisabled() || this.hideToggle) {
			return;
		}
		this.setRevealed(!isTrue(this.state.revealed));
	}
	rulePassed(item) {
		if (!item) {
			return false;
		}
		return testPattern(item.pattern, this.state.value);
	}
	/*
	 * The eye is the field's trailing slot content, in the DOM only with
	 * toggleMask. A press writes revealed, never toggleMask, so the pressed
	 * button is not the one that leaves.
	 */
	togglePart() {
		if (this.hideToggle) {
			return '';
		}
		return this.htmlElement`<ui-icon-button
			slot="trailing"
			class="password-toggle"
			.state.icon=${this.revealIcon}
			.state.size=${'xs'}
			.state.iconSize=${'sm'}
			.state.tone=${'muted'}
			.state.tooltip=${this.revealLabel}
			.state.disabled=${this.controlDisabled}
			@icon-button:click=${this.handleReveal}></ui-icon-button>`;
	}
	// The checklist is in the DOM only while the field has rules. The feedback panel around it stays, since it is the live region.
	rulesPart() {
		if (this.hideRules) {
			return '';
		}
		return this.htmlElement`<ul class="password-rules" data-direction="column" data-gap="xs">
			${this.list('rules', this.ruleRow)}
		</ul>`;
	}
	render() {
		this.html`
			<div class="password" data-direction="column" data-gap="sm">
				<ui-input #field
					.state.type=${this.inputKind}
					.state.icon=${this.state.icon}
					.state.aria=${this.fieldAria()}
					.state.value=${this.state.value}
					.state.name=${this.state.name}
					.state.placeholder=${this.state.placeholder}
					.state.size=${this.state.size}
					.state.disabled=${this.controlDisabled}
					.state.required=${this.state.required}
					.state.invalid=${this.state.invalid}
					.state.autocomplete=${this.state.autocomplete}
					.state.minlength=${this.state.minlength}
					.state.maxlength=${this.state.maxlength}
					.state.pattern=${this.state.pattern}
					.state.inputmode=${this.state.inputmode}
					.state.readonly=${this.state.readonly}
					.state.placeholderCase=${this.placeholderCaseToken}
					@input:input=${this.handleInput}
					@input:change=${this.handleChange}>
					<slot name="input" slot="input"></slot>
					${this.togglePart}
				</ui-input>
				<div
					class="password-feedback"
					?hidden=${this.hideFeedback}
					aria-live="polite">
					<p class="password-strength-label">${this.strengthText}</p>
					<ui-progress-bar .state=${this.state.meterState}></ui-progress-bar>
					${this.rulesPart}
				</div>
			</div>
		`;
	}
	ruleRow(item) {
		const passed = this.rulePassed(item) ? 'true' : 'false';
		return componentHTML`<li class="password-rule" data-passed=${passed}>${item.label}</li>`;
	}
}
customElements.define('ui-password', UIPassword);
