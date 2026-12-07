/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `acid-docs`,
	tag: `acid-docs`,
	className: `UIAcidDocs`,
	dirName: `acid-docs`,
	version: `1.0.0`,
	description: `acid-docs — the Acid documentation site. Loads data/docs.json, lists the functions of one category or the matches of a search, and holds the install snippet, project links and theme toggle.`,
	examples: [
		{
			title: `Basic`,
			html: `  <acid-docs></acid-docs>`,
			js: `  import { UIAcidDocs } from './index.js';
  const host = new UIAcidDocs();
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
			'README.md': `6e3c0ef29bfb7a28c1a5d84459c6ace94f89599244100706d5b51cf15016e110`,
			'index.css': `90c846ed2810a2d6591a4d9e572910e5a8e0bc69ef9f7738eda34c14df6603e0`,
			'index.js': `eb899cfbb5e252880b4e1ad7006418f685d517f02589c66514e3723256abecae`,
			'manifest.js': `3bc00c3e706ebbf9a6fc4e1fb63fc08c19291e4c3b31aac35f4428550071a60c`,
		},
	},
};
export default manifest;
