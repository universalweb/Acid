/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `swatch-group`,
	tag: `ui-swatch-group`,
	className: `UISwatchGroup`,
	dirName: `swatch-group`,
	version: `1.2.1`,
	description: `ui-swatch-group — exclusive picker of fills: colours, or pictures such as fabrics, patterns or banners. Fills, not labelled segments — that is why this is not ui-toggle-group. Circles in a wrapping row, or wide tiles in an even grid across the group's width. Binds \`items\` via list(); each <ui-swatch> owns its render from {value, label?, color, image?, disabled?}. The group paints \`active\` and the shape on each row and does not write the item.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-swatch-group
  .state.items=\${this.state.colors}
  .state.value=\${this.state.color}
  @swatch-group:change=\${this.handleColor}></ui-swatch-group>`,
			js: `// swatch-group:change detail.data is value.
static state = {
  color: 'sand',
  colors: [
    {
      value: 'oxblood',
      label: 'Oxblood',
      color: 'oklch(0.42 0.12 25)',
    },
    {
      value: 'sand',
      label: 'Sand',
      color: 'oklch(0.78 0.04 85)',
    },
    {
      value: 'ink',
      label: 'Ink',
      color: 'oklch(0.28 0.04 260)',
    },
  ],
};
handleColor(domEvent) {
  this.state.color = domEvent.detail.data.value;
}`,
		},
		{
			title: `Sold out`,
			html: `<ui-swatch-group
  .state.items=\${this.state.colors}
  .state.value=\${this.state.color}
  @swatch-group:change=\${this.handleColor}></ui-swatch-group>`,
			js: `// swatch-group:change detail.data is value. A disabled swatch emits nothing.
static state = {
  color: 'oxblood',
  colors: [
    {
      value: 'oxblood',
      label: 'Oxblood',
      color: 'oklch(0.42 0.12 25)',
    },
    {
      value: 'sand',
      label: 'Sand, sold out',
      color: 'oklch(0.78 0.04 85)',
      disabled: true,
    },
  ],
};
handleColor(domEvent) {
  this.state.color = domEvent.detail.data.value;
}`,
		},
		{
			title: `Picture tiles`,
			html: `<ui-swatch-group
  .state.shape=\${'tile'}
  .state.items=\${this.state.banners}
  .state.value=\${this.state.banner}
  @swatch-group:change=\${this.handleBanner}></ui-swatch-group>`,
			js: `// A banner picker: each tile shows the picture it picks.
static state = {
  banner: 'dunes',
  banners: [
    {
      value: 'dunes',
      label: 'Dunes',
      image: '/images/banners/dunes.jpg',
    },
    {
      value: 'harbour',
      label: 'Harbour',
      image: '/images/banners/harbour.jpg',
    },
  ],
};
handleBanner(domEvent) {
  this.state.banner = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The options. Each is { value, label?, color?, image?, disabled? } and renders as a ui-swatch keyed by value.`,
			sample: [
				{
					value: `oxblood`,
					label: `Oxblood`,
					color: `oklch(0.42 0.12 25)`,
				},
				{
					value: `sand`,
					label: `Sand`,
					color: `oklch(0.78 0.04 85)`,
				},
				{
					value: `ink`,
					label: `Ink`,
					color: `oklch(0.28 0.04 260)`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The option value. The group keys the swatch by it.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name. Empty keeps the value.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The fill colour.`,
				},
				{
					name: `image`,
					type: `string`,
					optional: true,
					description: `A picture over the colour.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `True ignores a press.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The selected value. A press writes it and emits swatch-group:change. A press on the selected swatch emits nothing. el.value reads and writes it; a write from code sends no event.`,
			sample: `oxblood`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg sets the swatch diameter to 1.15rem, 1.5rem or 1.85rem, and the narrowest tile to 6rem, 8rem or 10rem. Anything else is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `shape`,
			type: `string`,
			default: `'circle'`,
			description: `circle: dots in a wrapping row, the group as wide as they are. tile: wide tiles at --swatch-tile-ratio in an even grid that fills the group's width, as many columns as fit at the narrowest tile. Anything else is circle.`,
			values: [`circle`, `tile`],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named group publishes the selected value, and nothing while it is empty.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects a group with nothing selected.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks every swatch. An item's own disabled still applies while the group is enabled. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `swatch-group:change`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Single-select; \`value\` is the selected id. Emits swatch-group:change { value }.`,
		},
		{
			title: `Tiles`,
			body: `shape tile is for a choice that is a picture worth seeing whole: a profile banner, a cover, a background. The tiles divide the group's width into equal columns, so a short last row keeps the tile size rather than stretching. The selected tile carries the same ring as a circle.`,
		},
		{
			title: `Form`,
			body: `Extends FormControl. A named group publishes the selected value, and nothing while it is empty; required then sets valueMissing. A reset puts back the value it held when it connected. The validity anchor is the selected swatch's button, else the first swatch's.`,
		},
	],
	related: [
		`ui-swatch`,
		`ui-color-picker`,
		`ui-toggle-group`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e3c08246a0434ca86d1a60f71632a57aac595d46dfa0f40f98e34d35dc7ad50a`,
			'index.css': `56a384f237dc9187730c1ca70bb5feca1e941bc37018a3fe78459e650ab4b315`,
			'index.js': `ce04f05ece8e1d29e258118dc244ed2b36ab5469a2cc26553fa8c199d0b0555e`,
			'manifest.js': `19cfd9a208a48b49bf1d8aa274ed5daf0c717a464e7e23aef5d4dbd5ad6918df`,
		},
	},
};
export default manifest;
