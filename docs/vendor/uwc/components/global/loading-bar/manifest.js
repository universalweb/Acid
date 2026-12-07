/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `loading-bar`,
	tag: `ui-loading-bar`,
	className: `UILoadingBar`,
	dirName: `loading-bar`,
	version: `1.1.2`,
	description: `Unknown-percent activity. The default face is an indeterminate segmented bar. setProgress switches it to a known amount and emits progress-loader:change.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-loading-bar .state.aria=\${this.state.busy}></ui-loading-bar>`,
			js: `static state = {
  busy: {
    label: 'Saving',
  },
};`,
		},
		{
			title: `A known amount`,
			html: `<ui-loading-bar
  .setProgress(\${this.state.amount})
  @progress-loader:change=\${this.handleLoad}></ui-loading-bar>`,
			js: `// progress-loader:change detail.data is reason, value, min, max, ratio, indeterminate, running, animated.
static state = {
  amount: 40,
  shown: 0,
};
handleLoad(domEvent) {
  this.state.shown = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes forwarded to the inner bar. The name defaults to Loading. aria.label replaces it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The bar name. It replaces Loading.`,
				},
			],
		},
		{
			name: `indeterminate`,
			type: `boolean`,
			default: `true`,
			description: `The bar shows unknown-percent motion. setProgress sets this false.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The fill, forwarded to the bar. Empty is accent. cyan is accent. Any other word paints that same cyan.`,
			values: [
				`primary`,
				`accent`,
				`success`,
				`danger`,
				`warning`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The track height, forwarded to the bar. xs is a hairline. Empty and any other word are md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'solid'`,
			description: `The fill's motion, forwarded to the bar. Empty and any other word are solid.`,
			values: [
				`solid`,
				`striped`,
				`glow`,
				`pulse`,
				`liquid`,
			],
		},
		{
			name: `segmentShape`,
			type: `string`,
			default: `'round'`,
			description: `none is one continuous bar. The other shapes are a row of cells. Empty and any other word are round.`,
			values: [
				`none`,
				`circle`,
				`round`,
				`square`,
				`triangle`,
			],
		},
		{
			name: `segments`,
			type: `number`,
			default: `16`,
			description: `How many cells a segmented face draws. The bar clamps a count to 1–48.`,
		},
		{
			name: `trackFit`,
			type: `string`,
			default: `'fill'`,
			description: `fill stretches the cells. content sizes them to the text. Empty is fill. Any other word is content.`,
			values: [`content`, `fill`],
		},
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `The amount, on the min to max scale. Unused while indeterminate is true. setProgress writes it.`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Start of the scale.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `End of the scale.`,
		},
		{
			name: `animated`,
			type: `boolean`,
			default: `true`,
			description: `Motion is on. false holds the face still.`,
		},
		{
			name: `running`,
			type: `boolean`,
			default: `true`,
			description: `The motion is running. stop sets it false.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `progress-loader:change`,
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2b6aec73aa350ae33e5aba834500e1af1f30077abe56966d08a3f27954d8084a`,
			'index.css': `fbd6a313240a3f1686867c3ac7067fe3109bf984885fdbd318d72a9d8b63bdec`,
			'index.js': `4c8e1c09f8e9a233e9e685790dad89d253b81ca6b0034b50cc72ac7d4f0bb362`,
			'manifest.js': `69237aa36cbe60101b60e15dd8096a4a4a79fd3f0a5ad15215288e498dcc2ccd`,
		},
	},
};
export default manifest;
