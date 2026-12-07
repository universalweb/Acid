/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-usage`,
	tag: `ui-ai-usage`,
	className: `UIAiUsage`,
	dirName: `ai-usage`,
	version: `1.2.3`,
	description: `A token and cost meter. A count of 0 hides that statistic. limit is the context window. 0 hides the used line and the fill.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-usage
  .state.promptTokens=\${1200}
  .state.completionTokens=\${340}
  .state.totalTokens=\${1540}
  .state.limit=\${8000}
  .state.fillAria=\${this.state.fillName}></ui-ai-usage>`,
			js: `static state = {
  fillName: {
    label: 'Context used',
  },
};`,
		},
		{
			title: `A cost`,
			html: `<ui-ai-usage
  .state.cost=\${0.012}
  .state.currency=\${'USD'}></ui-ai-usage>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `'Usage'`,
			description: `The heading. Empty hides it. The whole meter hides when every count is empty.`,
		},
		{
			name: `promptTokens`,
			type: `number`,
			default: `0`,
			description: `Prompt tokens. 0 hides that statistic.`,
			sample: 420,
		},
		{
			name: `completionTokens`,
			type: `number`,
			default: `0`,
			description: `Completion tokens. 0 hides that statistic.`,
			sample: 880,
		},
		{
			name: `totalTokens`,
			type: `number`,
			default: `0`,
			description: `Total tokens. 0 falls back to prompt plus completion. 0 hides that statistic.`,
			sample: 1300,
		},
		{
			name: `cost`,
			type: `number`,
			default: `null`,
			description: `Estimated cost. null, and any value that is not a finite number, hides it.`,
			sample: 0.0042,
		},
		{
			name: `currency`,
			type: `string`,
			default: `'USD'`,
			description: `The cost currency, an ISO code. Empty is USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
		{
			name: `limit`,
			type: `number`,
			default: `0`,
			description: `Context window in tokens. 0 hides the used/limit line and the fill bar. A positive limit shows used / limit and a ui-progress-bar. used is totalTokens, or prompt plus completion when total is 0.`,
			sample: 8000,
		},
		{
			name: `fillAria`,
			type: `object`,
			default: `{ label: 'Context used' }`,
			description: `Screen-reader name of the fill, forwarded to ui-progress-bar as aria. label overrides the bar's computed name. The bar paints no caption.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The fill name. It overrides Context used.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `cbc31409d52ff6712d18f443366978fad5553c3fcf9883bab2d377641a38c3a6`,
			'index.css': `65fb22ddd24d69eb6c348e5dc78608539287a0fd0310084c2f74bf0856c4c02f`,
			'index.js': `3c75653de3032f21babb940e144a49de6ee43ab05bb2403da335ab113ba515ef`,
			'manifest.js': `538b9018900080e62f9a6292004964ec04e97bc00e412d17ae0d467926be7a9a`,
		},
	},
};
export default manifest;
