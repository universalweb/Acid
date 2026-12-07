/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `changelog-release`,
	tag: `ui-changelog-release`,
	className: `UIChangelogRelease`,
	dirName: `changelog-release`,
	version: `1.1.4`,
	description: `One release article: a version, a date, and change lists. A release may carry notes, downloads, a pre-release mark and a link to its page. The changelog holds this article.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-changelog-release
  .state.version=\${'1.4.0'}
  .state.date=\${'2026-10-13'}
  .state.groups=\${this.state.groups}></ui-changelog-release>`,
			js: `// The changelog holds this article. Each group is a change list.
static state = {
  groups: [
    {
      id: 'added',
      heading: 'Added',
      items: ['The quote exports.'],
    },
  ],
};`,
		},
		{
			title: `A badge`,
			html: `<ui-changelog-release
  .state.version=\${'1.4.0'}
  .state.date=\${'2026-10-13'}
  .state.datetime=\${'2026-10-13'}
  .state.heading=\${'Quote export'}
  .state.badge=\${'Latest'}
  .state.tone=\${'accent'}
  .state.groups=\${this.state.groups}></ui-changelog-release>`,
			js: `static state = {
  groups: [
    {
      heading: 'Added',
      items: ['The quote exports.'],
    },
  ],
};`,
		},
		{
			title: `Notes and downloads`,
			html: `<ui-changelog-release
  .state.version=\${'1.4.0'}
  .state.date=\${'2026-10-13'}
  .state.href=\${'https://example.com/releases/1.4.0'}
  .state.prerelease=\${true}
  .state.notes=\${'Ships the quote export, with a signed build.'}
  .state.assets=\${this.state.assets}
  .state.groups=\${this.state.groups}></ui-changelog-release>`,
			js: `static state = {
  assets: [
    {
      name: 'quote-mac.dmg',
      href: 'https://example.com/quote-mac.dmg',
      size: 12900000,
      downloads: 1234,
    },
  ],
  groups: [
    {
      id: 'added',
      heading: 'Added',
      items: ['The quote exports.'],
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Identity when a changelog lists this release. The list also accepts version.`,
		},
		{
			name: `version`,
			type: `string`,
			default: `''`,
			description: `Version heading.`,
			sample: `1.2.0`,
		},
		{
			name: `date`,
			type: `string`,
			default: `''`,
			description: `Date text. Empty hides the time.`,
			sample: `2026-10-13`,
		},
		{
			name: `datetime`,
			type: `string`,
			default: `''`,
			description: `Machine date on the time element. Empty uses date.`,
			values: [
				``,
				`2026-10-13`,
				`2026-10-20`,
				`2026-11-21`,
			],
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Summary under the version. Empty hides it.`,
			sample: `Faster plots`,
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `Short badge beside the date. Empty hides it.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `Badge tone. Empty is neutral. Any other word sets no tone on the badge.`,
			values: [
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `The release's own page. A safe link makes the version open it in a new tab. Anything else leaves the version as text.`,
		},
		{
			name: `prerelease`,
			type: `boolean`,
			default: `false`,
			description: `A pre-release mark. True shows a warning badge. False shows none.`,
		},
		{
			name: `notes`,
			type: `string`,
			default: `''`,
			description: `Release notes, shown as written. Blank hides the fold.`,
		},
		{
			name: `assets`,
			type: `array`,
			default: `[]`,
			description: `Downloads { name, href, size, downloads }. size is bytes and downloads is a count. Each is a link under a Downloads fold.`,
			fields: [
				{
					name: `name`,
					type: `string`,
					description: `The file name. It is the link words.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The download address. An address that is not a safe link is plain words.`,
				},
				{
					name: `size`,
					type: `number`,
					optional: true,
					description: `The size in bytes. Empty or zero shows no size.`,
				},
				{
					name: `downloads`,
					type: `number`,
					optional: true,
					description: `How many times it was taken. Empty shows no count.`,
				},
			],
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `Replacement words. Keys are prerelease, notes, downloads, downloadCount and downloadCountOne. A missing key keeps its default.`,
			fields: [
				{
					name: `prerelease`,
					type: `string`,
					optional: true,
					description: `The pre-release badge. Empty keeps Pre-release.`,
				},
				{
					name: `notes`,
					type: `string`,
					optional: true,
					description: `The notes heading. Empty keeps Release notes.`,
				},
				{
					name: `downloads`,
					type: `string`,
					optional: true,
					description: `The downloads heading. Empty keeps Downloads.`,
				},
				{
					name: `downloadCount`,
					type: `string`,
					optional: true,
					description: `The count for two or more. {0} is the number. Empty keeps the default.`,
				},
				{
					name: `downloadCountOne`,
					type: `string`,
					optional: true,
					description: `The count for one. {0} is the number. Empty keeps the default.`,
				},
			],
		},
		{
			name: `groups`,
			type: `array`,
			default: `[]`,
			description: `Change lists. Each object is one group's state. A heading of added, fixed, removed, deprecated, changed or security picks that kind's tone and glyph when the group names no tone.`,
			sample: [
				{
					heading: `Added`,
					items: [`Faster plots`],
				},
				{
					heading: `Fixed`,
					items: [`Quieter logs`],
				},
				{
					heading: `Changed`,
					items: [`Smaller bundles`],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Keys the tab. Empty uses the heading, then the position.`,
				},
				{
					name: `heading`,
					type: `string`,
					description: `The tab words. added, fixed, removed, deprecated, changed, and security pick a tone and a glyph.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The tab tone. Empty uses the heading kind, or neutral.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `The lines. A string, or an object with text.`,
				},
			],
		},
		{
			name: `activeGroup`,
			type: `string`,
			default: `''`,
			description: `The release writes it. Empty, or an id the groups do not have, becomes the first list. A tab press writes it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `REJECTED: composing ui-timeline as the row (light rows, string description, click-to-select); extending UITimeline (event-stream policy: orientation, density, rail, select); a frozen change-type enum — groups are caller-supplied \`{ heading, items, tone? }\`.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ea24feea8c7224c14032f85edf1300d6567214eb8937593c9867d410f00addb5`,
			'index.css': `5de63f365c2c5260cfed4963bcfac9925ca60400d7593d52bb463d6c73bde420`,
			'index.js': `10c678a77ec16b1970d17a1e58ee51ae7f1deae87aa1ca880e17225483cdf5e8`,
			'manifest.js': `186104fbde5d1890abd36a53a36fee02661afefd98af171886843ea1a9663828`,
		},
	},
};
export default manifest;
