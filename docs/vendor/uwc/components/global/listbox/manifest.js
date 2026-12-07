/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `listbox`,
	tag: `ui-listbox`,
	className: `UIListbox`,
	dirName: `listbox`,
	version: `1.3.4`,
	description: `ui-listbox — A list of options shown in place, for picking one or several. It is an inline ui-menu. Single or multiple. Select-all is showToggleAll. A second click clears a single value because deselectable is true. Rows only, no face. listbox:change is { value, values, item, items }. values is the inbound seed and the live set is liveValues.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-listbox
  .state.items=\${this.state.items}
  .state.value=\${this.state.value}
  @listbox:change=\${this.handlePick}></ui-listbox>`,
			js: `// listbox:change detail.data is value, values, item, items.
static state = {
  value: 'a',
  items: [
    {
      value: 'a',
      label: 'Alpha',
    },
    {
      value: 'b',
      label: 'Beta',
    },
  ],
};
handlePick(domEvent) {
  this.state.value = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows. Each is { value, label }. id is the key when value is absent.`,
			sample: [
				{
					value: `a`,
					label: `Alpha`,
				},
				{
					value: `b`,
					label: `Beta`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The picked value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row words. Empty uses the value.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row key when value is absent.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked value. A second click clears it.`,
			sample: `a`,
		},
		{
			name: `selection`,
			type: `string`,
			default: `'single'`,
			description: `none clears the set. single is one value. multiple toggles a set. Any other word is none.`,
			values: [
				`none`,
				`single`,
				`multiple`,
			],
		},
		{
			name: `showToggleAll`,
			type: `boolean`,
			default: `false`,
			description: `A select-all row. It applies when selection is multiple.`,
		},
		{
			name: `filter`,
			type: `boolean`,
			default: `false`,
			description: `A field that filters the rows by label and value.`,
		},
		{
			name: `maxHeight`,
			type: `string`,
			default: `'16rem'`,
			description: `Cap on the row list. Empty is 14rem. Any other length works.`,
			values: [
				`12rem`,
				`16rem`,
				`24rem`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `listbox:change`,
			data: {
				value: `string or null`,
				values: `array`,
				item: `object or null`,
				items: `array`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `86f843c40e8c09119b9e5c66ddfdabe11b9ff2739137896ea4aa8495a9c8a295`,
			'index.css': `e79dc2834578e8e2b15e727e6ac6c25e76ce88befbd20f03781cb80c485cc43b`,
			'index.js': `71c70728430f843c4e3294d2e46f2b7ddc4d10c7e4583fced6a36d913c7eee55`,
			'manifest.js': `624acef3555f502c81bcbb129c222a862fdd436eab6eee20859f4dadd8e74b2d`,
		},
	},
};
export default manifest;
