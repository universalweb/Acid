/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `acid-doc-entry`,
	tag: `acid-doc-entry`,
	className: `UIAcidDocEntry`,
	dirName: `acid-doc-entry`,
	version: `2.0.0`,
	description: `acid-doc-entry — one documented Acid function as an open section: its signature, a deep link and its source file, the description, a parameter table, the return value and the highlighted example. Its host id is the anchor a deep link and the page outline name.`,
	examples: [
		{
			title: `Basic`,
			html: `  <acid-doc-entry></acid-doc-entry>`,
			js: `  import { UIAcidDocEntry } from './index.js';
  const host = new UIAcidDocEntry();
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
			'README.md': `eecfd430d1e34ac4a716fc7c5fa06c5674a6375025abfe98220ffe0be1cd54d8`,
			'index.css': `c0416ee84187e6780f4e84cfc9812925b913475fb92e4b7168bceb26f8624e67`,
			'index.js': `1de68f871aa842fe4c03cc8da951007eb959f67cbce34d7671832e1ef155303b`,
			'manifest.js': `bd0c9b352d5aa161763cd6fda227ce409546bf2e9ab5e00962e350c8924d1fcf`,
		},
	},
};
export default manifest;
