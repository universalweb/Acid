/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `signup`,
	tag: `ui-signup`,
	className: `UISignup`,
	dirName: `signup`,
	version: `1.5.2`,
	description: `ui-signup — a light-DOM email, password and confirm form. Both password fields use autocomplete new-password. A mismatch sets a custom validity on the confirm input, and reportValidity blocks with that message. passwordMinLength sets the shortest new password, toggleMask puts an eye in both password fields, and the words, the glyphs and the submit take ui-login's options. variant metro floats each field as a tile, and neon as a part cut at two corners with its rim lit in its hue. Password saving matches ui-login.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-signup
  .state.submitLabel=\${'Create account'}
  @signup:submit=\${this.handleSignup}></ui-signup>`,
			js: `// signup:submit detail.data is username, password.
// signUp is the app's own method.
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}`,
		},
		{
			title: `Metro`,
			html: `<ui-signup
  .state.variant=\${'metro'}
  .state.submitLabel=\${'Create account'}
  @signup:submit=\${this.handleSignup}></ui-signup>`,
			js: `// signup:submit detail.data is username, password.
// signUp is the app's own method.
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}`,
		},
		{
			title: `Neon`,
			html: `<ui-signup
  .state.variant=\${'neon'}
  .state.submitLabel=\${'Create account'}
  @signup:submit=\${this.handleSignup}></ui-signup>`,
			js: `// signup:submit detail.data is username, password.
// signUp is the app's own method.
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}`,
		},
		{
			title: `Password rules`,
			html: `<ui-signup
  .state.toggleMask=\${true}
  .state.passwordMinLength=\${12}
  .state.words=\${this.state.signupWords}
  @signup:submit=\${this.handleSignup}></ui-signup>`,
			js: `// signup:submit detail.data is username, password.
// Each key of signupWords replaces one default. A key left out keeps its own.
static state = {
  signupWords: {
    passwordHint: 'At least 12 characters.',
    confirmLabel: 'Repeat password',
    mismatch: 'The two passwords differ.',
  },
};
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The form's title. Empty draws none.`,
			sample: `Create an account`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A line under the heading. Empty draws none.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The host's words over the form's own, one key at a time: ui-login's keys, and confirmLabel, confirmPlaceholder, confirmHint and mismatch, the confirm field's error. A key left out keeps its default.`,
			fields: [
				{
					name: `usernameLabel`,
					type: `string`,
					optional: true,
					description: `The email field name. Empty keeps the default.`,
				},
				{
					name: `usernamePlaceholder`,
					type: `string`,
					optional: true,
					description: `The email field placeholder. Empty keeps the default.`,
				},
				{
					name: `usernameHint`,
					type: `string`,
					optional: true,
					description: `The email field hint. Empty keeps the default.`,
				},
				{
					name: `passwordLabel`,
					type: `string`,
					optional: true,
					description: `The password field name. Empty keeps the default.`,
				},
				{
					name: `passwordPlaceholder`,
					type: `string`,
					optional: true,
					description: `The password field placeholder. Empty keeps the default.`,
				},
				{
					name: `passwordHint`,
					type: `string`,
					optional: true,
					description: `The password field hint. Empty keeps the default.`,
				},
				{
					name: `showPassword`,
					type: `string`,
					optional: true,
					description: `The name of the control that shows the password. Empty keeps the default.`,
				},
				{
					name: `hidePassword`,
					type: `string`,
					optional: true,
					description: `The name of the control that hides the password. Empty keeps the default.`,
				},
				{
					name: `confirmLabel`,
					type: `string`,
					optional: true,
					description: `The confirm field name. Empty keeps the default.`,
				},
				{
					name: `confirmPlaceholder`,
					type: `string`,
					optional: true,
					description: `The confirm field placeholder. Empty keeps the default.`,
				},
				{
					name: `confirmHint`,
					type: `string`,
					optional: true,
					description: `The confirm field hint. Empty keeps the default.`,
				},
				{
					name: `mismatch`,
					type: `string`,
					optional: true,
					description: `The confirm field error when the two passwords differ. Empty keeps the default.`,
				},
			],
		},
		{
			name: `placeholderCase`,
			type: `string`,
			default: `''`,
			description: `The case every placeholder is drawn in: none, first, lower or upper. Empty keeps each field's own: the email placeholder in capitals and the passwords' as written. Any other word is drawn in capitals.`,
			values: [
				``,
				`none`,
				`first`,
				`lower`,
				`upper`,
			],
		},
		{
			name: `usernameType`,
			type: `string`,
			default: `'email'`,
			description: `email asks for an address. text takes any user name. Any other word is email.`,
			values: [`email`, `text`],
		},
		{
			name: `usernameIcon`,
			type: `string`,
			default: `'mail'`,
			description: `The username field's leading glyph. Empty draws none.`,
		},
		{
			name: `passwordIcon`,
			type: `string`,
			default: `'lock'`,
			description: `The password field's leading glyph. Empty draws none.`,
		},
		{
			name: `confirmIcon`,
			type: `string`,
			default: `'lock-keyhole'`,
			description: `The confirm field's leading glyph. Empty draws none.`,
		},
		{
			name: `username`,
			type: `string`,
			default: `''`,
			description: `The username field's value.`,
			sample: `ada@example.com`,
		},
		{
			name: `password`,
			type: `string`,
			default: `''`,
			description: `The new password.`,
		},
		{
			name: `confirmPassword`,
			type: `string`,
			default: `''`,
			description: `The confirmation. Empty stays quiet. A value that differs from the password sets the mismatch message.`,
		},
		{
			name: `toggleMask`,
			type: `boolean`,
			default: `false`,
			description: `True puts an eye in both password fields that shows the password as plain text.`,
		},
		{
			name: `passwordMinLength`,
			type: `number`,
			default: `0`,
			description: `The fewest characters the new password may have, set as its minlength, so reportValidity blocks a shorter one. 0 sets no floor.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `''`,
			description: `Empty is the plain form. metro floats each field as its own tile. neon floats each field as its own part, cut at two corners and lit at its rim in its hue. Any other word is the plain form.`,
			values: [
				``,
				`metro`,
				`neon`,
			],
		},
		{
			name: `hue`,
			type: `string`,
			default: `''`,
			description: `Metro and neon: one palette hue for every field part. Empty gives each metro field its own by place, and every neon field teal. A name that is not a palette hue uses that place instead.`,
			values: [
				``,
				`violet`,
				`emerald`,
				`amber`,
				`sky`,
				`rose`,
				`blue`,
				`lime`,
				`magenta`,
				`coral`,
				`teal`,
				`gold`,
				`orchid`,
				`green`,
			],
		},
		{
			name: `submitLabel`,
			type: `string`,
			default: `'Create account'`,
			description: `The submit's words.`,
		},
		{
			name: `submitBusyLabel`,
			type: `string`,
			default: `''`,
			description: `The submit's words while busy. Empty keeps submitLabel.`,
		},
		{
			name: `submitLeadIcon`,
			type: `string`,
			default: `''`,
			description: `A glyph before the submit's words. Empty draws none.`,
		},
		{
			name: `submitTrailIcon`,
			type: `string|null`,
			default: `null`,
			description: `A glyph after the submit's words. null, the unset value, draws a go arrow on metro and neon and none on the plain form. Empty draws none. Any other word is that glyph.`,
			values: [
				null,
				``,
				`arrow-right`,
			],
		},
		{
			name: `submitVariant`,
			type: `string`,
			default: `'solid'`,
			description: `The plain form's submit: solid, outline, ghost, link or icon. Metro and neon paint their own submit and force solid on the button. submitLook go is the go tile.`,
			values: [
				`solid`,
				`outline`,
				`ghost`,
				`link`,
				`icon`,
			],
		},
		{
			name: `submitTone`,
			type: `string`,
			default: `'primary'`,
			description: `The plain form's submit tone. Metro and neon paint their own submit. A tone the button sheet does not name keeps the untoned face.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `submitSize`,
			type: `string`,
			default: `'md'`,
			description: `xs, sm, md or lg, written onto the submit. Any other word has no size step.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `submitWidth`,
			type: `string`,
			default: `'full'`,
			description: `full spans the form. auto is as wide as its words and sits at the start. Any other word spans the form.`,
			values: [`full`, `auto`],
		},
		{
			name: `submitHue`,
			type: `string`,
			default: `''`,
			description: `The palette hue of the go look's square and of neon's blade. Empty takes the palette's first in metro and magenta in neon. A name that is not a palette hue uses that place.`,
			values: [
				``,
				`violet`,
				`emerald`,
				`amber`,
				`sky`,
				`rose`,
				`blue`,
				`lime`,
				`magenta`,
				`coral`,
				`teal`,
				`gold`,
				`orchid`,
				`green`,
			],
		},
		{
			name: `submitLook`,
			type: `string`,
			default: `'ink'`,
			description: `Metro only. ink is the house solid primary button: white with dark words on a dark ground, and ink with light words on paper, with the field parts' corners. go is the go tile. Any other word is ink.`,
			values: [`ink`, `go`],
		},
		{
			name: `busy`,
			type: `boolean`,
			default: `false`,
			description: `True while a request runs: the submit is disabled, shows submitBusyLabel, and a spinner turns in its glyph's place.`,
		},
		{
			name: `error`,
			type: `string`,
			default: `''`,
			description: `The message the alert shows. fail(message) sets it. Empty folds the alert away.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	methods: [
		{
			name: `submitLight`,
			description: `The submit's own light, under its words. Metro's go look draws the fill that rests in the go square and sweeps across the tile. Ink draws none. Neon draws the sheen. The plain form draws none.`,
		},
	],
	sections: [
		{
			title: `Credential`,
			body: `Same light-DOM form as ui-login, and the same document-tree rule: inside another component's shadow root, Firefox cannot see the form. The preview cannot show the save prompt. The manual check is \`/examples/credential-forms.html\`. \`signup:submit\` carries \`{ username, password }\`. Both password inputs use \`autocomplete="new-password"\`. The password input is \`name="password"\`. The confirmation is \`name="confirm"\`, so it is not a second credential. Native \`required\` blocks an empty field. A mismatch calls \`setCustomValidity\` on the confirm input, and \`reportValidity()\` blocks with the native bubble. A match clears it. \`complete()\` and \`fail(message)\` match ui-login, and a form shown again after \`complete()\` comes back with all three fields empty.`,
		},
		{
			title: `Password fields`,
			body: `Both password fields are ui-password with no strength meter, each with its light input slotted through, so the inputs stay the form's own. toggleMask puts the eye in each, and a shown password is masked again before \`signup:submit\` and before \`complete()\`. passwordMinLength sets \`minlength\` on the new password, so \`reportValidity()\` blocks a shorter one with the browser's message; 0 sets none. confirmIcon is the confirm field's glyph.`,
		},
		{
			title: `Words and options`,
			body: `Every option of ui-login applies: words, placeholderCase, usernameType, the glyphs, hue and the submit's options. words adds confirmLabel, confirmPlaceholder and confirmHint, and mismatch, which is both the confirm field's error and its custom validity. A key left out keeps its default (SIGNUP_WORDS in signup/index.js, which spreads CREDENTIAL_WORDS).`,
		},
		{
			title: `Metro`,
			body: `variant metro floats each field as a tile (.metro-part) with its input bare inside, and one ring (.metro-ring) glides to the field, or the submit, that has keyboard focus. A field that is filled and valid takes a tint of its bold palette hue. The confirm tile stays unlit while the passwords differ: that field's error is the mismatch words (Passwords do not match), and the error paints on the tile's rim. The email tile takes the second palette slot, the password the third and the confirm the fourth, and hue gives every field tile one hue by name. The submit defaults to the ink button, as ui-login's: the house solid primary, white with dark words on a dark ground and ink with light words on paper. submitLook go is the go tile: words in the main ink, and a go arrow in a square of the deep hue at the far end, the first slot or submitHue. Under the pointer, the keys, a press or while busy, the fill sweeps across and the words turn white. When the form first shows, the tiles rise into place, the fields and then the submit. Password saving is unchanged.`,
		},
		{
			title: `Neon`,
			body: `variant neon is ui-login's neon look: each field is its own part with its input bare inside, cut at two corners and lit at its rim in its hue, and four corner arms lock on to the field, or the submit, that has keyboard focus. A field that is filled and valid burns at full, so the confirm field burns only once it matches, and a field whose error is set burns in the danger hue. Every field burns teal and the submit magenta, unless hue and submitHue name others. The submit is a blade a light runs across, and the heading, the fields and the submit power on one after another when the form first shows. Password saving is unchanged.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6c73902390f58a71fe2c3affa35caa1dfad4eb7e7398a7539d4279b2aa1f964d`,
			'index.js': `d8355cc95e8dc28031adf12a110cf1b867a2267fa0047002d21e63d4650bbf84`,
			'manifest.js': `273623e72e7330c54dd006ffdaaaea9d8e4544ba7c9e3ba329322a56e7ee2386`,
		},
	},
};
export default manifest;
