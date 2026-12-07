/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `metric-delta`,
	tag: `ui-metric-delta`,
	className: `UIMetricDelta`,
	dirName: `metric-delta`,
	version: `1.0.3`,
	description: `A signed change, as a pill or as text. The arrow points the way the number moved, and the tone says whether that is good: invert treats a fall as good. No delta, or a delta of 0, draws nothing.`,
	tags: [
		`delta`,
		`change`,
		`trend`,
		`kpi`,
		`stat`,
	],
	examples: [
		{
			title: `Pill`,
			html: `  <ui-metric-delta .state.delta=\${this.state.rise} .state.suffix=\${this.state.suffix}></ui-metric-delta>
  <ui-metric-delta .state.delta=\${this.state.fall} .state.suffix=\${this.state.suffix} .state.invert=\${this.state.invert}></ui-metric-delta>`,
			js: `  static state = {
    rise: 1.8,
    fall: -3.1,
    suffix: '%',
    invert: true,
  };`,
		},
		{
			title: `Text`,
			html: `  <ui-metric-delta .state.variant=\${this.state.variant} .state.delta=\${this.state.delta} .state.suffix=\${this.state.suffix}></ui-metric-delta>`,
			js: `  static state = {
    variant: 'text',
    delta: -0.1,
    suffix: '%',
  };`,
		},
	],
	attributes: [
		{
			name: `delta`,
			type: `number | null`,
			default: `null`,
			description: `The signed change. No number, or 0, draws nothing.`,
			sample: 1.8,
		},
		{
			name: `suffix`,
			type: `string`,
			default: `'%'`,
			description: `What follows the amount.`,
		},
		{
			name: `invert`,
			type: `boolean`,
			default: `false`,
			description: `A fall is good (costs, latency). The tone flips. The arrow still points the way the number moved.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'pill'`,
			description: `pill is an arrow and the signed amount, in a pill in the tone. text is a triangle and the amount, in the tone. Any other word is pill.`,
			values: [`pill`, `text`],
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `The hover hint. Empty leaves none.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	related: [`ui-metric`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `07cf766057e6f25881b632fc83d8b93b12e7b50505efa10f6d3c91463e157155`,
			'index.css': `ee2d00cbfaed1cdbef0119ada1fbb74e1b612011894722b0a93f3fbb192a117e`,
			'index.js': `b913b5d4b5a0f95d244a5a1015aeb48a10cfa8f5500dfbc71bfb1bb62fb93a71`,
			'manifest.js': `dcddaee80f3ca1b31bdb04ef1e34a9fe13a58bd56c2615326f0e7db033c4ddf9`,
		},
	},
};
export default manifest;
