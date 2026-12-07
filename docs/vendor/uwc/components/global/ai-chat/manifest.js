/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-chat`,
	tag: `ui-ai-chat`,
	className: `UIAiChat`,
	dirName: `ai-chat`,
	version: `1.4.0`,
	description: `A live chat. The log is one row per item. A bare item is a message. manual emits ai-chat:submit and does not open a stream. Clear empties the log and emits ai-chat:clear.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-chat
  .state.manual=\${true}
  .state.heading=\${'Atlas'}
  .state.placeholder=\${'Ask'}
  @ai-chat:submit=\${this.handleSubmit}
  @ai-chat:clear=\${this.handleClear}></ui-ai-chat>`,
			js: `// ai-chat:submit detail.data is text.
// ai-chat:clear detail.data has no fields. The composer clears its own draft. The event carries the text.
static state = {
  sent: '',
  cleared: false,
};
handleSubmit(domEvent) {
  this.state.sent = domEvent.detail.data.text;
}
handleClear(domEvent) {
  this.state.cleared = true;
}`,
		},
		{
			title: `A compact composer`,
			html: `<ui-ai-chat
  .state.manual=\${true}
  .state.chrome=\${'compact'}
  .state.suggestions=\${this.state.starters}></ui-ai-chat>`,
			js: `static state = {
  starters: [
    'Quote a swap',
  ],
};`,
		},
	],
	attributes: [
		{
			name: `endpoint`,
			type: `string`,
			default: `''`,
			description: `Base address ending in /v1. Empty skips the connection check. manual ignores it.`,
		},
		{
			name: `model`,
			type: `string`,
			default: `'local-model'`,
			description: `The model id sent with a turn. The header picker writes it.`,
			sample: `local`,
		},
		{
			name: `modelItems`,
			type: `array`,
			default: `[]`,
			description: `Picker rows { value, label }. Empty hides the picker.`,
			sample: [
				{
					value: `deep`,
					label: `Deep`,
					icon: `brain`,
				},
				{
					value: `swift`,
					label: `Swift`,
					icon: `zap`,
				},
				{
					value: `local`,
					label: `Local`,
					icon: `cpu`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the row. Empty uses the value.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The pick this row stands for. The menu matches a row by it.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line under the label.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The lead glyph.`,
				},
				{
					name: `activeIcon`,
					type: `string`,
					optional: true,
					description: `The lead glyph while the row is picked. Empty keeps the icon.`,
				},
				{
					name: `leadText`,
					type: `string`,
					optional: true,
					description: `A short text lead. It wins over the icon.`,
				},
				{
					name: `avatar`,
					type: `string|boolean`,
					optional: true,
					description: `A photo address, or true for the label's initials. It wins over the text lead and the icon.`,
				},
				{
					name: `iconTone`,
					type: `string`,
					optional: true,
					description: `The lead glyph's tone. Empty uses the row's own ink.`,
				},
				{
					name: `keyboard`,
					type: `string`,
					optional: true,
					description: `Shortcut words at the end of the row.`,
				},
				{
					name: `endIcon`,
					type: `string`,
					optional: true,
					description: `A glyph after the shortcut.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Makes the row a link.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `The link's target. _blank also sets rel.`,
				},
				{
					name: `danger`,
					type: `boolean`,
					optional: true,
					description: `Paints the row as a danger action.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row cannot be picked.`,
				},
				{
					name: `separator`,
					type: `boolean`,
					optional: true,
					description: `A rule, not a choice.`,
				},
				{
					name: `heading`,
					type: `boolean`,
					optional: true,
					description: `A group label, not a choice.`,
				},
				{
					name: `checkable`,
					type: `boolean`,
					optional: true,
					description: `The row is a checkbox.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The row starts checked.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The row starts as the picked one.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `Nested rows. The row opens them as a submenu.`,
				},
				{
					name: `closeOnSelect`,
					type: `boolean`,
					optional: true,
					description: `True closes the panel after the pick. False keeps it open. Empty follows the menu.`,
				},
				{
					name: `visible`,
					type: `boolean`,
					optional: true,
					description: `False hides the row.`,
				},
				{
					name: `command`,
					type: `function`,
					optional: true,
					description: `Called with the item and the event when the row is picked.`,
				},
			],
		},
		{
			name: `systemPrompt`,
			type: `string`,
			default: `''`,
			description: `Sent ahead of the turns.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `'AI CHAT'`,
			description: `The header title.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Send a message…'`,
			description: `The composer placeholder.`,
		},
		{
			name: `emptyHeading`,
			type: `string`,
			default: `'Start a conversation'`,
			description: `Heading of the empty log.`,
		},
		{
			name: `emptyHint`,
			type: `string`,
			default: `'Ask anything. Answers stream live.'`,
			description: `Line under the empty heading.`,
		},
		{
			name: `suggestions`,
			type: `array`,
			default: `[]`,
			description: `Starter labels. Shown only while the log is empty.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `A chip id. Empty uses the label, then the value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the chip. Empty uses the value, then the id. A string item is the label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The value a press reports. Empty uses the label, then the id. A string item is the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A lead glyph. A string item has none.`,
				},
			],
		},
		{
			name: `manual`,
			type: `boolean`,
			default: `false`,
			description: `true emits ai-chat:submit and does not open a stream. The page owns the turn.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The log. A bare item is a message. Any other kind is a row and is not sent as a turn.`,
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
			name: `inputValue`,
			type: `string`,
			default: `''`,
			description: `The composer draft. A send clears it. The submit event carries the text.`,
		},
		{
			name: `streaming`,
			type: `boolean`,
			default: `false`,
			description: `A turn is in flight. The field stays open, Stop sits beside send, and the send arrow steers.`,
		},
		{
			name: `waiting`,
			type: `boolean`,
			default: `false`,
			description: `A turn has started and no token has arrived. Shows the typing row.`,
		},
		{
			name: `status`,
			type: `string`,
			default: `'offline'`,
			description: `online, checking, connecting, or offline. The header badge follows it. Empty and any other word are offline.`,
			values: [
				`online`,
				`checking`,
				`connecting`,
				`offline`,
			],
			sample: `online`,
		},
		{
			name: `error`,
			type: `string`,
			default: `''`,
			description: `Banner text. Empty hides the banner.`,
		},
		{
			name: `errorKind`,
			type: `string`,
			default: `'error'`,
			description: `Passed to the banner. error, rate-limit, quota, or offline. Empty and any other word are error.`,
			values: [
				`error`,
				`rate-limit`,
				`quota`,
				`offline`,
			],
		},
		{
			name: `newMessageCount`,
			type: `number`,
			default: `0`,
			description: `The sticky count while the log is scrolled up. A jump clears it.`,
		},
		{
			name: `promptTokens`,
			type: `number`,
			default: `0`,
			description: `Forwarded to the usage meter. 0 hides that field.`,
		},
		{
			name: `completionTokens`,
			type: `number`,
			default: `0`,
			description: `Forwarded to the usage meter. 0 hides that field.`,
		},
		{
			name: `totalTokens`,
			type: `number`,
			default: `0`,
			description: `Forwarded to the usage meter. 0 hides that field.`,
		},
		{
			name: `usageCost`,
			type: `number`,
			default: `null`,
			description: `Forwarded to the usage meter as cost. null hides it.`,
		},
		{
			name: `usageLimit`,
			type: `number`,
			default: `0`,
			description: `Context window in tokens, forwarded as limit. 0 hides that fill.`,
		},
		{
			name: `followUps`,
			type: `array`,
			default: `[]`,
			description: `Suggestion labels. Shown only when the log has items and streaming is false.`,
			sample: [
				{
					label: `Swap quote`,
					value: `Get a swap quote`,
					icon: `arrow-left-right`,
				},
				{
					label: `Network fees`,
					value: `Network fees`,
				},
				{
					label: `Relay status`,
					value: `Relay status`,
					icon: `activity`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `A chip id. Empty uses the label, then the value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words on the chip. Empty uses the value, then the id. A string item is the label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The value a press reports. Empty uses the label, then the id. A string item is the value.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A lead glyph. A string item has none.`,
				},
			],
		},
		{
			name: `chrome`,
			type: `string`,
			default: `'full'`,
			description: `full shows the header. compact hides it. The composer stays. Empty and any other word are full.`,
			values: [`full`, `compact`],
		},
		{
			name: `transcript`,
			type: `string`,
			default: `false`,
			description: `false keeps every row in the DOM. virtual windows the rows with ui-ai-transcript's list options (TRANSCRIPT_LIST): only the rows near the view mount, a message is sized from its words before it is drawn, older rows added above keep the reader in place, and streamed text writes once a frame. Read when the rows render. Any other value is false.`,
			values: [`virtual`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the prompt. An undecided approval row disables it too.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-chat:status`,
			data: {
				status: `string`,
			},
		},
		{
			name: `ai-chat:error`,
			data: {
				message: `string`,
				kind: `string`,
			},
		},
		{
			name: `ai-chat:turn-complete`,
			data: {
				id: `string`,
				content: `string`,
				reasoning: `string`,
			},
		},
		{
			name: `ai-chat:submit`,
			data: {
				text: `string`,
			},
		},
		{
			name: `ai-chat:clear`,
		},
	],
	methods: [
		{
			name: `appendMessage`,
			params: [
				{
					name: `role`,
					type: `string`,
					description: `Who speaks. It is the model role and the message author.`,
				},
				{
					name: `content`,
					type: `string`,
					description: `The message text.`,
				},
				{
					name: `opts`,
					type: `object`,
					optional: true,
					description: `hidden keeps the turn out of the log. streaming marks it as still arriving.`,
				},
			],
			returns: `string`,
			description: `Add a message and return its id. Call it for a turn the host writes itself. A message has no kind, so it can be sent to the model.`,
		},
		{
			name: `appendEntry`,
			params: [
				{
					name: `kind`,
					type: `string`,
					description: `The row kind, such as plan, tool-call, or error.`,
				},
				{
					name: `data`,
					type: `object`,
					description: `The row's payload. A value that is not an object is stored as {}.`,
				},
				{
					name: `opts`,
					type: `object`,
					optional: true,
					description: `id sets the row id. hidden keeps it out of the log. time is the stamp.`,
				},
			],
			returns: `string`,
			description: `Add a row that is not a message, and return its id. Call it for a plan, a tool, or any other kind. That row is not sent as a turn.`,
		},
		{
			name: `patchEntry`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `The row id appendEntry returned.`,
				},
				{
					name: `dataPatch`,
					type: `object`,
					description: `Fields merged into the row's data.`,
				},
			],
			returns: `void`,
			description: `Change a row's data. Call it as that row's work advances. A missing id does nothing.`,
		},
		{
			name: `patchMessage`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `The message id.`,
				},
				{
					name: `patch`,
					type: `object`,
					description: `Fields merged onto the message, such as content, reasoning, or streaming.`,
				},
			],
			returns: `void`,
			description: `Change a message. Call it as its text arrives. A missing id does nothing.`,
		},
		{
			name: `beginAssistant`,
			returns: `string`,
			description: `Start an assistant turn and return its id. Call it when the host drives the text. The message starts empty and streaming.`,
		},
		{
			name: `streamThinking`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `The assistant message id.`,
				},
				{
					name: `delta`,
					type: `string`,
					description: `The next piece of reasoning.`,
				},
			],
			returns: `void`,
			description: `Append reasoning to that message. Call it for each piece of thinking. The first piece clears the waiting mark.`,
		},
		{
			name: `finishAssistant`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `The assistant message id.`,
				},
			],
			returns: `void`,
			description: `End that assistant turn. Call it when the text is done. An empty message is removed. A hidden message only stops streaming.`,
		},
	],
	sections: [
		{
			title: `Prompt lock`,
			body: `An approval item with an empty decided value disables the prompt. approved, rejected, or session enables it again, unless disabled is set. followUps render under the log only after the log has items and streaming is false. chrome compact hides the header.`,
		},
		{
			title: `Model payload`,
			body: `buildPayload sends the system prompt, then each message turn as { role, content }. Turns are read with the session envelope rules (ai-session-history/envelope.js): a bare item gives its role, or its author when it has no role, and a kind of message gives data.author and data.content. Every other kind is a UI row and is not sent. ui-ai-export writes its markdown with the same rules.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-02`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d822eaceae7cc695cd70de6bd8c134c8ec76463df6a30c384edc15d8cf77a00b`,
			'index.css': `eb00460dc9312e81a471519a5b4b5dca12d63c3c23e29583c3c9f80f0970a844`,
			'index.js': `34c4470770c0581f3dcba3646a39da480fd3b4178f7da66b15200e43649d0df0`,
			'manifest.js': `6684f8314f4a743a56856b08a5201608bf6945999c24ee4746b71ce4bbb9db68`,
		},
	},
};
export default manifest;
