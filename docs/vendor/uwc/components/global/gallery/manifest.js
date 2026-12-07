/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `gallery`,
	tag: `ui-gallery`,
	className: `UIGallery`,
	dirName: `gallery`,
	version: `1.3.1`,
	description: `An image gallery. The viewer shows one picture on a stage, with previous and next, a toolbar beside it and a rail of thumbnails. A grid is ui-image-list, and a press there opens this gallery's lightbox. The rail scrolls on ui-scroll-area: an arrow shows over an edge that has more, and the selected thumbnail stays in view.`,
	examples: [
		{
			title: `Viewer`,
			html: `<ui-gallery
  .state.items=\${this.state.shots}
  .state.showThumbs=\${true}
  @gallery:open=\${this.handleOpen}
  @gallery:select=\${this.handleSelect}></ui-gallery>`,
			js: `// gallery:open detail.data is index, item.
// gallery:select detail.data is index, item.
// gallery:close detail.data is index.
static state = {
  shots: [
    {
      id: 'dawn',
      src: '/images/dawn.jpg',
      alt: 'Dawn over the ridge',
      caption: 'First light',
    },
    {
      id: 'dusk',
      src: '/images/dusk.jpg',
      alt: 'Dusk on the plateau',
    },
  ],
  index: 0,
};
handleOpen(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
handleSelect(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
		{
			title: `A grid that opens the lightbox`,
			html: `<ui-gallery
  .state.items=\${this.state.shots}
  .state.layout=\${'grid'}
  .state.columns=\${4}
  @gallery:open=\${this.handleOpen}></ui-gallery>`,
			js: `// gallery:open detail.data is index and item. A press on the grid also emits gallery:select.
static state = {
  shots: [
    {
      id: 'dawn',
      src: '/images/dawn.jpg',
      alt: 'Dawn over the ridge',
      caption: 'First light',
    },
    {
      id: 'dusk',
      src: '/images/dusk.jpg',
      alt: 'Dusk on the plateau',
    },
  ],
  index: 0,
};
handleOpen(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			description: `The images, in order. Each is { src, id?, alt?, heading?, caption?, subtitle?, description?, captionAlign? }. An older label is read as the caption. The array is never written to.`,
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
		},
		{
			name: `layout`,
			type: `string`,
			default: `'viewer'`,
			description: `viewer: a stage, with the thumbnails as a rail. grid: ui-image-list, and a press opens this gallery's lightbox. Any other value is viewer.`,
			values: [`viewer`, `grid`],
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The image shown. Writing it moves the selection and brings its thumbnail into the rail's view.`,
		},
		{
			name: `transition`,
			type: `string`,
			default: `'glide'`,
			description: `The motion of a picture change: glide, push, dissolve, zoom, stack, flip, wipe, reel, slide, blur, fade or none. Any other word fades.`,
			values: [
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `transitionIn`,
			type: `string`,
			default: `''`,
			description: `The arriving picture's half. Empty uses transition. Any other word fades that half.`,
			values: [
				``,
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `transitionOut`,
			type: `string`,
			default: `''`,
			description: `The leaving picture's half. Empty uses transition. Any other word fades that half.`,
			values: [
				``,
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `showThumbs`,
			type: `boolean`,
			default: `true`,
			description: `The viewer's thumbnail rail, here and in the lightbox. A grid has no rail.`,
		},
		{
			name: `columns`,
			type: `number`,
			default: `3`,
			description: `Columns of the grid, forwarded to ui-image-list. Above 0 the count is fixed. 0 fits as many as the width holds.`,
		},
		{
			name: `gap`,
			type: `string`,
			default: `'sm'`,
			description: `The gap token of the grid, forwarded to ui-image-list: none, 2xs, xs, sm, md, base, lg or xl. Other words are forwarded as written.`,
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
			name: `radius`,
			type: `string`,
			default: `'md'`,
			description: `Corner radius: none, sm, md or lg. Any other value is md.`,
			values: [
				`none`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `fit`,
			type: `string`,
			default: `'contain'`,
			description: `How the image fills the stage: contain or cover. Any other value is contain.`,
			values: [`contain`, `cover`],
		},
		{
			name: `showNav`,
			type: `boolean`,
			default: `true`,
			description: `Previous and next on the stage, with two images or more.`,
		},
		{
			name: `showDots`,
			type: `boolean`,
			default: `false`,
			description: `One dot per image under the stage, with two images or more.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `true`,
			description: `A press on the image sends gallery:activate and, while lightbox is on, opens the lightbox.`,
		},
		{
			name: `lightbox`,
			type: `boolean`,
			default: `true`,
			description: `Mounts the fullscreen lightbox. False leaves it out and nothing opens one: a press on the picture is the page's own action (gallery:activate), and the cursor turns to a pointer.`,
		},
		{
			name: `fill`,
			type: `boolean`,
			default: `false`,
			description: `The viewer takes its host's box, so the host needs a height (an absolute layer, a sized cell). The stage takes all of it, however small, in the box's own shape rather than an aspect. ui-audio-player's cover and banner are filled galleries.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `True while the lightbox is open. The gallery writes it.`,
		},
		{
			name: `showToolbar`,
			type: `boolean`,
			default: `true`,
			description: `The toolbar, here and in the lightbox.`,
		},
		{
			name: `toolbarPosition`,
			type: `string`,
			default: `'top'`,
			description: `The toolbar's own area: top, bottom, start or end of the image. Beside it (start or end) the toolbar stacks vertically. Forwarded to the lightbox. Any other value is top.`,
			values: [
				`top`,
				`bottom`,
				`start`,
				`end`,
			],
		},
		{
			name: `showFlip`,
			type: `boolean`,
			default: `true`,
			description: `The toolbar's flip buttons.`,
		},
		{
			name: `showZoom`,
			type: `boolean`,
			default: `true`,
			description: `The toolbar's zoom buttons.`,
		},
		{
			name: `showRotate`,
			type: `boolean`,
			default: `true`,
			description: `The toolbar's rotate buttons.`,
		},
		{
			name: `showDownload`,
			type: `boolean`,
			default: `true`,
			description: `The toolbar's download button.`,
		},
		{
			name: `showHeading`,
			type: `boolean`,
			default: `true`,
			description: `The image's heading line.`,
		},
		{
			name: `showCaption`,
			type: `boolean`,
			default: `true`,
			description: `The image's caption line.`,
		},
		{
			name: `showSubtitle`,
			type: `boolean`,
			default: `true`,
			description: `The image's subtitle line.`,
		},
		{
			name: `showDescription`,
			type: `boolean`,
			default: `true`,
			description: `The image's longer note.`,
		},
		{
			name: `captionAlign`,
			type: `string`,
			default: `'center'`,
			description: `How the copy lines up: start, center or end. Any other value is center.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `slideshow`,
			type: `boolean`,
			default: `false`,
			description: `Steps to the next image every slideshowMs, around to the first after the last.`,
		},
		{
			name: `slideshowMs`,
			type: `number`,
			default: `4000`,
			description: `The time each image shows in a slideshow, in milliseconds.`,
		},
		{
			name: `zoom`,
			type: `number`,
			default: `1`,
			description: `The image's zoom. The toolbar writes it, and it resets when the image changes.`,
		},
		{
			name: `rotate`,
			type: `number`,
			default: `0`,
			description: `The image's rotation in degrees. The toolbar writes it, and it resets when the image changes.`,
		},
		{
			name: `flipX`,
			type: `boolean`,
			default: `false`,
			description: `Flips the image on the horizontal axis. The toolbar writes it, and it resets when the image changes.`,
		},
		{
			name: `flipY`,
			type: `boolean`,
			default: `false`,
			description: `Flips the image on the vertical axis. The toolbar writes it, and it resets when the image changes.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--gallery-thumb-inline-size`,
			default: `4.5rem`,
			description: `Width of a thumbnail in the rail.`,
		},
		{
			name: `--gallery-thumb-padding`,
			default: `0.5rem`,
			description: `Room around the thumbnails in the rail. A step of the rail lands a thumbnail that far inside its edge. 0 sets the tiles flush.`,
		},
		{
			name: `--gallery-radius`,
			default: `var(--radius-md)`,
			description: `The corner radius, set by radius.`,
		},
	],
	events: [
		{
			name: `gallery:select`,
		},
		{
			name: `gallery:activate`,
			data: {
				index: `number`,
				item: `object`,
			},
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
	sections: [
		{
			title: `The thumbnail rail`,
			body: `In the viewer the thumbnails are a strip inside a ui-scroll-area. With more thumbnails than fit, an arrow shows over each edge that has more and a press scrolls one pane. The strip also scrolls by wheel along it, by touch and by keys; a wheel down the page over the rail scrolls the page. No scrollbar is drawn.

The selected thumbnail stays in view: when activeIndex changes (a thumbnail, previous or next, a dot, the slideshow, the lightbox) the rail scrolls just far enough to show it, and never moves the page. showActiveThumb(behavior) does the same on request; behavior is 'smooth' or 'instant'.

The rail never makes the gallery wider than its container: with more thumbnails than fit, it scrolls.

A grid has no rail and no scrolling box. It is ui-image-list, sitting in the page flow, and a press opens this gallery's lightbox.`,
		},
		{
			title: `Events and methods`,
			body: `gallery:select { index, item } reports a new selection. gallery:activate { index, item } reports a press on the picture, before the lightbox opens; with lightbox off it is the whole press, for a page that sets its own action. gallery:open { index, item } and gallery:close { index } report the lightbox. gallery:download carries what the download produced.

step(delta) moves the selection by that many images and wraps. showLightbox(index) opens the lightbox on an image and hideLightbox() closes it.`,
		},
		{
			title: `Drag`,
			body: `A drag on the stage slides the next or the previous image in beside the one in view: the gallery hands its stage the neighbours (neighborSrc, wrapping as the arrows do), and a drag that steps moves the selection as an arrow would. While the image is zoomed the drag is off (zoomAtRest), so it never leaves a view the reader made. The lightbox drags the same way.`,
		},
	],
	related: [
		`ui-media-stage`,
		`ui-media-toolbar`,
		`ui-media-lightbox`,
		`ui-gallery-thumb`,
		`ui-product-gallery`,
		`ui-scroll-area`,
		`ui-image-list`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e3c9bb73efd345c602b0a3cf6feb133bab568de59a2052e9f604a195f21c63e9`,
			'index.css': `412118a84ea797e61b385463f38cc1f4fe0ce11e821dfabcf40b0e0790af2208`,
			'index.js': `955ba0dee4e0877fb17f5f67d943e8e2bf9b4fe5eda8ec9600d3eb7183f7765a`,
			'manifest.js': `52ef2cf83fdf620ebbb3caace5c64d72a263e9099a936dddf515be7928cf9529`,
		},
	},
};
export default manifest;
