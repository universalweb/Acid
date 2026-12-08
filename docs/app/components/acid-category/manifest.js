/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `acid-category`,
	tag: `acid-category`,
	className: `UIAcidCategory`,
	dirName: `acid-category`,
	version: `1.0.1`,
	description: `acid-category — one category page of the Acid docs: breadcrumbs, the title, the category's description and count, and its functions as a column of entry cards beside a scroll-spy outline.`,
	examples: [
		{
			title: `Basic`,
			html: `  <acid-category></acid-category>`,
			js: `  import { UIAcidCategory } from './index.js';
  const host = new UIAcidCategory({ categoryId: 'array', label: 'Array', entries });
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
			'README.md': `bf6039d6ddcd76b6218a00f9cbb31aad7721d36622717b2819a0b0d7b56f0c67`,
			'index.css': `532bb0b83b7629037848d10658cc22e148971f7ac9cdf17e2961ec68829836b1`,
			'index.js': `737bece0d49f7d019507c96ae7fdd255142fa74090bde075ae9b3011745096ef`,
			'manifest.js': `4bc2d0735892f342472a2956edf2e8d907e2d484ceca584d64829f67f345845d`,
		},
	},
};
export default manifest;
