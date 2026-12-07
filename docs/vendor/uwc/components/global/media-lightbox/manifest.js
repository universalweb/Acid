/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `media-lightbox`,
	tag: `ui-media-lightbox`,
	className: `UIMediaLightbox`,
	dirName: `media-lightbox`,
	version: `2.1.0`,
	description: `A viewer for one picture, or a set of them. One picture opens as a window whose media sizes the card. A set opens maximized, with the toolbar, the stage and the rail. ui-dialog is the frame: it owns the top layer, the scrim, focus, Escape, the layer stack and the layer outlet.`,
	examples: [
		{
			title: `Open on an image`,
			html: `<ui-button @button:click=\${this.handleDawn}>Dawn</ui-button>
<ui-button @button:click=\${this.handleDusk}>Dusk</ui-button>
<ui-media-lightbox
  .state.items=\${this.state.shots}
  .show(\${this.state.openIndex})
  @media-lightbox:change=\${this.handleChange}
  @media-lightbox:close=\${this.handleClose}></ui-media-lightbox>`,
			js: `// media-lightbox:change detail.data is index, item.
// media-lightbox:close detail.data is index.
// .show(index) opens the lightbox on that image. No index opens the first. A press writes openIndex.
// null and any other non-integer do nothing, so a closed parent holds null.
static state = {
  openIndex: null,
  shots: [
    {
      id: 'dawn',
      src: '/images/dawn.jpg',
      alt: 'Dawn over the ridge',
    },
    {
      id: 'dusk',
      src: '/images/dusk.jpg',
      alt: 'Dusk on the plateau',
    },
  ],
};
handleDawn() {
  this.state.openIndex = 0;
}
handleDusk() {
  this.state.openIndex = 1;
}
handleChange(domEvent) {
  this.state.openIndex = domEvent.detail.data.index;
}
handleClose() {
  this.state.openIndex = null;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			description: `The images, in order: { src, id?, alt?, label?, heading?, caption?, subtitle?, description?, captionAlign? }. The array is never written to.`,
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
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The image shown. Writing it brings its thumbnail into the rail's view.`,
		},
		{
			name: `showThumbs`,
			type: `boolean`,
			default: `true`,
			description: `The thumbnail rail.`,
		},
		{
			name: `showToolbar`,
			type: `boolean`,
			default: `true`,
			description: `The toolbar's tools: showFlip, showZoom, showRotate and showDownload pick them. False hides every tool. Fullscreen and close always show, so a tap can always leave the lightbox.`,
		},
		{
			name: `toolbarPosition`,
			type: `string`,
			default: `'top'`,
			description: `The toolbar's grid area around the stage: top, bottom, start or end. start and end stack it vertically. Any other value is top.`,
			values: [
				`top`,
				`bottom`,
				`start`,
				`end`,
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
			name: `--media-thumb-padding`,
			default: `0.5rem`,
			description: `Room around the thumbnails in the rail. A step of the rail lands a thumbnail that far inside its edge.`,
		},
	],
	events: [
		{
			name: `media-lightbox:change`,
		},
		{
			name: `media-lightbox:close`,
		},
		{
			name: `media-lightbox:download`,
		},
	],
	methods: [
		{
			name: `show`,
			params: [
				{
					name: `index`,
					type: `number`,
					optional: true,
					description: `The image to show. No index opens the first. A non-integer does nothing.`,
				},
			],
			description: `Opens the dialog on that image.`,
			trigger: true,
		},
		{
			name: `hide`,
			returns: `Promise`,
			description: `Closes the dialog and resolves when it has closed.`,
		},
	],
	sections: [
		{
			title: `The dialog`,
			body: `refs.dialog is a ui-dialog, mode modal, bleed. dialogOpen() reads that dialog's open state. show(index) calls its open(). hide() returns its close(). The dialog owns the top layer, the scrim, focus, Escape, the layer stack and the layer outlet.`,
		},
		{
			title: `One picture and a set`,
			body: `data-view on the dialog is set with two or more pictures, and window with one. A set's windowState is maximized. Every dialog close resets that state to normal, so the close handler sets maximized again and the next open shows maximized with no morph. A window keeps windowState normal, and showClose and showMaximize are on.`,
		},
		{
			title: `The window`,
			body: `One picture paints an img, or a video when the path ends in mp4, webm, mov, m4v or ogv. The alt is the text the item was given. The caption shows only while showCaption is on. The stage is given an empty src, so the window's clip is not fetched as a picture.`,
		},
		{
			title: `Close`,
			body: `media-lightbox:close { index } fires once per open, from the dialog's close. Escape, the toolbar close, hide(), and a click whose target is the set itself each close it once. A click on the stage, the bar or the rail does not.`,
		},
		{
			title: `Opening and stepping`,
			body: `show(index) opens the dialog on an image and hide() closes it, after the leave has played. A non-integer index does nothing, so a parent that binds .show() holds null while the lightbox is closed. step(delta) moves by that many images and wraps. The left and right arrow keys do the same, from a keydown on the dialog. A key whose default was already prevented is ignored, and so is either arrow with fewer than two pictures. media-lightbox:change { index, item } reports a new image, and media-lightbox:download what a download produced.`,
		},
		{
			title: `Drag`,
			body: `A drag on the image slides the next or the previous one in beside it, as ui-gallery's stage does: the lightbox hands its ui-media-stage the neighbours (neighborSrc, wrapping as the arrows do), and a drag that steps moves the selection and emits media-lightbox:change. While the image is zoomed the drag is off (zoomAtRest), so a drag never steps away from a view the reader made.`,
		},
		{
			title: `The thumbnail rail`,
			body: `The thumbnails are a strip inside a ui-scroll-area. With more thumbnails than fit, an arrow shows over each edge that has more and a press scrolls one pane; the strip also scrolls by wheel, touch and keys. Opening puts the shown image's thumbnail in view at once, and each step scrolls just far enough to show the next one. Each thumb's lightboxOpen follows dialogOpen(), and stays on until the dialog's close has landed.`,
		},
		{
			title: `A dark surface in every theme`,
			body: `The scrim is dark whatever the theme, so the dialog sets --text-main and --text-muted to light values for everything inside it. The toolbar, the thumbnails' words and the rail's arrows read those, so they stay legible in a light theme. The rail's arrows sit on a dark chip (--scroll-area-arrow-disc).`,
		},
		{
			title: `The page while it is open`,
			body: `The dialog owns the top layer. While it is open the page behind it is inert, and the dialog holds the page's tooltip for what sits inside it: a tooltip on a toolbar control opens there, and a rich card takes presses.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2e9fd6553459a2248797994093d246db6b56a594e8b463081c24cfe31219e08a`,
			'index.css': `1edf45a7aca80a835e15c6f7c14a152c566c85933addbabdd6f008a2335c6fc6`,
			'index.js': `7146903ce027fdf896b4dd6ead93a108d20a28543a81c89ae96f49f13ceec23b`,
			'manifest.js': `7c8bdbee313234c92f514ab4d96332e47237dbaefde56ecc6e9991d57be902af`,
		},
	},
};
export default manifest;
