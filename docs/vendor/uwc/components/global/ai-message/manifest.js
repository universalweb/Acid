/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-message`,
	tag: `ui-ai-message`,
	className: `UIAiMessage`,
	dirName: `ai-message`,
	version: `1.6.2`,
	description: `One chat message. A head strip a shade apart names the author and the time, the words sit in their own padded region on the strip's text edge, and the actions, feedback and branch ride a foot toolbar. Content is text unless kind is html. The foot is opt-in and stays out while streaming.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-message
  .state.author=\${'user'}
  .state.content=\${'Quote a swap'}
  .state.time=\${1750000000000}></ui-ai-message>`,
			js: ``,
		},
		{
			title: `A branch`,
			html: `<ui-ai-message
  .state.id=\${'m1'}
  .state.author=\${'assistant'}
  .state.content=\${'The quote is ready.'}
  .state.branchIndex=\${0}
  .state.branchCount=\${3}
  .state.actions=\${this.state.tools}></ui-ai-message>`,
			js: `static state = {
  tools: [
    {
      id: 'copy',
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
			description: `Passed to the toolbar, the feedback, and the branch.`,
		},
		{
			name: `author`,
			type: `string`,
			default: `'user'`,
			description: `The head marks a known author with a glyph: user a person, assistant sparkles, system a terminal, tool a wrench, named for a screen reader by authorLabel from ui-ai-identity. Empty shows nothing. Any other word is named in capitals and draws no glyph. Every author uses the same body.`,
			values: [
				``,
				`user`,
				`assistant`,
				`system`,
				`tool`,
			],
		},
		{
			name: `kind`,
			type: `string`,
			default: `''`,
			values: [`text`, `html`],
			description: `Empty or text shows content as text. html shows content as markup. The host owns that string. It is not sanitized.`,
		},
		{
			name: `content`,
			type: `string`,
			default: `''`,
			description: `The message. Shown as text unless kind is html, which shows this string as markup.`,
			sample: `Quote a swap`,
		},
		{
			name: `streaming`,
			type: `boolean`,
			default: `false`,
			description: `true hides the chrome. The text is the same either way.`,
		},
		{
			name: `reasoning`,
			type: `string`,
			default: `''`,
			description: `The thinking block above the answer. Empty hides it.`,
		},
		{
			name: `reasoningDisplay`,
			type: `string`,
			default: `''`,
			description: `Forwarded to the thinking block when set. Empty leaves that block's own display.`,
		},
		{
			name: `reasoningDurationMs`,
			type: `number`,
			default: `0`,
			description: `Forwarded to the thinking block as durationMs.`,
		},
		{
			name: `time`,
			type: `number`,
			default: `0`,
			description: `Epoch milliseconds. 0 hides the time.`,
		},
		{
			name: `actions`,
			type: `Array<{ id, icon, label }>`,
			default: `[]`,
			description: `Non-empty shows ui-ai-message-actions and hides the standalone copy button.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The action. copy, regenerate, edit, delete, remember, and restore supply a glyph and words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The glyph. Empty uses the known face for the id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The name. Empty uses the known face for the id.`,
				},
			],
		},
		{
			name: `rateable`,
			type: `boolean`,
			default: `false`,
			description: `When true, shows ui-ai-feedback.`,
		},
		{
			name: `feedback`,
			type: `string`,
			default: `''`,
			description: `Passed to ui-ai-feedback. Empty is no pick. up and down are the two picks. Any other word locks both without pressing either.`,
		},
		{
			name: `branchIndex`,
			type: `number`,
			default: `0`,
			description: `Current branch, passed to ui-ai-branch.`,
		},
		{
			name: `branchCount`,
			type: `number`,
			default: `0`,
			description: `ui-ai-branch renders only when this is greater than 1.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ai-message-padding-inline`,
			default: `var(--surface-padding-inline)`,
			description: `The one text edge of the head strip, the words and the foot toolbar.`,
		},
		{
			name: `--ai-message-strip-fill`,
			default: `var(--strip-fill)`,
			description: `The head strip's and the foot toolbar's fill.`,
		},
		{
			name: `--ai-message-strip-rule`,
			default: `var(--strip-rule)`,
			description: `The hairline between a strip and the words.`,
		},
		{
			name: `--ai-message-head-min-block-size`,
			default: `var(--control-size-sm)`,
			description: `The head strip's floor.`,
		},
		{
			name: `--ai-message-content-padding-block`,
			default: `var(--surface-padding-block)`,
			description: `The room above and below the words.`,
		},
		{
			name: `--ai-message-radius`,
			default: `var(--radius-md)`,
			description: `The frame's corners. The strips take the inner corners from it.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Author`,
			body: `The head marks a known author with a glyph: user a person, assistant sparkles, system a terminal, tool a wrench, named for a screen reader by authorLabel from ui-ai-identity. Any other author is named in capitals. No author shows nothing. The body is the content string. kind html paints it as markup, and the host owns that markup.`,
		},
	],
	related: [`ui-icon`],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6a4e360fe96d677d7bee8a9706b2a689a72651dfe8d38f4ccab6776b63a9fd18`,
			'index.css': `8c970a0db369e2f199901a588d4d98d841b146a0a43e1f3b6acca59b78e83167`,
			'index.js': `0239f59a7b555e0fc222866681aeca25f3137e4f5ee01ae54ef577b7597d2c66`,
			'manifest.js': `e6ea4f7e0f918068d95cf7fbdab9eef7790a44795f7c9b4ba97815063855fd8a`,
		},
	},
};
export default manifest;
