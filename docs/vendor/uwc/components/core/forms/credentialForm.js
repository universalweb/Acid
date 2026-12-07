/*
	credentialForm.js — one light-DOM credential form. Login and signup
	are the two members. The form, the inputs and the native submit
	button stay in the document so a password manager can see them.
	Author: TM-UWC-i0
	Date: 2026-10-05
*/
import { WebComponent } from '../base.js';
import { mergeWords } from '../format/text.js';
import { HoverPill } from '../indicator/hoverPill.js';
import { playTileIntro } from '../metro/tileMotion.js';
import { metroHue } from '../styles/palette.js';
import { isFunction, isString } from '../utilities.js';
let credentialSerial = 0;
/*
 * The words every credential form paints, by key. A host renames any of them
 * through state.words; signup adds the confirm field's (SIGNUP_WORDS).
 */
export const CREDENTIAL_WORDS = Object.freeze({
	usernameLabel: 'Email',
	usernamePlaceholder: 'you@example.com',
	usernameHint: '',
	passwordLabel: 'Password',
	passwordPlaceholder: '',
	passwordHint: '',
	showPassword: 'Show password',
	hidePassword: 'Hide password',
});
/*
 * store() rejects outside a secure context. The form is already gone.
 * The rejection must not escape the page.
 */
function ignoreStoreRejection() {}
/*
 * The neon look's own hues when the host names none: every field in one cool
 * hue and the submit in a hot one, so the form reads as a pair of lit tubes.
 */
const NEON_FIELD_HUE = 'teal';
const NEON_SUBMIT_HUE = 'magenta';
/**
 * Shared login and signup shell. A subclass supplies the fields and
 * the submit event name. Confirm-password policy is syncCredentialValidity.
 */
