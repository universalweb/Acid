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
	version: `2.1.0`,
	description: `acid-doc-entry — one documented Acid function as a card: its signature and a deep link in the header, then the description, a parameter table, the return value and the highlighted example, with its source file at the foot. Its host id is the anchor a deep link and the page outline name.`,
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
			'README.md': `37aac20ed5cbee82de01968b2cc4a87adac6d021658412c1b7d5aa59360bce2f`,
			'index.css': `e229df75b36d25e057e82ae6fc9ce30874e15755030f54cd73f1ebb3042a436f`,
			'index.js': `c25fdfb66a5cdc3cf4de2f3a0428794cdafc06737aa26493d7ca1b3e669aaba8`,
			'manifest.js': `531a8657a93240700055dc0ce5b88a42de16798a9a7cda6e058bc762ddef1d44`,
		},
	},
};
export default manifest;
