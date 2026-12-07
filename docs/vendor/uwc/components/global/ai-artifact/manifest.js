/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-artifact`,
	tag: `ui-ai-artifact`,
	className: `UIAiArtifact`,
	dirName: `ai-artifact`,
	version: `2.0.4`,
	description: `A side panel that holds one generated artifact. document, the default, and preview show the slot; code shows the text in a highlighted code block.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ai-artifact .state.heading=\${'Route'} .state.variant=\${'code'} .state.language=\${'js'} .state.text=\${'router.get(path, handler);'}>
  </ui-ai-artifact>`,
			js: `  import { UIAiArtifact } from './index.js';
  const host = new UIAiArtifact({ heading: 'Route', variant: 'code', language: 'js', text: 'router.get(path, handler);' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Panel heading.`,
			sample: `Quote route`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'document'`,
			description: `document and preview show the slot. code renders one ui-code-block in the slot's place, with the text, the language and the filename, and highlight on. It hides the slot and the head's Copy. The code block's own Copy emits ai-artifact:copy. Empty and any other word are document. Reflected on the host as data-variant.`,
			values: [
				`code`,
				`document`,
				`preview`,
			],
			sample: `code`,
		},
		{
			name: `language`,
			type: `string`,
			default: `''`,
			description: `The code variant's glyph and highlighting.`,
			sample: `js`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The artifact text. Download saves it as given. In the code variant, Copy copies the code block's dedented text.`,
			sample: `export function quoteRoute(request) {
  const { amount, from, to } = request.query;
  const rate = rates.get(\`\${from}:\${to}\`);
  if (!rate) {
    return { status: 404, body: 'No rate for this pair' };
  }
  return {
    status: 200,
    body: { amount, total: amount * rate },
  };
}`,
		},
		{
			name: `filename`,
			type: `string`,
			default: `''`,
			description: `Download filename. Empty falls back to artifact. The code variant also shows it on the code block's bar.`,
			sample: `route.js`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `An optional remote ui-tabs over the body. Empty hides the strip. The parent owns what each tab shows, for example the variant.`,
			sample: [
				{
					id: `preview`,
					label: `Preview`,
				},
				{
					id: `code`,
					label: `Code`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The option's id. The strip stores it as the selection, and the panel slot uses that name.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the tab. An icon-only tab keeps them as its accessible name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `Glyph name. With a label the tab shows both.`,
				},
				{
					name: `badge`,
					type: `number|boolean|string`,
					optional: true,
					description: `A count above zero, true for a dot, or a word. 0, false and empty show none.`,
				},
				{
					name: `badgeTone`,
					type: `string`,
					optional: true,
					description: `The badge tone. Empty is accent.`,
				},
				{
					name: `badgeLabel`,
					type: `string`,
					optional: true,
					description: `What the tab's name says for the badge. Empty says the badge's own words.`,
				},
			],
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `Active tab id when items are set. A tab press writes it.`,
			sample: `code`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Artifact body.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `ai-artifact:copy`,
			data: {
				text: `string`,
			},
		},
		{
			name: `ai-artifact:download`,
			data: {
				filename: `string`,
			},
		},
		{
			name: `ai-artifact:close`,
		},
	],
	sections: [],
	related: [`ui-code-block`, `ui-tabs`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `923b46ca6000ca9b10a2f25298cf29fa4eb9149c2a30317e8c21cd4fdfdee658`,
			'index.css': `c801dc505a567a12461402765da1f51938448eb09b229e06f8af1739418054b2`,
			'index.js': `61aca8cdfdf87d16557e7a8fb91e6f16f311cf033429606c26a5db91e2a5251e`,
			'manifest.js': `3a4c190f1c9d1a0a758970bfeb2f561e21c37ca68825fc8d67cdc7d57c1b4897`,
		},
	},
};
export default manifest;
