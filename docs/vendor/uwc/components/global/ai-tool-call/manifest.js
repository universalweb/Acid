/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-tool-call`,
	tag: `ui-ai-tool-call`,
	className: `UIAiToolCall`,
	dirName: `ai-tool-call`,
	version: `1.3.4`,
	description: `A card for one tool call. It shows the name, a status, the arguments, and the result. kind is tool, skill, mcp or suite: the glyph and a small kind word change, and icon replaces the glyph. The summary opens the body.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-tool-call
  .state.name=\${'sendFunds'}
  .state.status=\${'done'}
  .state.args=\${this.state.callArgs}
  .state.result=\${this.state.callResult}></ui-ai-tool-call>`,
			js: `static state = {
  callArgs: {
    to: 'ada',
  },
  callResult: {
    ok: true,
  },
};`,
		},
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-ai-tool-call
  .state.name=\${'sendFunds'}
  .state.status=\${'running'}
  .state.expanded=\${this.state.expanded}></ui-ai-tool-call>`,
			js: `// The disclosure writes its own expanded and does not emit it.
static state = {
  expanded: false,
};
handleOpen(domEvent) {
  this.state.expanded = true;
}`,
		},
	],
	attributes: [
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The tool name.`,
			sample: `getBalance`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `'tool'`,
			description: `tool is a wrench and shows no kind word. skill is a book, mcp a plug, suite a processor, and each shows its word. Empty is tool. Any other word keeps the wrench and shows that word.`,
			values: [
				`tool`,
				`skill`,
				`mcp`,
				`suite`,
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name for the glyph. Empty uses the kind's glyph.`,
		},
		{
			name: `callId`,
			type: `string`,
			default: `''`,
			description: `The id the host stores for this call. The row does not show it.`,
		},
		{
			name: `args`,
			type: `Record<string, unknown>`,
			default: `null`,
			description: `The call arguments, free JSON. Passed on unchanged to the ui-json-inspector in the body.`,
			sample: {
				account: `main`,
			},
		},
		{
			name: `result`,
			type: `Record<string, unknown>`,
			default: `null`,
			description: `The call result, free JSON. Passed on unchanged to the ui-json-inspector in the body. Hidden while the status is still running and result is null.`,
		},
		{
			name: `status`,
			type: `string`,
			default: `'running'`,
			description: `Empty shows Running on a still loader in neutral. running spins in accent. Each listed word has its own mark. Any other word is a still loader with that word.`,
			values: [
				``,
				`running`,
				`active`,
				`pending`,
				`done`,
				`ok`,
				`error`,
				`approval`,
				`cancelled`,
			],
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `Opens the body. The summary writes it. No event carries it.`,
			sample: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Status table`,
			body: `status.js aiStatusView maps a status to its icon, label and spin, for ui-ai-tool-call, ui-terminal-output and the ui-ai-plan steps: running and active spin a loader, done and ok are a check, error an x, approval an alert, cancelled a ban, pending a dashed circle. Empty is Running without a spin, and any other token is a still loader with that word.`,
		},
		{
			title: `Notes`,
			body: `Protocol-agnostic display: the AI chat maps the live \`$VIAT.CMD[name, id, …]\` / \`$AI.CMD[…]\` round-trip onto \`.name\` / \`.args\` / \`.result\` / \`.status\`. Emits nothing — it is a read-only surface. Drive with \`.name\`, \`.kind\`, \`.icon\`, \`.callId\`, \`.args\`, \`.result\`, \`.status\` (running | done | error), \`.expanded\`. kind tool is the plain call. kind skill, mcp and suite are the same card with their own glyph and a small kind word. icon replaces that glyph, for a suite call whose tool has its own mark.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `cd46e8e51a1e21bceea2998915658d05974ffa2a90d94febeac7bfbf20d406ba`,
			'index.css': `9beafc3efa8255fa0986390710fbedc9e7e9d0c2dfb7802c9607ed19a0f37bbb`,
			'index.js': `9dc14d5edaa46fe7a0a17f2a99144babc1fc3abda8c3aa9c356cfbfb688f627f`,
			'manifest.js': `0a56b64a5a7402f9f31b6d1ae70b4891d3743aa1e01f72139030b3623467db1a`,
		},
	},
};
export default manifest;
