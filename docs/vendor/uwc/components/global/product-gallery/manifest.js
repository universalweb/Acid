/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `product-gallery`,
	tag: `ui-product-gallery`,
	className: `UIProductGallery`,
	dirName: `product-gallery`,
	version: `1.0.4`,
	description: `ui-product-gallery — A product's pictures on a stage, with a rail of thumbnails. It is a UIGallery preset. Cover fit, dots, no lightbox / toolbar / copy.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-product-gallery
  .state.items=\${this.state.shots}
  .state.showThumbs=\${true}
  @gallery:select=\${this.handleSelect}></ui-product-gallery>`,
			js: `// gallery:select detail.data is index, item.
// gallery:open detail.data is index, item, and gallery:close detail.data is index.
// Both belong to the lightbox, which this preset leaves off.
// gallery:download forwards what a download produced.
static state = {
  picked: 0,
  shots: [
    {
      id: 'front',
      src: '/images/front.jpg',
      alt: 'Front of the case',
    },
    {
      id: 'side',
      src: '/images/side.jpg',
      alt: 'Side of the case',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.index;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			description: `The shots, in order: { id?, src, alt?, caption? }. The array is never written to.`,
			sample: [
				{
					id: `robot`,
					src: `/images/robot-frien.jpg`,
					alt: `A small white robot in a blue UWC cape`,
				},
				{
					id: `mascots`,
					src: `/images/uwc-cats.jpg`,
					alt: `The UWC mascots poster`,
				},
				{
					id: `mino`,
					src: `/images/mino-viat-gundum.jpg`,
					alt: `Mino the cat in mech armour`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Shot id. Empty falls through to the address.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `Picture address.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `Picture text. Empty keeps the label.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Caption when caption is empty, and picture text when alt is empty.`,
				},
				{
					name: `heading`,
					type: `string`,
					optional: true,
					description: `Title over the picture.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `Title when heading is empty.`,
				},
				{
					name: `caption`,
					type: `string`,
					optional: true,
					description: `Line under the picture.`,
				},
				{
					name: `subtitle`,
					type: `string`,
					optional: true,
					description: `A second line under the caption.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A longer line under the caption.`,
				},
				{
					name: `captionAlign`,
					type: `string`,
					optional: true,
					description: `start, center, or end.`,
					values: [
						`start`,
						`center`,
						`end`,
					],
				},
			],
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The shot on the stage. A thumbnail, a dot, or previous and next write it.`,
		},
		{
			name: `fit`,
			type: `string`,
			default: `'cover'`,
			description: `How the stage crops the shot: cover or contain. Any other value is contain.`,
			values: [`cover`, `contain`],
		},
		{
			name: `showDots`,
			type: `boolean`,
			default: `true`,
			description: `The dots under the stage.`,
		},
		{
			name: `showNav`,
			type: `boolean`,
			default: `true`,
			description: `Previous and next.`,
		},
		{
			name: `showThumbs`,
			type: `boolean`,
			default: `true`,
			description: `The thumbnail rail.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'viewer'`,
			description: `viewer is the stage and the rail. grid is the tiles alone. Any other value is viewer.`,
			values: [`viewer`, `grid`],
		},
		{
			name: `lightbox`,
			type: `boolean`,
			default: `false`,
			description: `Off. A press stays on the stage.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `Off. The stage does not take a press of its own.`,
		},
		{
			name: `showToolbar`,
			type: `boolean`,
			default: `false`,
			description: `Off. The stage has no toolbar.`,
		},
		{
			name: `showFlip`,
			type: `boolean`,
			default: `false`,
			description: `Off. No flip tools.`,
		},
		{
			name: `showZoom`,
			type: `boolean`,
			default: `false`,
			description: `Off. No zoom tools.`,
		},
		{
			name: `showRotate`,
			type: `boolean`,
			default: `false`,
			description: `Off. No rotate tools.`,
		},
		{
			name: `showDownload`,
			type: `boolean`,
			default: `false`,
			description: `Off. No download tool.`,
		},
		{
			name: `showHeading`,
			type: `boolean`,
			default: `false`,
			description: `Off. No heading under the shot.`,
		},
		{
			name: `showCaption`,
			type: `boolean`,
			default: `false`,
			description: `Off. No caption under the shot.`,
		},
		{
			name: `showSubtitle`,
			type: `boolean`,
			default: `false`,
			description: `Off. No subtitle under the shot.`,
		},
		{
			name: `showDescription`,
			type: `boolean`,
			default: `false`,
			description: `Off. No longer note under the shot.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--gallery-thumb-inline-size`,
			default: `3.5rem`,
			description: `Width of a thumbnail in the rail.`,
		},
	],
	events: [
		{
			name: `gallery:select`,
		},
		{
			name: `gallery:open`,
		},
		{
			name: `gallery:close`,
		},
		{
			name: `gallery:download`,
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b425d932ed174f39d8ef21ed95f247947bc5156cda36de4147e5e0451d6b89d0`,
			'index.css': `84b6014c3caaf8bb7aaf01cb082ed400646ec27573be6a896cccae0484e35f8d`,
			'index.js': `93997a2d899540cc263ec5f08ec9d09760c2e5db613a30a8d9310da8142ee1b7`,
			'manifest.js': `df28256c5a3928b4564c590cf02da9bf43b2d7cee0d9830fb1c27e1a08b08b60`,
		},
	},
};
export default manifest;
