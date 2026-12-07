/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `password`,
	tag: `ui-password`,
	className: `UIPassword`,
	dirName: `password`,
	version: `1.4.0`,
	description: `Password field composing ui-input. A reveal toggle (a ui-icon-button named Show password or Hide password, both renamable), and an optional strength meter (ui-progress-bar) and feedback panel.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-password .state.toggleMask=\${true} .state.feedback=\${true}
    @password:change=\${this.onSecret}></ui-password>`,
			js: `  import { UIPassword } from './index.js';
  const host = new UIPassword({ toggleMask: true, feedback: true });
  document.body.append(host);`,
		},
		{
			title: `Your words`,
			html: `<ui-password
  .state.placeholder=\${'Your passphrase'}
  .state.showLabel=\${'Show passphrase'}
  .state.hideLabel=\${'Hide passphrase'}
  .state.feedback=\${false}
  @password:change=\${this.handlePassphrase}></ui-password>`,
			js: `// password:change detail.data is value, strength.
// keepPassphrase is the app's own method.
handlePassphrase(domEvent) {
  this.keepPassphrase(domEvent.detail.data.value);
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Password text.`,
		},
		{
			name: `toggleMask`,
			type: `boolean`,
			default: `true`,
			description: `Draws the reveal/hide button. false leaves it out.`,
		},
		{
			name: `revealed`,
			type: `boolean`,
			default: `false`,
			description: `When true, the field is type=text.`,
		},
		{
			name: `autocomplete`,
			type: `string`,
			default: `'current-password'`,
			description: `Passed to the inner input. Signup uses new-password.`,
		},
		{
			name: `minlength`,
			type: `number`,
			default: `0`,
			description: `Reaches the inner ui-input. The minlength attribute sets it. 0 leaves the limit off.`,
		},
		{
			name: `maxlength`,
			type: `number`,
			default: `0`,
			description: `Reaches the inner ui-input. The maxlength attribute sets it. 0 leaves the limit off.`,
		},
		{
			name: `pattern`,
			type: `string`,
			default: `''`,
			description: `Reaches the inner ui-input. The pattern attribute sets it.`,
		},
		{
			name: `inputmode`,
			type: `string`,
			default: `''`,
			description: `Reaches the inner ui-input. The inputmode attribute sets it.`,
		},
		{
			name: `readonly`,
			type: `boolean`,
			default: `false`,
			description: `Reaches the inner ui-input. The readonly attribute sets it. A read-only field skips validation, as a native input does.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `The field's leading icon, passed to the inner ui-input. Empty draws none.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `The inner input's placeholder.`,
		},
		{
			name: `placeholderCase`,
			type: `string`,
			default: `''`,
			description: `How the hint is cased. Empty is none, so the hint shows as written. none, first, lower and upper are the cases the field takes. Any other word is upper.`,
			values: [
				``,
				`none`,
				`first`,
				`lower`,
				`upper`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg, passed to the field.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `invalid`,
			type: `boolean`,
			default: `false`,
			description: `Marks the field.`,
		},
		{
			name: `showLabel`,
			type: `string`,
			default: `Show password`,
			description: `The eye's name while the password is masked.`,
		},
		{
			name: `hideLabel`,
			type: `string`,
			default: `Hide password`,
			description: `The eye's name while the password is shown.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `The screen-reader object for the inner field. A ui-field around the password writes its label here.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The field name. A ui-field around the password writes it.`,
				},
			],
		},
		{
			name: `feedback`,
			type: `boolean`,
			default: `true`,
			description: `Show the strength panel.`,
		},
		{
			name: `promptLabel`,
			type: `string`,
			default: `Enter a password`,
			description: `Empty-value meter label.`,
		},
		{
			name: `weakLabel`,
			type: `string`,
			default: `Weak`,
			description: `Weak meter label.`,
		},
		{
			name: `mediumLabel`,
			type: `string`,
			default: `Medium`,
			description: `Medium meter label.`,
		},
		{
			name: `strongLabel`,
			type: `string`,
			default: `Strong`,
			description: `Strong meter label.`,
		},
		{
			name: `mediumRegex`,
			type: `string`,
			default: `(see source)`,
			description: `Regex for medium strength.`,
		},
		{
			name: `strongRegex`,
			type: `string`,
			default: `(see source)`,
			description: `Regex for strong strength.`,
		},
		{
			name: `rules`,
			type: `array`,
			default: `[]`,
			description: `Optional checklist { label, pattern }.`,
			sample: [
				{
					label: `One lowercase letter`,
					pattern: `[a-z]`,
				},
				{
					label: `At least 8 characters`,
					pattern: `.{8,}`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The checklist line.`,
				},
				{
					name: `pattern`,
					type: `string`,
					description: `A regular expression the value must match.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `password:input`,
			data: {
				value: `string`,
				strength: `string`,
			},
		},
		{
			name: `password:change`,
			data: {
				value: `string`,
				strength: `string`,
			},
		},
		{
			name: `password:reveal`,
			data: {
				revealed: `boolean`,
			},
		},
		{
			name: `password:strength`,
			data: {
				level: `string`,
				value: `string`,
			},
		},
	],
	methods: [
		{
			name: `mask`,
			description: `Put the mask back at once, for a form about to send or save the password. The observer on revealed would do it a microtask later, which is after a save that runs in the same task.`,
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl and publishes itself. The inner ui-input is not the form owner. The wrapper holds it by ref: nestedControl() returns this.refs.field ?? null, never a search of its tree, and it is null before the first render. validityFlags() reads that ref on every validity sync, the one at mount included, and validityAnchor() reads it when that sync has a report. The wrapper passes controlDisabled() to that input, so a disabled fieldset reaches the native field, and passes name and autocomplete through. autocomplete defaults to current-password. nativeInput() is the inner validityAnchor(), so a slotted light input is the face the reveal toggle flips. A \`<slot name="input" slot="input">\` forwards that light input. The validity report and the anchor are that same input. While a light input is slotted through, isFormControl() is false: that input is the form control, and the wrapper publishes nothing beside it.`,
		},
		{
			title: `Mask`,
			body: `mask() puts a shown password back under its mask in the same task, for a form that is about to send it or save it: a browser offers to save from a password field. Setting revealed to false does the same a microtask later, which is after a save that runs at once. mask() does nothing while the password is already masked. Showing or masking never changes what the field holds, including a value a password manager filled without an input event.`,
		},
		{
			title: `Name`,
			body: `aria is the screen-reader object of the inner field, read on every render, so a ui-field's label reaches the input and follows a later change. The reveal button's name says what a press does: showLabel (Show password) while the password is masked, hideLabel (Hide password) while it is shown. The name already follows the state, so the button carries no pressed state: a reader would otherwise hear Hide password, pressed.`,
		},
		{
			title: `Autofill`,
			body: `Put ui-password in a \`<form>\`, beside its username field when it has one. Chrome gathers every input that has no form, shadow DOM included, into one page-wide form. A password field there makes the nearest earlier text field the username, so a search box offers saved logins, whatever its autocomplete says. The component does not wrap itself in a form: that would split it from the username field in the author's form.`,
		},
		{
			title: `Strength bar`,
			body: `REUSED ui-progress-bar (single determinate fill, tone, size sm, showValue false, animated false). REJECTED ui-meter-group: it is a multi-item proportional stack with legend/select — the wrong shape for one strength fill that recolors. REJECTED a hand-rolled bar.`,
		},
		{
			title: `Scope`,
			body: `toggleMask and the eye's showLabel / hideLabel, feedback, the prompt / weak / medium / strong labels, and mediumRegex / strongRegex. Feedback is an inline aria-live panel, not a popover. A checklist comes from rules[].`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b316806c9ac2c8dfb3305b846680bc022b184368486e1385e286d75e1845288c`,
			'index.css': `91f94acbd5b999370561a5b6195c2575a80a93a9e564448a85ae1b9c89e57a69`,
			'index.js': `1d588e033394c7f3f360044976bdedebb27675fdc8ebea797ea57304c8f81be3`,
			'manifest.js': `f2979b4389bdc0ca33f9aee061d3a44950b655ffc966bfd11863a4f434c68fc3`,
		},
	},
};
export default manifest;
