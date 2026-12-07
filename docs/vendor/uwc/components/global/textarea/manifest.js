/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `textarea`,
	tag: `ui-textarea`,
	className: `UITextarea`,
	dirName: `textarea`,
	version: `1.3.0`,
	description: `ui-textarea — A multi-line text field, styled like the single-line input. It shares the shell language of ui-input (tone / size / disabled / readonly / invalid). Emits textarea:input and textarea:change with { value }. aria names the native textarea, so a ui-field around it names it with the field label.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-field .state.label=\${'Notes'}>
    <ui-textarea .state.rows=\${3}></ui-textarea>
  </ui-field>`,
			js: `  import { UITextarea } from './index.js';
  const host = new UITextarea();
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The text. el.value reads and writes it. Null and undefined write as an empty string. A write sends no event.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `The hint while the field is empty.`,
			sample: `Notes`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named control publishes the text, or nothing when it is empty.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			description: `default is the resting shell. error marks it. invalid forces error. Any other word draws the resting shell.`,
			values: [`default`, `error`],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Each sets the type size. Any other word draws the resting type.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `rows`,
			type: `number`,
			default: `4`,
			description: `The starting height, in lines.`,
		},
		{
			name: `maxlength`,
			type: `number`,
			default: `0`,
			description: `Most characters the field keeps. 0 leaves the limit off.`,
		},
		{
			name: `minlength`,
			type: `number`,
			default: `0`,
			description: `The least characters a form accepts. 0 leaves the check off.`,
		},
		{
			name: `autoResize`,
			type: `boolean`,
			default: `false`,
			description: `The field grows with its words and gives the height back when they are cleared.`,
		},
		{
			name: `readonly`,
			type: `boolean`,
			default: `false`,
			description: `The field shows its text and ignores edits.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The field ignores input.`,
		},
		{
			name: `invalid`,
			type: `boolean`,
			default: `false`,
			description: `Marks the field and forces tone error.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty field. Once the user empties it and leaves it, its rim takes the error tone.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover hint on the native textarea. It is never a native title.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the native textarea, keyed by suffix ({ label: 'Notes' } writes aria-label). ui-field writes its label here when the author left it empty. invalid stays owned by the invalid state.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The textarea name. It writes aria-label. ui-field sets it when the author left it empty.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--textarea-min-block-size`,
			default: `5rem`,
			description: `The least height of the field. A one-line box, such as a comment composer, sets a control size here and lets the field grow with its words.`,
		},
		{
			name: `--textarea-resize`,
			default: `vertical`,
			description: `The resize grip. none takes it away, for a field that follows its text.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Height`,
			body: `rows sets the starting height, and --textarea-min-block-size the least. With autoResize true the field is as tall as its words: it grows as they are typed and follows a value set from code, so a draft emptied after it is sent gives its height back.`,
		},
		{
			title: `Form`,
			body: `Extends FormControl. el.value reads and writes the text. Null and undefined write as an empty string. data-filled follows a non-empty value. A named control publishes that string, or null when it is empty. The textarea is the validity anchor. A face the user has edited into a failed check (:user-invalid: required and emptied, too short) takes the error rim. A check that fails before any edit shows only on a submit or reportValidity(), as on a native field.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5aa4bc54527d659d8f553b965414329a555e4bc14c6fa1f225495728610bed29`,
			'index.css': `b951c01549ebb3112044aff3ede2fb4618f72f11bfa96a74f7a52dedd236278a`,
			'index.js': `7fc0bcd3e3c79ec297acb930caf6e06131fb5eaf093225a1aaccf15daabba68e`,
			'manifest.js': `d30369cf949028e89af46f26ca9ec2eb96bdc70be82bba43dba3f30ee4ba00e1`,
		},
	},
};
export default manifest;
