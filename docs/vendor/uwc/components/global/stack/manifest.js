/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `stack`,
	tag: `ui-stack`,
	className: `UIStack`,
	dirName: `stack`,
	version: `1.1.1`,
	description: `ui-stack — flex layout primitive. The axis is orientation horizontal or vertical, and reverse flips it. All dims ride as data-* so they never collide with uwc.util class utilities (layer order: util BEATS components).`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-stack .state.orientation=\${this.state.orientation} .state.gap=\${this.state.gap}>
  <p>First</p>
  <p>Second</p>
</ui-stack>`,
			js: `static state = {
  orientation: 'vertical',
  gap: 'md',
};`,
		},
		{
			title: `A row`,
			html: `<ui-stack
  .state.orientation=\${this.state.orientation}
  .state.gap=\${this.state.gap}
  .state.align=\${this.state.align}>
  <p>Left</p>
  <p>Right</p>
</ui-stack>`,
			js: `static state = {
  orientation: 'horizontal',
  gap: 'sm',
  align: 'center',
};`,
		},
	],
	attributes: [
		{
			name: `orientation`,
			type: `string`,
			default: `'vertical'`,
			description: `horizontal is a row. vertical is a column. Any other word is a column.`,
			values: [`vertical`, `horizontal`],
		},
		{
			name: `reverse`,
			type: `boolean`,
			default: `false`,
			description: `Flips the axis.`,
		},
		{
			name: `gap`,
			type: `string`,
			default: `'md'`,
			description: `A gap token. Any other word adds no gap.`,
			values: [
				`none`,
				`2xs`,
				`xs`,
				`sm`,
				`md`,
				`base`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `'stretch'`,
			description: `Cross-axis alignment. Any other word leaves it unset.`,
			values: [
				`start`,
				`center`,
				`end`,
				`stretch`,
				`baseline`,
			],
		},
		{
			name: `justify`,
			type: `string`,
			default: `'start'`,
			description: `Main-axis alignment. Any other word leaves it unset.`,
			values: [
				`start`,
				`center`,
				`end`,
				`between`,
				`around`,
				`evenly`,
				`stretch`,
				`normal`,
			],
		},
		{
			name: `wrap`,
			type: `boolean`,
			default: `false`,
			description: `Lets children wrap onto another line.`,
		},
		{
			name: `inline`,
			type: `boolean`,
			default: `false`,
			description: `The stack shrinks to its content instead of filling the row.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The children laid out on the axis.`,
			sample: `<ui-button .state.text=\${'Save'}></ui-button><ui-button .state.text=\${'Share'}></ui-button><ui-button .state.text=\${'More'}></ui-button>`,
		},
	],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `8821c970ef0abe1c9677b2834ca43725f300141c08de52b94e1e938462ac0e4a`,
			'index.css': `7a3396152eb36f87b6fd0059ed2f7bfb05f19b172e9b96a960d67bb30daca421`,
			'index.js': `5d25ac2f7d3475351e54e384568135396e18f6bc5eded9212a05e0e4ea2f4294`,
			'manifest.js': `64a796dde4724ae93696c854b76d0c52e0d01a761df4697c5b71b12f005c6437`,
		},
	},
};
export default manifest;
