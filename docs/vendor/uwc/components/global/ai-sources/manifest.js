/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-sources`,
	tag: `ui-ai-sources`,
	className: `UIAiSources`,
	dirName: `ai-sources`,
	version: `1.2.6`,
	description: `A numbered list of sources. A file row emits ai-sources:open. A url row is a link.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-sources
  .state.items=\${this.state.rows}
  @ai-sources:open=\${this.handleOpen}></ui-ai-sources>`,
			js: `// ai-sources:open detail.data is file, range, item.
static state = {
  opened: '',
  rows: [
    {
      id: 'n1',
      title: 'Notes',
      file: 'notes.md',
      snippet: 'The quote.',
    },
  ],
};
handleOpen(domEvent) {
  this.state.opened = domEvent.detail.data.file;
}`,
		},
		{
			title: `A link`,
			html: `<ui-ai-sources .state.items=\${this.state.rows}></ui-ai-sources>`,
			js: `static state = {
  rows: [
    {
      id: 'w1',
      title: 'Atlas',
      url: 'https://example.com/atlas',
      snippet: 'A page.',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `'Sources'`,
			description: `Heading. Empty hides it.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Rows { id?, title, url?, file?, range?, snippet? }. range is { start?, end? }. A file row emits ai-sources:open. A url row stays a link.`,
			sample: [
				{
					id: `wp`,
					title: `Viat whitepaper`,
					url: `https://viat.example/whitepaper`,
					snippet: `Post-quantum settlement.`,
				},
				{
					id: `udsp`,
					title: `UDSP spec`,
					url: `https://viat.example/udsp`,
				},
				{
					id: `udsp-relay`,
					title: `UDSP relay`,
					url: `https://example.com/udsp`,
					snippet: `Settlement stays on VIAT.`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row key. Empty uses the file, then the url, then the title.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `The words. A file row falls back to the path. A link falls back to the url.`,
				},
				{
					name: `url`,
					type: `string`,
					optional: true,
					description: `A link row. It opens in a new tab.`,
				},
				{
					name: `file`,
					type: `string`,
					optional: true,
					description: `A file row. A press emits ai-sources:open.`,
				},
				{
					name: `range`,
					type: `object`,
					optional: true,
					description: `The file span. start and end are kept when they are finite numbers.`,
				},
				{
					name: `snippet`,
					type: `string`,
					optional: true,
					description: `The line under the title.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-sources:open`,
			data: {
				file: `string`,
				range: `object`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Links`,
			body: `A source url goes through core safeHref (core/net/url.js): http, https, mailto, or a same-site path or fragment stays a link; any other scheme becomes the inert #.`,
		},
		{
			title: `Notes`,
			body: `Drive with items and an optional label. A file row reads file and range from the item. range keeps finite start and end. The click emits ai-sources:open { file, range, item }.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `68d67fd6877eeaaa4f838eb98a2b043880cce72b8b8b2ddd4bea9a4914ae27c1`,
			'index.css': `e68c20e1aa0a54804a4f7946afc9d8fa671f4f32725f00a4f203007a23b4d835`,
			'index.js': `ebe5a5f775ea1a07a62b9c068824babee95ff03dee4834085563a1a5ffda8a76`,
			'manifest.js': `e8065a4e83898e8c6c714f3b158c09011d494aea701a76148ecc38707a2bc833`,
		},
	},
};
export default manifest;
