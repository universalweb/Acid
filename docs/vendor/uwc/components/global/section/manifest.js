/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `section`,
	tag: `ui-section`,
	className: `UISection`,
	dirName: `section`,
	version: `1.2.1`,
	description: `A band that runs the width its parent gives it. The content sits in a measured column, or fills the band. A nested section is a column. Side by side, that column sits in a parent section, and data-structure on the parent splits the columns. There is no horizontal key.`,
	examples: [
		{
			title: `A measured band`,
			html: `<ui-section .state.tone=\${'panel'} .state.contentWidth=\${'measure'}>
  <ui-text .state.variant=\${'heading'}>North plant</ui-text>
</ui-section>`,
			js: `// contentWidth full drops the gutter. height full fills the parent.
static state = {
  contentWidth: 'measure',
};`,
		},
		{
			title: `Side by side`,
			html: `<ui-section data-direction="row" data-structure="halves" data-gap="lg">
  <ui-section>
    <ui-text .state.variant=\${'heading'}>North</ui-text>
  </ui-section>
  <ui-section>
    <ui-text>The night shift.</ui-text>
  </ui-section>
</ui-section>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `tone`,
			type: `string`,
			default: `'transparent'`,
			description: `The frame's fill. ink is the near-black panel with light text in a dark theme, and the dark panel with light text in a light one. inverse stays the light panel. Any other word sets the attribute and paints no fill.`,
			values: [
				`transparent`,
				`neutral`,
				`subtle`,
				`panel`,
				`popup`,
				`inverse`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
				`ink`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `'none'`,
			description: `The frame's corner. full is a pill. Any other word sets no step.`,
			values: [
				`none`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
				`full`,
			],
		},
		{
			name: `contentWidth`,
			type: `string`,
			default: `'auto'`,
			description: `auto holds the content to --section-measure at the top level and fills a nested section. measure forces the measure. fill drops the measure and keeps the padding. full runs the content edge to edge, with no inline padding. Any other word holds the content like auto. A section with the prose class keeps the measure in a nested column too.`,
			values: [
				`auto`,
				`measure`,
				`fill`,
				`full`,
			],
		},
		{
			name: `contentAlign`,
			type: `string`,
			default: `'center'`,
			description: `Where the content sits once the measure is narrower than the band. Any other word centres it.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `height`,
			type: `string`,
			default: `'auto'`,
			description: `auto is as tall as the content. full is at least the parent's height. screen is at least --section-screen, with the content centred. Any other word is as tall as the content.`,
			values: [
				`auto`,
				`full`,
				`screen`,
			],
		},
		{
			name: `padding`,
			type: `string`,
			default: `'auto'`,
			description: `auto pads a top-level band, nothing in a nested section, and md in a nested one that paints. none drops the gutter. Any other word sets the attribute and takes no band step.`,
			values: [
				`auto`,
				`none`,
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `resize`,
			type: `string`,
			default: `''`,
			description: `start or end resizes a column from that edge. content resizes the content measure from both. Empty is none. Any other word sets the attribute and shows no handle.`,
			values: [
				``,
				`start`,
				`end`,
				`content`,
			],
		},
		{
			name: `size`,
			type: `number`,
			default: `0`,
			description: `The size the user dragged to, in px. 0 keeps the section's own size.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The band's content.`,
		},
	],
	cssVars: [
		{
			name: `--section-measure`,
			default: `the content measure`,
			description: `The width contentWidth measure holds the content to. A prose section sets it to the reading measure.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Band`,
			body: `The host is the band. It takes a surface tone, and the content box is centred at the measure unless contentWidth says otherwise. A section inside a section is a column. ui-footer composes one band and puts the landmark in it. Author: Thomas Marchi.`,
		},
		{
			title: `Prose`,
			body: `A section with the prose class keeps the reading measure for its content. The band fills what holds it, and contentAlign places the column, in a dialog column as well as a page band. contentWidth fill or full drops the measure. A prose block inside keeps its own cap.`,
		},
		{
			title: `Side by side`,
			body: `There is no horizontal key. A section inside a section is a column, and the columns sit side by side when the parent is a row with data-structure. The structures are halves, thirds, fourths, rule-of-thirds, rule-of-thirds-reverse, golden, golden-reverse, golden-center, golden-cascade and golden-cascade-reverse. The columns stack below --structure-stack. data-direction row-reverse puts the first column at the end, and a column with data-flex keeps its own size.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `79c522f230c4a9ad031db373f0e509a1948e2cf1608d531e7a9dcc784672e8c6`,
			'index.css': `85cbdc6f71c3a0366b9f7dd54c98524d6c6602b3e2b3bb243074e25b952e69c9`,
			'index.js': `8aa55bda0ab224310cceb9b4dc3234a44aedba8f92d7b2d87c37f84389127a3d`,
			'manifest.js': `4cf00c80dc8cf4a34046fd9c4714bca9b17594b0f54c7383cfc399150210ed02`,
		},
	},
};
export default manifest;
