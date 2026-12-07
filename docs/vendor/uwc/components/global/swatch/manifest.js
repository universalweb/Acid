/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `swatch`,
	tag: `ui-swatch`,
	className: `UISwatch`,
	dirName: `swatch`,
	version: `1.1.3`,
	description: `ui-swatch — one option in a <ui-swatch-group>: a colour, or a picture such as a fabric, a pattern or a banner. Receives its item as-is ({value, label?, color, image?, disabled?, active?}) and owns its render. The fill is the option, not a label. A circle by default; a tile is a wide rounded rectangle. On click it emits \`swatch:select\` (detail.data.value); the parent owns selection and sets \`active\`. Inside ui-swatch-group the group sets it, and the shape, from its own state.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-swatch
  .state.value=\${'oxblood'}
  .state.label=\${'Oxblood'}
  .state.color=\${'oklch(0.42 0.12 25)'}
  .state.active=\${this.state.picked === 'oxblood'}
  @swatch:select=\${this.handleSelect}></ui-swatch>`,
			js: `// swatch:select detail.data is value.
static state = {
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Sold out`,
			html: `<ui-swatch
  .state.value=\${'sand'}
  .state.label=\${'Sand, sold out'}
  .state.color=\${'oklch(0.78 0.04 85)'}
  .state.disabled=\${true}></ui-swatch>`,
			js: ``,
		},
		{
			title: `A picture`,
			html: `<ui-swatch
  .state.value=\${'tweed'}
  .state.label=\${'Tweed'}
  .state.image=\${'/images/tweed.jpg'}
  .state.color=\${'oklch(0.5 0.03 70)'}
  .state.active=\${this.state.picked === 'tweed'}
  @swatch:select=\${this.handleSelect}></ui-swatch>`,
			js: `// The colour shows while the picture loads.
static state = {
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The option value. swatch:select carries it.`,
			sample: `oxblood`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The screen-reader name. Empty uses value.`,
			sample: `Oxblood`,
		},
		{
			name: `color`,
			type: `string`,
			default: `''`,
			description: `The fill, any CSS color. Empty falls back to the muted text color.`,
			sample: `oklch(0.42 0.12 25)`,
		},
		{
			name: `image`,
			type: `string`,
			default: `''`,
			description: `A picture address. It covers the swatch, centred and cropped to its shape, over color, which shows while it loads and through any transparency.`,
		},
		{
			name: `shape`,
			type: `string`,
			default: `'circle'`,
			description: `circle, or tile: a rounded rectangle as wide as its host, at --swatch-tile-ratio. Anything else is circle. Inside ui-swatch-group the group sets it.`,
			values: [`circle`, `tile`],
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `Pressed: aria-pressed is true and a ring is drawn. Inside ui-swatch-group the group sets it from its value.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Dims the swatch. A press emits nothing.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--swatch-size`,
			default: `1.5rem`,
			description: `The diameter. ui-swatch-group sets it from its size.`,
		},
		{
			name: `--swatch-color`,
			default: `the muted text color`,
			description: `The fill. color writes it on the button, so a page value applies only while color is empty.`,
		},
		{
			name: `--swatch-image`,
			default: `none`,
			description: `The picture layer over the fill, a url(). image writes it on the button.`,
		},
		{
			name: `--swatch-tile-ratio`,
			default: `3 / 1`,
			description: `Width to height of a tile. A banner is 3 / 1; a cover is 16 / 9.`,
		},
	],
	events: [
		{
			name: `swatch:select`,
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
			'README.md': `7cc4bcf50ac8fe180cbfc4787628d30ed97414e6b07a3177ddb5d6ad4da5ef4f`,
			'index.css': `7bb0fd66d24444594db6039b2bafbfd107d9554681c74212666e3172b3e170a4`,
			'index.js': `3f7b7203d919ae98006576853c40bbe4185f825fe35461e00e5ca6b4d4cae3e4`,
			'manifest.js': `486e55f4529b561b3255fced0c9dc909cfaa42ece9935015eda515355648e6ed`,
		},
	},
};
export default manifest;
