/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `input`,
	tag: `ui-input`,
	className: `UIInput`,
	dirName: `input`,
	version: `1.5.0`,
	description: `ui-input — a styled text field over a native <input>. value, placeholder, type, name and the native constraints (maxlength, minlength, pattern, autocomplete, inputmode) pass through, alongside tone, size, disabled and readonly. icon and trailicon draw inside the shell. aria is the screen-reader object on the native input. invalid stays on the component. A date reports '' for text that is not a real day, as the native date input does.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-input
  .state.type=\${'email'}
  .state.placeholder=\${'you@example.com'}
  .state.autocomplete=\${'username'}
  .state.value=\${this.state.email}
  @input:input=\${this.handleEmail}></ui-input>`,
			js: `// input:input detail.data is value.
static state = {
  email: '',
};
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}`,
		},
		{
			title: `With an icon`,
			html: `<ui-input
  .state.icon=\${'mail'}
  .state.type=\${'email'}
  .state.placeholder=\${'you@example.com'}
  .state.autocomplete=\${'username'}
  .state.value=\${this.state.email}
  @input:input=\${this.handleEmail}></ui-input>`,
			js: `// input:input detail.data is value.
static state = {
  email: '',
};
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}`,
		},
		{
			title: `With a trailing icon`,
			html: `<ui-input
  .state.icon=\${'search'}
  .state.trailicon=\${'corner-down-left'}
  .state.type=\${'search'}
  .state.placeholder=\${'Search'}
  .state.placeholderCase=\${'none'}
  .state.value=\${this.state.query}
  @input:input=\${this.handleQuery}></ui-input>`,
			js: `// input:input detail.data is value.
static state = {
  query: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The field text. A date reports '' for text that is not a real day, as the native date input does.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `Hint when the field is empty.`,
			sample: `you@example.com`,
		},
		{
			name: `type`,
			type: `string`,
			default: `'text'`,
			description: `The native input type. These are the ones the field treats as a face. A date, a time, a number, a color and a file take no writing direction.`,
			values: [
				`text`,
				`email`,
				`search`,
				`password`,
				`tel`,
				`url`,
				`number`,
				`date`,
				`time`,
				`datetime-local`,
				`month`,
				`week`,
				`color`,
				`file`,
				`range`,
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name.`,
		},
		{
			name: `autocomplete`,
			type: `string`,
			default: `''`,
			description: `The native autocomplete token.`,
			values: [
				``,
				`email`,
				`username`,
				`name`,
				`tel`,
				`current-password`,
				`new-password`,
			],
		},
		{
			name: `inputmode`,
			type: `string`,
			default: `''`,
			description: `The keyboard the field asks for. Empty leaves the type's own.`,
			values: [
				``,
				`text`,
				`email`,
				`tel`,
				`numeric`,
				`decimal`,
				`url`,
				`search`,
				`none`,
			],
		},
		{
			name: `placeholderCase`,
			type: `string`,
			default: `'upper'`,
			description: `How the hint is cased. Anything else is upper.`,
			values: [
				`upper`,
				`first`,
				`lower`,
				`none`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Each sets the control height and the type size.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			description: `default is the resting shell. error marks it. invalid forces error.`,
			values: [`default`, `error`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The field ignores input.`,
		},
		{
			name: `readonly`,
			type: `boolean`,
			default: `false`,
			description: `The field shows its text and ignores edits.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty field. Once the user empties it and leaves it, its rim takes the error tone.`,
		},
		{
			name: `invalid`,
			type: `boolean`,
			default: `false`,
			description: `Marks the field and forces tone error.`,
		},
		{
			name: `maxlength`,
			type: `number`,
			default: `0`,
			description: `Most characters the field keeps. 0 leaves the limit off.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Leading glyph, drawn inside the shell and hidden from the accessibility tree. Empty builds none. The size follows the field size.`,
		},
		{
			name: `trailicon`,
			type: `string`,
			default: `''`,
			description: `Trailing glyph. The same key ui-button uses. Empty builds none. A slotted trailing node still shows.`,
		},
	],
	slots: [
		{
			name: `leading`,
			description: `Content beside the leading glyph. The cell stays hidden while icon is empty and nothing is assigned.`,
		},
		{
			name: `input`,
			description: `Replaces the shadow face. A light input assigned here is the field the shell reads.`,
		},
		{
			name: `trailing`,
			description: `Content beside the trailing glyph. The cell stays hidden while trailicon is empty and nothing is assigned.`,
		},
	],
	cssVars: [
		{
			name: `--input-bg`,
			default: `rgb(255 255 255 / 0.04)`,
			description: `Background of the shell.`,
		},
		{
			name: `--input-border`,
			default: `rgb(255 255 255 / 0.12)`,
			description: `Border color of the shell.`,
		},
		{
			name: `--input-bg-hover`,
			default: `rgb(255 255 255 / 0.06)`,
			description: `Background of the shell while the pointer is over it and it is not disabled.`,
		},
		{
			name: `--input-border-hover`,
			default: `rgb(255 255 255 / 0.2)`,
			description: `Border color of the shell in that hover.`,
		},
		{
			name: `--input-bg-focus`,
			default: `rgb(255 255 255 / 0.07)`,
			description: `Background of the shell while focus is inside.`,
		},
		{
			name: `--input-bg-readonly`,
			default: `rgb(255 255 255 / 0.02)`,
			description: `Background of the shell when the field is readonly.`,
		},
		{
			name: `--input-error-border`,
			default: `var(--color-danger)`,
			description: `Border color of the shell when the tone is error.`,
		},
		{
			name: `--input-pad-inline`,
			default: `0.7rem`,
			description: `Inline padding of the shell. When it is unset, sm uses 0.55rem, md uses 0.7rem and lg uses 0.9rem. A parent that frames the input itself sets 0.`,
		},
		{
			name: `--focus-ring-color`,
			default: `var(--teal)`,
			description: `Accent color of the native control (a date or color picker). Falls back to var(--teal, var(--cyan)) when it is unset. Focus does not paint a ring.`,
		},
	],
	events: [
		{
			name: `input:input`,
			data: {
				value: `string`,
			},
		},
		{
			name: `input:change`,
			data: {
				value: `string`,
			},
		},
		{
			name: `input:focus`,
		},
		{
			name: `input:blur`,
		},
	],
	methods: [
		{
			name: `setSlottedType`,
			params: [
				{
					name: `kind`,
					type: `string`,
					description: `The native type to show, such as text or password.`,
				},
			],
			description: `Set the slotted input type. The shadow face takes its type from the template, so this returns without writing one.`,
		},
	],
	sections: [
		{
			title: `Sizes`,
			body: `size is sm, md or lg. The shell's block size reads the control scale: sm is --control-size-sm (2rem), md is --control-size-md (2.25rem) and lg is --control-size-lg (2.5rem). --input-pad-inline is the shell's inline padding at every size. Unset, sm is 0.55rem, md is 0.7rem and lg is 0.9rem. A parent that frames the input itself sets it to 0.`,
		},
		{
			title: `Form`,
			body: `Extends FormControl. el.value is the text. valueAsNumber reads a number or range field, valueAsDate a date field at UTC midnight, and valueAsString the submitted text. data-filled follows a non-empty value. A named control publishes that string, or null when it is empty. validityAnchor() is the native input. type, pattern, minlength, maxlength, min, max, and step mirror onto the outer form, and input and change re-sync that report. name, autocomplete, and required stay on the native input. A face the user has edited into a failed check (:user-invalid: required and emptied, too short, a pattern miss) takes the error rim. A check that fails before any edit shows only on a submit or reportValidity(), as on a native field.

Enter in a text-like field submits the form, as from a native text field: it clicks the form's first submit button, or, with none, submits a form that holds no other text field. A disabled first button stops it, an invalid field shows the validity note instead, and a keydown listener that calls preventDefault stops it. An Enter that confirms an input-method composition submits nothing. A ui-input inside ui-password, ui-input-mask or ui-search-input submits that control's form.

A light \`<input slot="input">\` replaces the shadow face. validityAnchor() returns that input. focus, blur, select, and the constraint report use the same accessor. isFormControl() is false in this mode, so the host does not publish a second value. The author's type, name, id, autocomplete, and required stay on that input. Disabled, readonly, and aria are applied to it. The model's value is written to it once for each value the model takes: a password manager can fill a light input without an input event, and a value that differs while the model has said nothing new is that fill, so a later sync (a change of type, of aria, of disabled) leaves it alone and the form reads the input. Its input and change events still leave the host. The component emits input:input and input:change with detail.data { value }, and input:focus and input:blur with an empty object. The prefix is state.feature, which defaults to input. Layer order wins for the shadow face, so its box is a normal declaration. The light input is painted by the tree it sits in, so slotted-face.css resets that box with important. A component that forwards the input adopts the same sheet. The placeholder's color and case are --field-placeholder-color and --field-placeholder-transform, which the base placeholder rule paints in whichever tree the input sits in. Focus paints no ring. A light \`<input type="search" slot="input">\` keeps the UA cancel button, because Chromium rejects \`::slotted()::-webkit-search-cancel-button\`.`,
		},
		{
			title: `Clear motion`,
			body: `A host that clears the field sets data-clearing on it, and the text sweeps out toward the inline end as it blurs and fades. The host then empties the value and removes the attribute in one write. ui-search-input does this for its clear button. prefers-reduced-motion lands the clear at once.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c1a6af74d5418e63fdb270a4116f30e04391649cdb47b3966fa1c971551afd43`,
			'index.css': `ef64b6ed463ca34756ea72724448a48bebdab9202942f53bfd49fca86193a3db`,
			'index.js': `8e91b7e21a48af889373a3ab2b6c23aaf55e2ad972ba78c14b58a5261ae5c735`,
			'manifest.js': `74ff3ddc99ed4635302ff8938a5af6725a41d61cb14aaf72a05a192482da86c4`,
		},
	},
};
export default manifest;
