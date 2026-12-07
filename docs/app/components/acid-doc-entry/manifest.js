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
	version: `1.0.0`,
	description: `acid-doc-entry — one documented Acid function: signature, description, parameters, return value, source link and its highlighted example. It derives every display field from the doc record it is given.`,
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
			'README.md': `c4e7d9507d714c1efdadeca7b2721e61890df584bb729978e449a875c17bdc13`,
			'index.css': `b46d7d760fa54dac3a858cb8f31ef640396e2a9874bf891f32b22f012a863d5f`,
			'index.js': `dafbb3c41c5576c118b056c6161255cc5efa7bd41fce936a58b811128b250cbe`,
			'manifest.js': `dfbabbfd82f3d6b1b51bc20a0bc6365f408392a16e7dfecf9b3e3f4b554b238a`,
		},
	},
};
export default manifest;
