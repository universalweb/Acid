/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `changelog`,
	tag: `ui-changelog`,
	className: `UIChangelog`,
	dirName: `changelog`,
	version: `1.0.4`,
	description: `A list of releases. Each item is one release article, and an empty list shows an empty state.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-changelog
  .state.heading=\${'Atlas'}
  .state.items=\${this.state.releases}></ui-changelog>`,
			js: `// Each item is one release. The changelog holds the articles.
static state = {
  releases: [
    {
      id: 'r1',
      version: '1.4.0',
      date: '2026-10-13',
      groups: [
        {
          heading: 'Added',
          items: ['The quote exports.'],
        },
      ],
    },
  ],
};`,
		},
		{
			title: `Two releases`,
			html: `<ui-changelog .state.items=\${this.state.releases}></ui-changelog>`,
			js: `static state = {
  releases: [
    {
      id: 'r2',
      version: '1.4.0',
      date: '2026-10-13',
    },
    {
      id: 'r1',
      version: '1.3.0',
      date: '2026-09-02',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Title above the releases. Empty hides it.`,
			sample: `Releases`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Releases. Each object is one release article. Empty shows an empty state.`,
			sample: [
				{
					id: `1.2.0`,
					version: `1.2.0`,
					date: `2026-11-02`,
					heading: `Faster plots`,
				},
				{
					id: `1.1.0`,
					version: `1.1.0`,
					date: `2026-10-13`,
					heading: `Quieter logs`,
				},
				{
					id: `1.0.0`,
					version: `1.0.0`,
					date: `2026-09-02`,
					heading: `First release`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Keys the article. Empty uses version.`,
				},
				{
					name: `version`,
					type: `string`,
					optional: true,
					description: `The version words, and the key when id is empty.`,
				},
				{
					name: `date`,
					type: `string`,
					optional: true,
					description: `The date shown. Empty hides it.`,
				},
				{
					name: `datetime`,
					type: `string`,
					optional: true,
					description: `The time element machine value. Empty uses date.`,
				},
				{
					name: `heading`,
					type: `string`,
					optional: true,
					description: `The summary line. Empty hides it.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A badge beside the version. Empty hides it.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The badge tone. Empty is neutral.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The version links here when the address is a safe link.`,
				},
				{
					name: `prerelease`,
					type: `boolean`,
					optional: true,
					description: `Shows the pre-release badge.`,
				},
				{
					name: `notes`,
					type: `string`,
					optional: true,
					description: `The notes as text. Markdown shows as written.`,
				},
				{
					name: `assets`,
					type: `array`,
					optional: true,
					description: `Downloads. Each is name, href, size, and downloads.`,
				},
				{
					name: `groups`,
					type: `array`,
					optional: true,
					description: `Change lists. Each is id, heading, tone, and items.`,
				},
				{
					name: `words`,
					type: `object`,
					optional: true,
					description: `Replacement words. Keys are prerelease, notes, downloads, downloadCount, and downloadCountOne.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `Release entries need version + date + grouped lists, so this host lists ui-changelog-release articles (which list ui-changelog-group). Framework \`this.list\` is not a second copy of the timeline engine. REJECTED: extending UITimeline (converting light rows into a document row is a rewrite; interactive/heading/groups/orientation is a config matrix); composing \`<ui-timeline>\` as a child (groups cannot mount inside a light row; flattening them into \`description\` drops list semantics; the row stays a select target); a frozen Added/Changed/ Fixed/Removed enum — groups are caller-supplied \`{ heading, items, tone? }\`; copying the timeline rail (a second visual engine).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `33b9b9f7bb2c4432ee6d352e9c357125d36cc78924be609eb521386295df1479`,
			'index.css': `3818b6b92ff038520820cdbe8590dcac8b025acb8d293518fa4329be9f098976`,
			'index.js': `606257bfd0681dfae98496ef0b3958a64f573b3831eeeb65832de8d1d7a3fac3`,
			'manifest.js': `beb4af02e3f441df02589aee7aa307a1272405f42e4e8b18c71dc6979cd0f4f4`,
		},
	},
};
export default manifest;
