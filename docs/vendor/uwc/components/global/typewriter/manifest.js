/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `typewriter`,
	tag: `ui-typewriter`,
	className: `UITypewriter`,
	dirName: `typewriter`,
	version: `1.1.3`,
	description: `ui-typewriter — Text that types itself out, one character at a time. It is a char-stream text effect (zero-dep, no build). Types a phrase out one character at a time; with several phrases it pauses, deletes, and types the next, and rests on the last unless loop starts the list over. A phrase that changes on screen is edited in place: the line deletes back to the words both share and types the rest.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-typewriter .state.text=\${'Ship the docs.'}></ui-typewriter>`,
			js: ``,
		},
		{
			title: `Several phrases`,
			html: `<ui-typewriter
  .state.phrases=\${this.state.lines}
  .state.pause=\${1200}></ui-typewriter>`,
			js: `static state = {
  lines: [
    'Ship the docs.',
    'Ship the tests.',
    'Ship it.',
  ],
};`,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			sample: `Ship the docs.`,
			description: `One phrase. It is typed once and stays on screen unless loop is true. phrases wins when it has entries. A new value is typed over the old one at any time, after the line deletes back to the words both share.`,
		},
		{
			name: `phrases`,
			type: `Array<string>`,
			default: `[]`,
			sample: [
				`Ship the docs.`,
				`Ship the tests.`,
				`Ship it.`,
			],
			description: `Several phrases. Each is typed, held for pause, and deleted, then the next is typed. The last one stays on screen unless loop is true. A phrase that changes while it is on screen is edited in place; one added after the line rested is typed next.`,
		},
		{
			name: `loop`,
			type: `boolean`,
			default: `false`,
			description: `True goes back to the first phrase after the last, and deletes and retypes a single phrase, without end. Turned on while the line rests, it starts the cycle again.`,
		},
		{
			name: `speed`,
			type: `number`,
			default: `55`,
			description: `Milliseconds per typed character.`,
		},
		{
			name: `deleteSpeed`,
			type: `number`,
			default: `30`,
			description: `Milliseconds per deleted character.`,
		},
		{
			name: `pause`,
			type: `number`,
			default: `1600`,
			description: `Milliseconds a finished phrase stays before it is deleted.`,
		},
		{
			name: `startDelay`,
			type: `number`,
			default: `250`,
			description: `Milliseconds between mount and the first character. Reduced motion shows the phrase at once, and a later text or phrase too.`,
		},
		{
			name: `cursor`,
			type: `boolean`,
			default: `true`,
			description: `Shows the cursor after the text. It is hidden from screen readers.`,
		},
		{
			name: `displayed`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The text on screen, rewritten by the stream. A page does not bind it.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `One component timer drives it (cleared on disconnect), so typing, deleting, and the hold each get their own cadence. Every step edits the shown line toward its goal: while the line is not the start of the goal it loses its last character, then the goal's next character is typed. A finished phrase holds for pause and is deleted before the next one. A line that rests has no timer; a new text, phrases, or loop starts the stream again. Motion-sensitive users get the final text at once, with no stream.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b94c3806c5ac93a5daa68da8d8a1ef912d34875c656c1425d7e202cfe985fae6`,
			'index.css': `e940b446a5d4f1342f50129eb2c4caa2606d04c39ecc437fd3bd12ce9428a75f`,
			'index.js': `e34a8a4a43dc5f0d1cb9eb0dae3cee6e9480659365c5b2bba091183d84be75b8`,
			'manifest.js': `b70a6cc862e80d25565797cf92d144350d53cefcedcdbf8f9fbf0fef67fcab40`,
		},
	},
};
export default manifest;
