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
	description: `acid-docs — the Acid documentation site. An AppShell frame: the bar beside a full-height category sidebar, the overview or one category page, the footer and a command palette over every function. The place is the query (?category=&fn=); no category is the overview.`,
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
			'README.md': `51dba79c62101df8c86bd628b2bf90ac10b9a761f1ef5fed3176885be4820f08`,
			'index.css': `2a3b541fd527ce273a2055bcbdc3cc6b60c1db55b0e8f45406f0e633e29ae709`,
			'index.js': `0d159c3eed7d815539c4df0c04246100632ec9b755a4a32800751d06f18d9164`,
			'manifest.js': `5b79213cb467fe43d6cb1601f165ccbe075aed13f7bc362106364e7b245dd446`,
		},
	},
};
export default manifest;