export class CredentialForm extends WebComponent {
	static url = import.meta.url;
	static useShadow = false;
	static styles = {
		glidePill: '../indicator/glide-pill.css',
		metro: '../metro/metro.css',
		credential: './credentialForm.css',
		neon: './credentialNeon.css',
	};
	// The words a member paints before the host's. Signup's add the confirm field's.
	static defaultWords = CREDENTIAL_WORDS;
	static state = {
		heading: '',
		// A line under the heading.
		description: '',
		submitLabel: '',
		username: '',
		password: '',
		busy: false,
		error: '',
		// The message the alert shows: the last error, kept while the alert folds away.
		errorText: '',
		/*
		 * '' is the plain form. metro floats each field as its own tile with its
		 * input bare inside it, and one ring glides to the field or the submit
		 * that has keyboard focus.
		 * A filled, valid field takes a tint of its bold palette hue, and the
		 * submit wears its submitLook. The tiles rise into place one after another
		 * when the form first shows.
		 * neon keeps metro's parts and ring in a sci-fi look: each part is cut at
		 * two corners and lit at its rim in its hue, the ring locks on with four
		 * corner arms, a light sweeps across the submit, and the parts power on
		 * one after another.
		 */
		variant: '',
		/*
		 * The host's words over the form's own (defaultWords), one key at a time:
		 * each field's label, placeholder and hint, and the eye's two names.
		 */
		words: {},
		// The case every placeholder is drawn in: none, first, lower or upper. Empty keeps each field's own.
		placeholderCase: '',
		// email asks for an address. text takes any user name, such as admin.
		usernameType: 'email',
		// Each field's leading glyph. Empty draws none.
		usernameIcon: 'mail',
		passwordIcon: 'lock',
		// True puts an eye in each password field that shows the password as plain text.
		toggleMask: false,
		// Metro and neon: one METRO_HUES name for every field part. Empty gives each metro field its own by place, and every neon field teal.
		hue: '',
		// The submit's words while busy. Empty keeps submitLabel.
		submitBusyLabel: '',
		// A glyph before the submit's words. Empty draws none.
		submitLeadIcon: '',
		// A glyph after the words. Unset (null), metro and neon draw a go arrow and the plain form none. Empty draws none.
		submitTrailIcon: null,
		// The plain form's submit: a house button variant and tone. Metro and neon draw their own.
		submitVariant: 'solid',
		submitTone: 'primary',
		// sm, md or lg, in both looks.
		submitSize: 'md',
		// full spans the form. auto is as wide as its words and sits at the start.
		submitWidth: 'full',
		// Metro's go look and neon: the submit's METRO_HUES name. Empty takes the palette's first in metro and magenta in neon.
		submitHue: '',
		/*
		 * Metro: the submit's look. ink fills it with the ground's ink, white
		 * with dark words on a dark ground and near black with white words on
		 * paper. go is a part like the fields with its go arrow in a square of
		 * its hue (submitHue), and that hue sweeps across the whole part under
		 * the pointer or the keys, on a press and while busy.
		 */
		submitLook: 'ink',
	};
	/*
	 * The ring is the keys' cursor, since the house draws no focus ring: one
	 * hover pill on a field tile (a child of the fields) or the submit (a child
	 * of the form). It takes a field's layout box, which a transform does not
	 * move, so a field still rising into place keeps the ring on its mark.
	 */
	ringPill = new HoverPill(this, {
		pill: 'pill',
		items: 'ringHolders',
		fit: 'box',
	});
	// True from complete() until the next connect builds the form again.
	formRemoved = false;
	onInit() {
		credentialSerial += 1;
		this.fieldKey = `${this.localName}-${credentialSerial}`;
	}
	/*
	 * complete() took the form out of the tree. A host that keeps this element
	 * and shows it again (ifThen keeps it, and so does a route outlet) gets a
	 * new, empty form: the connect render stamps the template again instead of
	 * patching the one the form left.
	 */
	onConnect() {
		super.onConnect();
		if (this.formRemoved) {
			this.formRemoved = false;
			this.clearCredentials();
			this.cleanupTemplate();
			this.templateBuilt = false;
		}
		this.observe(['error'], this.keepErrorText, {
			immediate: true,
		});
	}
	/*
	 * A new message replaces the one on show. An empty one leaves it, so the
	 * alert folds away with its words instead of shrinking to its padding first.
	 */
	keepErrorText(message) {
		if (message) {
			this.state.errorText = message;
		}
	}
	/**
	 * Empty what the fields hold, for a form built again after complete().
	 * Signup extends it for its confirmation.
	 * @returns {void}
	 */
	clearCredentials() {
		this.assignState({
			username: '',
			password: '',
			error: '',
		});
	}
	onMount() {
		if (this.isMetro()) {
			this.riseIn();
			return;
		}
		// Neon's parts power on in its sheet.
		if (this.isNeon()) {
			return;
		}
		this.animateIn();
	}
	onDisconnect() {
		this.ringPill.hide();
	}
	isMetro() {
		return this.state.variant === 'metro';
	}
	isNeon() {
		return this.state.variant === 'neon';
	}
	// Metro and neon float each field as its own part, under one ring that glides to the part with focus.
	hasFieldParts() {
		return this.isMetro() || this.isNeon();
	}
	// The metro tiles rise into place one after another: the fields, then the submit.
	riseIn() {
		const fields = this.refs.fields;
		const submit = this.refs.submit;
		if (!fields || !submit) {
			return;
		}
		playTileIntro([
			...fields.children,
			submit,
		], this.refs.form, 'rise');
	}
	tileClass() {
		return this.isMetro() ? 'metro-part' : '';
	}
	/**
	 * The words the form paints: its own, with the host's over them.
	 * @returns {object} Words by key.
	 */
	words() {
		return mergeWords(this.constructor.defaultWords, this.state.words);
	}
	usernameLabel() {
		return this.words().usernameLabel;
	}
	usernamePlaceholder() {
		return this.words().usernamePlaceholder;
	}
	usernameHint() {
		return this.words().usernameHint;
	}
	passwordLabel() {
		return this.words().passwordLabel;
	}
	passwordPlaceholder() {
		return this.words().passwordPlaceholder;
	}
	passwordHint() {
		return this.words().passwordHint;
	}
	showPasswordLabel() {
		return this.words().showPassword;
	}
	hidePasswordLabel() {
		return this.words().hidePassword;
	}
	// The username input's type: text for a user name, else email.
	usernameInputType() {
		return this.state.usernameType === 'text' ? 'text' : 'email';
	}
	/**
	 * A field part's bold hue: the host's hue for every field, else neon's own,
	 * else the palette by the field's place. The fields take the palette from
	 * its second slot on, and the submit takes the first. A member's
	 * renderFields calls it.
	 * @param {number} place - The field's place, from 0.
	 * @returns {string} The inline style that sets the hue.
	 */
	fieldHue(place) {
		return `--metro-hue:${metroHue(this.fieldHueName(), place + 1)}`;
	}
	// The hue every field takes: the host's, else neon's cool one. Empty lets metro pick by place.
	fieldHueName() {
		return this.state.hue || (this.isNeon() ? NEON_FIELD_HUE : '');
	}
	submitHueName() {
		return this.state.submitHue || (this.isNeon() ? NEON_SUBMIT_HUE : '');
	}
	usernameHue() {
		return this.fieldHue(0);
	}
	passwordHue() {
		return this.fieldHue(1);
	}
	submitHueStyle() {
		return `--metro-hue:${metroHue(this.submitHueName(), 0)}`;
	}
	// Neon's two hues on the form, for the heading's split and the lock-on.
	formHueStyle() {
		if (!this.isNeon()) {
			return undefined;
		}
		return `--neon-field:${metroHue(this.fieldHueName(), 1)};--neon-submit:${metroHue(this.submitHueName(), 0)}`;
	}
	/**
	 * A metro or neon field that is filled and valid lights in its hue.
	 * @param {string} value - The field's value in state.
	 * @param {HTMLInputElement} [input] - The light input, read for its validity.
	 * @returns {string|undefined} 'tint', or undefined to leave the field unlit.
	 */
	litFor(value, input) {
		if (!this.hasFieldParts() || !value) {
			return undefined;
		}
		return input?.validity?.valid === false ? undefined : 'tint';
	}
	usernameLit() {
		return this.litFor(this.state.username, this.refs.username);
	}
	passwordLit() {
		return this.litFor(this.state.password, this.refs.password);
	}
	pillHidden() {
		return !this.hasFieldParts();
	}
	// The boxes the ring's items sit in: the field tiles' and the form, which holds the submit.
	ringHolders() {
		return [
			this.refs.fields,
			this.refs.form,
		];
	}
	handleFocusIn(domEvent) {
		if (this.hasFieldParts()) {
			this.ringPill.focusIn(domEvent);
		}
	}
	// Focus that leaves the form takes the ring away.
	handleFocusOut(domEvent) {
		if (this.hasFieldParts()) {
			this.ringPill.focusOut(domEvent, this.refs.form);
		}
	}
	/**
	 * Stable id for one light input.
	 * @param {string} suffix - username, password, or confirm.
	 * @returns {string} The id.
	 */
	fieldId(suffix) {
		return `${this.fieldKey}-${suffix}`;
	}
	submitClass() {
		let look = this.state.submitWidth === 'auto' ? 'credential-submit' : 'credential-submit is-full';
		// The go look is a part like the fields. Ink keeps the house solid button's paint.
		if (this.submitLookToken() === 'go') {
			look = `${look} metro-part`;
		}
		if (this.state.busy === true) {
			look = `${look} is-loading`;
		}
		return look;
	}
	// Metro and neon paint their own submit over the house solid button. The plain form wears the host's variant.
	submitVariantToken() {
		return this.hasFieldParts() ? 'solid' : this.state.submitVariant;
	}
	// Metro's submit look, go or ink. Neon and the plain form have none.
	submitLookToken() {
		if (!this.isMetro()) {
			return undefined;
		}
		return this.state.submitLook === 'go' ? 'go' : 'ink';
	}
	// An auto-width submit sits at the start of the form's column.
	submitAlignSelf() {
		return this.state.submitWidth === 'auto' ? 'start' : undefined;
	}
	// The busy words while a request runs, when the host gave any.
	submitWords() {
		if (this.state.busy === true && this.state.submitBusyLabel) {
			return this.state.submitBusyLabel;
		}
		return this.state.submitLabel;
	}
	// Metro and neon set their words at the start, so the trailing glyph keeps the far end.
	submitWordsFlex() {
		return this.hasFieldParts() ? '1' : undefined;
	}
	// The glyph after the words. Unset, metro and neon draw a go arrow and the plain form none.
	submitTrail() {
		if (isString(this.state.submitTrailIcon)) {
			return this.state.submitTrailIcon;
		}
		return this.hasFieldParts() ? 'arrow-right' : '';
	}
	// While busy a loader turns in the trailing glyph's place, or before the words when there is none.
	loaderAtTrail() {
		return this.state.busy === true && this.submitTrail() !== '';
	}
	loaderAtLead() {
		return this.state.busy === true && this.submitTrail() === '';
	}
	submitLeadName() {
		return this.loaderAtLead() ? 'loader-circle' : this.state.submitLeadIcon;
	}
	submitTrailName() {
		return this.loaderAtTrail() ? 'loader-circle' : this.submitTrail();
	}
	submitLeadHidden() {
		return !this.submitLeadName();
	}
	submitTrailHidden() {
		return !this.submitTrailName();
	}
	submitLeadClass() {
		return this.loaderAtLead() ? 'credential-submit-lead animation-spin' : 'credential-submit-lead';
	}
	submitTrailClass() {
		return this.loaderAtTrail() ? 'credential-submit-trail animation-spin' : 'credential-submit-trail';
	}
	headHidden() {
		return !this.state.heading && !this.state.description;
	}
	hasError() {
		return Boolean(this.state.error);
	}
	// Metro and neon set the alert on a part of its own in the danger hue: a tinted tile in metro.
	alertClass() {
		return this.isMetro() ? 'credential-alert metro-part' : 'credential-alert';
	}
	alertHue() {
		return this.hasFieldParts() ? '--metro-hue:var(--color-danger)' : undefined;
	}
	alertLit() {
		return this.hasFieldParts() ? 'tint' : undefined;
	}
	alertIconHidden() {
		return !this.hasFieldParts();
	}
	/*
	 * The submit's own light, under its words. Metro's go look has the fill that
	 * rests in the go arrow's square and sweeps across the whole tile. Neon's is
	 * a sheen that runs across once under the pointer or the keys, and loops
	 * while busy.
	 */
	submitLight() {
		if (this.submitLookToken() === 'go') {
			return this.htmlElement`<span class="credential-submit-fill" aria-hidden="true"></span>`;
		}
		return this.isNeon() ? this.htmlElement`<span class="credential-submit-sheen" aria-hidden="true"></span>` : '';
	}
	handleUsername(domEvent) {
		this.state.username = domEvent.detail?.data?.value ?? '';
	}
	handlePassword(domEvent) {
		this.state.password = domEvent.detail?.data?.value ?? '';
	}
	/**
	 * Subclass hook. Signup writes the confirm field's custom validity.
	 * @returns {void}
	 */
	syncCredentialValidity() {}
	/**
	 * One light input's current value.
	 * @param {HTMLFormElement} form - The credential form.
	 * @param {string} fieldName - The input's name.
	 * @param {string} fallback - Kept when the form has no such input.
	 * @returns {string} The value.
	 */
	formFieldValue(form, fieldName, fallback) {
		const field = form.querySelector(`input[name="${fieldName}"]`);
		return field ? field.value : fallback;
	}
	/*
	 * The inputs hold the truth at submit. A password manager's AutoFill can
	 * fill them without the input events that keep state in step, so state
	 * is read back from the form before validity and the submit event use it.
	 * Signup extends this for its confirm field.
	 */
	readFormValues(form) {
		this.state.username = this.formFieldValue(form, 'username', this.state.username);
		this.state.password = this.formFieldValue(form, 'password', this.state.password);
	}
	/*
	 * A shown password goes back under its mask before it is sent or saved.
	 * A browser offers to save from a password field, and nobody needs the
	 * password on screen while the request runs.
	 */
	maskPasswords() {
		this.refs.password_field?.mask();
		this.refs.confirm_field?.mask();
	}
	handleSubmit(domEvent) {
		this.maskPasswords();
		domEvent.preventDefault();
		const form = this.refs.form;
		if (!form) {
			return;
		}
		this.readFormValues(form);
		this.syncCredentialValidity();
		if (form.reportValidity() !== true) {
			return;
		}
		this.emit(this.constructor.submitEvent, {
			username: this.state.username,
			password: this.state.password,
		});
	}
	/*
	 * Build the credential while the form is still in the tree.
	 * An empty id or password throws. The form is removed either way.
	 * Firefox only offers to save after that removal.
	 */
	complete() {
		const form = this.refs.form;
		if (!form) {
			return;
		}
		this.maskPasswords();
		const StoredCredential = globalThis.PasswordCredential;
		let credential = null;
		if (isFunction(StoredCredential)) {
			try {
				credential = new StoredCredential(form);
			} catch {
				credential = null;
			}
		}
		form.remove();
		this.formRemoved = true;
		const credentials = globalThis.navigator?.credentials;
		if (!credential || isFunction(credentials?.store) !== true) {
			return;
		}
		const stored = credentials.store(credential);
		if (stored && isFunction(stored.then)) {
			stored.then(undefined, ignoreStoreRejection);
		}
	}
	fail(message) {
		this.state.error = message == null ? '' : String(message);
	}
	render() {
		this.html`
			<form
				class="credential"
				method="post"
				data-direction="column"
				data-gap="base"
				data-variant=${this.state.variant}
				style=${this.formHueStyle}
				#form
				@submit=${this.handleSubmit}
				@focusin=${this.handleFocusIn}
				@focusout=${this.handleFocusOut}>
				<span #pill class="credential-pill metro-ring glide-pill" aria-hidden="true" ?hidden=${this.pillHidden}></span>
				<header class="credential-head" data-direction="column" data-gap="2xs" ?hidden=${this.headHidden}>
					<h2 class="credential-heading" ?hidden=${!this.state.heading}>${this.state.heading}</h2>
					<p class="credential-description" ?hidden=${!this.state.description}>${this.state.description}</p>
				</header>
				<div class="credential-alert-fold" data-collapse data-collapse-fade ?data-open=${this.hasError} ?inert=${!this.state.error}>
					<div data-collapse-inner>
						<div class=${this.alertClass} style=${this.alertHue} data-lit=${this.alertLit} data-direction="row" data-align="center" data-gap="sm">
							<ui-icon class="credential-alert-icon" data-flex="none" .state.name=${'circle-alert'} .state.size=${'sm'} ?hidden=${this.alertIconHidden}></ui-icon>
							<p class="credential-error" role="alert">${this.state.errorText}</p>
						</div>
					</div>
				</div>
				${this.renderFields()}
				<button
					#submit
					type="submit"
					data-variant=${this.submitVariantToken}
					data-tone=${this.state.submitTone}
					data-size=${this.state.submitSize}
					data-align-self=${this.submitAlignSelf}
					class=${this.submitClass}
					style=${this.submitHueStyle}
					data-look=${this.submitLookToken}
					?disabled=${this.state.busy}>
					<ui-icon class=${this.submitLeadClass} .state.name=${this.submitLeadName} .state.size=${'sm'} ?hidden=${this.submitLeadHidden}></ui-icon>
					<span class="credential-submit-words" data-flex=${this.submitWordsFlex}>${this.submitWords}</span>
					<ui-icon class=${this.submitTrailClass} .state.name=${this.submitTrailName} .state.size=${'sm'} ?hidden=${this.submitTrailHidden}></ui-icon>
					${this.submitLight}
				</button>
			</form>
		`;
	}
	/**
	 * The fields. Login and signup each return their own.
	 * @returns {Node|string} The field markup.
	 */
	renderFields() {
		return '';
	}
}
