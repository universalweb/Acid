<i0-component-readme name="ai-benchmark-chart" tag="ui-ai-benchmark-chart" version="1.1.3">

# ai-benchmark-chart — `ui-ai-benchmark-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-benchmark-chart` |
| **Class** | `UIAiBenchmarkChart` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-ai-benchmark-chart — AI models compared on a benchmark: each model a line through its effort levels, score against cost. Score runs up and cost, tokens or steps across, the default effort is named beside its point, and a switch moves every point to another measure.

## Installation / Usage

### Models on a benchmark

```html
<ui-ai-benchmark-chart .state.models=${this.state.models}
  .state.benchmark=${'CodeBench score'}></ui-ai-benchmark-chart>
```

```js
static state = {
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
};
```

## Examples

### Following the measure and the selection

```html
<ui-ai-benchmark-chart .state.models=${this.state.models} .state.metric=${this.state.metric}
  .state.benchmark=${'CodeBench score'}
  @ai-benchmark-chart:metric=${this.handleMetric}
  @ai-benchmark-chart:select=${this.handleSelect}></ui-ai-benchmark-chart>
<ui-text .state.variant=${'caption'}>${this.state.picked}</ui-text>
```

```js
// ai-benchmark-chart:metric detail.data is metric.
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
  this.state.picked = data.selected ? `${data.series} at ${data.item.effort} effort` : '';
}
```

### Your own measures

```html
<ui-ai-benchmark-chart .state.models=${this.state.models} .state.metrics=${this.state.measures}
  .state.metric=${'latency'} .state.benchmark=${'Answer accuracy'}></ui-ai-benchmark-chart>
```

