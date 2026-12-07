/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-session-history`,
	tag: `ui-ai-session-history`,
	className: `UIAiSessionHistory`,
	dirName: `ai-session-history`,
	version: `1.3.0`,
	description: `Read-only chronological replay of a structured AI session. ui-ai-session-entry dispatches message, tool-call, error, usage, terminal, changed-files, plan, sources, approval, artifact, and inquire. A missing kind is a message, and so is html or text. Parser contract: SCHEMA.md.`,
	examples: [
		{
			title: `Replay a parsed session`,
			html: `<ui-ai-session-history .state=\${this.state.history}></ui-ai-session-history>`,
			js: `static state = {
  history: {
    session: {
      title: 'Ship the row',
      provider: 'local',
      model: 'note',
      startedAt: '2026-10-13T12:00:00Z',
    },
    entries: [
      {
        id: 'm1',
        kind: 'message',
        data: {
          author: 'user',
          content: 'Hello',
        },
      },
    ],
  },
};`,
		},
	],
	attributes: [
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The article name is the session title, or AI session. aria.label overrides it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The article's accessible name. Empty keeps the session title, or AI session.`,
				},
			],
		},
		{
			name: `schema`,
			type: `number`,
			default: `1`,
			description: `The schema version the caller supplies. The replay does not branch on it.`,
		},
		{
			name: `session`,
			type: `object`,
			default: `{}`,
			description: `The session head. title, provider, model, project, startedAt and endedAt. An empty title hides the title line. A missing head hides the header.`,
			sample: {
				title: `UWC todo-part-2 autonomous run`,
				provider: `claude`,
				model: `claude-opus-5`,
				project: `uwc`,
				startedAt: 1789193233193,
				endedAt: 1789196528657,
			},
			fields: [
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `The article title. Empty hides the title line.`,
				},
				{
					name: `provider`,
					type: `string`,
					optional: true,
					description: `The provider name in the meta line. Empty hides it.`,
				},
				{
					name: `model`,
					type: `string`,
					optional: true,
					description: `The model name in the meta line. Empty hides it.`,
				},
				{
					name: `project`,
					type: `string`,
					optional: true,
					description: `The project name in the meta line. Empty hides it.`,
				},
				{
					name: `startedAt`,
					type: `string|number`,
					optional: true,
					description: `When the session started. With endedAt it paints the range.`,
				},
				{
					name: `endedAt`,
					type: `string|number`,
					optional: true,
					description: `When the session ended.`,
				},
			],
		},
		{
			name: `totals`,
			type: `object`,
			default: `{}`,
			description: `Passed to ui-ai-usage. The footer shows when prompt, completion or total tokens, or cost, is above zero.`,
			sample: {
				promptTokens: 18420,
				completionTokens: 6310,
				totalTokens: 24730,
				cost: 0.084,
			},
			fields: [
				{
					name: `promptTokens`,
					type: `number`,
					optional: true,
					description: `Prompt tokens. Above zero shows the footer.`,
				},
				{
					name: `completionTokens`,
					type: `number`,
					optional: true,
					description: `Completion tokens. Above zero shows the footer.`,
				},
				{
					name: `totalTokens`,
					type: `number`,
					optional: true,
					description: `Total tokens. Above zero shows the footer.`,
				},
				{
					name: `cost`,
					type: `number`,
					optional: true,
					description: `The session cost. Above zero shows the footer.`,
				},
			],
		},
		{
			name: `entries`,
			type: `array`,
			default: `[]`,
			description: `Envelopes in order. Each is { id, kind, time?, data }. A missing kind is a message, and so is html or text.`,
			sample: [
				{
					id: `e1`,
					kind: `message`,
					time: 1789193233193,
					data: {
						author: `user`,
						content: `Build ui-ai-session-history from the settled schema. Read-only replay, no transport.`,
					},
				},
				{
					id: `e2`,
					kind: `message`,
					time: 1789193240000,
					data: {
						author: `assistant`,
						content: `Schema v1 is an envelope. data is the child state verbatim.`,
					},
				},
				{
					id: `e3`,
					kind: `tool-call`,
					time: 1789193241000,
					data: {
						name: `Read`,
						status: `ok`,
					},
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The envelope id. The list keeps the row by it.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `message, tool-call, error, usage, terminal, changed-files, plan, sources, approval, artifact, inquire, or edit. Empty, html and text are a message. Any other word paints the fallback.`,
				},
				{
					name: `time`,
					type: `number`,
					optional: true,
					description: `When the entry happened.`,
				},
				{
					name: `data`,
					type: `object`,
					optional: true,
					description: `The child component's state, forwarded as .state.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Schema`,
			body: `The i0 parser contract lives in SCHEMA.md beside this file — do not duplicate it. data is the child component's state verbatim (.state=\${entry.data} for every kind, no field mapping). That is also what keeps entry.kind from colliding with ui-ai-error.kind. author, never role.`,
		},
		{
			title: `Row adapter`,
			body: `list() assignState-s each envelope onto ui-ai-session-entry. One this.html template per kind forwards data through .state=, so a data change patches the same child and only a kind change rebuilds it. No kind is a message, and so is html or text: envelope.js exports that rule as isMessageEntry, with messageTurn for a message's role and content, and ui-ai-chat and ui-ai-export read turns through the same two functions. html is forwarded so ui-ai-message can paint markup. An unknown kind paints a readable fallback, its kind and time over a ui-json-inspector tree of data, and does not throw. Do not pass a keyFn — entries carry id.`,
		},
		{
			title: `Windowed rows`,
			body: `The entries list takes ui-ai-transcript's list options (TRANSCRIPT_LIST in ai-transcript/listOptions.js): only the rows in and near the view of the box that scrolls the replay are mounted, padding stands in for the rest, and a message row is sized from its words before it is drawn. A short replay mounts every row.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-02`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ef9914312d29f02f66372a09623099015154b529b1ee30e34eae0cb8dd90a612`,
			'index.css': `32d2705b57b6493298e7e11a62175a810e67083fd3c1df91f9abf8945541be15`,
			'index.js': `e6a573d7f5f67f86386d648091c1760f394a2c71d31f8266673eba5a2121ce78`,
			'manifest.js': `193cff10844b65e585030f8efbcc4e1bd510a912777dc657f7ed46f6da4c8d89`,
		},
	},
};
export default manifest;
