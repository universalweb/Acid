/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `heatmap`,
	tag: `ui-heatmap`,
	className: `UIHeatmap`,
	dirName: `heatmap`,
	version: `1.5.2`,
	description: `Heatmap: a value → colour grid as a matrix — comfortable cells that carry content, or compact squares — or a GitHub-style calendar. Sequential, diverging or heat colour, axis titles, legend ticks, contrast-aware ink, and optional label buttons.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-heatmap
  .state.data=\${this.state.orders}
  .state.rowLabels=\${this.state.days}
  .state.colLabels=\${this.state.hours}
  .state.xLabel=\${'Hour'}
  .state.yLabel=\${'Day'}
  .state.legendLabel=\${'Orders'}></ui-heatmap>`,
			js: `static state = {
  orders: [
    [
      {
        value: 42,
        label: '42',
        content: '$1.0k',
      },
      18,
    ],
    [
      7,
      30,
    ],
  ],
  days: [
    'Mon',
    'Tue',
  ],
  hours: [
    '8 am',
    '10 am',
  ],
};`,
		},
		{
			title: `A year that opens on its newest week`,
			html: `<ui-heatmap .state.mode=\${'calendar'} .state.data=\${this.state.days}
  .state.arrows=\${true} .state.legendLabel=\${'Commits'}></ui-heatmap>`,
			js: `static state = {
  days: [
    {
      date: '2025-10-16',
      value: 2,
    },
    {
      date: '2026-10-15',
      value: 5,
    },
  ],
};`,
		},
		{
			title: `Diverging around a baseline`,
			html: `<ui-heatmap
  .state.scale=\${'diverging'}
  .state.center=\${0}
  .state.data=\${this.state.ratios}
  .state.rowLabels=\${this.state.cases}
  .state.colLabels=\${this.state.cases}
  .state.legendLabel=\${'log2 ratio'}></ui-heatmap>`,
			js: `static state = {
  cases: [
    'Bind',
    'Wrap',
  ],
  ratios: [
    [
      {
        value: null,
        label: '—',
      },
      {
        value: 0.32,
        label: '1.25×',
      },
    ],
    [
      {
        value: -0.32,
        label: '0.80×',
      },
      {
        value: null,
        label: '—',
      },
    ],
  ],
};`,
		},
		{
			title: `Heat`,
			html: `<ui-heatmap
  .state.scale=\${'heat'}
  .state.data=\${this.state.orders}
  .state.rowLabels=\${this.state.days}
  .state.colLabels=\${this.state.hours}
  .state.legendLabel=\${'Orders'}></ui-heatmap>`,
			js: `static state = {
  orders: [
    [
      3,
      18,
      42,
    ],
    [
      7,
      30,
      12,
    ],
  ],
  days: [
    'Mon',
    'Tue',
  ],
  hours: [
    '8 am',
    '12 pm',
    '6 pm',
  ],
};`,
		},
		{
			title: `Ratio legend`,
			html: `<ui-heatmap
  .state=\${this.state.heat}
  .state.data=\${this.state.ratios}></ui-heatmap>`,
			js: `// formatLegend turns a legend tick into its label. Each tick here is a log2 ratio.
static state = {
  heat: {
    scale: 'diverging',
    center: 0,
    domain: [
      -2,
      2,
    ],
    legendLabel: 'ratio',
    formatLegend(value) {
      const rounded = Math.round((2 ** value) * 100) / 100;
      return rounded + '×';
    },
  },
  ratios: [
    [
      0.32,
      -0.32,
    ],
  ],
};`,
		},
		{
			title: `Actionable labels`,
			html: `<ui-heatmap
  .state.interactiveLabels=\${true}
  .state.data=\${this.state.ratios}
  .state.rowLabels=\${this.state.rows}
  .state.colLabels=\${this.state.cols}
  @heatmap:label-select=\${this.handleLabel}></ui-heatmap>`,
			js: `// heatmap:label-select detail.data is axis, index, label.
static state = {
  readout: '',
  ratios: [
    [
      0.32,
    ],
  ],
  rows: [
    {
      label: 'Bind',
      tooltip: 'Jump to this case',
    },
  ],
  cols: [
    {
      label: 'Wrap',
      tooltip: 'Jump to this case',
    },
  ],
};
handleLabel(domEvent) {
  const picked = domEvent.detail.data;
  this.state.readout = \`\${picked.axis} \${picked.index} · \${picked.label}\`;
}`,
		},
	],
	attributes: [
		{
			name: `data`,
			type: `array | object | null`,
			default: `null`,
			description: `Matrix: rows of numbers or { value, label?, content? } cells, or { x, y, value } points. Calendar: [{ date, value }].`,
			sample: [[12, 4], [7, 30]],
		},
		{
			name: `mode`,
			type: `string`,
			default: `'matrix'`,
			description: `calendar lays the values out by day. Empty and any other word are matrix.`,
			values: [`matrix`, `calendar`],
		},
		{
			name: `density`,
			type: `string`,
			default: `'comfortable'`,
			description: `Matrix only. comfortable fills the width with tall cells. compact keeps small squares. Empty and any other word are comfortable. Calendar is always compact.`,
			values: [`comfortable`, `compact`],
		},
		{
			name: `rowLabels`,
			type: `array`,
			default: `[]`,
			description: `Row labels. A string, or { label, tooltip? }. With interactiveLabels off, a string prints as text and an object prints its label.`,
			sample: [`Mon`, `Tue`],
		},
		{
			name: `colLabels`,
			type: `array`,
			default: `[]`,
			description: `Column labels. Same entry shape as rowLabels.`,
			sample: [`8 am`, `10 am`],
		},
		{
			name: `colLabelPosition`,
			type: `string`,
			default: `'top'`,
			description: `bottom puts the column labels under the grid. Empty and any other word are top.`,
			values: [`top`, `bottom`],
		},
		{
			name: `xLabel`,
			type: `string`,
			default: `''`,
			description: `Title along the column labels.`,
		},
		{
			name: `yLabel`,
			type: `string`,
			default: `''`,
			description: `Title beside the row labels.`,
		},
		{
			name: `legendLabel`,
			type: `string`,
			default: `''`,
			description: `Title over the legend ramp (min / mid / max ticks).`,
		},
		{
			name: `formatLegend`,
			type: `function`,
			default: `null`,
			description: `Legend tick text. Null keeps formatTick. A function receives the tick value (the domain minimum, the centre on a diverging scale, the domain maximum) and its return is the tick text. A bare function binding is called, not stored, so pass the function inside a .state= bag or set state.formatLegend from JS.`,
		},
		{
			name: `showValues`,
			type: `boolean`,
			default: `false`,
			description: `Print numeric values in cells. A cell label always prints.`,
		},
		{
			name: `domain`,
			type: `array | null`,
			default: `null`,
			description: `[min, max] colour domain override. On a diverging scale, values clamp to it.`,
		},
		{
			name: `scale`,
			type: `string`,
			default: `'sequential'`,
			description: `sequential is one hue. diverging splits around center. heat follows the shared heat ramp, from the neutral floor through blue and yellow to red. Empty and any other word are sequential.`,
			values: [
				`sequential`,
				`diverging`,
				`heat`,
			],
		},
		{
			name: `center`,
			type: `number`,
			default: `0`,
			description: `Neutral value of a diverging scale. With no domain the ends sit equally far from it. Sequential does not read it.`,
		},
		{
			name: `interactiveLabels`,
			type: `boolean`,
			default: `false`,
			description: `Off, row and column labels are text. On, each is a button, and a click emits heatmap:label-select.`,
		},
		{
			name: `weekStart`,
			type: `number`,
			default: `0`,
			description: `The first weekday of a calendar, 0 for Sunday. A value that is not a number reads as 0.`,
		},
		{
			name: `start`,
			type: `number | string | Date | null`,
			default: `null`,
			description: `The first day of a calendar. Null follows the data.`,
		},
		{
			name: `end`,
			type: `number | string | Date | null`,
			default: `null`,
			description: `The last day of a calendar. Null follows the data.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The ramp under the grid. false leaves it out.`,
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on each cell. false leaves the cells without one.`,
		},
		{
			name: `selectHighlight`,
			type: `boolean`,
			default: `true`,
			description: `Outline the last selected cell.`,
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key, empty when none. A click on a mark toggles it. A page may set it.`,
			values: [
				``,
				`c0`,
				`c1`,
				`c2`,
				`c3`,
			],
		},
		{
			name: `arrows`,
			type: `boolean`,
			default: `false`,
			description: `An arrow beside each side the grid can still scroll toward. At a reached side the arrow leaves and the room it held closes. A grid that fits shows none.`,
		},
		{
			name: `keyboard`,
			type: `boolean`,
			default: `true`,
			description: `false leaves the plot an image with no Tab stop.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--heat-color`,
			default: `var(--teal)`,
			description: `Top of the ramp.`,
		},
		{
			name: `--heat-track`,
			default: `color-mix(in oklab, currentColor 8%, transparent)`,
			description: `Bottom of the ramp and empty cells.`,
		},
		{
			name: `--heatmap-cell`,
			default: `0.625rem (calendar), 1.6rem (compact matrix)`,
			description: `Smallest square. Below it the grid scrolls.`,
		},
		{
			name: `--heatmap-cell-max`,
			default: `1.25rem (calendar), 2.75rem (compact matrix)`,
			description: `Largest square. Set it equal to --heatmap-cell for a fixed size.`,
		},
		{
			name: `--heatmap-col-min`,
			default: `3.25rem`,
			description: `Narrowest comfortable column.`,
		},
		{
			name: `--heatmap-row`,
			default: `3rem`,
			description: `Comfortable row height.`,
		},
		{
			name: `--heat-ink-strong`,
			default: `white or near-black, picked on the fill's luminance`,
			description: `Text on strong cells, and on every heat cell. Reads the fill on both sides of a diverging scale and at every heat level.`,
		},
		{
			name: `--ramp-color-2`,
			default: `var(--color-warning)`,
			description: `Heat scale: the colour at half the domain. --ramp-color-3 (three quarters, an orange from --color-danger) and --ramp-color-4 (the top, var(--color-danger)) set the rest. Set them on the host or an ancestor. The heatmap sets the stops, the floor (--chart-neutral) and the quarter step (--color-info at no less than 0.7 lightness) itself. The ramp lives in util-surface.css; see docs/library/styles/heat-ramp.md.`,
		},
		{
			name: `--chart-positive`,
			default: `var(--color-success)`,
			description: `Diverging hue above centre.`,
		},
		{
			name: `--chart-negative`,
			default: `var(--color-danger)`,
			description: `Diverging hue below centre.`,
		},
		{
			name: `--chart-neutral`,
			default: `color-mix(in oklab, var(--text-muted) 30%, var(--background-panel))`,
			description: `Diverging centre surface and the cold end of the heat scale. Empty cells do not use it.`,
		},
	],
	events: [
		{
			name: `heatmap:select`,
			data: {
				id: `string`,
				value: `number|null`,
				col: `number`,
				row: `number`,
				dateKey: `number|null`,
				index: `number`,
				mark: `'cell'`,
				selected: `boolean`,
			},
		},
		{
			name: `heatmap:hover`,
			data: {
				value: `number|null`,
				col: `number`,
				row: `number`,
				dateKey: `number|null`,
				index: `number`,
			},
		},
		{
			name: `heatmap:label-select`,
			data: {
				axis: `'row' | 'col'`,
				index: `number`,
				label: `string`,
			},
		},
	],
	sections: [
		{
			title: `Size and legend`,
			body: `Calendar days and compact matrix cells are squares of --heatmap-cell-max: the grid is never narrower than its tracks at that size, so a grid wider than its card scrolls sideways. A calendar day's row track is the same size as its column track. The host stays within its parent. The grid keeps its column minimums, and a horizontal ui-scroll-area with no height cap moves it sideways when they do not fit, with the scroll area's inline edge fade. A compact heatmap wraps its grid, so it sits at the start of a wider container, the x title centres on the grid, and the legend ends where the grid ends. The comfortable matrix fills the width with columns no narrower than --heatmap-col-min and rows --heatmap-row tall. The builder writes only the track counts; the stylesheet sizes the tracks per density. The legend never outgrows the heatmap: in a narrow one its ramp, or its heat steps, shrink.`,
		},
		{
			title: `Diverging around a baseline`,
			body: `scale sequential paints one hue from --heat-track up to --heat-color. scale diverging splits around center. With no domain the ends sit equally far from center, at the greatest distance of any finite value. An explicit domain clamps each value, and each side reaches full strength at that side's edge. The centre cell is the neutral surface (--chart-neutral). Values below take --chart-negative, which falls through to --color-danger, and values above take --chart-positive, which falls through to --color-success. A null or non-finite value is an empty cell: no fill, left out of the domain, and its label and content still print. The legend ramp runs from the low hue through the neutral surface to the high hue, and its middle tick is the centre, so the centre is labelled even when it is not the average of the ends. Ink on a strong cell still follows that fill's lightness, on both sides. Red and green are legal here because the cell text and the legend state the same fact. Where colour alone has to carry it, point --chart-positive and --chart-negative at a blue and orange pair.`,
		},
		{
			title: `Heat`,
			body: `scale heat paints every cell that holds a value from the shared heat ramp (util-surface.css, docs/library/styles/heat-ramp.md) at its share of the domain, so colour reads as temperature. The lowest value sits on the neutral floor (--chart-neutral), and the theme's info, warning, orange and danger colours land on each quarter, so the top of the domain is red. The info step is lifted to at least 0.7 lightness, so it sits between the floor and the warm steps in a light theme as well as a dark one. Each cell carries data-ramp="heat" and its --ramp-level. That level is a registered number, so new data walks a cell through the ramp's colours instead of cutting straight across them. Every stop is solid and every heat cell is strong, so its text takes whichever ink reads better on its own fill. An empty cell keeps the track. The legend is a row of steps on the same ramp, the floor and then one step per eighth of the domain, with the minimum, middle and maximum ticks under it. --ramp-color-2 to --ramp-color-4 on the host recolour the warm steps.`,
		},
		{
			title: `Legend text`,
			body: `formatLegend is a state key, null by default, and a change rebuilds the grid. Null labels the three ticks with formatTick, the same numbers as today. A function receives the tick value — the domain minimum, the centre on a diverging scale, the domain maximum — and its return is the tick text. It does not change the cell colour. A function in a bare binding is a computed spot, so a template passes formatLegend inside a .state= object, or script sets state.formatLegend. A write before connect is what the first build reads, and a write after the first render rebuilds the ticks. Cell tooltips stay on formatTooltip, which remains a class field: null keeps today's sentence, and a function replaces it. A cell that carries a label already shows that label in the sentence, so a ratio label reads as a ratio without a tooltip hook.`,
		},
		{
			title: `Newest week and arrows`,
			body: `A calendar rests on its newest week, the inline end, when it loads data: at mount, and whenever data, start, end or mode changes. A write of equal data changes nothing, so a poll that returns the same days never moves the reader; a write that changes a day lands on the newest week again. A matrix keeps its place, because its columns are not dates. The weekday labels sit in a grid of their own beside the scroller, on the calendar's row track and gap, so they stay in view while the weeks scroll. A matrix's row labels are the first column of its grid and scroll with it. arrows puts a ui-arrow-button beside each side that can still scroll; at a reached side that arrow leaves and its room closes, so the grid sits flush against that edge.`,
		},
		{
			title: `Actionable labels`,
			body: `interactiveLabels defaults off, and the labels are text. On, each row and column label is a ui-button, ghost variant, muted tone, size xs. A click emits heatmap:label-select with axis (row or col), index, and label. An entry may be a string or { label, tooltip }. The tooltip is the button's tooltip.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. A calendar starts on its newest day, and the cursor's week scrolls into view. A key pressed on a label button stays with that button.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f297c761050366614640c04c711b10bc44022f51ff7d0c02b59049715c12227e`,
			'index.css': `e3ce9f7cc1b38d399c026f5d7e0553b7952a4927f5413aae28b4b5d593c9c700`,
			'index.js': `a8134e529b45f020d454f887f8e2f6baf69242a03a1a8dfcc2a95365b9fee761`,
			'manifest.js': `78c1ede772f9b58e13a1d51fbcf245f0298592d70a03fef948f621f220a75aca`,
		},
	},
};
export default manifest;
