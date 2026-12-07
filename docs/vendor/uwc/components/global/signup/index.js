/**
 * <i0-component name="signup" tag="ui-signup" version="1.5.2">
 *
 * NAME: signup
 * TAG: ui-signup
 * VERSION: 1.5.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-signup — a light-DOM email, password and confirm form. Both
 * password fields use autocomplete new-password. A mismatch sets a
 * custom validity on the confirm input, and reportValidity blocks with
 * that message. passwordMinLength sets the shortest new password,
 * toggleMask puts an eye in both password fields, and the words, the
 * glyphs and the submit take ui-login's options. variant metro floats
 * each field as a tile, and neon as a part cut at two corners with its
 * rim lit in its hue. Password saving matches ui-login.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-signup
 *   .state.submitLabel=${'Create account'}
 *   @signup:submit=${this.handleSignup}></ui-signup>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // signup:submit detail.data is username, password.
 * // signUp is the app's own method.
 * handleSignup(domEvent) {
 *   this.signUp(domEvent.detail.data);
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/field/index.js';
import 'uwc/input/index.js';
import 'uwc/password/index.js';
import { CREDENTIAL_WORDS, CredentialForm } from 'uwc/core/forms/credentialForm.js';
/* The shared words, and the confirm field's: its label, placeholder and hint, and the mismatch message. */
export const SIGNUP_WORDS = Object.freeze({
	...CREDENTIAL_WORDS,
	confirmLabel: 'Confirm password',
	confirmPlaceholder: '',
	confirmHint: '',
	mismatch: 'Passwords do not match',
});
export class UISignup extends CredentialForm {
	static url = import.meta.url;
	static submitEvent = 'signup:submit';
	static defaultWords = SIGNUP_WORDS;
	static state = {
		submitLabel: 'Create account',
		confirmPassword: '',
		// The confirm field's leading glyph. Empty draws none.
		confirmIcon: 'lock-keyhole',
		// The fewest characters the new password may have. 0 sets no floor.
		passwordMinLength: 0,
	};
	onConnect() {
		super.onConnect();
		/*
		 * The state bus delivers this on a microtask, before the next
		 * submit and before the next frame. handleSubmit syncs as well:
		 * a value written before #confirm exists has no observer yet.
		 */
		this.observe([
			'password',
			'confirmPassword',
		], this.syncCredentialValidity);
	}
	/*
	 * Quiet while the confirmation is still empty. Native required
	 * blocks a blank confirmation. A mismatch is a custom validity.
	 */
	confirmError() {
		if (!this.state.confirmPassword) {
			return '';
		}
		if (this.state.confirmPassword === this.state.password) {
			return '';
		}
		return this.words().mismatch;
	}
	confirmInvalid() {
		return this.confirmError() !== '';
	}
	confirmLabel() {
		return this.words().confirmLabel;
	}
	confirmPlaceholder() {
		return this.words().confirmPlaceholder;
	}
	confirmHint() {
		return this.words().confirmHint;
	}
	confirmHue() {
		return this.fieldHue(2);
	}
	// The native floor on the new password, so reportValidity blocks a shorter one. 0 sets none.
	passwordMinLengthAttr() {
		const floor = Math.floor(Number(this.state.passwordMinLength) || 0);
		return floor > 0 ? String(floor) : undefined;
	}
	/*
	 * The confirm field lights from the match itself: the custom validity is
	 * written by an observer that can run after this read.
	 */
	confirmLit() {
		return this.confirmError() === '' ? this.litFor(this.state.confirmPassword) : undefined;
	}
	syncCredentialValidity() {
		const field = this.refs.confirm;
		if (!field) {
			return;
		}
		field.setCustomValidity(this.confirmError());
	}
	handleConfirmPassword(domEvent) {
		this.state.confirmPassword = domEvent.detail?.data?.value ?? '';
	}
	readFormValues(form) {
		super.readFormValues(form);
		this.state.confirmPassword = this.formFieldValue(form, 'confirm', this.state.confirmPassword);
	}
	clearCredentials() {
		super.clearCredentials();
		this.state.confirmPassword = '';
	}
	renderFields() {
		return this.htmlElement`
			<div #fields class="credential-fields" data-direction="column" data-gap="base">
				<ui-field
					class=${this.tileClass}
					style=${this.usernameHue}
					data-lit=${this.usernameLit}
					.state.label=${this.usernameLabel}
					.state.hint=${this.usernameHint}
					.state.required=${true}>
					<ui-input
						.state.icon=${this.state.usernameIcon}
						.state.placeholderCase=${this.state.placeholderCase}
						.state.value=${this.state.username}
						@input:input=${this.handleUsername}>
						<input
							#username
							dir="auto"
							slot="input"
							id=${this.fieldId('username')}
							type=${this.usernameInputType}
							name="username"
							autocomplete="username"
							placeholder=${this.usernamePlaceholder}
							required>
					</ui-input>
				</ui-field>
				<ui-field
					class=${this.tileClass}
					style=${this.passwordHue}
					data-lit=${this.passwordLit}
					.state.label=${this.passwordLabel}
					.state.hint=${this.passwordHint}
					.state.required=${true}>
					<ui-password
						#password_field
						.state.icon=${this.state.passwordIcon}
						.state.autocomplete=${'new-password'}
						.state.placeholderCase=${this.state.placeholderCase}
						.state.showLabel=${this.showPasswordLabel}
						.state.hideLabel=${this.hidePasswordLabel}
						.state.value=${this.state.password}
						.state.toggleMask=${this.state.toggleMask}
						.state.feedback=${false}
						@password:input=${this.handlePassword}>
						<input
							#password
							slot="input"
							id=${this.fieldId('password')}
							type="password"
							name="password"
							autocomplete="new-password"
							placeholder=${this.passwordPlaceholder}
							minlength=${this.passwordMinLengthAttr}
							required>
					</ui-password>
				</ui-field>
				<ui-field
					class=${this.tileClass}
					style=${this.confirmHue}
					data-lit=${this.confirmLit}
					.state.label=${this.confirmLabel}
					.state.hint=${this.confirmHint}
					.state.required=${true}
					.state.error=${this.confirmError}>
					<ui-password
						#confirm_field
						.state.icon=${this.state.confirmIcon}
						.state.autocomplete=${'new-password'}
						.state.placeholderCase=${this.state.placeholderCase}
						.state.showLabel=${this.showPasswordLabel}
						.state.hideLabel=${this.hidePasswordLabel}
						.state.value=${this.state.confirmPassword}
						.state.invalid=${this.confirmInvalid}
						.state.toggleMask=${this.state.toggleMask}
						.state.feedback=${false}
						@password:input=${this.handleConfirmPassword}>
						<input
							slot="input"
							id=${this.fieldId('confirm')}
							type="password"
							name="confirm"
							autocomplete="new-password"
							placeholder=${this.confirmPlaceholder}
							required
							#confirm>
					</ui-password>
				</ui-field>
			</div>
		`;
	}
}
customElements.define('ui-signup', UISignup);
