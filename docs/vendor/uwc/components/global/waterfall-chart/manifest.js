/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `waterfall-chart`,
	tag: `ui-waterfall-chart`,
	className: `UIWaterfallChart`,
	dirName: `waterfall-chart`,
	version: `1.3.4`,
	description: `Waterfall: a running total built step by step. Increases and decreases float from the running level, total bars stand on zero, with signed labels, dashed connectors and a kind legend. Hover shows X and Y guide lines snapped to the nearest step, with its tooltip; a click anywhere in the plot selects that step.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-waterfall-chart .state.items=\${[
    { label: 'Revenue', value: 420, total: true },
    { label: 'COGS', value: -180 },
    { label: 'Gross', total: true },
    { label: 'Opex', value: -95 },
    { label: 'Net', total: true },
  ]}></ui-waterfall-chart>`,
			js: `  import { UIWaterfallChart } from './index.js';
  const host = new UIWaterfallChart({ items });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, value?, total? }] — total: true draws the running total; a total that carries a value resets it (an opening balance).`,
			sample: [
				{
					id: `rev`,
					label: `Revenue`,
					value: 420,
					total: true,
				},
				{
					id: `cogs`,
					label: `COGS`,
					value: -180,
				},
				{
					id: `ops`,
					label: `Ops`,
					value: 40,
				},
				{
					id: `net`,
					label: `Net`,
					total: true,
				},
			],
		},
		{
			name: `showValues`,
			type: `boolean`,
			default: `true`,
			description: `Signed change on each step, the level on each total.`,
		},
		{
			name: `showConnectors`,
			type: `boolean`,
			default: `true`,
			description: `Dashed level lines between bars.`,
		},
		{
			name: `increaseLabel`,
			type: `string`,
			default: `'Increase'`,
			description: `Legend label for rises.`,
		},
		{
			name: `decreaseLabel`,
			type: `string`,
			default: `'Decrease'`,
			description: `Legend label for falls.`,
		},
		{
			name: `totalLabel`,
			type: `string`,
			default: `'Total'`,
			description: `Legend label for totals.`,
		},
		{
			name: `crosshair`,
			type: `string`,
			default: `'both'`,
			description: `Hover shows the guides snapped to the nearest step, with its tooltip. A click selects that step. none leaves each bar to its own tooltip and click. Any other word draws both. The guides glide from one step to the next.`,
			values: [
				`both`,
				`x`,
				`y`,
				`none`,
			],
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.`,
			values: [
				``,
				`rev`,
				`cogs`,
				`ops`,
				`net`,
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
			description: `A tooltip on the step under the pointer.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The colour key for rises, falls and totals. It stays hidden until there are two legend rows.`,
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
	cssVars: [
		{
			name: `--chart-total`,
			default: `text-muted mixed into the panel`,
			description: `Total bar fill.`,
		},
	],
	events: [
		{
			name: `waterfall-chart:select`,
			data: {
				id: `string`,
				item: `object`,
				label: `string`,
				value: `number`,
				total: `number`,
				step: `'up'|'down'|'total'`,
				index: `number`,
				mark: `'bar'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `One-svg family`,
			body: `One-svg family with \`ui-bullet-chart\`, \`ui-funnel-chart\`, \`ui-mekko-chart\`.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.`,
		},
	],
	related: [`ui-bar-chart`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `37dabe63044a3a5cade4c1450e30fa118fec950bde37ef39bf39ad796a5dda9f`,
			'index.css': `7e5444540631e3fb35c50a962551dba9effc25a019b87d73181e027d8bbd148f`,
			'index.js': `3faf1ebc31fc8e6c0c6abc44daecd285c094d14023a7a840e3bca9005a74e12a`,
			'manifest.js': `757273dbec3f088674766806625029f43a4ccc2971d1626ea47e77daf8ca97ed`,
		},
	},
};
export default manifest;
