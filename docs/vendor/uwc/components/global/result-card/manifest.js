/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `result-card`,
	tag: `ui-result-card`,
	className: `UIResultCard`,
	dirName: `result-card`,
	version: `1.0.4`,
	description: `ui-result-card — A benchmark result tile: a bar filled to its share, the speed figure, and optional error margin, relative speed and samples. It mirrors jsperf's .tp-result: a ui-progress-bar filled to percent, the ops figure as ui-animated-number with its unit, and an optional tag and heap too. Three tones mapped from the source classes: is-fastest → success, is-slowest → danger, default/tiedWithFastest → neutral, whose bar paints in the accent. A live update animates the bar, rolls the figure and eases the card into a new tone. Optional error string replaces the figures row.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-result-card
    .state.tone=\${'success'}
    .state.ops=\${9410}
    .state.percent=\${100}
    .state.tag=\${'fastest'}></ui-result-card>`,
			js: `  import { UIResultCard } from './index.js';
  const host = new UIResultCard({
    tone: 'neutral',
    ops: 6120,
    percent: 65,
    rel: '65% of fastest',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `success is the fastest and danger the slowest. Empty and any other word are neutral. A neutral card's bar paints accent.`,
			values: [
				`success`,
				`danger`,
				`neutral`,
			],
		},
		{
			name: `percent`,
			type: `number`,
			default: `0`,
			description: `The bar's fill, 0 to 100. The bar clamps anything outside. A value that is not a number reads as 0.`,
			sample: 72,
		},
		{
			name: `ops`,
			type: `number`,
			default: `0`,
			description: `The figure. It rolls from the number on screen to each new value.`,
			sample: 18400,
		},
		{
			name: `unit`,
			type: `string`,
			default: `'ops/sec'`,
			description: `Shown after the figure.`,
		},
		{
			name: `moe`,
			type: `string`,
			default: `''`,
			description: `Margin of error, such as ±0.8%. Hidden when empty.`,
		},
		{
			name: `tag`,
			type: `string`,
			default: `''`,
			description: `A word in the tone's colour, such as fastest. Hidden when empty.`,
			sample: `fastest`,
		},
		{
			name: `rel`,
			type: `string`,
			default: `''`,
			description: `Relative speed, such as 65% of fastest. Hidden when empty.`,
		},
		{
			name: `samples`,
			type: `string`,
			default: `''`,
			description: `Sample count, such as 42 samples. Hidden when empty.`,
		},
		{
			name: `heap`,
			type: `string`,
			default: `''`,
			description: `Heap figure. Hidden when empty.`,
		},
		{
			name: `errorText`,
			type: `string`,
			default: `''`,
			description: `When set, replaces the bar and the figures.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Live updates`,
			body: `Set new state on the same card. percent moves the ui-progress-bar fill (0.55s), ops rolls the ui-animated-number figure from the number on screen, and a tone change eases the card's fill and border (0.28s). Reduced motion turns all three off.`,
		},
	],
	related: [
		`ui-result-rows`,
		`ui-progress-bar`,
		`ui-animated-number`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e0ee4f328c078a45dfeb0a64f83e98c04e88ab8f0fff6ae85356a3fd6f721f60`,
			'index.css': `b6bc1fe0ea270fd3e49afff2d866f65b4a00bef85f4ceeab5cea33eaa1abcdad`,
			'index.js': `9eb050d81aef26d7c90572cb914058476d98e632964283f26fe680069a7fce94`,
			'manifest.js': `5ca046376851c747618b2d59a0fd8c297d392b52cd239dcf32aad356ab9caed8`,
		},
	},
};
export default manifest;
