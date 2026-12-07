/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `message`,
	tag: `ui-message`,
	className: `UIMessage`,
	dirName: `message`,
	version: `1.0.2`,
	description: `One row in a conversation: author, name, time, and alignment. text composes a ui-text-message. Slotted content sits with it.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-message
  .state.author=\${'user'}
  .state.name=\${'Ada'}
  .state.showAvatar=\${true}
  .state.text=\${'Ship it.'}
  .state.time=\${this.state.sent}></ui-message>`,
			js: `static state = {
  sent: 1750000000000,
};`,
		},
		{
			title: `Continued`,
			html: `<ui-message
  .state.author=\${'assistant'}
  .state.showAvatar=\${true}
  .state.continued=\${true}
  .state.text=\${'The second line of the same turn.'}></ui-message>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `author`,
			type: `string`,
			default: `'user'`,
			description: `Anything else is read as user. auto alignment hangs user on the end and everyone else on the start.`,
			values: [
				`user`,
				`assistant`,
				`system`,
			],
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			sample: `Ship it.`,
			description: `When set, the row composes a ui-text-message. Empty leaves the slot alone.`,
		},
		{
			name: `time`,
			type: `number`,
			default: `0`,
			description: `A timestamp in milliseconds. 0 leaves the time out.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `Forwarded to the composed bubble. Empty is default. neutral is a lighter mix of the same ink. Any other word is default.`,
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
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The display name. Empty falls back to You, Assistant, or System.`,
		},
		{
			name: `avatar`,
			type: `string`,
			default: `''`,
			description: `Image address. Initials come from the name when this is empty.`,
		},
		{
			name: `showAvatar`,
			type: `boolean`,
			default: `false`,
			description: `Draws the avatar. A continued row keeps its room but not its picture, so the column lines up under the first message. false leaves it out.`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'auto'`,
			description: `auto follows the author. start or end forces the edge. Any other word follows the author.`,
			values: [
				`auto`,
				`start`,
				`end`,
			],
		},
		{
			name: `continued`,
			type: `boolean`,
			default: `false`,
			description: `Drops the name and time, and the avatar's picture while keeping its room, so a run from one author reads as one turn in one column.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Content beside the composed bubble. A file, a chart, or another bubble.`,
		},
	],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `text composes a ui-text-message. Slotted content sits with that bubble: another bubble, a file, or a chart. ui-ai-message is the agent transcript.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c174a7258df8ed4ade55da7c520dafc68dd1a09fd5bf15da4856ba08f6081128`,
			'index.css': `0be089e30b456566aebfaabf3b080cbdfdc12e05cb26e6805e415f15b2a6acd7`,
			'index.js': `2bff3fc6cc6321809e37f2a5383da49d7b4aae6a06f8f1b147bb133c3a93aa68`,
			'manifest.js': `191a5f1234f4506ae0b0ce4d12bd6fe97edec5d4da7fb22af385f8d249bd9cf7`,
		},
	},
};
export default manifest;
