/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `acid-category-link`,
	tag: `acid-category-link`,
	className: `UIAcidCategoryLink`,
	dirName: `acid-category-link`,
	version: `1.0.0`,
	description: `acid-category-link — one category in the docs navigation: its label, its function count, and a pressed state. A press emits acid-category-link:select with the category id.`,
	examples: [
		{
			title: `Basic`,
			html: `  <acid-category-link></acid-category-link>`,
			js: `  import { UIAcidCategoryLink } from './index.js';
  const host = new UIAcidCategoryLink();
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
			'README.md': `221e457ea7bf9321782515ed61fa0a37d0317285528c4656b389254ebacd00e1`,
			'index.css': `9e2df606cac211597f5522a1d486103ecc634d72e9ddce6f55c50e74fab11d5a`,
			'index.js': `9d0bfc0d9e49b59f3d5cf41af357909fe8572836d6d7c251d6308802e65a42ff`,
			'manifest.js': `731edca60b1db6be2ee3c541c0988cbb5a7e78194615056f6d0d006a91d22f9c`,
		},
	},
};
export default manifest;
