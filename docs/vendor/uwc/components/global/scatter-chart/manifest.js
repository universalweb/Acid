/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `scatter-chart`,
	tag: `ui-scatter-chart`,
	className: `UIScatterChart`,
	dirName: `scatter-chart`,
	version: `1.5.3`,
	description: `Scatter chart: x/y points or series; an optional point size maps to area (bubbles, see ui-bubble-chart), with labels inside marks that fit them, at 11px. connect joins each series' points with a line, reverseX runs the x axis right to left, and xFormat/yFormat print costs, percents and compact numbers. A point can name itself beside its mark, step back as a faint mark, or carry its own tip. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-scatter-chart .state.points=\${this.state.points}
  .state.xLabel=\${'Hours of practice'} .state.yLabel=\${'Score'}></ui-scatter-chart>`,
			js: `static state = {
  points: [
    { x: 1, y: 52 },
    { x: 3, y: 61 },
    { x: 5, y: 74 },
    { x: 8, y: 88 },
  ],
};`,
		},
		{
			title: `Connected series on a cost axis`,
			html: `<ui-scatter-chart .state.series=\${this.state.models} .state.connect=\${true}
  .state.reverseX=\${true} .state.xFormat=\${'cost'} .state.yFormat=\${'percent'}
  .state.xLabel=\${'Cost per task'} .state.yLabel=\${'Score'}></ui-scatter-chart>`,
			js: `static state = {
  models: [
    {
      id: 'swift',
      label: 'Swift',
      points: [
        { x: 0.4, y: 31, faint: true },
        { x: 1.2, y: 44, label: 'Swift', callout: true },
        { x: 3.1, y: 49, faint: true },
      ],
    },
    {
      id: 'steady',
      label: 'Steady',
      points: [
        { x: 1.8, y: 36, faint: true },
        { x: 4.6, y: 47, label: 'Steady', callout: true },
      ],
    },
  ],
};`,
		},
		{
			title: `Selecting a point`,
			html: `<ui-scatter-chart .state.points=\${this.state.points}
  @scatter-chart:select=\${this.handleSelect}></ui-scatter-chart>`,
			js: `// scatter-chart:select detail.data is id, item, seriesId, series, label, x, y, size, index, mark and selected.
static state = {
  points: [
    { id: 'a', x: 2, y: 3 },
    { id: 'b', x: 6, y: 8 },
  ],
  picked: '',
};
handleSelect(domEvent) {
  const data = domEvent.detail.data;
  this.state.picked = data.selected ? data.id : '';
}`,
		},
	],
	attributes: [
		{
			name: `points`,
			type: `Array<object>`,
			default: `[]`,
			description: `[{ id?, x, y, size?, r?, label?, color?, tip?, callout?, faint? }] — one series. tip is the point's own tooltip text; callout draws its label beside the mark in its colour; faint draws a lighter mark.`,
			sample: [
				{
					id: `a`,
					x: 1,
					y: 4,
					size: 8,
					label: `Ada`,
				},
				{
					id: `b`,
					x: 2,
					y: 7,
					size: 24,
					label: `Bea`,
				},
				{
					id: `c`,
					x: 3,
					y: 5,
					label: `Cal`,
				},
				{
					id: `d`,
					x: 4,
					y: 9,
					size: 48,
					label: `Dan`,
				},
				{
					id: `e`,
					x: 5,
					y: 6,
					label: `Eve`,
				},
				{
					id: `f`,
					x: 6,
					y: 8,
					label: `Fay`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Point id. Empty keeps the series id and the place.`,
				},
				{
					name: `x`,
					type: `number`,
					description: `Horizontal value.`,
				},
				{
					name: `y`,
					type: `number`,
					description: `Vertical value.`,
				},
				{
					name: `size`,
					type: `number`,
					optional: true,
					description: `Bubble area. Empty keeps the point radius.`,
				},
				{
					name: `r`,
					type: `number`,
					optional: true,
					description: `Radius in viewBox units. It wins over size.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Point name. Empty keeps the series name.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `Mark color. Empty keeps the series color.`,
				},
				{
					name: `tip`,
					type: `string`,
					optional: true,
					description: `Tooltip. Empty names the point and both values.`,
				},
				{
					name: `callout`,
					type: `boolean`,
					optional: true,
					description: `Draw the label beside the mark.`,
				},
				{
					name: `faint`,
					type: `boolean`,
					optional: true,
					description: `Draw a lighter step of its colour, mixed toward --chart-halo, for a series' minor points.`,
				},
			],
		},
		{
			name: `series`,
			type: `Array<object>`,
			default: `[]`,
			description: `[{ id?, label, color?, points }] — several series, each point as in points.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Series id. Empty keeps the label, then the place.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Series name. Empty keeps the id.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `Series color.`,
				},
				{
					name: `points`,
					type: `array`,
					description: `Points. Each one matches the points row.`,
				},
			],
		},
		{
			name: `connect`,
			type: `boolean`,
			default: `false`,
			description: `Join each series' points with a line, in the order they are given. The line steps back with its series when the legend leaves it out, and the line of the selected point's series stays lit.`,
		},
		{
			name: `reverseX`,
			type: `boolean`,
			default: `false`,
			description: `The x axis runs from its largest value at the left to its smallest at the right, for a measure where less is better: cost, time, tokens. The room for an edge label swaps sides with the axis.`,
		},
		{
			name: `xFormat`,
			type: `string`,
			default: `''`,
			description: `How the x ticks and tips print. Empty keeps the tick format (1.2k). cost drops the zeros of a whole amount. percent reads a value already in percent points. Any other word is number.`,
			values: [
				``,
				`number`,
				`compact`,
				`cost`,
				`percent`,
			],
		},
		{
			name: `yFormat`,
			type: `string`,
			default: `''`,
			description: `How the y ticks and tips print, as xFormat. Empty keeps the tick format. Any other word is number.`,
			values: [
				``,
				`number`,
				`compact`,
				`cost`,
				`percent`,
			],
		},
		{
			name: `currency`,
			type: `string`,
			default: `''`,
			description: `ISO 4217 code for an axis in cost. Empty is USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
		{
			name: `pointRadius`,
			type: `number`,
			default: `4`,
			description: `Radius of an unsized point.`,
		},
		{
			name: `minBubbleRadius`,
			type: `number`,
			default: `4`,
			description: `Smallest sized radius.`,
		},
		{
			name: `maxBubbleRadius`,
			type: `number`,
			default: `22`,
			description: `Radius of the largest size.`,
		},
		{
			name: `sizeLabel`,
			type: `string`,
			default: `'size'`,
			description: `Names the size measure in tooltips.`,
		},
		{
			name: `showLabels`,
			type: `boolean`,
			default: `false`,
			description: `Point labels inside marks that fit them, at 11px.`,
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
			description: `The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.`,
			values: [
				``,
				`s0:0`,
				`s0:1`,
				`s0:2`,
				`s0:3`,
				`s0:4`,
				`s0:5`,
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
			name: `lineLayers`,
			type: `Array<object>`,
			default: `[]`,
			derived: true,
			description: `Written by the component when connect is on: one series line per row. A page does not bind it.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `Series id.`,
				},
				{
					name: `d`,
					type: `string`,
					description: `Stroke path.`,
				},
				{
					name: `areaD`,
					type: `string`,
					description: `Area path. Empty draws none.`,
				},
				{
					name: `showArea`,
					type: `boolean`,
					description: `Draw the area.`,
				},
				{
					name: `stacked`,
					type: `boolean`,
					description: `The area is stacked.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					description: `The line owns the selection.`,
				},
				{
					name: `legendMuted`,
					type: `boolean`,
					description: `The legend has dimmed this series.`,
				},
				{
					name: `tip`,
					type: `string`,
					description: `Tooltip on the stroke.`,
				},
				{
					name: `viewBox`,
					type: `string`,
					description: `SVG view box.`,
				},
				{
					name: `variant`,
					type: `string`,
					description: `line.`,
				},
				{
					name: `style`,
					type: `string`,
					description: `Series color as a custom property.`,
				},
			],
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the point under the pointer.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The colour key. It stays hidden until there are two legend rows.`,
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
			name: `showXAxis`,
			type: `boolean`,
			default: `true`,
			description: `The value axis along x. false hides it.`,
		},
		{
			name: `showYAxis`,
			type: `boolean`,
			default: `true`,
			description: `The value axis along y. false hides it.`,
		},
		{
			name: `showXTicks`,
			type: `boolean`,
			default: `true`,
			description: `Tick labels on x. false hides them.`,
		},
		{
			name: `showYTicks`,
			type: `boolean`,
			default: `true`,
			description: `Tick labels on y. false hides them.`,
		},
		{
			name: `xLabel`,
			type: `string`,
			default: `''`,
			description: `Title of the x axis. Empty hides it.`,
		},
		{
			name: `yLabel`,
			type: `string`,
			default: `''`,
			description: `Title of the y axis. Empty hides it.`,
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
		{
			name: `--chart-halo`,
			default: `var(--background-body)`,
			description: `The surface the chart sits on: the halo behind a callout and the mix of a faint mark. A chart on a panel sets it to the panel colour.`,
		},
	],
	events: [
		{
			name: `scatter-chart:select`,
			data: {
				id: `string (the point's id, else seriesId:index)`,
				item: `object`,
				seriesId: `string`,
				series: `string`,
				label: `string`,
				x: `number`,
				y: `number`,
				size: `number|null`,
				index: `number`,
				mark: `'point'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Sizes`,
			body: `A point's size maps to its area: the radius is maxBubbleRadius times the square root of its size over the largest, floored at minBubbleRadius. An explicit r wins, and a point with neither takes pointRadius.`,
		},
		{
			title: `Lines`,
			body: `connect draws each series as a line through its points in the order they are given, under the marks, so a series can trace one thing changing step by step: a model at rising effort, a city over the years. The line eases with the marks when the data changes, steps back when the legend leaves its series out, and stays lit with the selected point's series.`,
		},
		{
			title: `Axes`,
			body: `reverseX puts the largest x at the left, so a measure where less is better reads better to the right, and the room for an edge label swaps sides with the axis. xFormat and yFormat print the ticks and the tips in one of the house formats (formatMeasure in core/format/number.js; docs/library/format/number.md): number, compact, cost in currency, or percent for a value already in percent points. An empty string keeps formatTick. Never a chart-local Intl.NumberFormat.`,
		},
		{
			title: `Callouts and faint marks`,
			body: `A point with callout names itself beside its mark in its own colour, over a halo of --chart-halo, and moves to the left of the mark where the name would pass the plot's right edge. A faint point is a lighter step of its colour, mixed toward --chart-halo, for the minor points of a series. A point's tip replaces the tooltip the chart writes.`,
		},
		{
			title: `Motion`,
			body: `New points or series ease every mark from where it is drawn to where it belongs. When the new data moves the axes (a wider range, another measure), the drawn marks are carried into the new axes first, so none jumps; the ticks move at once. Marks match by series id and point position; a point with no match appears in place. animate false or reduced motion paints at once.`,
		},
		{
			title: `Controls`,
			body: `A subclass places controls of its own under the plot, outside the plot's image role, by returning an element with the chart-controls class from renderControls(). With the legend on top the chart reads legend, plot, controls.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.`,
		},
	],
	related: [
		`ui-bubble-chart`,
		`ui-line-chart`,
		`ui-ai-benchmark-chart`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `6422e9cd515fc4badaf95205ac310d96ec298813df58f8cfc882f0dbdd05eb5e`,
			'index.css': `6c10fe5ca5d3cf397383226c32814cd8fa5bb0cc84337c18bc89c22301cb9d27`,
			'index.js': `b21dd909a012efc54b629922fca364a9efe7219e898e8c39e726e0d243c02d55`,
			'manifest.js': `92d5de086ce9d2cea6b74320e9bf7e72c643fd0e6b914498d47e73afdc9aa5dc`,
		},
	},
};
export default manifest;
