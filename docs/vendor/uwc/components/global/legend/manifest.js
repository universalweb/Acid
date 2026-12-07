/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `legend`,
	tag: `ui-legend`,
	className: `UILegend`,
	dirName: `legend`,
	version: `2.0.4`,
	description: `Legend: colour keys for a chart, horizontal or vertical. Interactive, it is a toolbar of chips that select series: the first press picks one series and steps the rest back, further presses add or remove series, and a Clear button after the chips empties the selection. An actions slot takes more buttons. An item marker of line draws a stroke for line series.`,
	category: `base>charts`,
	tags: [
		`legend`,
		`key`,
		`series`,
		`select`,
		`filter`,
		`highlight`,
		`toolbar`,
		`chart`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-legend .state.items=\${this.state.series}></ui-legend>`,
			js: `static state = {
  series: [
    {
      id: 'in',
      label: 'In',
      color: 'var(--teal)',
    },
    {
      id: 'out',
      label: 'Out',
      color: 'var(--cyan)',
    },
  ],
};`,
		},
		{
			title: `Select series`,
			html: `<ui-legend
  .state.items=\${this.state.series}
  .state.interactive=\${true}
  .state.selected=\${this.state.picked}
  @legend:change=\${this.handleSeries}></ui-legend>`,
			js: `// legend:change detail.data is id, label, active, selected, muted.
// selected is the ids now picked, muted the labels that step back.
static state = {
  series: [
    {
      id: 'in',
      label: 'In',
      color: 'var(--teal)',
    },
    {
      id: 'out',
      label: 'Out',
      color: 'var(--cyan)',
    },
    {
      id: 'dropped',
      label: 'Dropped',
      color: 'var(--color-danger)',
    },
  ],
  picked: [],
};
handleSeries(domEvent) {
  this.state.picked = domEvent.detail.data.selected;
}`,
		},
		{
			title: `Toolbar actions`,
			html: `<ui-legend .state.items=\${this.state.series} .state.interactive=\${true}>
  <ui-button slot="actions" .state.text=\${'Export'} .state.variant=\${'ghost'} .state.size=\${'xs'}></ui-button>
</ui-legend>`,
			js: `static state = {
  series: [
    {
      id: 'in',
      label: 'In',
      color: 'var(--teal)',
    },
    {
      id: 'out',
      label: 'Out',
      color: 'var(--cyan)',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Series: { id, label, color, tip?, detail?, marker? }. marker is swatch or line. An item without an id is keyed by its label. The legend copies each item into rows and writes interactive, selected and muted there.`,
			sample: [
				{
					id: `in`,
					label: `In`,
				},
				{
					id: `out`,
					label: `Out`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The series. Empty uses the label.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The row words. Also the hover text when tip is empty.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The swatch colour. Empty is currentColor.`,
				},
				{
					name: `tip`,
					type: `string`,
					optional: true,
					description: `The hover text. Empty uses the label.`,
				},
				{
					name: `detail`,
					type: `string`,
					optional: true,
					description: `A second line.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `swatch or line. Empty, and any other word, draws the swatch.`,
				},
			],
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `Rows are chips that select series, the bar is a toolbar, and a Clear button follows the chips.`,
		},
		{
			name: `selected`,
			type: `string[]`,
			default: `[]`,
			description: `The selected item ids. [] = none, and every row reads normally. A press writes it, so it is both the seed and the live value. A static legend still mutes the rows it leaves out.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal or vertical. Vertical stacks the chips and puts the actions under them. Any other word is horizontal.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			description: `start, center, or end, for the chips. The actions sit at the end of the bar. Any other word is start.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `clearLabel`,
			type: `string`,
			default: `'Clear'`,
			description: `The Clear button's words.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `'Legend'`,
			description: `The toolbar's accessible name while interactive.`,
		},
	],
	slots: [
		{
			name: `actions`,
			description: `More controls for the legend toolbar, after the Clear button. A static legend shows them too.`,
		},
	],
	cssVars: [
		{
			name: `--legend-muted-opacity`,
			default: `0.42`,
			description: `Opacity of a row outside the selection.`,
		},
	],
	events: [
		{
			name: `legend:change`,
			data: {
				id: `string ('' for Clear)`,
				label: `string`,
				active: `boolean (the press selected the row)`,
				selected: `string[]`,
				muted: `string[] (labels)`,
			},
		},
	],
	sections: [
		{
			title: `Rows`,
			body: `No \`ui-legend-item\` child component. Rows are \`this.partial\` light nodes: a \`<button aria-pressed>\` chip while interactive, else a \`<span role="listitem">\`. The row colour rides \`--legend-color\`, which the swatch and the selected pill read.`,
		},
		{
			title: `Selection`,
			body: `\`selected\` is the source of truth. Whenever \`items\`, \`interactive\` or \`selected\` change, the legend stamps \`selected\` and \`muted\` onto each item, so items rebuilt on every repaint (a chart's legend items) keep their look. A press adds the row's id or takes it out; Clear empties the set. Every change emits \`legend:change\`. Inside a chart the chart keeps the ids in \`legendSelection\` and steps back the marks of every other series.`,
		},
		{
			title: `Motion`,
			body: `A selected chip's pill stretches out of its swatch on the stretch clock of the toggle-group pill: the end edge leads, the start edge trails and settles a touch past. A row leaving the selection fades on the trailing clock. Clear keeps its room while nothing is selected, so nothing shifts when it springs in. Every clock is a duration token, so reduced motion lands at once.`,
		},
	],
	related: [
		`ui-line-chart`,
		`ui-bar-chart`,
		`ui-combo-chart`,
		`ui-pie-chart`,
		`ui-scatter-chart`,
		`ui-toggle-group`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9e1c3e15a01bb6d207b50e64353e583f440f1eb82bcf6dc558021d144a541a36`,
			'index.css': `111cdfbf5c6ab320a7722d78ba80f00564994ddafb6ad8216f2288044ca227a7`,
			'index.js': `8b849d39a1c7ea41f3ac3273ec7793481875c6aef1a4888515bc1893cd97fa56`,
			'manifest.js': `f3eb1a1145843e83315163a58e53e83d37d05ac67d9ce80696cc9ceaa50f2a55`,
		},
	},
};
export default manifest;
