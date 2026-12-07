/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `label`,
	tag: `ui-label`,
	className: `UILabel`,
	dirName: `label`,
	version: `1.0.4`,
	description: `ui-label — A label for a form control. Optional required marker and description line. Use with forId to associate a control.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-label
  .state.text=\${'Email'}
  .state.forId=\${'email'}
  .state.required=\${true}
  .state.description=\${'We never share this.'}></ui-label>
<ui-input
  id="email"
  .state.value=\${this.state.email}
  @input:input=\${this.handleEmail}></ui-input>`,
			js: `// input:input detail.data is value.
// forId is the host id of the control this label names.
static state = {
  email: '',
};
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}`,
		},
		{
			title: `Disabled`,
			html: `<ui-label
  .state.text=\${'Locked'}
  .state.disabled=\${true}></ui-label>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The label words. Slot content follows them in the same line.`,
			sample: `Email`,
		},
		{
			name: `forId`,
			type: `string`,
			default: `''`,
			description: `Id of the control this label names. Empty ties it to nothing.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `Draws a marker after the words.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A second line under the words. Empty leaves it out.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Dims the label.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Extra words after text, in the same line.`,
		},
	],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b9b047fbbdf446a1c4066a1414b3a8f4749232159f2c6e357a25dcb352b06864`,
			'index.css': `736b300e700301e9654b9f4a968f42d721eb6854b2fd59223e16eb2b33d7e4dc`,
			'index.js': `a737c7e93905e2e2eedffcdf78f1b9258e3f2cde6a1c1b8af5f4332fbca8c33b`,
			'manifest.js': `8d7d1eec4e2883ac1b72aebb91ed2663410e669f969b8baaa24480a4ea46eb3d`,
		},
	},
};
export default manifest;
