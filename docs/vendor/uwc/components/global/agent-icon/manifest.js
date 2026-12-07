/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `agent-icon`,
	tag: `ui-agent-icon`,
	className: `UIAgentIcon`,
	dirName: `agent-icon`,
	version: `1.1.1`,
	description: `One face per AI agent, drawn by ui-avatar. The glyph is a ui-icon from a fixed list of animals, a robot, and emotes. The same agent id always picks the same glyph: FNV-1a 32-bit over the id's code units, unsigned, modulo the list length. status is the avatar activity. tintIcon paints the glyph and its corner mark, and tintBorder the ring, in the status tone. radius is circle, rounded or square, as on ui-button. The ring, the corner mark, and tooltip live on ui-avatar.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-agent-icon .state.agentId=\${'ada'} .state.status=\${'coding'}></ui-agent-icon>`,
			js: `  import { UIAgentIcon } from './index.js';
  const host = new UIAgentIcon({ agentId: 'ada', status: 'coding' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `agentId`,
			type: `string`,
			default: `''`,
			description: `Seed for the face. FNV-1a 32-bit over the string's code units, unsigned, modulo the identity list. The same id always returns the same ui-icon name.`,
			sample: `ada`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Pins a ui-icon name and ignores agentId. Empty follows the seed.`,
		},
		{
			name: `status`,
			type: `string`,
			default: `'idle'`,
			description: `The ring and the corner mark. The identity glyph does not change. Empty, and any other word, paint idle.`,
			values: [
				`idle`,
				`busy`,
				`dead`,
				`thinking`,
				`coding`,
				`starting`,
				`destroying`,
				`done`,
				`error`,
				`warning`,
				`closing`,
			],
			sample: `coding`,
		},
		{
			name: `tintIcon`,
			type: `boolean`,
			default: `false`,
			description: `Paints the glyph and its corner mark in the status tone: accent while working, success for done, warning, danger for dead, destroying and error, muted ink for idle and closing. Off, both are ink.`,
		},
		{
			name: `tintBorder`,
			type: `boolean`,
			default: `false`,
			description: `Paints the ring in the status tone. Off, the ring is ink. Idle and closing keep their faint ink ring.`,
		},
		{
			name: `radius`,
			type: `string`,
			default: `'circle'`,
			description: `circle is a disc, rounded uses a rounded frame and square is none. The ring follows the corners. On rounded and square, busy walks round the frame instead of turning. Empty, and any other word, are circle.`,
			values: [
				`circle`,
				`rounded`,
				`square`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The face size, forwarded to the identity glyph. Empty, and any other word, are md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--agent-icon-size`,
			default: `2.5rem`,
			description: `Box of the face, including the ring.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Seed`,
			body: `The identity list is animals (bird, bug, cat, dog, fish, panda, rabbit, rat, shrimp, snail, squirrel, turtle, worm), robots (bot, bot-message-square), then emotes (smile, laugh, meh, frown, angry), in that order. The index is FNV-1a 32-bit (offset 2166136261, prime 16777619) over each UTF-16 code unit, forced unsigned, then modulo the list length. An empty id still hashes, and that hash is stable.`,
		},
		{
			title: `Status colour`,
			body: `Off by default, the glyph, the ring and the corner mark are ink, and each status keeps its own ring style, so the eleven stay apart without colour. tintIcon and tintBorder take the status tone from the core [data-tone] map, so they follow the theme.`,
		},
	],
	related: [`ui-avatar`, `ui-ai-worker`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b657d0f9e7f3c52c4b219bb0ad1621590b85253da8e0f0b75e45c939f8e75115`,
			'index.css': `193bac479c88bb2a88503a96a61e3132a07d97610f57a30aa0317e39efab9064`,
			'index.js': `8012baa295f42ad84e7e1a76444f924d3bfc8e292bfbe2fd1a3417c42e9b3a8d`,
			'manifest.js': `72f2d78e635ab4df8fe174b66f1b3e8bf51d4d59b57407b36058c157845eb5ef`,
		},
	},
};
export default manifest;
