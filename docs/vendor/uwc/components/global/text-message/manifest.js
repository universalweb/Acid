/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `text-message`,
	tag: `ui-text-message`,
	className: `UITextMessage`,
	dirName: `text-message`,
	version: `1.0.2`,
	description: `One utterance. Side and tone are visual. ui-message is the row that holds a bubble when the page wants an author and a time.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-text-message .state.text=\${'Incoming.'}></ui-text-message>`,
			js: ``,
		},
		{
			title: `Sent`,
			html: `<ui-text-message
  .state.side=\${'end'}
  .state.tone=\${'accent'}
  .state.text=\${'Sent.'}></ui-text-message>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			sample: `Sent.`,
			description: `The words. They are escaped. Slotted content follows them.`,
		},
		{
			name: `side`,
			type: `string`,
			default: `'start'`,
			description: `start puts the tail on the leading edge. end puts it on the trailing edge and tints the bubble. none drops the tail. Any other word is start.`,
			values: [
				`start`,
				`end`,
				`none`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			description: `default is the muted bubble. neutral is a lighter mix of the same ink. Any other word is default.`,
			values: [
				`default`,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tail`,
			type: `boolean`,
			default: `true`,
			description: `Squares the tail-side corner. false is a middle bubble in a run.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Content after the text.`,
		},
	],
	cssVars: [
		{
			name: `--text-message-radius`,
			default: `var(--radius-lg, 0.75rem)`,
			description: `Corner radius. Tone and size do not assign this.`,
		},
		{
			name: `--text-message-color`,
			default: `var(--text-main)`,
			description: `Text color.`,
		},
		{
			name: `--text-message-tail-radius`,
			default: `var(--radius-xs, 0.25rem)`,
			description: `The squared corner on the tail side.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `ui-message is the row: avatar, author, time, and alignment. This is the bubble for the words.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4d69937de2f8813a28b023876c206dd45c4a9f99644ff8fb2d5ce0d0fa0f400a`,
			'index.css': `74ab05cf633729f954b0c9081300169bb33e6a3a48b53128817539c2b7332d47`,
			'index.js': `8083bf7d6e57a0e2a6c1eda1c5f0bb7b69d18bd3021438b6b90496e05028d416`,
			'manifest.js': `eaaf289c7b78617718ea955e89cde2e62ed2106a9e71f9110c1053f7aca9a471`,
		},
	},
};
export default manifest;
