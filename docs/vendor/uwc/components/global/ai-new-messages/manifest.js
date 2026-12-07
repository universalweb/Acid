/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-new-messages`,
	tag: `ui-ai-new-messages`,
	className: `UIAiNewMessages`,
	dirName: `ai-new-messages`,
	version: `1.2.3`,
	description: `A chip for turns that arrived while the log was scrolled up. It shows when count is above zero and active is true. A press emits ai-new-messages:click.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-new-messages
  .state.count=\${this.state.count}
  @ai-new-messages:click=\${this.handleJump}></ui-ai-new-messages>`,
			js: `// ai-new-messages:click detail.data is count.
// The chip does not clear count. The handler does.
static state = {
  count: 3,
  jumped: false,
};
handleJump(domEvent) {
  this.state.jumped = true;
  this.state.count = 0;
}`,
		},
		{
			title: `A custom count`,
			html: `<ui-ai-new-messages
  .state.count=\${2}
  .state.text=\${'{n} waiting'}></ui-ai-new-messages>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `count`,
			type: `number`,
			default: `0`,
			description: `How many new turns. 0 hides the chip.`,
			sample: 3,
		},
		{
			name: `text`,
			type: `string`,
			default: `'{n} new'`,
			description: `The label. {n} is replaced with the count.`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `true`,
			description: `false hides the chip even when count is above zero.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-new-messages:click`,
			data: {
				count: `number`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2d5832faae824fe1146a6141f72fb22176316d43e7a871d05dc72f083d5dde52`,
			'index.css': `b123df62ba6e68d8660fc93f12c0a5205f7eca1070326c9f334adbed9b2a0cf8`,
			'index.js': `7e169cb88ff99228a45f1070330fde085ab76da2c6819b18568cf6f724a9482c`,
			'manifest.js': `35999dffa79c36528705a7370005ae43c89cd297b1d602d9400d722cc0919581`,
		},
	},
};
export default manifest;
