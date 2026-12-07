/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `gallery-thumb`,
	tag: `ui-gallery-thumb`,
	className: `UIGalleryThumb`,
	dirName: `gallery-thumb`,
	version: `1.0.7`,
	description: `One thumbnail in a gallery. The gallery holds it. A press selects that shot.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-gallery
  .state.items=\${this.state.shots}
  .state.activeIndex=\${this.state.index}
  @gallery:select=\${this.handleSelect}></ui-gallery>`,
			js: `// gallery:select detail.data is index, item.
// The thumb emits gallery-thumb:select with id, src, and item. The gallery holds each thumb.
static state = {
  index: 0,
  shots: [
    {
      id: 'day',
      src: '/images/day.png',
      alt: 'Day',
      caption: 'Day',
    },
    {
      id: 'night',
      src: '/images/night.png',
      alt: 'Night',
      caption: 'Night',
    },
  ],
};
handleSelect(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
		{
			title: `A caption`,
			html: `<ui-gallery
  .state.items=\${this.state.shots}></ui-gallery>`,
			js: `// The gallery holds each thumb and stamps the caption fields.
static state = {
  shots: [
    {
      id: 'day',
      src: '/images/day.png',
      alt: 'Day',
      heading: 'Day',
      caption: 'The yard at noon.',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Shot id. The select event carries it.`,
		},
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `Image address. A path the app serves.`,
			sample: `/images/mino-viat-gundum.jpg`,
		},
		{
			name: `alt`,
			type: `string`,
			default: `''`,
			description: `Alt text for the image.`,
			sample: `Mino the cat in mech armour`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title under the image. An item's title lands here.`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `Line under the title. An older item's label is read here while caption is empty.`,
			sample: `Mino on patrol`,
		},
		{
			name: `subtitle`,
			type: `string`,
			default: `''`,
			description: `A second line under the caption.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A longer line under the subtitle.`,
		},
		{
			name: `captionAlign`,
			type: `string`,
			default: `'center'`,
			description: `start, center, or end. Any other value is center.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `showHeading`,
			type: `boolean`,
			default: `true`,
			description: `Shows the title.`,
		},
		{
			name: `showCaption`,
			type: `boolean`,
			default: `true`,
			description: `Shows the caption.`,
		},
		{
			name: `showSubtitle`,
			type: `boolean`,
			default: `true`,
			description: `Shows the subtitle.`,
		},
		{
			name: `showDescription`,
			type: `boolean`,
			default: `true`,
			description: `Shows the description.`,
		},
		{
			name: `thumbIndex`,
			type: `number`,
			default: `0`,
			description: `Place in the gallery. The gallery writes it. It sets the stagger delay.`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `The current shot. The gallery writes it.`,
		},
		{
			name: `inLightbox`,
			type: `boolean`,
			default: `false`,
			description: `Written when this thumb sits in the lightbox. A page does not bind it.`,
		},
		{
			name: `lightboxOpen`,
			type: `boolean`,
			default: `false`,
			description: `Written when that lightbox is open. A page does not bind it.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--thumb-index`,
			default: `0`,
			description: `Written from thumbIndex. The lightbox stagger multiplies it by 0.04s. A page sets thumbIndex.`,
		},
	],
	events: [
		{
			name: `gallery-thumb:select`,
			data: {
				id: `string`,
				src: `string`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Selection`,
			body: `\`active\` reflects as \`data-active\` and \`aria-current="true"\` on the button. The selected thumb gets full opacity and an inset 2px ring in the toggle-group accent (\`--cyan\`), and its caption switches to \`--text-main\`. The ring is inset so neither the host's clip nor the rail's scrollport can cut it, and it takes no layout, so moving the selection never shifts the rail. A lightbox passes \`inLightbox\` and \`lightboxOpen\` through \`rowState\`. This host reflects them as \`data-lightbox\` and \`data-open\`. \`--thumb-index\` still sets the stagger delay. A thumb outside a lightbox carries neither attribute.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `36a8518e9dcb10ee2afaf198eb52ea53ed03985196671812519166d71c848b56`,
			'index.css': `4f7722a767dc86997c5de356aab450a5c6507b3470740fd3f6256df5ded927cb`,
			'index.js': `6b3e2ea0bd5ed23b6f7fbb2b66664c1b9078981fb7fc3ca2bb9bff71ed01cac1`,
			'manifest.js': `2101f5358b9ca501c362c175751a6bb51fd52a8015a6fcf0593d67ec76b00f36`,
		},
	},
};
export default manifest;
