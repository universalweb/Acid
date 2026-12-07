/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `spinner`,
	tag: `ui-spinner`,
	className: `UISpinner`,
	dirName: `spinner`,
	version: `1.0.3`,
	description: `ui-spinner — loading indicator. Indeterminate ring (or bars) by default; a finite value paints a determinate arc (progressbar). Size, stroke, speed, tone, optional label.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-spinner .state.label=\${'Loading'}></ui-spinner>`,
			js: ``,
		},
		{
			title: `A known amount`,
			html: `<ui-spinner
  .state.value=\${this.state.amount}
  .state.min=\${0}
  .state.max=\${100}
  .state.label=\${'Saving'}></ui-spinner>`,
			js: `static state = {
  amount: 40,
};`,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Caption beside the mark. Empty still names it Loading for assistive tech.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'ring'`,
			description: `bars is the bar mark. Any other word is the ring. A finite value always paints the ring.`,
			values: [`ring`, `bars`],
		},
		{
			name: `value`,
			type: `number|null`,
			default: `null`,
			description: `null keeps the motion indeterminate. A finite number paints a determinate arc.`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Start of the scale for a finite value.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `End of the scale. A max that is not above min becomes min plus 100.`,
		},
		{
			name: `stroke`,
			type: `string|number`,
			default: `'md'`,
			description: `sm, md, or lg. A positive number sets the stroke width. Any other word is md.`,
		},
		{
			name: `speed`,
			type: `string`,
			default: `'md'`,
			description: `How fast the indeterminate motion turns. Any other word is md. A finite value does not use it.`,
			values: [
				`slow`,
				`md`,
				`fast`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `Empty and any other word keep the current colour.`,
			values: [
				``,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a0ea63e8b56544d0324da8230a9eea222401ac464b7a9037e3250367cc063c72`,
			'index.css': `2e62ef8544856de3f379e0d593458064e47043cd0bad2e6a80ecad68aa0f117d`,
			'index.js': `5e57d24194c11583fb51adc632f033a6652c221484f8100eb3bd9e48a1239e3c`,
			'manifest.js': `b5e8a4fd1af4da4bf4297dd0e3e193e56e3e9a0a89841e42dce4ed39ac00aad8`,
		},
	},
};
export default manifest;
