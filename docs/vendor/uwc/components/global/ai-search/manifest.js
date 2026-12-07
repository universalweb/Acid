/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-search`,
	tag: `ui-ai-search`,
	className: `UIAiSearch`,
	dirName: `ai-search`,
	version: `1.1.0`,
	description: `A search field for a chat log. Typing writes query and emits ai-search:input. Enter emits ai-search:submit. The page filters the log.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-search
  .state.query=\${this.state.query}
  @ai-search:input=\${this.handleInput}
  @ai-search:submit=\${this.handleSubmit}></ui-ai-search>`,
			js: `// ai-search:input detail.data is query.
// ai-search:submit detail.data is query.
static state = {
  query: '',
  sent: '',
};
handleInput(domEvent) {
  this.state.query = domEvent.detail.data.query;
}
handleSubmit(domEvent) {
  this.state.sent = domEvent.detail.data.query;
}`,
		},
		{
			title: `Disabled`,
			html: `<ui-ai-search
  .state.placeholder=\${'Find a turn'}
  .state.disabled=\${true}></ui-ai-search>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `The field text. Typing writes it and emits ai-search:input.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Search conversation…'`,
			description: `Shown while query is empty.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the field. Enter does not emit ai-search:submit.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-search:input`,
			data: {
				query: `string`,
			},
		},
		{
			name: `ai-search:submit`,
			data: {
				query: `string`,
			},
		},
	],
	sections: [
		{
			title: `On ui-search-input`,
			body: `The field is ui-search-input: the search glyph, the clear button, Escape to clear, and Enter to submit. ui-ai-search keeps its own contract: query is the two-way value, ai-search:input { query } fires on every edit including a clear, and ai-search:submit { query } fires on Enter. The inner search-input events are absorbed, so only the ai-search pair leaves the component.`,
		},
	],
	related: [`ui-search-input`, `ui-ai-session-list`],
	author: `Universal Web`,
	date: `2026-09-07`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5c564463e3f3eb3ef83f9e5d276488da23ef40f1dae5e2a78a6a0c2374bc582b`,
			'index.css': `f4e123fe92de48380c2ca938baeae623b451ffc7f859f8943a13039ba71223c1`,
			'index.js': `a6d4739c889cdecc70bdecb148a24882be56fa6b61b4ede97dda6ca74e093272`,
			'manifest.js': `cdf9eb4b2405388d50787bd5feb9c40eaeb31f24944311c13e6332e2cac58568`,
		},
	},
};
export default manifest;
