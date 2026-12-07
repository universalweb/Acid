/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `changelog-group`,
	tag: `ui-changelog-group`,
	className: `UIChangelogGroup`,
	dirName: `changelog-group`,
	version: `1.0.3`,
	description: `One change list inside a release: a heading and the lines under it. The release holds this block.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-changelog-group
  .state.heading=\${'Added'}
  .state.items=\${this.state.lines}></ui-changelog-group>`,
			js: `// The release holds this block. A line is a string or { text }.
static state = {
  lines: ['The quote exports.'],
};`,
		},
		{
			title: `A tone`,
			html: `<ui-changelog-group
  .state.heading=\${'Fixed'}
  .state.tone=\${'success'}
  .state.items=\${this.state.lines}></ui-changelog-group>`,
			js: `static state = {
  lines: [
    {
      text: 'The day picker keeps its month.',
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
			description: `Name of the change list.`,
			sample: `Added`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Lines. A string, or { text }. Anything else is a blank line.`,
			sample: [
				`Faster plots`,
				`Quieter logs`,
				`Smaller bundles`,
			],
			fields: [
				{
					name: `text`,
					type: `string`,
					optional: true,
					description: `The line words. A string row is the line itself. An object with no text is a blank line.`,
				},
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `Tone on the block. Empty, and any other word, keeps the text colour.`,
			values: [
				``,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `REJECTED: baking Keep a Changelog kinds into the component; rendering the list as a joined string; stuffing groups into ui-timeline description (a string, and light rows cannot mount nested lists).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f6b3395ac7141290c5b3d09c7bb3ff7b7055105267d1c457c914682ce7d654d1`,
			'index.css': `b83c88fb826200b5053953d4f374ae69c4b37ea9e6fb3add29fc8378172441da`,
			'index.js': `26885a9f87196a2629e705a504fa2ceabaabbd0bb8356f8f223f818038883ac5`,
			'manifest.js': `a196b8ba78ea9c45ca74107ae831191251f80a4951a6c8c1b82c56835417b494`,
		},
	},
};
export default manifest;
