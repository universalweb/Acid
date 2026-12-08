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
	version: `1.0.0`,
	description: `acid-category — one category page of the Acid docs: breadcrumbs, the title, the category's description and count, and its functions as entries beside a scroll-spy outline.`,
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
			'README.md': `c092a8111108bfe67a9b917955d669dfba5ec8312d9bc75636b2e4a22815d381`,
			'index.css': `532bb0b83b7629037848d10658cc22e148971f7ac9cdf17e2961ec68829836b1`,
			'index.js': `2d571df48d1d4de421362a2fe1c5cf71e807bac005aab7471070a790a5a1976d`,
			'manifest.js': `e46b008a82b6be5efcbc2f58516e9fa8274ba14021184a2fd2925300ce3eef66`,
		},
	},
};
export default manifest;
