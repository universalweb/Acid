/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `control-center-tile`,
	tag: `ui-control-center-tile`,
	className: `ControlCenterTile`,
	dirName: `control-center-tile`,
	version: `1.2.2`,
	description: `One toggle tile in ui-control-center. The control is a metro part (core/metro/metro.css): the fill, the rim, the drop and the disc come from that sheet. A press flips checked and emits control-center-tile:toggle. A checked tile wears data-lit. A disabled tile fades to its dim.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-control-center-tile
  .state.itemId=\${'wifi'}
  .state.label=\${'Wi-Fi'}
  .state.icon=\${'wifi'}
  .state.checked=\${this.state.on}
  @control-center-tile:toggle=\${this.handleToggle}></ui-control-center-tile>`,
			js: `// control-center-tile:toggle detail.data is id, item, and checked.
// The center holds each tile.
static state = {
  on: false,
};
handleToggle(domEvent) {
  this.state.on = domEvent.detail.data.checked;
}`,
		},
		{
			title: `On`,
			html: `<button type="button" @click=\${this.handleOn}>On</button>
<ui-control-center-tile
  .state.itemId=\${'wifi'}
  .state.label=\${'Wi-Fi'}
  .state.icon=\${'wifi'}
  .state.checked=\${this.state.on}
  @control-center-tile:toggle=\${this.handleToggle}></ui-control-center-tile>`,
			js: `// control-center-tile:toggle detail.data is id, item, and checked.
// The center holds each tile.
static state = {
  on: false,
};
handleOn() {
  this.state.on = true;
}
handleToggle(domEvent) {
  this.state.on = domEvent.detail.data.checked;
}`,
		},
	],
	attributes: [
		{
			name: `itemId`,
			type: `string`,
			default: `''`,
			description: `The id on control-center-tile:toggle. The center copies id onto itemId before paint.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The words on the tile, in the chrome's case: --text-header-transform (uppercase by default).`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `The icon name.`,
		},
		{
			name: `checked`,
			type: `boolean`,
			default: `false`,
			description: `True wears data-lit. The face takes a tint of --metro-hue, the rim takes the hue, and the icon disc fills. The disc ink is --metro-ink. The theme accent is not used. A press flips it and emits the new value.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `True blocks the press. The face fades to its dim.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Paints the tile tone. Empty uses neutral.`,
		},
		{
			name: `hue`,
			type: `string`,
			default: `''`,
			values: [
				`violet`,
				`emerald`,
				`amber`,
				`sky`,
				`rose`,
				`blue`,
				`lime`,
				`magenta`,
				`coral`,
				`teal`,
				`gold`,
				`orchid`,
				`green`,
			],
			description: `A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime, magenta, coral, teal, gold, orchid or green. Empty takes the slot of the tile's place among the thirteen.`,
		},
		{
			name: `hueIndex`,
			type: `number`,
			default: `0`,
			description: `The tile's place in its grid. The panel sets it. It picks the hue when the tile names none.`,
		},
		{
			name: `glideHover`,
			type: `boolean`,
			default: `false`,
			owner: true,
			description: `The owner draws the hover. The tile keeps its rest border under the pointer.`,
		},
		{
			name: `floor`,
			type: `boolean`,
			default: `false`,
			description: `The panel sets it in its open floor plan. The tile floats on its own fill and a deeper drop in a grid of square cells, and its sizes follow its own width. The host carries its face, large or small, as data-floor, so the panel's grid spans its cells.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `''`,
			values: [`small`],
			description: `small is one cell in the open floor plan: the icon alone in a disc at the centre, and the label out of view as the control's name and shown as its tooltip. Anything else is a large tile, two cells each way. Outside the floor plan it changes nothing.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--metro-hue`,
			default: `var(--metro-violet, oklch(0.645 0.199 290))`,
			description: `The bold palette colour the tile writes from hue and hueIndex. metro.css reads it. Change the colour with hue or hueIndex.`,
		},
		{
			name: `--metro-ink`,
			default: `oklch(0.2 0.02 250)`,
			description: `The dark ink the tile writes for a filled disc. metro.css reads it.`,
		},
	],
	events: [
		{
			name: `control-center-tile:toggle`,
			data: {
				id: `string`,
				item: `object`,
				checked: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Colour`,
			body: `The control is a metro part. hueColor() is the tile's bold colour, written as --metro-hue, and --metro-ink is the palette's dark ink. controlElement() is the press an owner lights. focus() focuses that press.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c0dba6bcd48f6196b7e150438c88d3944f8e29c93f2010f5eff7705af28daad4`,
			'index.css': `3bcbedc7a06612bd1efc5a511ff39b88b11d0eb28643057ad829b637bd48ecab`,
			'index.js': `e9f9d0fe28b75ea575df5ce7b42dae6b80fd021334deefc6c2ce213c6695ccc4`,
			'manifest.js': `59854e31b7950341a5fba21fc36fa737f24d646fa9b8a9c039bf5c12c836fe25`,
		},
	},
};
export default manifest;
