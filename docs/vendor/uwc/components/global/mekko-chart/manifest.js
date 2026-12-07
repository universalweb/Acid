/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `mekko-chart`,
	tag: `ui-mekko-chart`,
	className: `UIMekkoChart`,
	dirName: `mekko-chart`,
	version: `1.2.3`,
	description: `Mekko (Marimekko): column widths are each category's share of the total and segments stack to 100% within each column — a two-way part-of-a-whole.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-mekko-chart .state.categories=\${['Enterprise', 'SMB']}
    .state.series=\${[
      { label: 'Northwind', values: [42, 9] },
      { label: 'Contoso', values: [25, 14] },
    ]}></ui-mekko-chart>`,
			js: `  import { UIMekkoChart } from './index.js';
  const host = new UIMekkoChart({ categories, series });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `categories`,
			type: `array`,
			default: `[]`,
			description: `One column per category.`,
			sample: [
				`Mon`,
				`Tue`,
				`Wed`,
				`Thu`,
				`Fri`,
			],
		},
		{
			name: `series`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, values, color? }] — one value per category.`,
			sample: [
				{
					id: `reads`,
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
					id: `writes`,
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
			name: `showValues`,
			type: `boolean`,
			default: `true`,
			description: `Share labels inside segments that fit them.`,
		},
		{
			name: `legendPosition`,
			type: `string`,
			default: `'bottom'`,
			description: `A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.`,
			values: [
				``,
				`reads:0`,
				`reads:1`,
				`reads:2`,
				`reads:3`,
				`reads:4`,
				`writes:0`,
				`writes:1`,
				`writes:2`,
				`writes:3`,
				`writes:4`,
			],
		},
		{
			name: `legendSelect`,
			type: `boolean`,
			default: `true`,
			description: `Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key.`,
		},
		{
			name: `legendSelection`,
			type: `array`,
			default: `[]`,
			description: `The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside.`,
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the segment under the pointer.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The colour key. It stays hidden until there are two legend rows.`,
		},
		{
			name: `legendOrientation`,
			type: `string`,
			default: `'auto'`,
			description: `auto is vertical beside the plot and horizontal above or below it. Any other word is auto.`,
			values: [
				`auto`,
				`horizontal`,
				`vertical`,
			],
		},
		{
			name: `layout`,
			type: `string`,
			default: `'auto'`,
			description: `auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.`,
			values: [`auto`, `fixed`],
		},
		{
			name: `animate`,
			type: `boolean`,
			default: `true`,
			description: `Tweens a data change. false paints the next frame at once.`,
		},
		{
			name: `motionMs`,
			type: `number`,
			default: `480`,
			description: `Tween length in milliseconds.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Heading. Empty hides it.`,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'No data'`,
			description: `Shown when there is nothing to plot.`,
		},
		{
			name: `showGrid`,
			type: `boolean`,
			default: `true`,
			description: `Grid lines in the plot. false hides them.`,
		},
		{
			name: `xLabel`,
			type: `string`,
			default: `''`,
			description: `Title of the category axis. Empty hides it.`,
		},
		{
			name: `yLabel`,
			type: `string`,
			default: `''`,
			description: `Title of the value axis. Empty hides it.`,
		},
		{
			name: `keyboard`,
			type: `boolean`,
			default: `true`,
			description: `false leaves the plot an image (role img) with no Tab stop.`,
		},
	],
	slots: [
		{
			name: `legend-actions`,
			description: `Controls for the legend toolbar, after its Clear button.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `mekko-chart:select`,
			data: {
				id: `string (seriesId:column)`,
				item: `object|null (the series)`,
				label: `string`,
				value: `number`,
				pct: `number`,
				seriesId: `string`,
				series: `string`,
				index: `number`,
				mark: `'segment'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `One-svg family`,
			body: `One-svg family with \`ui-bullet-chart\`, \`ui-waterfall-chart\`, \`ui-funnel-chart\`.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.`,
		},
	],
	related: [`ui-bar-chart`, `ui-treemap`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `dd7285bac561c315ac346eb53ba569112542490847e009ca748b82aca26153b8`,
			'index.css': `172f96faf292763e7b03ee82ca5862eb03ae6852accedebb96fe3479c21e9094`,
			'index.js': `956521493d93d6e7d6f945ad01738c54e5d85c38b0a9602b53082f6acfff06fa`,
			'manifest.js': `1280d18518d8bdf721fec693f85d225570b89c98814d17a00abd8a8f4f4aa9e6`,
		},
	},
};
export default manifest;
