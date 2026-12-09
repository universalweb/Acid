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
	version: `1.1.1`,
	description: `acid-docs — the Acid documentation site. An AppShell frame: the bar beside a full-height category sidebar, the overview or one category page, the footer with its links in columns (the category groups, then the project) and a command palette over every function. The place is the query (?category=&fn=); no category is the overview.`,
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
			'README.md': `0e7d27c456115e9257a80bb9ebd8975b5c9d9243c4e54e1fcedf6cd5552a3e16`,
			'index.css': `2a3b541fd527ce273a2055bcbdc3cc6b60c1db55b0e8f45406f0e633e29ae709`,
			'index.js': `b00658f19bb58a4062102b0150d43022807f9b192bcbdaf7dcc6b1ab73a4e357`,
			'manifest.js': `58325e9b96573b8a703813144e97dc25a72a0224cd7f9605cb488028798d5650`,
		},
	},
};
export default manifest;
