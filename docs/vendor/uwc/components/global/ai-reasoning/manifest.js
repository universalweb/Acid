/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-reasoning`,
	tag: `ui-ai-reasoning`,
	className: `UIAiReasoning`,
	dirName: `ai-reasoning`,
	version: `1.5.2`,
	description: `Collapsible thinking disclosure. The brain names the block in its tooltip, and a hairline parts it from the thought. A closed block shows one line of its thought after the hairline: the first line once it settles, the newest while it streams. While streaming, an empty label rotates a working line there, and about 1 in 50 picks is one of the nine working lines. Opening fades the whole thought in and settles it inward. Body text stays escaped.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-reasoning .state.text=\${'Checking the route.'} .state.streaming=\${true}></ui-ai-reasoning>`,
			js: `  import { UIAiReasoning } from './index.js';
  const host = new UIAiReasoning({ text: 'Checking the route.', streaming: true });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `Reasoning body. Escaped plain text. An empty body cannot stay open.`,
			sample: `Checking the route.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Host title. It is the brain's tooltip and name, and while streaming it shows after the hairline. Empty lets the working line rotate there, and the settled title falls back to Reasoning.`,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `Open state. A true value against the display’s automatic policy is kept. A reader toggle is kept across later streaming writes.`,
		},
		{
			name: `streaming`,
			type: `boolean`,
			default: `false`,
			description: `While true the brain pulses and the working line shimmers after the hairline; the line folds away sideways when the stream ends. collapsedPreview and fixedScrolling open until the stream ends, unless the reader toggled.`,
		},
		{
			name: `display`,
			type: `string`,
			default: `'collapsedPreview'`,
			description: `collapsed stays shut. collapsedPreview opens while streaming. fixedScrolling is the same open policy with a 12.5rem body scroller whose title stays Thinking. Any other word, including empty, opens while streaming and does not pin the body. The attribute is data-display.`,
			values: [
				`collapsed`,
				`collapsedPreview`,
				`fixedScrolling`,
			],
		},
		{
			name: `category`,
			type: `string`,
			default: `'thinking'`,
			description: `Working pool. thinking, terminal, or tool. Any other word, including empty, uses the thinking pool.`,
			values: [
				`thinking`,
				`terminal`,
				`tool`,
			],
		},
		{
			name: `phrases`,
			type: `Array<string>`,
			default: `[]`,
			description: `Extra working lines. phraseMode replace uses only these and drops the nine.`,
		},
		{
			name: `phraseMode`,
			type: `string`,
			default: `'append'`,
			description: `append adds phrases to the category pool. replace uses phrases alone when the list is non-empty, and drops the nine. Any other word, including empty, appends.`,
			values: [`append`, `replace`],
		},
		{
			name: `phrase`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The working line the timer writes from the category pool while streaming. A page does not bind it.`,
		},
		{
			name: `durationMs`,
			type: `number`,
			default: `0`,
			description: `When display is collapsed, streaming is false, and the body is non-empty, the title becomes "{title} - {n}s" with n = ceil(durationMs / 1000).`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ai-reasoning-rule-color`,
			default: `var(--surface-border, var(--dark-divider))`,
			description: `The hairline between the brain and the thought.`,
		},
		{
			name: `--ai-reasoning-reveal-shift`,
			default: `-0.75rem`,
			description: `How far toward the start edge an opening thought begins before it settles. 0 only fades it in.`,
		},
	],
	events: [
		{
			name: `ai-reasoning:toggle`,
			data: {
				open: `boolean`,
			},
		},
	],
	methods: [
		{
			name: `syncDisplay`,
			params: [
				{
					name: `value`,
					type: `string`,
					description: `collapsed stays shut. collapsedPreview opens while streaming. fixedScrolling opens the same way and pins the body.`,
				},
			],
			returns: `void`,
			description: `Set how the block opens. Call it when the host chooses the display. An empty value does nothing.`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `The body is escaped plain text. The nine working lines are Bribing the hamster, Reticulating splines, Untangling the spaghetti, Communing with the codebase, Letting it cook, Thanking all the fish, Stabilizing the wormhole, Baking the ideas, and Consulting the oracle. They are drawn about 1 in 50 while the category pool rotates. fixedScrolling pins the body with StickToBottom. ui-ai-message does not bind expanded, so this component owns the open policy.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-02`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d8e5d69f0042229ccb76987ac3b03dc43632a2ba4a1ee452d7d12175fa803b97`,
			'index.css': `6ce84fc0a3b5ba0a8ace3fab42f1cbcdf09ef979d3441e351bdadd690132d01a`,
			'index.js': `132e7d2b67d735dc8c095ef5a31a49b559e13d0d1812f1d59ae19c477e08822d`,
			'manifest.js': `f717cd9597640f4fb05aef3a06497bfc4fbbbb07f06a912b34cd53b993c8dd1e`,
		},
	},
};
export default manifest;
