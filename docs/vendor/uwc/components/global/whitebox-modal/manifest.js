/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `whitebox-modal`,
	tag: `ui-whitebox-modal`,
	className: `UIWhiteboxModal`,
	dirName: `whitebox-modal`,
	version: `2.0.1`,
	description: `One picture or clip, edge to edge, in a window. It is ui-media-lightbox with a single item built from src, alt and caption. open() shows it and close() hides it.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-whitebox-modal
  .state.src=\${'/images/uwc-cats.jpg'}
  .state.alt=\${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.caption=\${'Meet the UWC mascots: kittens in UWC bandanas.'}></ui-whitebox-modal>`,
			js: ``,
		},
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-whitebox-modal #box
  .state.src=\${'/images/uwc-cats.jpg'}
  .state.alt=\${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.caption=\${'Meet the UWC mascots: kittens in UWC bandanas.'}></ui-whitebox-modal>`,
			js: `handleOpen() {
  this.refs.box.open();
}`,
		},
	],
	attributes: [
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `The image or clip. A path ending in mp4, webm, mov, m4v, or ogv is a video. Anything else is an image.`,
			sample: `/images/robot-frien.jpg`,
		},
		{
			name: `alt`,
			type: `string`,
			default: `''`,
			description: `Text for the image when it does not load. A clip ignores it.`,
			sample: `A small white robot in a blue cape`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `A line under the media. Empty hides it.`,
			sample: `UWC`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `whitebox-modal:close`,
			data: {
				index: `number`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			description: `Shows the one item.`,
			trigger: true,
		},
		{
			name: `close`,
			returns: `Promise`,
			description: `Hides it. whitebox-modal:close follows once the dialog has closed.`,
		},
	],
	sections: [
		{
			title: `One item`,
			body: `src, alt and caption are the one item on ui-media-lightbox. With no src there is none, and open() does nothing. A path ending in mp4, webm, mov, m4v or ogv is a video. The picture's alt is the text it was given. The caption shows under the media while showCaption is on. The window is the lightbox's: the media runs to the card's edges and sizes the card, and maximized the media fills the view.`,
		},
		{
			title: `Opening`,
			body: `open() shows that item and close() hides it. whitebox-modal:close fires once per open, with the index, from the same close the lightbox uses: Escape, the window's close, and close().`,
		},
	],
	related: [`ui-media-lightbox`],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `052875cf18088b2072a5ff75dd9367739787385ad256776b1a6b629b7346f2ac`,
			'index.js': `a6a94d5b08521bcedee7c7abb5ed5b165cf0f0b215bf7faf82e4fa5bee6a5808`,
			'manifest.js': `08855bbc30a504ec8bc54bbc9eb3db76f42da3b703bec2426b661b57cf94fa0c`,
		},
	},
};
export default manifest;
