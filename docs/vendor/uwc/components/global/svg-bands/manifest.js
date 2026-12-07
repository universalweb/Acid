/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `svg-bands`,
	tag: `ui-svg-bands`,
	className: `UISvgBands`,
	dirName: `svg-bands`,
	version: `1.0.1`,
	description: `A decorative edge. One path stretches across the box. Use it as a divider or a cap.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-svg-bands .state.shape=\${'zigzag'} .state.tone=\${'accent'}></ui-svg-bands>`,
			js: ``,
		},
		{
			title: `A filled wave`,
			html: `<ui-svg-bands
  .state.shape=\${'wave'}
  .state.fill=\${true}
  .state.flip=\${true}></ui-svg-bands>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `shape`,
			type: `string`,
			default: `'zigzag'`,
			description: `The silhouette. Any other word is zigzag.`,
			values: [
				`zigzag`,
				`battlement`,
				`steep`,
				`wave`,
				`scallop`,
				`cloud`,
				`bevel`,
				`diamond`,
				`ripple`,
				`notch`,
				`peaks`,
				`petal`,
				`steps`,
			],
		},
		{
			name: `segments`,
			type: `number`,
			default: `12`,
			description: `How many repeats fit the width. A non-numeric value is read as 1.`,
		},
		{
			name: `amplitude`,
			type: `number`,
			default: `0.7`,
			description: `How tall the silhouette is, as a share of the view box.`,
		},
		{
			name: `fill`,
			type: `boolean`,
			default: `false`,
			description: `Closes the path so the band is a filled shape.`,
		},
		{
			name: `flip`,
			type: `boolean`,
			default: `false`,
			description: `Turns the silhouette over.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `accent, success, warning, danger, info, neutral or current. Any other word keeps the accent colour.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
				`current`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--band-height`,
			default: `1.5rem`,
			description: `The block size of the band.`,
		},
		{
			name: `--band-stroke`,
			default: `2`,
			description: `Stroke width of an open path.`,
		},
	],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `0530eaabf830e9cffb272fb7e482c0fabd30505c7382137e1a84684cfa6e792d`,
			'index.css': `1bd301a778616a182980fe6834f3f82a4202db4ba77adcfa3922089a37183548`,
			'index.js': `1aa38928fde8266a8657be4e75a3c711e7b5a112028fc116c09f70b31a453999`,
			'manifest.js': `0605afec2c7bf14eaa372ea94b16c358be4bace9795fc75a8b4e201d4ecec58c`,
		},
	},
};
export default manifest;
