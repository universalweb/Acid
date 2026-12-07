/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `image`,
	tag: `ui-image`,
	className: `UIImage`,
	dirName: `image`,
	version: `1.2.2`,
	description: `One image, with an optional caption. With preview on, a press opens it larger.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-image
  .state.src=\${'/images/uwc-cats.jpg'}
  .state.alt=\${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.caption=\${'Meet the UWC mascots: kittens in UWC bandanas.'}
  .state.radius=\${'lg'}></ui-image>`,
			js: ``,
		},
		{
			title: `Preview`,
			html: `<ui-image
  .state.src=\${'/images/uwc-cats.jpg'}
  .state.alt=\${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.preview=\${true}
  @image:open=\${this.handleOpen}
  @image:close=\${this.handleClose}></ui-image>`,
			js: `// image:open detail.data is src.
// image:close detail.data is src.
static state = {
  openSrc: '',
};
handleOpen(domEvent) {
  this.state.openSrc = domEvent.detail.data.src;
}
handleClose() {
  this.state.openSrc = '';
}`,
		},
	],
	attributes: [
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `Image address. A path the app serves. Applied once the image has loaded.`,
			sample: `/images/mino-viat-gundum.jpg`,
		},
		{
			name: `alt`,
			type: `string`,
			default: `''`,
			description: `Alt text.`,
			sample: `Mino the cat in mech armour`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `Line under the image. Empty hides it.`,
		},
		{
			name: `radius`,
			type: `string`,
			default: `'md'`,
			description: `none, sm, md, lg, or full. Anything else uses md.`,
			values: [
				`none`,
				`sm`,
				`md`,
				`lg`,
				`full`,
			],
		},
		{
			name: `shadow`,
			type: `string`,
			default: `'none'`,
			description: `none, sm, md, or lg. Anything else uses none.`,
			values: [
				`none`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `preview`,
			type: `boolean`,
			default: `false`,
			description: `A press emits image:click and opens the larger view, which emits image:open. Closing it emits image:close. The larger view exists only while preview is on.`,
		},
		{
			name: `fit`,
			type: `string`,
			default: `'cover'`,
			description: `How the image fills its box: cover or contain. Other object-fit keywords work.`,
			values: [`cover`, `contain`],
		},
		{
			name: `aspect`,
			type: `string`,
			default: `''`,
			description: `A ratio such as 3/1 or 16 / 9. Empty keeps the natural shape. Anything else is ignored.`,
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `true`,
			description: `True waits until the image is on screen before painting the picture.`,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `False shows a placeholder. Becoming visible sets this.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--image-aspect`,
			default: `auto`,
			description: `Written from aspect when the ratio is valid. A page sets aspect.`,
		},
	],
	events: [
		{
			name: `image:click`,
			data: {
				src: `string`,
				alt: `string`,
			},
		},
		{
			name: `image:open`,
			data: {
				src: `string`,
			},
		},
		{
			name: `image:close`,
			data: {
				src: `string`,
			},
		},
	],
	sections: [
		{
			title: `Preview`,
			body: `With preview on, the image is a button that announces a dialog (aria-haspopup). Keyboard focus, or a hover where the device can hover, shows a zoom cue in its bottom end corner. A click emits image:click, then opens a ui-whitebox-modal and emits image:open. image:close follows whitebox-modal:close. Without preview the image is not interactive and emits nothing.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bd774c9e271739bd3b0dc7eea48faa383957a35f7f4daa94c48131797c4b0b3f`,
			'index.css': `c86a5e842bae125570ebf707738baad7caeeebb6e660262316bf4926717e3b65`,
			'index.js': `32380505d2c7958323af5fc43b0be15e766398abb77b3396e6e9f827453bcd78`,
			'manifest.js': `b2d30573b6ec2fd059a2d93e011ec840f6db588bf4f840d70189d6b83a0bf875`,
		},
	},
};
export default manifest;
