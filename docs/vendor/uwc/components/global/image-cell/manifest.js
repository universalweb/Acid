/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `image-cell`,
	tag: `ui-image-cell`,
	className: `UIImageCell`,
	dirName: `image-cell`,
	version: `2.1.2`,
	description: `One picture in a grid, with a glass caption, that fades in over a skeleton and zooms in a frame that stays put. Under the pointer the picture grows to 1.08 and the art edge's light line brightens. With an address it is a link. Without one, a press selects it.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-image-cell
  .state.src=\${this.state.src}
  .state.alt=\${'A small white robot in a blue UWC cape'}
  .state.caption=\${'Robot friend'}
  @image-cell:select=\${this.handleSelect}></ui-image-cell>`,
			js: `// image-cell:select detail.data is index, selected and item. item carries src, alt, caption and href.
static state = {
  src: '/images/robot-frien.jpg',
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.item.src;
}`,
		},
		{
			title: `A link`,
			html: `<ui-image-cell
  .state.src=\${'/images/mino-viat-gundum.jpg'}
  .state.alt=\${'Mino the cat in mech armour'}
  .state.caption=\${'A link to UIImage'}
  .state.href=\${'/media/UIImage/'}></ui-image-cell>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `The picture's address. A new one shows the skeleton again until that picture loads or fails.`,
			sample: `/images/mino-viat-gundum.jpg`,
		},
		{
			name: `alt`,
			type: `string`,
			default: `''`,
			description: `Text for the picture when it does not load.`,
			sample: `Mino the cat in mech armour`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `Words on the glass band at the foot. Empty draws no band.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `Set, the cell is a link. Empty, it is a button and a press emits image-cell:select.`,
		},
		{
			name: `index`,
			type: `number`,
			default: `0`,
			description: `The picture's place. ui-image-list writes it.`,
		},
		{
			name: `selectable`,
			type: `boolean`,
			default: `false`,
			description: `A press picks the cell, and a press on a picked cell lets it go. A check disc shows. The list sets it while selection is single or multiple.`,
		},
		{
			name: `selected`,
			type: `boolean`,
			default: `false`,
			description: `This picture is picked. The frame steps in to 0.88 and the check disc fills. A press flips it while selectable. Inside a list, the list writes it from its own picks.`,
		},
		{
			name: `opensDialog`,
			type: `boolean`,
			default: `false`,
			description: `A press opens a dialog. The button announces it, unless the cell is selectable. The list writes it from lightbox or opensDialog.`,
		},
		{
			name: `outerCorners`,
			type: `string`,
			default: `''`,
			description: `The cell's corners that are corners of the set, space separated: start-start, start-end, end-start, end-end. Each takes --image-cell-edge-radius. Empty keeps every corner the cell's own.`,
		},
		{
			name: `artEdge`,
			type: `boolean`,
			default: `true`,
			description: `The dark rim and the light line round the picture. False drops both, so cells that meet edge to edge show no seams.`,
		},
		{
			name: `naturalAspect`,
			type: `boolean`,
			default: `false`,
			description: `The cell takes its picture's own shape instead of the list's ratio. width and height size it before the load, else the loaded size, and a square until then.`,
		},
		{
			name: `width`,
			type: `number`,
			default: `0`,
			description: `The picture's width in pixels, when the item knows it. It sizes the cell before the picture loads.`,
		},
		{
			name: `height`,
			type: `number`,
			default: `0`,
			description: `The picture's height in pixels, when the item knows it. It sizes the cell before the picture loads.`,
		},
		{
			name: `loadedWidth`,
			type: `number`,
			default: `0`,
			description: `The loaded picture's width in pixels, read at its load. A new src clears it.`,
			derived: true,
		},
		{
			name: `loadedHeight`,
			type: `number`,
			default: `0`,
			description: `The loaded picture's height in pixels, read at its load. A new src clears it.`,
			derived: true,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `The picture has loaded or failed. The image's load and error events write it, and a new src clears it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--image-cell-aspect`,
			default: `1 / 1`,
			description: `The cell's ratio. The list writes it on the grid from aspect.`,
		},
		{
			name: `--image-cell-fit`,
			default: `cover`,
			description: `How the picture fills the cell. The list writes it on the grid from fit.`,
		},
		{
			name: `--image-cell-radius`,
			default: `var(--radius-md)`,
			description: `The corner. The list writes it on the grid from radius.`,
		},
		{
			name: `--image-cell-edge-radius`,
			default: `var(--radius-md)`,
			description: `The radius of a corner the list names in outerCorners. Other corners keep --image-cell-radius.`,
		},
		{
			name: `--image-cell-check-rest`,
			default: `0`,
			description: `1 while the list holds a pick, so the check disc shows on every selectable cell. The list writes it on the grid.`,
		},
		{
			name: `--image-cell-caption-filter`,
			default: `blur(0.75rem) saturate(1.2)`,
			description: `The glass of the caption band.`,
		},
	],
	events: [
		{
			name: `image-cell:select`,
			data: {
				index: `number`,
				selected: `boolean`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Look`,
			body: `Under the pointer, and under the keys, the picture grows to 1.08 inside a frame that stays put, and the art edge's light line brightens. A focused cell draws its ring on ::after. The caption is a glass band. A check disc waits at the start corner of a cell that can be picked, and a picked picture's frame steps in to 0.88.`,
		},
		{
			title: `Loading`,
			body: `A ui-skeleton covers the picture until its load or error event. A new src shows the skeleton again.`,
		},
	],
	related: [`ui-image-list`, `ui-skeleton`],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b2b51ffadb3f84490c888772b0cc43f410234e9860e1cd1bee154c61cf01ffe3`,
			'index.css': `cb4ea28795951fdfe1f7fda0d671c50b7aa46732239162f414a30a043a460f6f`,
			'index.js': `02f94785d9bb5df40221e91c088a550b0cee6fcd721aa7394935bad15ff277ed`,
			'manifest.js': `ca0e14c412df879b026a518d579a3bdb66d2148fd6139f57e89ce9af99946aed`,
		},
	},
};
export default manifest;
