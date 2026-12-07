/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-benchmark-chart`,
	tag: `ui-ai-benchmark-chart`,
	className: `UIAiBenchmarkChart`,
	dirName: `ai-benchmark-chart`,
	version: `1.1.3`,
	description: `ui-ai-benchmark-chart — AI models compared on a benchmark: each model a line through its effort levels, score against cost. Score runs up and cost, tokens or steps across, the default effort is named beside its point, and a switch moves every point to another measure.`,
	category: `ai>models`,
	tags: [
		`benchmark`,
		`llm`,
		`model`,
		`frontier`,
		`effort`,
		`cost`,
		`tokens`,
		`scatter`,
		`chart`,
		`compare`,
	],
	examples: [
		{
			title: `Models on a benchmark`,
			html: `<ui-ai-benchmark-chart .state.models=\${this.state.models}
  .state.benchmark=\${'CodeBench score'}></ui-ai-benchmark-chart>`,
			js: `static state = {
  models: [
    {
      id: 'swift',
      label: 'Swift 2',
      effort: 'medium',
      points: [
        { effort: 'low', score: 31, cost: 0.4, tokens: 210000, steps: 18 },
        { effort: 'medium', score: 39, cost: 0.9, tokens: 460000, steps: 26 },
        { effort: 'high', score: 44, cost: 2.1, tokens: 980000, steps: 37 },
      ],
    },
    {
      id: 'atlas',
      label: 'Atlas 5',
      effort: 'high',
      points: [
        { effort: 'low', score: 36, cost: 1.8, tokens: 300000, steps: 21 },
        { effort: 'high', score: 49, cost: 5.2, tokens: 1200000, steps: 44 },
      ],
    },
  ],
};`,
		},
		{
			title: `Following the measure and the selection`,
			html: `<ui-ai-benchmark-chart .state.models=\${this.state.models} .state.metric=\${this.state.metric}
  .state.benchmark=\${'CodeBench score'}
  @ai-benchmark-chart:metric=\${this.handleMetric}
  @ai-benchmark-chart:select=\${this.handleSelect}></ui-ai-benchmark-chart>
<ui-text .state.variant=\${'caption'}>\${this.state.picked}</ui-text>`,
			js: `// ai-benchmark-chart:metric detail.data is metric.
