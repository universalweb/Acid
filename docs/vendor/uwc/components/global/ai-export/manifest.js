/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-export`,
	tag: `ui-ai-export`,
	className: `UIAiExport`,
	dirName: `ai-export`,
	version: `1.2.2`,
	description: `Export the current items as markdown or JSON. Download saves a file. Copy writes the body at click time and emits ai-export:complete or ai-export:error. Markdown lists the message turns; JSON keeps every item as given.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-export
  .state.items=\${this.state.items}
  .state.filename=\${'chat'}
  @ai-export:complete=\${this.handleComplete}></ui-ai-export>`,
			js: `// ai-export:complete detail.data is format, mode, bytes.
static state = {
  items: [
    {
      author: 'user',
      content: 'Hello',
    },
  ],
  saved: false,
};
handleComplete(domEvent) {
  this.state.saved = domEvent.detail.data.bytes > 0;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The chat items: bare items (role, author, content) and session envelopes ({ kind, id, data }). Empty disables the control.`,
			sample: [
				{
					id: `route-user`,
					role: `user`,
					author: `user`,
					content: `Is the relay route up?`,
				},
				{
					id: `route-assistant`,
					role: `assistant`,
					author: `assistant`,
					content: `The relay route is up. Settlement still lands on VIAT.`,
				},
				{
					id: `relay-user`,
					role: `user`,
					author: `user`,
					content: `What is UDSP?`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row id. A host that omits it on a call gets one back from appendMessage or appendEntry.`,
				},
				{
					name: `role`,
					type: `string`,
					optional: true,
					description: `Who speaks, for the model. On a bare message this is also the author when author is empty.`,
				},
				{
					name: `author`,
					type: `string`,
					optional: true,
					description: `Who the row shows. A bare message copies role here. An envelope keeps it in data.`,
				},
				{
					name: `content`,
					type: `string`,
					optional: true,
					description: `The message text. An envelope keeps it in data.`,
				},
				{
					name: `reasoning`,
					type: `string`,
					optional: true,
					description: `The thinking text on a bare message.`,
				},
				{
					name: `streaming`,
					type: `boolean`,
					optional: true,
					description: `The message is still arriving.`,
				},
				{
					name: `hidden`,
					type: `boolean`,
					optional: true,
					description: `The row stays out of the log.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `The row kind. Empty, message, html, or text is a message and can be sent as a turn. Any other kind is a row and is not.`,
				},
				{
					name: `data`,
					type: `object`,
					optional: true,
					description: `The row's payload. A message envelope keeps the author and the content here.`,
				},
				{
					name: `time`,
					type: `number|string`,
					optional: true,
					description: `The stamp on the row.`,
				},
			],
		},
		{
			name: `format`,
			type: `string`,
			default: `'markdown'`,
			description: `markdown lists the message turns. json keeps every item as given. Empty and any other word are markdown.`,
			values: [`markdown`, `json`],
		},
		{
			name: `mode`,
			type: `string`,
			default: `'download'`,
			description: `download saves a file named filename plus .md or .json. copy writes the body to the clipboard through ui-copy-button. Empty and any other word are download.`,
			values: [`download`, `copy`],
		},
		{
			name: `filename`,
			type: `string`,
			default: `'chat-export'`,
			description: `The download name without its extension.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `'Export'`,
			description: `The control text and its tooltip.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the control. A disabled click emits nothing.`,
		},
		{
			name: `busy`,
			type: `boolean`,
			default: `false`,
			description: `true while a copy is in flight. The class sets it on the click and clears it when the copy finishes or fails. A page can set it to hold the control.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-export:complete`,
			data: {
				format: `string`,
				mode: `string`,
				bytes: `number`,
			},
		},
		{
			name: `ai-export:error`,
			data: {
				message: `string`,
			},
		},
	],
	sections: [
		{
			title: `Markdown`,
			body: `Each message turn is a ### heading with its role in capitals, then its content. A turn is read with the session envelope rules (ai-session-history/envelope.js): an item with no kind is a message, a kind of message keeps author and content in data, and every other kind (a tool call, a plan, an approval) is a UI row, so markdown leaves it out. JSON writes the items verbatim, typed rows included.`,
		},
		{
			title: `Download`,
			body: `Download is a ui-button (ghost, xs, a download icon); copy is a ui-copy-button at the same variant and size. Download builds the body on the click and saves it with downloadText from core/files/download.js: one detached anchor click, then the object URL is revoked. Nothing is added to the document.`,
		},
	],
	related: [`ui-ai-chat`, `ui-copy-button`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4d8d46554da695e2c92e62df0cade3330db8dbb5a913e6227ce2b26b41b80dfe`,
			'index.css': `dcfdb8f750aaccc02b6005edf92a77237264e1783dd7bbc7b4fc68d36509ec88`,
			'index.js': `28fcd473a3c31e89d31264820d0ba67b2b150f709e76886f4c1338fed246cf73`,
			'manifest.js': `8bc9c7db7c6ae4506c2e87bf07327ae17e3fd7dbabd834f27d506be349f83bbd`,
		},
	},
};
export default manifest;
