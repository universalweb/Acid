/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `area-chart`,
	tag: `ui-area-chart`,
	className: `UIAreaChart`,
	dirName: `area-chart`,
	version: `1.2.1`,
	description: `Area chart: ui-line-chart preset to filled areas on smooth curves — overlaid, stacked, or 100% stacked. Every line-chart option applies. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-area-chart .state.categories=\${['Q1', 'Q2', 'Q3']}
    .state.series=\${[{ label: 'Web', values: [4, 6, 5] }, { label: 'App', values: [2, 3, 5] }]}
    .state.stacked=\${true} .state.stackMode=\${'percent'}></ui-area-chart>`,
			js: `  import { UIAreaChart } from './index.js';
  const host = new UIAreaChart({ series, categories, stacked: true });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `series`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, values, color? }]. With stacked on, each series is a band on top of the one before it.`,
			sample: [
				{
					label: `Reads`,
					values: [
						4,
						7,
						5,
						9,
						12,
					],
				},
				{
					label: `Writes`,
					values: [
						1,
						3,
						2,
						4,
						6,
					],
				},
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'area'`,
			description: `area fills under the line. candle draws candlesticks, and candlestick is that same word. Any other word draws a line. This preset starts filled.`,
			values: [
				`line`,
				`area`,
				`candle`,
			],
		},
		{
			name: `curve`,
			type: `string`,
			default: `'smooth'`,
			description: `smooth is a monotone cubic that never overshoots. step holds each value until the next. Any other word is linear. This preset starts smooth.`,
			values: [
				`linear`,
				`smooth`,
				`step`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `area-chart:select`,
			data: {
				id: `string (seriesId:index)`,
				item: `object|null (the series)`,
				label: `string`,
				value: `number`,
				seriesId: `string`,
				series: `string`,
				index: `number`,
				mark: `'point'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.`,
		},
	],
	related: [`ui-line-chart`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f92bf664be303536366977e68ac0b63c8e0d118957601b7683634933c06402a2`,
			'index.css': `d853bda7616dc348deefa5f82ee980743e240bc0ca6ea220241cf5431c291ef2`,
			'index.js': `aba404bd79b273d428396fefd01efba29295d3fe6c6b0facd4d81e3f447bca93`,
			'manifest.js': `ab5a33c5673aa6ed4e44838323978c532030cdd72f6164cea6dac2a01825b89d`,
		},
	},
};
export default manifest;
