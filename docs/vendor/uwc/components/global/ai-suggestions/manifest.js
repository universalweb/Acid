/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-suggestions`,
	tag: `ui-ai-suggestions`,
	className: `UIAiSuggestions`,
	dirName: `ai-suggestions`,
	version: `1.1.4`,
	description: `Starter chips for an empty chat. A press emits ai-suggestions:select. An empty list hides the block.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-suggestions
  .state.items=\${this.state.starters}
  @ai-suggestions:select=\${this.handleSelect}></ui-ai-suggestions>`,
			js: `// ai-suggestions:select detail.data is value, label, item.
static state = {
  picked: '',
  starters: [
    'Quote a swap',
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Disabled`,
			html: `<ui-ai-suggestions
  .state.heading=\${'Start here'}
  .state.disabled=\${true}
  .state.items=\${this.state.starters}></ui-ai-suggestions>`,
			js: `static state = {
  starters: [
    {
      label: 'Quote a swap',
      value: 'quote',
      icon: 'sparkles',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `'Try asking'`,
			description: `The line above the chips. Empty hides it.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Chips. A string, or { id?, label, value?, icon? }. Empty hides the block.`,
			sample: [
				{
					label: `Swap quote`,
					value: `Get a swap quote`,
					icon: `arrow-left-right`,
				},
				{
					label: `Network fees`,
					value: `What are the network fees?`,
				},
				{
					label: `Relay status`,
					value: `Show relay status`,
					icon: `activity`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `A chip id. Empty uses the label, then the value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the chip. Empty uses the value, then the id. A string item is the label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The value a press reports. Empty uses the label, then the id. A string item is the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A lead glyph. A string item has none.`,
				},
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables every chip. A press does not emit.`,
		},
		{
			name: `rows`,
			type: `array`,
			default: `[]`,
			description: `One chip per item, with the block's disabled flag copied on. Written from items. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The value a press reports.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the chip.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The lead glyph. Empty shows none.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					description: `The chip cannot be pressed. Copied from the block's disabled flag.`,
				},
				{
					name: `index`,
					type: `number`,
					description: `The chip's place in items. The select event reads the source item there.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-suggestions:select`,
			data: {
				value: `string`,
				label: `string`,
				item: `object`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `90f73d3a2adca238a6a71ac241aa7a28cfef7238285375b628a9aac39c8946de`,
			'index.css': `552a189dbafcfc65f9fd96eaa831ebc75908ab298e5ff80453016f0489cb287c`,
			'index.js': `ce5db3cd371702a6e14c95bb997057e9cb728f86867eaa4f954acb03492886a3`,
			'manifest.js': `36ed1ddc15ec3b3d455061e70cf884919621b8e69bfd4927cf5a310765a20d79`,
		},
	},
};
export default manifest;
