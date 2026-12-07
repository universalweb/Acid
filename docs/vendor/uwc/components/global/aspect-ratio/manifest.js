/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `aspect-ratio`,
	tag: `ui-aspect-ratio`,
	className: `UIAspectRatio`,
	dirName: `aspect-ratio`,
	version: `1.0.2`,
	description: `ui-aspect-ratio — Keeps its content at a fixed width-to-height ratio. ratio is a number (16/9 → 1.777…) or "W/H" string.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-aspect-ratio .state.ratio=\${'16/9'}>
  <p>Frame</p>
</ui-aspect-ratio>`,
			js: ``,
		},
		{
			title: `A square`,
			html: `<ui-aspect-ratio .state.ratio=\${1}>
  <p>Frame</p>
</ui-aspect-ratio>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `ratio`,
			type: `string|number`,
			default: `'16/9'`,
			description: `A positive number, or a W/H string such as 16/9, 4/3 or 1/1. Other such values work. Anything else falls back to 16/9.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The framed content.`,
		},
	],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `0a08c7ddde69d89d7114ff08e3d8e3b34175a524008bb12a4745d4f0a1775899`,
			'index.css': `6c069f5bafdd14cb35dcfaeae29448148a5d026969453675e639c9792324c0e7`,
			'index.js': `0361770600d5caa1590bd44e899c1ca37793dda1133beadada174254543fcb44`,
			'manifest.js': `e0c85d429b06c1442d962d027565c930e4eb489235c114a456ad748d513865a9`,
		},
	},
};
export default manifest;
