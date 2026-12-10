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
	version: `1.0.1`,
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
	date: `2026-12-10`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9a46771a759e514d3de1a83d03c55f86e3dba0c9890cbf1aba1bd0134dc48d01`,
			'index.css': `dc98e5dc65016fc7eb04c300e14448630bd223cff6ec15d2580d94439eb26b61`,
			'index.js': `f848e9220acb27576da1a505e4eb101517a38032b8735874cedd659a160578a2`,
			'manifest.js': `c09df6bc7901543554036c99f15c72315c41420b08f91e5205dc6418a7b6fc8f`,
		},
	},
};
export default manifest;
