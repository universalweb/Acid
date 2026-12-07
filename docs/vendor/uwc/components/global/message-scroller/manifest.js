/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `message-scroller`,
	tag: `ui-message-scroller`,
	className: `UIMessageScroller`,
	dirName: `message-scroller`,
	version: `1.1.3`,
	description: `ui-message-scroller — a thread of ui-message rows in a bounded box that follows its end. A new message, or a last one that grows, stays in view while the reader is at the end; scrolling up to read back lets go.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-message-scroller
  .state.items=\${this.state.items}
  .state.maxHeight=\${'12rem'}></ui-message-scroller>`,
			js: `// A new items array is a new message. The thread follows the end.
// scrollToEnd() is the scroller's own method.
static state = {
  items: [
    {
      id: 'm1',
      author: 'user',
      text: 'Ship it.',
    },
    {
      id: 'm2',
      author: 'assistant',
      text: 'Done.',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			sample: [
				{
					id: `m1`,
					author: `assistant`,
					text: `Done.`,
				},
				{
					id: `m2`,
					author: `user`,
					text: `Ship the notes.`,
				},
				{
					id: `m3`,
					author: `assistant`,
					text: `They are on the branch.`,
				},
			],
			description: `The messages, oldest first. Each is the state of one ui-message (author, text, time, name, showAvatar and the rest) and is keyed by id, or by key.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row key. key is used when this is absent.`,
				},
				{
					name: `key`,
					type: `string`,
					optional: true,
					description: `The row key when id is absent.`,
				},
				{
					name: `author`,
					type: `string`,
					optional: true,
					description: `user, assistant, or system. Anything else is user.`,
					values: [
						`user`,
						`assistant`,
						`system`,
					],
				},
				{
					name: `text`,
					type: `string`,
					optional: true,
					description: `The bubble words. Empty leaves the slot alone.`,
				},
				{
					name: `time`,
					type: `number`,
					optional: true,
					description: `A timestamp in milliseconds. 0 hides the time.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `Forwarded to the bubble. Empty is default.`,
				},
				{
					name: `name`,
					type: `string`,
					optional: true,
					description: `The display name. Empty falls back to You, Assistant, or System.`,
				},
				{
					name: `avatar`,
					type: `string`,
					optional: true,
					description: `An image address. Empty uses initials.`,
				},
				{
					name: `showAvatar`,
					type: `boolean`,
					optional: true,
					description: `Draws the avatar.`,
				},
				{
					name: `align`,
					type: `string`,
					optional: true,
					description: `auto follows the author. start or end forces the edge.`,
				},
				{
					name: `continued`,
					type: `boolean`,
					optional: true,
					description: `Drops the name, time, and avatar.`,
				},
			],
		},
		{
			name: `stick`,
			type: `boolean`,
			default: `true`,
			description: `Follow the end while the reader is there: a new message, or a last message that grows as a reply streams in, stays in view. Scrolling up lets go, and coming back within 48px of the end takes it again. false starts at the latest message and then never moves on its own.`,
		},
		{
			name: `maxHeight`,
			type: `string|number`,
			default: `'18rem'`,
			description: `Bound on the thread. A number is pixels. A thread shorter than the bound is as tall as its messages.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Following the end`,
			body: `The thread is a ui-scroll-area with stickEnd around a list of ui-message rows. The scroll area owns the scrolling and the follow; this component owns the list. Nothing has to say that a message arrived: the scroll area watches the size of the list, so an appended message, a streamed reply that grows in place and a narrower box that wraps its lines are all followed.

Only the reader's scrolling lets go of the end. scrollToEnd() jumps to the latest message and follows from there, for a control of your own.

A thread shorter than its bound passes the wheel on to the page, and a thread that overflows keeps it.`,
		},
	],
	related: [
		`ui-scroll-area`,
		`ui-message`,
		`ui-text-message`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `12c57929d39f48773cddd5c34b72cb2e575759c3756ebbc21c3565814a344ea5`,
			'index.css': `a59b4e723770760ea80ced85d43a55c99b44737844b2c28870a48a43faade579`,
			'index.js': `72839a3ec3f15cdf7104b5810a905ac85c08b734296c644af67496dcf55be226`,
			'manifest.js': `63a94a4c7849908dee518d4fd55c92e2582b5479ed4489d296762bfd278f2c5a`,
		},
	},
};
export default manifest;
