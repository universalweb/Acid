/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `line-chart`,
	tag: `ui-line-chart`,
	className: `UILineChart`,
	dirName: `line-chart`,
	version: `1.4.2`,
	description: `A line chart: series over categories as straight, smooth or stepped lines, areas, stacked areas or candlesticks. Smooth curves are monotone, areas can also stack to 100%, and points and series carry tooltips. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-line-chart .state.categories=\${['Mon', 'Tue', 'Wed']}
    .state.series=\${[{ label: 'Visits', values: [12, 18, 15] }]}
    .state.curve=\${'smooth'}></ui-line-chart>`,
			js: `  import { UILineChart } from './index.js';
  const host = new UILineChart({ series, categories, curve: 'smooth' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `series`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, values, color? }], or ohlc rows for candles.`,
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
			name: `categories`,
			type: `array`,
			default: `[]`,
			description: `Category labels.`,
			sample: [
				`Mon`,
				`Tue`,
				`Wed`,
				`Thu`,
				`Fri`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'line'`,
			description: `area fills under the line. candle draws candlesticks, and candlestick is that same word. Any other word draws a line.`,
			values: [
				`line`,
				`area`,
				`candle`,
			],
		},
		{
			name: `curve`,
			type: `string`,
			default: `'linear'`,
			description: `smooth is a monotone cubic that never overshoots. step holds each value until the next. Any other word is linear.`,
			values: [
				`linear`,
				`smooth`,
				`step`,
			],
		},
		{
			name: `stacked`,
			type: `boolean`,
			default: `false`,
			description: `Stack series into bands.`,
		},
		{
			name: `stackMode`,
			type: `string`,
			default: `'value'`,
			description: `percent rescales each index to a 0–100 share. Any other word keeps the values.`,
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
			name: `xPlacement`,
			type: `string`,
			default: `'point'`,
			description: `point puts the first and last values on the plot edges. band centres each value in a category slot, as bars do. A candle is always banded. Any other word is point.`,
			values: [`point`, `band`],
		},
		{
			name: `pointMarker`,
			type: `string`,
			default: `'hover'`,
			description: `hover draws a ring under the pointer. always draws a dot on every point. never leaves the hit target only. Any other word is hover.`,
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
			description: `Domain floor override. Null, and any value that is not a finite number, leaves that end to the data.`,
		},
		{
			name: `yMax`,
			type: `number`,
			default: `null`,
			description: `Domain ceiling override. Null, and any value that is not a finite number, leaves that end to the data.`,
		},
		{
			name: `plotPad`,
			type: `object`,
			default: `null`,
			description: `{ top, right, bottom, left } plot inset override, in px: the view box is as wide as the plot. Unset, the left side fits the widest value label. Null, and anything other than an object, leaves the inset to the axes.`,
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
			description: `Hover shows the guides snapped to the nearest point, with its tooltip. A click selects that point. none draws no guides. Any other word draws both. The guides glide from one point to the next.`,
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
			description: `The selected mark's key. Empty is none. A click toggles it, and a parent may set it.`,
			values: [
				``,
				`Reads:0`,
				`Reads:1`,
				`Reads:2`,
				`Reads:3`,
				`Reads:4`,
				`Writes:0`,
				`Writes:1`,
				`Writes:2`,
				`Writes:3`,
				`Writes:4`,
			],
		},
		{
			name: `legendSelect`,
			type: `boolean`,
			default: `true`,
			description: `Legend chips select series. A press keeps that series lit and steps the others back. false leaves a plain colour key.`,
		},
		{
			name: `legendSelection`,
			type: `array`,
			default: `[]`,
			description: `The legend's selected ids. Empty is none. A press writes it, and a parent may set it.`,
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `Hover text on the line and its points.`,
		},
		{
			name: `tipMode`,
			type: `string`,
			default: `'both'`,
			description: `points is a vertex only, series is the path only, both is both, and none is neither. auto is the points when the line has them. Any other word is auto.`,
			values: [
				`auto`,
				`points`,
				`series`,
				`both`,
				`none`,
			],
		},
		{
			name: `pointHitRadius`,
			type: `number`,
			default: `8`,
			description: `Point hit radius in view-box units.`,
		},
		{
			name: `pointMarkerRadius`,
			type: `number`,
			default: `3.5`,
			description: `Drawn point radius when pointMarker is always.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The legend. It stays hidden until series has two rows.`,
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
			description: `Tweens a series change. false paints the next series at once.`,
		},
		{
			name: `motionMs`,
			type: `number`,
			default: `480`,
			description: `Tween length in milliseconds.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `Tone on the chart shell. Any other word, including none, leaves the shell without a named tone.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Heading. Empty hides it.`,
			sample: `Reads`,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'No data'`,
			description: `Shown when series is empty.`,
		},
		{
			name: `showGrid`,
			type: `boolean`,
			default: `true`,
			description: `Grid lines in the plot. false hides them.`,
		},
		{
			name: `showXAxis`,
			type: `boolean`,
			default: `true`,
			description: `The category axis. false hides it.`,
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
	cssVars: [
		{
			name: `--chart-stack-aspect-ratio`,
			default: `the view box aspect`,
			description: `Aspect ratio of the plot box. Unset, the box takes the view box aspect (its height follows its width between 200 and 340px), so nothing letterboxes.`,
		},
		{
			name: `--chart-stack-min-block-size`,
			default: `11rem`,
			description: `Minimum block size of the plot box.`,
		},
		{
			name: `--chart-grid-color`,
			default: `text-main at 8%`,
			description: `Grid line ink.`,
		},
		{
			name: `--chart-axis-color`,
			default: `text-main at 24%`,
			description: `Ink of the value baseline (the zero line).`,
		},
		{
			name: `--chart-shell-gap`,
			default: `var(--space-4)`,
			description: `Room between the plot and its legend.`,
		},
	],
	events: [
		{
			name: `line-chart:select`,
			data: {
				id: `string (seriesId:index)`,
				item: `object|null (the series)`,
				label: `string`,
				value: `number (point)`,
				open: `number (candle)`,
				high: `number (candle)`,
				low: `number (candle)`,
				close: `number (candle)`,
				seriesId: `string`,
				series: `string`,
				index: `number`,
				mark: `'point'|'candle'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off. Candlesticks walk to the nearest mark on that side.`,
		},
	],
	related: [`ui-area-chart`, `ui-combo-chart`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f6ea07376efabfe74532017822ebc205d49d5b9f1a864d43f3a93b74fe175c9c`,
			'index.css': `546260ff6e2302db6a368fbf041018d83640a09cb959cb44ed72f1101b6f3ede`,
			'index.js': `e4da511629aeb8cb027cd08ab752f4e171cb6f9693c1fe508ca67bdae6a2baba`,
			'manifest.js': `b4ee3d80c7516f119ae41771624e03c2f17dcc1a86594fde923417233ef6646d`,
		},
	},
};
export default manifest;
