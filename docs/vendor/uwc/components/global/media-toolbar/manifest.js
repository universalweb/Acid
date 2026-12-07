/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `media-toolbar`,
	tag: `ui-media-toolbar`,
	className: `UIMediaToolbar`,
	dirName: `media-toolbar`,
	version: `1.1.2`,
	description: `Rotate, zoom, flip, download, fullscreen, and close, in a row or a column.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-media-toolbar @media-toolbar:action=\${this.handleAction}></ui-media-toolbar>`,
			js: `// media-toolbar:action detail.data is action.
static state = {
  last: '',
};
handleAction(domEvent) {
  this.state.last = domEvent.detail.data.action;
}`,
		},
		{
			title: `A column`,
			html: `<ui-media-toolbar
  .state.orientation=\${'vertical'}
  .state.showDownload=\${false}
  @media-toolbar:action=\${this.handleAction}></ui-media-toolbar>`,
			js: `// media-toolbar:action detail.data is action.
static state = {
  last: '',
};
handleAction(domEvent) {
  this.state.last = domEvent.detail.data.action;
}`,
		},
	],
	attributes: [
		{
			name: `showRotate`,
			type: `boolean`,
			default: `true`,
			description: `Shows the rotate-left and rotate-right tools.`,
		},
		{
			name: `showZoom`,
			type: `boolean`,
			default: `true`,
			description: `Shows the zoom-in and zoom-out tools.`,
		},
		{
			name: `showFlip`,
			type: `boolean`,
			default: `true`,
			description: `Shows the flip tools.`,
		},
		{
			name: `showDownload`,
			type: `boolean`,
			default: `true`,
			description: `Shows the download tool.`,
		},
		{
			name: `overlay`,
			type: `boolean`,
			default: `false`,
			description: `The media is full screen. The fullscreen tool draws minimize, and the close tool shows. The page writes it. The toolbar only asks, with action fullscreen or close.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal is a row packed to the end. vertical is a column packed to the top. Any other value is horizontal.`,
			values: [`horizontal`, `vertical`],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `media-toolbar:action`,
			data: {
				action: `string`,
			},
		},
	],
	sections: [
		{
			title: `Actions`,
			body: `Every tool emits media-toolbar:action with its action: rotate-left, rotate-right, zoom-in, zoom-out, flip-x, flip-y, download, fullscreen and close. The fullscreen tool is ui-maximize-button (kind fullscreen): its glyph turns from maximize into minimize when the host sets overlay, and its own maximize-button:toggle stops at the toolbar.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `dd9ef0902398aafb1737591a0101dd4a9c9e365c897ba14b18e2a4a89828cd74`,
			'index.css': `9f7809b96f841b2f61c60f611ff6443e9807cba3f35bc86b0e57fca9dbb166fa`,
			'index.js': `aad7de631d4f26076571cfc94fec7c2d3479085443e67dbb01c6317117e1e9cf`,
			'manifest.js': `64f872dba44f719c3ce70834fa23aa8ef6143b7f6bf7aa7e77e34f3d09a2e60f`,
		},
	},
};
export default manifest;
