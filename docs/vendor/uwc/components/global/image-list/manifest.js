/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `image-list`,
	tag: `ui-image-list`,
	className: `UIImageList`,
	dirName: `image-list`,
	version: `2.2.0`,
	description: `A set of pictures laid as a grid, an edge-to-edge mosaic, or a masonry of each picture's own shape. A picture zooms in a frame that stays put, its caption is a glass band, and it fades in over a skeleton. A press picks a picture, opens it, or follows its link. The list joins a form only while selection is single or multiple, submitting value or one entry per values item, and selection none submits nothing.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-image-list
  .state.items=\${this.state.pictures}></ui-image-list>`,
			js: `static state = {
  pictures: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
      caption: 'Robot friend',
    },
    {
      id: 'coin',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
      caption: 'Mino holds a coin',
    },
  ],
};`,
		},
		{
			title: `Picking`,
			html: `<ui-image-list
  .state.selection=\${'multiple'}
  .state.items=\${this.state.pictures}
  @image-list:change=\${this.handlePick}></ui-image-list>`,
			js: `// image-list:change detail.data is values: the picked ids, in the order they were picked.
// image-list:select detail.data is index and item, on every press that is not a link.
static state = {
  pictures: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
      caption: 'Robot friend',
    },
    {
      id: 'coin',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
      caption: 'Mino holds a coin',
    },
  ],
  picked: [],
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}`,
		},
		{
			title: `Lightbox`,
			html: `<ui-image-list
  .state.lightbox=\${true}
  .state.items=\${this.state.pictures}
  @image-list:open=\${this.handleOpen}></ui-image-list>`,
			js: `// image-list:open detail.data is index and item.
// image-list:close detail.data is index.
static state = {
  pictures: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
      caption: 'Robot friend',
    },
  ],
  index: 0,
};
handleOpen(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
		{
			title: `A link`,
			html: `<ui-image-list
  .state.items=\${this.state.pictures}></ui-image-list>`,
			js: `static state = {
  pictures: [
    {
      id: 'image',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
      caption: 'UIImage',
      href: '/media/UIImage/',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The pictures, in order. The list draws one ui-image-cell per item.`,
			sample: [
				{
					id: `robot`,
					src: `/images/robot-frien.jpg`,
					alt: `A small white robot in a blue UWC cape`,
					caption: `Robot friend`,
				},
				{
					id: `mascots`,
					src: `/images/uwc-cats.jpg`,
					alt: `The UWC mascots poster`,
					caption: `Mascots`,
				},
				{
					id: `mino`,
					src: `/images/mino-viat-gundum.jpg`,
					alt: `Mino the cat in mech armour`,
					caption: `Mino`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The pick's id. Without one the list uses src.`,
				},
				{
					name: `src`,
					type: `string`,
					description: `The picture's address.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `Text for the picture when it does not load.`,
				},
				{
					name: `caption`,
					type: `string`,
					optional: true,
					description: `Words on the glass band. Empty draws no band.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Set, the cell is a link and a press emits nothing.`,
				},
				{
					name: `width`,
					type: `number`,
					optional: true,
					description: `The picture's width in pixels. Masonry sizes the cell from it before the picture loads.`,
				},
				{
					name: `height`,
					type: `number`,
					optional: true,
					description: `The picture's height in pixels. Masonry sizes the cell from it before the picture loads.`,
				},
			],
		},
		{
			name: `layout`,
			type: `string`,
			default: `'grid'`,
			description: `grid, mosaic or masonry. Anything else is grid. grid keeps a gap and rounds every cell. mosaic lays the pictures edge to edge with no gap, and rounds only the set's outer corners. masonry runs on ui-collection's virtual masonry, so each picture keeps its own shape, mounts near the view and scrolls. It reads minimumColumnWidth only. The fixed columns count does not apply.`,
			values: [
				`grid`,
				`mosaic`,
				`masonry`,
			],
		},
		{
			name: `minimumColumnWidth`,
			type: `string`,
			default: `'10rem'`,
			description: `The narrowest a column may be when columns is 0. The list fits as many as the width holds.`,
		},
		{
			name: `columns`,
			type: `number`,
			default: `0`,
			description: `A count above 0 fixes the columns and wins over minimumColumnWidth, on grid and mosaic. 0 leaves the count to the width. Masonry reads minimumColumnWidth only. The fixed columns count does not apply.`,
		},
		{
			name: `maxHeight`,
			type: `string`,
			default: `null`,
			description: `A CSS length that bounds a masonry list, so the pictures scroll inside it. null grows with them, and the page scrolls.`,
		},
		{
			name: `gap`,
			type: `string`,
			default: `'sm'`,
			description: `A gap token between cells: none, 2xs, xs, sm, md, base, lg or xl. mosaic passes none. Other words are forwarded as written.`,
			values: [
				`none`,
				`2xs`,
				`xs`,
				`sm`,
				`md`,
				`base`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `aspect`,
			type: `string`,
			default: `'1 / 1'`,
			description: `The ratio of every cell. The list writes it as --image-cell-aspect on the grid.`,
		},
		{
			name: `fit`,
			type: `string`,
			default: `'cover'`,
			description: `How the picture fills the cell: cover or contain. Anything else is cover. Written as --image-cell-fit.`,
			values: [`cover`, `contain`],
		},
		{
			name: `radius`,
			type: `string`,
			default: `'md'`,
			description: `The corner: none, sm, md or lg. Anything else is md. Written as --image-cell-radius.`,
			values: [
				`none`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `selection`,
			type: `string`,
			default: `'none'`,
			description: `none, single or multiple. A press then picks the cell instead of opening it. Anything else is none. The list joins a form only while this is single or multiple.`,
			values: [
				`none`,
				`single`,
				`multiple`,
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked id under single selection. A second press on that picture clears it.`,
		},
		{
			name: `values`,
			type: `array`,
			default: `[]`,
			description: `The picked ids under multiple selection, in the order they were picked.`,
		},
		{
			name: `lightbox`,
			type: `boolean`,
			default: `false`,
			description: `A press that is not a pick opens the pictures in ui-media-lightbox, at the one pressed.`,
		},
		{
			name: `opensDialog`,
			type: `boolean`,
			default: `false`,
			description: `A host that opens its own dialog on image-list:select sets this, so each cell announces the dialog. The list opens nothing of its own.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `True while the lightbox is open. The list writes it.`,
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The picture the lightbox is on.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `The names passed through to the grid or the collection.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named list submits the pick while selection is single or multiple, and nothing while selection is none or the pick is empty.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects a list with nothing picked. An empty value, or an empty values list, counts as empty.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks the control. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Extra cells beside the items.`,
		},
	],
	cssVars: [
		{
			name: `--image-cell-aspect`,
			default: `1 / 1`,
			description: `Every cell's ratio, written on the grid from aspect.`,
		},
		{
			name: `--image-cell-fit`,
			default: `cover`,
			description: `How the picture fills the cell, written on the grid from fit.`,
		},
		{
			name: `--image-cell-check-rest`,
			default: `0`,
			description: `1 while any picture is picked, so every check disc shows. 0 while none are.`,
		},
		{
			name: `--image-cell-radius`,
			default: `var(--radius-md)`,
			description: `The cell's corner, from radius: none, sm, md or lg.`,
		},
	],
	events: [
		{
			name: `image-list:select`,
			data: {
				index: `number`,
				item: `object`,
			},
		},
		{
			name: `image-list:change`,
			data: {
				value: `string`,
				values: `string[]`,
			},
		},
		{
			name: `image-list:open`,
			data: {
				index: `number`,
				item: `object`,
			},
		},
		{
			name: `image-list:close`,
			data: {
				index: `number`,
			},
		},
	],
	methods: [
		{
			name: `show`,
			params: [
				{
					name: `index`,
					type: `number`,
					description: `The picture's place in items.`,
				},
			],
			description: `Opens the lightbox at that picture. Does nothing while lightbox is off, or when that place has no picture.`,
		},
		{
			name: `hide`,
			description: `Closes the lightbox.`,
		},
	],
	sections: [
		{
			title: `Layout`,
			body: `layout grid keeps a gap and rounds every cell, on ui-grid. mosaic lays the pictures edge to edge with no gap, and rounds only the set's outer corners, named by outerCorners from core gridPack, so a short last row steps down on soft corners. masonry runs on ui-collection's virtual masonry: each item's width and height size the cell before it loads, the pictures scroll in the page or inside maxHeight, and it reads minimumColumnWidth only. The fixed columns count does not apply.`,
		},
		{
			title: `Columns`,
			body: `columns above 0 fixes the count and wins over minimumColumnWidth, on grid and mosaic. At 0 the list fits as many columns as the width holds, none narrower than minimumColumnWidth, which starts at 10rem. Masonry reads minimumColumnWidth only.`,
		},
		{
			title: `Picking`,
			body: `selection single writes value to the picked id, and a second press on that picture clears it. image-list:change then carries value. selection multiple writes values, the picked ids in the order they were picked, and a second press takes that one out. image-list:change then carries values. Either way the press also emits image-list:select with index and item. A picture with an href is a link and emits nothing.`,
		},
		{
			title: `Lightbox`,
			body: `With lightbox on, a press that is not a pick opens ui-media-lightbox at that picture. show(index) opens it and emits image-list:open with index and item. hide() closes it. image-list:close carries index. opensDialog tells each cell that a press opens a dialog the list itself does not own, which is how ui-gallery uses the grid. While any picture is picked the grid's --image-cell-check-rest is 1, so every check disc shows.`,
		},
	],
	related: [
		`ui-image-cell`,
		`ui-grid`,
		`ui-collection`,
		`ui-media-lightbox`,
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f161935db7799af19e3e9b46d91ecda6839ffa76c344b7b46b51307242a9ef9d`,
			'index.css': `e9cdd7cb6f1c2b048506e859ff1a40f1ff1e8f0acb6b213b42804242f3b0923f`,
			'index.js': `d30ea25413c16c962e55045f1a717f4a9ba9d1924758dd05b9fccc4c9cd8511c`,
			'manifest.js': `404c7a62290b0caaf243bfa20c30cd04009ec61c2ed1c07f5dda57f7445864e2`,
		},
	},
};
export default manifest;
