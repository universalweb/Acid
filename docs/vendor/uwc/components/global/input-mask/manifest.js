/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `input-mask`,
	tag: `ui-input-mask`,
	className: `UIInputMask`,
	dirName: `input-mask`,
	version: `1.1.0`,
	description: `Pattern mask over ui-input. mask is required. 9 is a digit, a is a letter, * is alphanumeric, and any other character is a literal. ? marks the rest optional and is not a slot. The field rejects a character that does not fit, and an empty mask accepts nothing.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-input-mask .state.mask=\${'999-99-9999'} .state.slotChar=\${'_'}
    @input-mask:complete=\${this.onDone}></ui-input-mask>`,
			js: `  import { UIInputMask } from './index.js';
  const host = new UIInputMask({ mask: '(999) 999-9999' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `mask`,
			type: `string`,
			default: `''`,
			description: `Required pattern. 9 digit, a letter, * alphanumeric. Any other character is a literal. ? marks the rest optional and is not a buffer position. An empty mask accepts nothing.`,
			sample: `999-99-9999`,
		},
		{
			name: `slotChar`,
			type: `string`,
			default: `_`,
			description: `Placeholder for an unfilled slot. A multi-character string maps by position, then repeats its first character.`,
		},
		{
			name: `autoClear`,
			type: `boolean`,
			default: `true`,
			description: `On blur, clear the field when the required part is incomplete.`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `Masked field text. A programmatic write is normalized and emits nothing. unmaskedValue is the slot characters only.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `Passed through to ui-input.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Passed through to ui-input.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Passed through to ui-input. Edits are ignored.`,
		},
		{
			name: `invalid`,
			type: `boolean`,
			default: `false`,
			description: `Passed through to ui-input.`,
		},
		{
			name: `readonly`,
			type: `boolean`,
			default: `false`,
			description: `Reaches the inner ui-input. The readonly attribute sets it. A read-only field skips validation, as a native input does, and edits are ignored.`,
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
			name: `autocomplete`,
			type: `string`,
			default: `''`,
			description: `Reaches the inner ui-input. The autocomplete attribute sets it.`,
		},
		{
			name: `inputmode`,
			type: `string`,
			default: `''`,
			description: `Reaches the inner ui-input. The inputmode attribute sets it. An author inputmode wins over the mask's own.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `input-mask:input`,
			data: {
				value: `string`,
				unmaskedValue: `string`,
			},
		},
		{
			name: `input-mask:change`,
			data: {
				value: `string`,
				unmaskedValue: `string`,
			},
		},
		{
			name: `input-mask:complete`,
			data: {
				value: `string`,
				unmaskedValue: `string`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl and publishes itself. value and the submission are the masked text. data-filled follows a non-empty mask. The inner ui-input is not the form owner. The wrapper holds it by ref: nestedControl() returns this.refs.field ?? null, never a search of its tree, and it is null before the first render. validityFlags() reads that ref on every validity sync, the one at mount included, and validityAnchor() reads it when that sync has a report. The wrapper passes controlDisabled() and name through. The validity report and the anchor are the inner input's.`,
		},
		{
			title: `Editing`,
			body: `beforeinput owns every edit. The caret skips literals. Paste is filtered to the slots. Backspace and Delete step over a literal onto the neighboring slot. A rejected character changes nothing, including a selection. input-mask:input fires for each user edit, including a blur that changes the text. input-mask:change fires on blur when the masked text differs from the focus-time value. input-mask:complete fires when the required part becomes complete. Escape restores the focus-time value and calls preventDefault only when the raw slots differ from the focus-time raw value. A programmatic write normalizes the text, emits no event, and moves the focus-time values.`,
		},
		{
			title: `Masking`,
			body: `Mask buffer tokens, slotChar, the optional marker ?, autoClear, and the buffer engine. value is always the masked text. unmaskedValue, and every input, change, and complete payload, carry the raw slots. There is no unmask model flag.

Edits go through beforeinput, not keypress. A rejected character does not delete a selection. Enter does not blur the field. An empty focus does not show the placeholder buffer.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b669c0482329672114ffcd1dcfc3c62a0cb929fea577a4fd1d95f92d72839d4d`,
			'index.css': `05299af5758446883600edb1a0a94a07b76d0410d8c6a489f4a7f55d44475fef`,
			'index.js': `2869872e3a16804c86efc0e7a2e018efbbac21a802a10dba8d92a2fcff4ccb0c`,
			'manifest.js': `69e2b0541b37142b0fefec04ba76b398e4a7bee14d71e39b39062369e56712b2`,
		},
	},
};
export default manifest;