```js
static state = {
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
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `models` | Array<object> | `[]` | [{ id, label, color?, effort?, points: [{ effort, label?, score, cost, tokens, steps, … }] }]. Each model is a line through its effort points in the order given, low to high. effort names its default effort (else its last point): that point is larger and named beside it, the others are faint. A point carries the score and one field per measure, named by the measure's id.<br>`id?` string — The line's id. Empty uses the label, then the row's place.<br>`label?` string — The line's name. Empty uses the id, then Model and the place.<br>`color?` string — The line colour. Empty uses the series palette.<br>`effort?` string — The default effort. That point is larger and named beside it. Empty uses the last point.<br>`points?` array — The efforts, low to high. Each point has effort, an optional label, score, and one number for each measure, under that measure's id. |
| `metrics` | Array<object> | `[ 				{ 					id: 'cost', 					label: 'Cost', 					title: 'Average cost per task', 					format: 'cost', 				}, 				{ 					id: 'tokens', 					label: 'Tokens', 					title: 'Average tokens per task', 					format: 'compact', 				}, 				{ 					id: 'steps', 					label: 'Steps', 					title: 'Average steps per task', 					format: 'number', 				}, 			]` | The measures x can show: [{ id, label, title, format }]. id names the point field, label the switch choice, title the x axis, and format how it prints (number, compact, cost or percent). The defaults are Cost (Average cost per task, cost), Tokens (Average tokens per task, compact) and Steps (Average steps per task, number).<br>`id` string — The point field this measure reads, and the metric key. A row with no id is dropped.<br>`label?` string — The switch choice. Empty uses the id.<br>`title?` string — The x axis title. Empty uses the label, then the id.<br>`format?` string — How the measure prints: number, compact, cost, or percent. |
| `metric` | string | `'cost'` | The measure on x, a metric id. The switch writes it; an unknown id shows the first measure. |
| `benchmark` | string | `''` | The benchmark's name: the y axis title, and the score's name in the tips. Empty names the score Score. |
| `scoreFormat` | string | `'percent'` | How the score prints, and the y axis format. percent reads a value in percent points (52.1 reads 52.1%). number is grouped. compact shortens large counts. cost is a currency amount. Empty keeps the axis tick format and prints the tip as a grouped number. Any other word is number.<br>Values: `''`, `'number'`, `'compact'`, `'cost'`, `'percent'` |
| `showMetrics` | boolean | `true` | The measure switch under the plot. It hides with fewer than two measures. |
| `metricsLabel` | string | `'Measure'` | The switch's accessible name. |
| `reverseX` | boolean | `true` | The x axis runs from the largest measure at the left to the smallest at the right, so cheaper and leaner read better, up and to the right. false runs it the usual way. |
| `connect` | boolean | `true` | Each model's efforts are joined by a line. false leaves the points alone. |
| `currency` | string | `''` | ISO 4217 code for a measure in cost. Empty is USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `legendPosition` | string | `'top'` | Where the model chips sit. On top the chart reads chips, plot, switch. A press on a chip lights that model and steps the others back; more presses add models, and Clear empties the selection. A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `label` | string | `''` | A heading over the plot, and the plot's accessible name. Empty names the plot by the benchmark and the measure. |
| `crosshair` | string | `'both'` | Hover draws guide lines to the nearest effort point with its tip; a press anywhere in the plot selects that point. none draws no guides. Any other word draws both. The guides glide from one key to the next, and the layer fades in and out.<br>Values: `'both'`, `'x'`, `'y'`, `'none'` |
| `selectedId` | string | `''` | The selected point's key, modelId:index, '' when none. A press toggles it; the model's line stays lit while the others step back.<br>Values: `''`, `'nova-3:0'`, `'nova-3:1'`, `'nova-3:2'`, `'atlas-5:0'`, `'atlas-5:1'`, `'atlas-5:2'`, `'swift-2:0'`, `'swift-2:1'`, `'swift-2:2'` |
| `legendSelection` | Array<string> | `[]` | The model ids the legend holds, [] for none. A chip press writes it; setting it lights models from outside. |
| `series` | Array<object> | `[]` | One series per model, written from models and the metric. A page does not bind it. |
| `xLabel` | string | `''` | The metric's title, written from the active measure: its title, else its label, else its id. Empty when there is no measure. A page does not bind it. |
| `yLabel` | string | `''` | The benchmark name, written from benchmark. A page does not bind it. |
| `xFormat` | string | `''` | The metric's format, written from the active measure. Empty when that measure names none. A page does not bind it. |
| `yFormat` | string | `''` | The score format, written from scoreFormat. A page does not bind it. |
| `points` | Array<object> | `[]` | The chart never draws a flat points list, because it writes series from models, and normalizeScatterSeries ignores points while series has rows. |
| `metricItems` | Array<object> | `[]` | Written by the component: the switch choices. A page does not bind it. The component also writes the scatter's series, xLabel, yLabel, xFormat and yFormat from the models and the measure.<br>`value` string — The metric id.<br>`label` string — The words on the switch. Empty uses the id. |

## Slots

| Name | Description |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |

## Events

| Name | Data |
| --- | --- |
| `ai-benchmark-chart:select` | `id: string (the effort point's id, else modelId:index), item: object (the effort point as given), seriesId: string (the model id), series: string (the model label), label: string, x: number (the measure), y: number (the score), index: number (the effort's position), mark: 'point', selected: boolean` |
| `ai-benchmark-chart:metric` | `metric: string (the measure the switch picked)` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-halo` | `var(--background-body)` | The surface the chart sits on: the halo behind a model's name and the mix of a faint effort mark. A chart on a panel sets it to the panel colour. |
| `--chart-shell-gap` | `var(--space-4)` | Room between the chips, the plot and the switch. |

## Reading it

Up is a higher score and right is a smaller measure, so the best trade sits at the top right. Each model's line climbs through its efforts from low to high; how steeply it climbs is what the next effort buys. The default effort is the larger, named point.

## Measures

The switch under the plot picks the measure on x, by default cost, tokens and steps per task. Every point eases along x to its place in the new measure, starting from where it was drawn, while the score stays put; the ticks and the axis title follow at once. metrics replaces the measures: any field the effort points carry can be one.

## Built on the scatter chart

ui-ai-benchmark-chart is a ui-scatter-chart with connect and reverseX on and the legend on top. The crosshair, the tips, a press to select a point and the legend's chips that light a model all come from it, as do its sheets.

## Accessibility

The plot is an image named by label, or by the benchmark and the measure. Every effort point's tip names the model, the effort, the score and the measure. The switch is a labelled group of choices, and the legend chips are toggle buttons in a toolbar.

## Keyboard

The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.

## Related

- `ui-scatter-chart`
- `ui-toggle-group`
- `ui-legend`
- `ui-ai-model-select`

</i0-component-readme>
