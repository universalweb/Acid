/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `combo-chart`,
	tag: `ui-combo-chart`,
	className: `UIComboChart`,
	dirName: `combo-chart`,
	version: `1.4.2`,
	description: `Columns and lines in one chart, on one shared value axis. Both come from one series source, and series[].kind picks the layer. A ui-bar-chart and a ui-line-chart overlay in one plot with a shared domain and inset, under one legend, so it reads as one chart. Hover shows X and Y guide lines snapped to the nearest bar or line point, with its tooltip; a click anywhere in the plot selects that mark. The guides glide from one key to the next, and the layer fades in and out. A column-only chart draws the guides on the bars. With a line, the line layer draws them and snaps to the bars as well.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-combo-chart .state.categories=\${['Jan', 'Feb', 'Mar']}
    .state.series=\${[
      { label: 'Online', kind: 'column', values: [40, 52, 61] },
      { label: 'In-store', kind: 'column', values: [30, 28, 35] },
      { label: 'Forecast', kind: 'line', values: [75, 82, 90] },
    ]}
    .state.stacked=\${true} .state.curve=\${'smooth'}></ui-combo-chart>`,
			js: `  import { UIComboChart } from './index.js';
  const host = new UIComboChart({ categories, series, stacked: true });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `categories`,
			type: `array`,
			default: `[]`,
			description: `Category labels; every series is padded or cut to this length.`,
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
			description: `[{ id?, label, kind: 'column' | 'line', values, color?, stack? }] — one source for both layers. Any kind other than line is a column.`,
			sample: [
				{
					id: `reads`,
					label: `Reads`,
					kind: `column`,
					values: [
						4,
						7,
						5,
						9,
						12,
					],
				},
				{
					id: `cache`,
					label: `Cache`,
					kind: `column`,
					values: [
						3,
						4,
						4,
						6,
						8,
					],
				},
				{
					id: `writes`,
					label: `Writes`,
					kind: `line`,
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
			name: `stacked`,
			type: `boolean`,
			default: `false`,
			description: `Stack the column series; series[].stack keys make grouped stacks.`,
		},
		{
			name: `stackMode`,
			type: `string`,
			default: `'value'`,
			description: `percent rescales each stack to a 0–100 share. Any other word keeps the values.`,
			values: [`value`, `percent`],
			off: [
				{
					when: {
						stacked: [false],
					},
					reason: `Only while the series are stacked.`,
				},
			],
		},
		{
			name: `showValues`,
			type: `boolean`,
			default: `false`,
			description: `Value labels on the columns.`,
		},
		{
			name: `curve`,
			type: `string`,
			default: `'linear'`,
			description: `smooth is a monotone cubic that never overshoots. step holds each value until the next. Any other word is linear. The line series uses this.`,
			values: [
				`linear`,
				`smooth`,
				`step`,
			],
		},
		{
			name: `pointMarker`,
			type: `string`,
			default: `'always'`,
			description: `hover draws a ring under the pointer. always draws a dot on every line point. never leaves the hit target only. Any other word is hover.`,
			values: [
				`hover`,
				`always`,
				`never`,
			],
		},
		{
			name: `yMin`,
			type: `number`,
			default: `null`,
			description: `Override the domain floor (zero stays on the axis). Null, and any value that is not a finite number, leaves that end to the data.`,
		},
		{
			name: `yMax`,
			type: `number`,
			default: `null`,
			description: `Override the domain ceiling. Null, and any value that is not a finite number, leaves that end to the data.`,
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
			name: `crosshair`,
			type: `string`,
			default: `'both'`,
			description: `Hover shows the guides snapped to the nearest bar or line point, with its tooltip. A click selects that mark. none hands the pointer back to the marks. Any other word draws both. The guides glide from one mark to the next.`,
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
			description: `'column:<bar key>' or 'line:<line key>', '' when none. One selection spans both layers; the layer without it steps back.`,
			values: [
				``,
				`column:reads:g-0`,
				`column:reads:g-1`,
				`column:reads:g-2`,
				`column:reads:g-3`,
				`column:reads:g-4`,
				`column:cache:g-0`,
				`column:cache:g-1`,
				`column:cache:g-2`,
				`column:cache:g-3`,
				`column:cache:g-4`,
				`line:writes:0`,
				`line:writes:1`,
				`line:writes:2`,
				`line:writes:3`,
				`line:writes:4`,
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
			name: `showYAxis`,
			type: `boolean`,
			default: `true`,
			description: `The value axis. false hides it.`,
		},
		{
			name: `showXTicks`,
			type: `boolean`,
			default: `true`,
			description: `Category tick labels. false hides them.`,
		},
		{
			name: `showYTicks`,
			type: `boolean`,
			default: `true`,
			description: `Value tick labels. false hides them.`,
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
			name: `combo-chart:select`,
			data: {
				id: `string (seriesId:index)`,
				item: `object|null (the caller's series)`,
				label: `string`,
				value: `number`,
				seriesId: `string`,
				series: `string`,
				index: `number`,
				mark: `'bar'|'point'`,
				layer: `'column'|'line'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `One axis by design`,
			body: `A dual-axis chart invents a relationship between two scales. Series that share a unit share the axis; series in different units belong in two charts or indexed to a common base.`,
		},
		{
			title: `Selection`,
			body: `One \`selectedId\` (\`column:…\` | \`line:…\`) dims the other layer through \`:host([data-dimmed])\`.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off. The combo is the one stop, and its layers leave the keyboard off. It walks each series by category, columns included, on the lines when the chart has line series and on the columns otherwise.`,
		},
	],
	related: [`ui-bar-chart`, `ui-line-chart`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `780e9b0feee59952d26c160d753f09e91dce7227bf8c087beda0dee31fa58fb0`,
			'index.css': `9148cdd2e68b85891fd47557dd33f01f746daadcc0882ed6db3f55e91fea855e`,
			'index.js': `319c8a58517f288bf4eb71fd614cbcb1e5b2f60eb5b3836a1d954d49d397241c`,
			'manifest.js': `db862ca5743f704a90793c2e4fe0dabf45069c24726ac418f609a4b59b6ed1f9`,
		},
	},
};
export default manifest;
