/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-settings`,
	tag: `ui-ai-settings`,
	className: `UIAiSettings`,
	dirName: `ai-settings`,
	version: `1.1.0`,
	description: `Generation settings in a disclosure: temperature, max tokens, and a system prompt. A committed edit emits ai-settings:change. An empty or out-of-range token count keeps the last one.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-settings
  .state.temperature=\${this.state.heat}
  .state.maxTokens=\${this.state.cap}
  .state.systemPrompt=\${this.state.prompt}
  @ai-settings:change=\${this.handleChange}></ui-ai-settings>`,
			js: `// ai-settings:change detail.data is temperature, maxTokens, systemPrompt.
static state = {
  heat: 0.7,
  cap: 2048,
  prompt: '',
};
handleChange(domEvent) {
  const data = domEvent.detail.data;
  this.state.heat = data.temperature;
  this.state.cap = data.maxTokens;
  this.state.prompt = data.systemPrompt;
}`,
		},
		{
			title: `Open`,
			html: `<button type="button" @click=\${this.handleOpen}>Open</button>
<ui-ai-settings .state.expanded=\${this.state.expanded}></ui-ai-settings>`,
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
			name: `heading`,
			type: `string`,
			default: `'Settings'`,
			description: `The summary label.`,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `Opens the disclosure. The summary writes it. No event carries it.`,
		},
		{
			name: `temperature`,
			type: `number`,
			default: `0.7`,
			description: `The slider value, from 0 to 2. A move emits ai-settings:change.`,
		},
		{
			name: `maxTokens`,
			type: `number`,
			default: `2048`,
			description: `The token cap. A value below 1 is ignored.`,
		},
		{
			name: `systemPrompt`,
			type: `string`,
			default: `''`,
			description: `The prompt. A committed edit emits ai-settings:change.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the three fields.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-settings:change`,
			data: {
				temperature: `number`,
				maxTokens: `number`,
				systemPrompt: `string`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-09-07`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `881faf09e2bdef75310c47d56763ccdd8e959ab751bd4ba070795641d4e7671e`,
			'index.css': `7a5438c7581adffd4f6546d0af8eb41222f7d4413c80c339ddea1664aa235012`,
			'index.js': `f65b61f4affd7177b9413abc5f5f6dd91eb0b37dd45bfb0427111a2f5609a447`,
			'manifest.js': `73a269747caa55c37c7a533b36b6f0798a35a35a1021004d12cbde2f08875c51`,
		},
	},
};
export default manifest;