// ai-benchmark-chart:select detail.data is id, item (the effort point), seriesId (the model id), series (the model label), x, y, index, mark and selected.
static state = {
  models: [
    {
      id: 'swift',
      label: 'Swift 2',
      points: [
        { effort: 'low', score: 31, cost: 0.4, tokens: 210000, steps: 18 },
        { effort: 'high', score: 44, cost: 2.1, tokens: 980000, steps: 37 },
      ],
    },
  ],
  metric: 'tokens',
  picked: '',
};
handleMetric(domEvent) {
  this.state.metric = domEvent.detail.data.metric;
}
handleSelect(domEvent) {
  const data = domEvent.detail.data;
  this.state.picked = data.selected ? \`\${data.series} at \${data.item.effort} effort\` : '';
}`,
		},
		{
			title: `Your own measures`,
			html: `<ui-ai-benchmark-chart .state.models=\${this.state.models} .state.metrics=\${this.state.measures}
  .state.metric=\${'latency'} .state.benchmark=\${'Answer accuracy'}></ui-ai-benchmark-chart>`,
			js: `static state = {
  models: [
    {
      id: 'swift',
      label: 'Swift 2',
      points: [
        { effort: 'low', score: 71, latency: 1.2, price: 0.2 },
        { effort: 'high', score: 82, latency: 4.8, price: 0.9 },
      ],
    },
  ],
  measures: [
    { id: 'latency', label: 'Latency', title: 'Median seconds per answer', format: 'number' },
    { id: 'price', label: 'Price', title: 'Price per 1,000 answers', format: 'cost' },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `models`,
			type: `Array<object>`,
			default: `[]`,
			description: `[{ id, label, color?, effort?, points: [{ effort, label?, score, cost, tokens, steps, … }] }]. Each model is a line through its effort points in the order given, low to high. effort names its default effort (else its last point): that point is larger and named beside it, the others are faint. A point carries the score and one field per measure, named by the measure's id.`,
			sample: [
				{
					id: `nova-3`,
					label: `Nova 3`,
					effort: `high`,
					points: [
						{
							effort: `low`,
							score: 38,
							cost: 1.2,
							tokens: 520000,
							steps: 24,
						},
						{
							effort: `medium`,
							score: 45,
							cost: 2.6,
							tokens: 980000,
							steps: 31,
						},
						{
							effort: `high`,
							score: 51,
							cost: 5.4,
							tokens: 1900000,
							steps: 42,
						},
					],
				},
				{
					id: `atlas-5`,
					label: `Atlas 5`,
					effort: `medium`,
					points: [
						{
							effort: `low`,
							score: 35,
							cost: 0.9,
							tokens: 410000,
							steps: 22,
						},
						{
							effort: `medium`,
							score: 42,
							cost: 1.9,
							tokens: 760000,
							steps: 29,
						},
						{
							effort: `high`,
							score: 46.5,
							cost: 4.1,
							tokens: 1500000,
							steps: 39,
						},
					],
				},
				{
					id: `swift-2`,
					label: `Swift 2`,
					effort: `low`,
					points: [
						{
							effort: `minimal`,
							score: 24,
							cost: 0.15,
							tokens: 160000,
							steps: 15,
						},
						{
							effort: `low`,
							score: 29,
							cost: 0.35,
							tokens: 280000,
							steps: 19,
						},
						{
							effort: `medium`,
							score: 33,
							cost: 0.8,
							tokens: 520000,
							steps: 25,
						},
					],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The line's id. Empty uses the label, then the row's place.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The line's name. Empty uses the id, then Model and the place.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The line colour. Empty uses the series palette.`,
				},
				{
					name: `effort`,
					type: `string`,
					optional: true,
					description: `The default effort. That point is larger and named beside it. Empty uses the last point.`,
				},
				{
					name: `points`,
					type: `array`,
					optional: true,
					description: `The efforts, low to high. Each point has effort, an optional label, score, and one number for each measure, under that measure's id.`,
				},
			],
		},
		{
			name: `metrics`,
			type: `Array<object>`,
			default: `[
				{
					id: 'cost',
					label: 'Cost',
					title: 'Average cost per task',
					format: 'cost',
				},
				{
					id: 'tokens',
					label: 'Tokens',
					title: 'Average tokens per task',
					format: 'compact',
				},
				{
					id: 'steps',
					label: 'Steps',
					title: 'Average steps per task',
					format: 'number',
				},
			]`,
			description: `The measures x can show: [{ id, label, title, format }]. id names the point field, label the switch choice, title the x axis, and format how it prints (number, compact, cost or percent). The defaults are Cost (Average cost per task, cost), Tokens (Average tokens per task, compact) and Steps (Average steps per task, number).`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The point field this measure reads, and the metric key. A row with no id is dropped.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The switch choice. Empty uses the id.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `The x axis title. Empty uses the label, then the id.`,
				},
				{
					name: `format`,
					type: `string`,
					optional: true,
					description: `How the measure prints: number, compact, cost, or percent.`,
				},
			],
		},
		{
			name: `metric`,
			type: `string`,
			default: `'cost'`,
			description: `The measure on x, a metric id. The switch writes it; an unknown id shows the first measure.`,
		},
		{
			name: `benchmark`,
			type: `string`,
			default: `''`,
			description: `The benchmark's name: the y axis title, and the score's name in the tips. Empty names the score Score.`,
			sample: `CodeBench score`,
		},
		{
			name: `scoreFormat`,
			type: `string`,
			default: `'percent'`,
			description: `How the score prints, and the y axis format. percent reads a value in percent points (52.1 reads 52.1%). number is grouped. compact shortens large counts. cost is a currency amount. Empty keeps the axis tick format and prints the tip as a grouped number. Any other word is number.`,
			values: [
				``,
				`number`,
				`compact`,
				`cost`,
				`percent`,
			],
		},
		{
			name: `showMetrics`,
			type: `boolean`,
			default: `true`,
			description: `The measure switch under the plot. It hides with fewer than two measures.`,
		},
		{
			name: `metricsLabel`,
			type: `string`,
			default: `'Measure'`,
			description: `The switch's accessible name.`,
		},
		{
			name: `reverseX`,
			type: `boolean`,
			default: `true`,
			description: `The x axis runs from the largest measure at the left to the smallest at the right, so cheaper and leaner read better, up and to the right. false runs it the usual way.`,
		},
		{
			name: `connect`,
			type: `boolean`,
			default: `true`,
			description: `Each model's efforts are joined by a line. false leaves the points alone.`,
		},
		{
			name: `currency`,
			type: `string`,
			default: `''`,
			description: `ISO 4217 code for a measure in cost. Empty is USD.`,
			values: [
				`USD`,
				`EUR`,
				`GBP`,
				`JPY`,
			],
		},
		{
			name: `legendPosition`,
			type: `string`,
			default: `'top'`,
			description: `Where the model chips sit. On top the chart reads chips, plot, switch. A press on a chip lights that model and steps the others back; more presses add models, and Clear empties the selection. A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `A heading over the plot, and the plot's accessible name. Empty names the plot by the benchmark and the measure.`,
		},
		{
			name: `crosshair`,
			type: `string`,
			default: `'both'`,
			description: `Hover draws guide lines to the nearest effort point with its tip; a press anywhere in the plot selects that point. none draws no guides. Any other word draws both. The guides glide from one key to the next, and the layer fades in and out.`,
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
			description: `The selected point's key, modelId:index, '' when none. A press toggles it; the model's line stays lit while the others step back.`,
			values: [
				``,
				`nova-3:0`,
				`nova-3:1`,
				`nova-3:2`,
				`atlas-5:0`,
				`atlas-5:1`,
				`atlas-5:2`,
				`swift-2:0`,
				`swift-2:1`,
				`swift-2:2`,
			],
		},
		{
			name: `legendSelection`,
			type: `Array<string>`,
			default: `[]`,
			description: `The model ids the legend holds, [] for none. A chip press writes it; setting it lights models from outside.`,
			sample: [`nova-3`, `swift-2`],
		},
		{
			name: `series`,
			type: `Array<object>`,
			default: `[]`,
			derived: true,
			description: `One series per model, written from models and the metric. A page does not bind it.`,
		},
		{
			name: `xLabel`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The metric's title, written from the active measure: its title, else its label, else its id. Empty when there is no measure. A page does not bind it.`,
		},
		{
			name: `yLabel`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The benchmark name, written from benchmark. A page does not bind it.`,
		},
		{
			name: `xFormat`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The metric's format, written from the active measure. Empty when that measure names none. A page does not bind it.`,
		},
		{
			name: `yFormat`,
			type: `string`,
			default: `''`,
			derived: true,
			description: `The score format, written from scoreFormat. A page does not bind it.`,
		},
		{
			name: `points`,
			type: `Array<object>`,
			default: `[]`,
			derived: true,
			description: `The chart never draws a flat points list, because it writes series from models, and normalizeScatterSeries ignores points while series has rows.`,
		},
		{
			name: `metricItems`,
			type: `Array<object>`,
			default: `[]`,
			derived: true,
			description: `Written by the component: the switch choices. A page does not bind it. The component also writes the scatter's series, xLabel, yLabel, xFormat and yFormat from the models and the measure.`,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The metric id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words on the switch. Empty uses the id.`,
				},
			],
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
			name: `--chart-halo`,
			default: `var(--background-body)`,
			description: `The surface the chart sits on: the halo behind a model's name and the mix of a faint effort mark. A chart on a panel sets it to the panel colour.`,
		},
		{
			name: `--chart-shell-gap`,
			default: `var(--space-4)`,
			description: `Room between the chips, the plot and the switch.`,
		},
	],
	events: [
		{
			name: `ai-benchmark-chart:select`,
			data: {
				id: `string (the effort point's id, else modelId:index)`,
				item: `object (the effort point as given)`,
				seriesId: `string (the model id)`,
				series: `string (the model label)`,
				label: `string`,
				x: `number (the measure)`,
				y: `number (the score)`,
				index: `number (the effort's position)`,
				mark: `'point'`,
				selected: `boolean`,
			},
		},
		{
			name: `ai-benchmark-chart:metric`,
			data: {
				metric: `string (the measure the switch picked)`,
			},
		},
	],
	sections: [
		{
			title: `Reading it`,
			body: `Up is a higher score and right is a smaller measure, so the best trade sits at the top right. Each model's line climbs through its efforts from low to high; how steeply it climbs is what the next effort buys. The default effort is the larger, named point.`,
		},
		{
			title: `Measures`,
			body: `The switch under the plot picks the measure on x, by default cost, tokens and steps per task. Every point eases along x to its place in the new measure, starting from where it was drawn, while the score stays put; the ticks and the axis title follow at once. metrics replaces the measures: any field the effort points carry can be one.`,
		},
		{
			title: `Built on the scatter chart`,
			body: `ui-ai-benchmark-chart is a ui-scatter-chart with connect and reverseX on and the legend on top. The crosshair, the tips, a press to select a point and the legend's chips that light a model all come from it, as do its sheets.`,
		},
		{
			title: `Accessibility`,
			body: `The plot is an image named by label, or by the benchmark and the measure. Every effort point's tip names the model, the effort, the score and the measure. The switch is a labelled group of choices, and the legend chips are toggle buttons in a toolbar.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.`,
		},
	],
	related: [
		`ui-scatter-chart`,
		`ui-toggle-group`,
		`ui-legend`,
		`ui-ai-model-select`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e8b664b6fc280ea68a0c8496fd0d330c849f79a5f038346677080dfc1a3193b1`,
			'index.js': `b5081aa1825a7741ae320d9a8de91506589c4ab772bd9d2709fab10114ac5456`,
			'manifest.js': `29c55858401b1e0ac77625ce306bed434fef167f08006214a57f65d3ddc0ac45`,
		},
	},
};
export default manifest;
