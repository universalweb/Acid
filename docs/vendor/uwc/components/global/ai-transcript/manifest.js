/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-transcript`,
	tag: `ui-ai-transcript`,
	className: `UIAiTranscript`,
	dirName: `ai-transcript`,
	version: `1.1.0`,
	description: `A long AI session in a box that follows its end, drawing only the entries near the view so a chat of any length stays fast.`,
	examples: [
		{
			title: `Session`,
			html: `  <ui-ai-transcript .state.items=\${entries} .state.maxHeight=\${'28rem'}></ui-ai-transcript>`,
			js: `  import { UIAiTranscript } from './index.js';
  const transcript = new UIAiTranscript();
  transcript.state.maxHeight = '28rem';
  transcript.state.items = [{ id: 'm1', author: 'user', content: 'Hello' }];
  document.body.append(transcript);`,
		},
		{
			title: `Streaming`,
			js: `  transcript.appendItems([{ id: 'r1', author: 'assistant', content: '', streaming: true }]);
  transcript.appendText('r1', token);
  transcript.updateItem('r1', { streaming: false });`,
		},
		{
			title: `Paged session`,
			html: `  <ui-ai-transcript .state.loader=\${this.loadPage} .state.cursorOf=\${this.cursorOf} .state.historyHeight=\${20000}></ui-ai-transcript>`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The session, oldest first: session envelopes ({ kind, id, data }) or bare chat items ({ id, author, content }), the rows of ui-ai-session-history. An entry with hidden set is not drawn. With a loader, the engine writes this array.`,
		},
		{
			name: `stick`,
			type: `boolean`,
			default: `true`,
			description: `Follow a new entry, and a last one that grows, while the reader is at the end.`,
		},
		{
			name: `maxHeight`,
			type: `string`,
			default: `''`,
			description: `A CSS length that bounds the box. Empty fills the box the transcript is given.`,
			sample: `28rem`,
		},
		{
			name: `loader`,
			type: `function`,
			default: `null`,
			description: `Pages of a longer session: loader({ reset, cursor, signal }) resolves { items, nextCursor, hasMore }, run with the transcript as this. The newest page opens the session, and an older page loads a screen before the reader reaches the top. A new loader is another session and starts at its end. With a loader, prependItems adds nothing.`,
		},
		{
			name: `cursorOf`,
			type: `function`,
			default: `null`,
			description: `The cursor that loads the entries older than one entry, so any entry can be the oldest one kept. With it, a history trim drops every entry past its line, and the loader brings them back.`,
		},
		{
			name: `historyHeight`,
			type: `number`,
			default: `0`,
			description: `Pixels of entries a reader at the end keeps above it. Once they run a quarter past it, the oldest drop back to it. 0 keeps every entry.`,
			sample: 20000,
		},
		{
			name: `newCount`,
			type: `number`,
			default: `0`,
			description: `Entries that arrived below a reader who scrolled up. The chip shows it and jumps to the end. Back at the end, it goes to 0.`,
			derived: true,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `aria-* for the log of rows. The log is named Conversation unless aria.label names it.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	methods: [
		{
			name: `appendItems`,
			params: [
				{
					name: `entries`,
					type: `Array<object>`,
					description: `Session envelopes or bare chat items, oldest first.`,
				},
			],
			description: `Add entries after the last one. While the reader has scrolled up, the shown ones count on the chip. A reader at the end keeps only historyHeight of the entries above.`,
		},
		{
			name: `prependItems`,
			params: [
				{
					name: `entries`,
					type: `Array<object>`,
					description: `Older entries, oldest first.`,
				},
			],
			description: `Add older entries before the first one, and the reader stays on the row they were reading. With a loader, older entries come only through it, and this adds nothing.`,
		},
		{
			name: `updateItem`,
			params: [
				{
					name: `itemKey`,
					type: `string`,
					description: `The entry key or id.`,
				},
				{
					name: `patch`,
					type: `object`,
					description: `Fields to write onto the entry.`,
				},
			],
			description: `Write fields onto one entry, one field at a time, so only its row repaints. Streamed text that waits for a frame lands first.`,
		},
		{
			name: `appendText`,
			params: [
				{
					name: `itemKey`,
					type: `string`,
					description: `The message entry key or id.`,
				},
				{
					name: `chunk`,
					type: `string`,
					description: `Text to add to the end of its content.`,
				},
			],
			description: `Add streamed text to one message. The chunks of one frame land as one write, so the row repaints once a frame however fast the tokens come.`,
		},
		{
			name: `flushText`,
			description: `Write the streamed text that waits for a frame now.`,
		},
		{
			name: `scrollToKey`,
			params: [
				{
					name: `itemKey`,
					type: `string`,
					description: `The entry key or id.`,
				},
			],
			description: `Bring the entry into view. Older pages may then load above it, as they do for a reader who scrolls there.`,
		},
		{
			name: `scrollToEnd`,
			description: `Jump to the latest entry. A transcript that follows takes its end back.`,
		},
	],
	sections: [
		{
			title: `Windowed rows`,
			body: `The rows are ui-ai-session-entry, windowed with TRANSCRIPT_LIST (listOptions.js): only the entries in and near the view mount, and padding stands in for the rest. A message is sized from its words before it is drawn (ui-ai-message estimateMessageHeight). Older entries added above, or entries dropped above, keep the reader on the row they were reading. ui-ai-chat with transcript virtual and ui-ai-session-history use the same options.`,
		},
		{
			title: `Streaming`,
			body: `appendText buffers per entry and writes once a frame. A message paints its words in sealed blocks (core/text/textBlocks.js), so a long reply lays out only its open block on each write. While the reader is at the end the box follows the growing row.`,
		},
		{
			title: `Paging and history`,
			body: `With a loader, the sentinel above the rows loads the next older page once the reader has worked the box (a wheel, a press or a key), a screen before the top. A bar shows while a page loads. historyHeight trims a reader at the end back to that many pixels of entries, and cursorOf lets that trim drop rows rather than whole pages.`,
		},
	],
	related: [
		`ui-ai-chat`,
		`ui-ai-session-history`,
		`ui-ai-session-entry`,
		`ui-message-scroller`,
		`ui-scroll-area`,
	],
	author: `Universal Web`,
	date: `2026-12-02`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f5a098b2dc70c51d8639772f112df269b2dd580af7ba342a9241d30861809cac`,
			'index.css': `1569586ff5880f929b9647bf3e60c37d1c6ec9d02a80e306338f6d93a72e15fb`,
			'index.js': `34599edfce59bfa74bf545e742956f96c7583fe6b881d9ff5153a61a207f44a3`,
			'manifest.js': `e982a62d5d333207161b61e807511842702cd65ed9e58d4aa0b9be16184ac779`,
		},
	},
};
export default manifest;
