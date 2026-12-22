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
	version: `1.1.0`,
	description: `acid-home — the Acid overview: the hero, the install routes (pnpm installs @universalweb/acid from npm, Acid is the original case-sensitive npm package, and GitHub installs @universalweb/utilitylib straight from its repository), usage, the skill files for AI agents, and a card for each function category.`,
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
	date: `2026-12-10`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `50e814ac63247bb6beaf19ad99acebfc9baa5f3201bc0ec1d7320b9e4c264b8e`,
			'index.css': `dc98e5dc65016fc7eb04c300e14448630bd223cff6ec15d2580d94439eb26b61`,
			'index.js': `30107ff85defa2c94e376c306a5516a7c0a01a74a1d3ed7ba63e35c89c7ee2fa`,
			'manifest.js': `91ab28238e9e68cfdd023165108980e4b7f3e448654e07f0b1cbdb0f9791bad1`,
		},
	},
};
export default manifest;
