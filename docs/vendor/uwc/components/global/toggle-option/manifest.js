/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `toggle-option`,
	tag: `ui-toggle-option`,
	className: `UIToggleOption`,
	dirName: `toggle-option`,
	version: `1.0.3`,
	description: `ui-toggle-option — one option of a ui-toggle-group: a value and label, shown pressed while active. A press emits toggle-group:select.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-toggle-group
  .state.value=\${this.state.mode}
  .state.items=\${this.state.modes}
  @toggle-group:change=\${this.handleMode}></ui-toggle-group>`,
			js: `// ui-toggle-group draws one ui-toggle-option per item. A page does not place the row.
// toggle-group:change detail.data is value, values, source.
static state = {
  mode: 'on',
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
    },
  ],
};
handleMode(domEvent) {
  this.state.mode = domEvent.detail.data.value;
}`,
		},
		{
			title: `Disabled`,
			html: `<ui-toggle-group
  .state.value=\${this.state.mode}
  .state.items=\${this.state.modes}
  @toggle-group:change=\${this.handleMode}></ui-toggle-group>`,
			js: `// A disabled item ignores its own press. The group still owns the value.
// toggle-group:change detail.data is value, values, source.
static state = {
  mode: 'off',
  modes: [
    {
      value: 'off',
      label: 'Off',
    },
    {
      value: 'on',
      label: 'On',
      disabled: true,
    },
  ],
};
handleMode(domEvent) {
  this.state.mode = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The choice key. toggle-group:select carries it. The group matches the row by this.`,
			sample: `grid`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The choice words. Empty shows value.`,
			sample: `Grid`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `The row is the picked one. The group writes it.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `This choice ignores presses.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--toggle-option-font`,
			default: `var(--text-sm)`,
			description: `Type size of the choice.`,
		},
		{
			name: `--toggle-option-padding`,
			default: `0.4rem 0.8rem`,
			description: `Padding inside the choice.`,
		},
		{
			name: `--toggle-option-pressed-bg`,
			default: `transparent`,
			description: `Fill of the picked choice.`,
		},
	],
	events: [
		{
			name: `toggle-group:select`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b4b03ff4d862224d89e9fbd1e67b1e6e7e25ef12fe2ccc9909f327a35794a8d6`,
			'index.css': `224761fb9a885c3827039e1023498a80d1a808aacd0b541dd99517c0a8756d0c`,
			'index.js': `53e1e561e8c78b5a65db5d77ece7413243b21006140c5421bf4dffa452521584`,
			'manifest.js': `43b15fcc0d2cc09bf3a68f440d0edd6f975065a26d4751ba9df38c636d4d16a7`,
		},
	},
};
export default manifest;
