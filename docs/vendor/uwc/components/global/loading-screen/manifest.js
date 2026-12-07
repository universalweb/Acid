/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `loading-screen`,
	tag: `ui-loading-screen`,
	className: `UILoadingScreen`,
	dirName: `loading-screen`,
	version: `1.1.1`,
	description: `ui-loading-screen — a loading state: a ring spinner over a heading ('Loading' by default) and a message, announced as a polite status. variant picks the presentation (overlay by default) and blocking stops interaction underneath while open.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-loading-screen .state.heading=\${'Loading'} .state.message=\${'Fetching the index.'}></ui-loading-screen>`,
			js: ``,
		},
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<button type="button" @click=\${this.handleClose}>Close</button>
<ui-loading-screen #screen .state.message=\${'Fetching the index.'}></ui-loading-screen>`,
			js: `handleOpen() {
  this.refs.screen?.open();
}
handleClose() {
  this.refs.screen?.close();
}`,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `open() sets it and shows the screen. close() clears it. open() and close() report a real change. A write to open reports nothing.`,
			trigger: true,
		},
		{
			name: `heading`,
			type: `string`,
			default: `'Loading'`,
			description: `The line above the message.`,
			sample: `Loading the workspace`,
		},
		{
			name: `message`,
			type: `string`,
			default: `''`,
			description: `The line under the heading. Empty hides it.`,
			sample: `Fetching boards and members`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'overlay'`,
			values: [`overlay`, `inline`],
			description: `overlay dims the page. inline is a clear contained catcher.`,
		},
		{
			name: `blocking`,
			type: `boolean`,
			default: `true`,
			description: `True catches pointer hits on the scrim while the screen is open. false lets clicks pass through the scrim. The card stays hittable.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `loading-screen:open`,
			data: {
				open: `boolean`,
			},
		},
		{
			name: `loading-screen:close`,
			data: {
				open: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `open`,
			params: [
				{
					name: `detail`,
					type: `object`,
					optional: true,
					description: `State fields copied on as it opens.`,
				},
			],
			description: `Open the screen and emit loading-screen:open { open: true } when it was closed. detail is copied onto state with open set. A second open() reports nothing.`,
		},
		{
			name: `close`,
			description: `Close the screen and emit loading-screen:close { open: false } when it was open. A second close() reports nothing. A write to open reports nothing.`,
		},
	],
	sections: [
		{
			title: `Keyboard`,
			body: `A blocking screen absorbs pointer hits on the scrim. It does not inert the page and it does not trap focus, so Tab still reaches what is underneath. blocking: false sets pointer-events: none on the scrim so clicks pass through; the card itself stays hittable. The inline variant is a clear contained catcher, not the dim overlay.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5e26c0b1ea96b59c99b9d0af614f542f2210ee88a6ee76107faf2941f201f0fb`,
			'index.css': `5f1e0e98cb2a6acb2642c7674fa295669438f2f9be8ac0f514012c4c4e7e9b8e`,
			'index.js': `5d71cb31da94e6ecd0db2df42aa9b8d312f67f83ccf1a5ceb494e9ef27202061`,
			'manifest.js': `7656bd8d51c36fe2db56e7bfe3c3a3d57714be7e18a7a4808afa2f1a67bb6501`,
		},
	},
};
export default manifest;
