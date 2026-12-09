/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `acid-home`,
	tag: `acid-home`,
	className: `UIAcidHome`,
	dirName: `acid-home`,
	version: `1.0.0`,
	description: `acid-home — the Acid overview: the hero, the install routes (pnpm installs @universalweb/acid from npm, Acid is the original case-sensitive npm package, and GitHub installs @universalweb/utilitylib straight from its repository), usage, and a card for each function category.`,
	examples: [
		{
			title: `Basic`,
			html: `  <acid-home></acid-home>`,
			js: `  import { UIAcidHome } from './index.js';
  const host = new UIAcidHome({ cards, statLine: '416 functions · 16 categories', browseHref: '/?category=array' });
  document.body.append(host);`,
		},
	],
	attributes: [],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-12-07`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f0d396481190c5637377d74f214498b5723b304168676bd1c2594370cf5003d7`,
			'index.css': `dc98e5dc65016fc7eb04c300e14448630bd223cff6ec15d2580d94439eb26b61`,
			'index.js': `d2a0014690a81b0f8ff142088456ddee1a78934fb30bdf4b4aafc322c07b7efc`,
			'manifest.js': `46f16e5e78f3a81f112fcc6d9abc77949fc1a3dce887658ee8019557f3146bba`,
		},
	},
};
export default manifest;
