/**
 * <i0-component name="login" tag="ui-login" version="1.6.2">
 *
 * NAME: login
 * TAG: ui-login
 * VERSION: 1.6.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-login — a light-DOM email and password form. The form, the inputs
 * and a native submit button sit in the document so the browser can
 * save the password. words sets any label, placeholder or hint, and the
 * username type, each field's glyph and the submit are options. variant
 * metro floats each field as a tile, and neon as a part cut at two
 * corners with its rim lit in its hue. toggleMask adds an eye that
 * shows the password. Blank-slate primitive; the caller owns auth.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-login
 *   .state.submitLabel=${'Sign in'}
 *   @login:submit=${this.handleLogin}></ui-login>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // login:submit detail.data is username, password.
 * // signIn is the app's own method.
 * handleLogin(domEvent) {
 *   this.signIn(domEvent.detail.data);
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-password
 * ui-signup
 * ui-field
 * ui-input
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
import { CredentialForm } from 'uwc/core/forms/credentialForm.js';
export class UILogin extends CredentialForm {
	static url = import.meta.url;
	static submitEvent = 'login:submit';
	static state = {
		submitLabel: 'Sign in',
	};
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
							autocomplete="current-password"
							placeholder=${this.passwordPlaceholder}
							required>
					</ui-password>
				</ui-field>
			</div>
		`;
	}
}
customElements.define('ui-login', UILogin);
