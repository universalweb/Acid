# ui-ai-benchmark-chart

| Meta | Value |
| --- | --- |
| **Tag** | `ui-ai-benchmark-chart` |
| **Class** | `UIAiBenchmarkChart` |
| **Version** | 1.0.0 |
| **Category** | ai > models |
| **Tags** | benchmark, llm, model, frontier, effort, cost, tokens, scatter, chart, compare |
| **Composes** | `ui-scatter-chart`, `ui-toggle-group` |
| **Related** | `ui-scatter-chart`, `ui-toggle-group`, `ui-legend`, `ui-ai-model-select` |
| **Files** | `index.js`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-20 |

ui-ai-benchmark-chart — models on a benchmark: each model a line through its effort levels, score up and cost, tokens or steps across, the default effort named beside its point; a switch moves every point to another measure.

## Anatomy

```text
[● Nova 3] [● Atlas 5] [● Swift 2] [Clear]                  legend chips (top)
55% CodeBench score
 │                    ●──○──○ Nova 3                       named point: the default effort
 │          ○──●─────○  Atlas 5                            faint points: the other efforts
 │   ○──○──● Swift 2                                       a line joins low → high effort
 └──────────────────────────────────────────────
   $15        $10         $5          $0                   reverseX: cheaper reads right
            Average cost per task
          ( Cost | Tokens | Steps )                        renderControls: the measure switch
```

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `models` | `[]` | [{ id, label, color?, effort?, points: [{ effort, label?, score, cost, tokens, steps, … }] }]. Each model is a line through its effort points in the order given, low to high. effort names its default effort (else its last point): that point is larger and named beside it, the others are faint. A point carries the score and one field per measure, named by the measure's id. |
| `metrics` | `cost, tokens, steps` | The measures x can show: [{ id, label, title, format }]. id names the point field, label the switch choice, title the x axis, and format how it prints (number, compact, cost or percent). The defaults are Cost (Average cost per task, cost), Tokens (Average tokens per task, compact) and Steps (Average steps per task, number). |
| `metric` | `'cost'` | The measure on x, a metric id. The switch writes it; an unknown id shows the first measure. |
| `benchmark` | `''` | The benchmark's name: the y axis title, and the score's name in the tips. Empty names the score Score. |
| `scoreFormat` | `'percent'` | How the score prints: percent reads a value in percent points (52.1 reads 52.1%); number, compact or cost otherwise. |
| `showMetrics` | `true` | The measure switch under the plot. It hides with fewer than two measures. |
| `metricsLabel` | `'Measure'` | The switch's accessible name. |
| `reverseX` | `true` | The x axis runs from the largest measure at the left to the smallest at the right, so cheaper and leaner read better, up and to the right. false runs it the usual way. |
| `connect` | `true` | Each model's efforts are joined by a line. false leaves the points alone. |
| `currency` | `''` | ISO 4217 code for a measure in cost. Empty is USD. |
| `legendPosition` | `'top'` | Where the model chips sit: top, bottom, left or right. On top the chart reads chips, plot, switch. A press on a chip lights that model and steps the others back; more presses add models, and Clear empties the selection. |
| `label` | `''` | A heading over the plot, and the plot's accessible name. Empty names the plot by the benchmark and the measure. |
| `crosshair` | `'both'` | both, x, y or none. Hover draws guide lines to the nearest effort point with its tip; a press anywhere in the plot selects that point. |
| `selectedId` | `''` | The selected point's key, modelId:index, '' when none. A press toggles it; the model's line stays lit while the others step back. |
| `legendSelection` | `[]` | The model ids the legend holds, [] for none. A chip press writes it; setting it lights models from outside. |
| `metricItems` | `[]` | Written by the component: the switch choices. A page does not bind it. The component also writes the scatter's series, xLabel, yLabel, xFormat and yFormat from the models and the measure. |

## Events

| Event | `detail.data` |
| --- | --- |
| `ai-benchmark-chart:select` | `id` string (the effort point's id, else modelId:index); `item` object (the effort point as given); `seriesId` string (the model id); `series` string (the model label); `label` string; `x` number (the measure); `y` number (the score); `index` number (the effort's position); `mark` 'point'; `selected` boolean |
| `ai-benchmark-chart:metric` | `metric` string (the measure the switch picked) |

## Slots

| Slot | Takes |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |

## CSS variables

| Variable | Default | What it does |
| --- | --- | --- |
| `--chart-halo` | `var(--background-body)` | The surface the chart sits on: the halo behind a model's name and the mix of a faint effort mark. A chart on a panel sets it to the panel colour. |
| `--chart-shell-gap` | `var(--space-4)` | Room between the chips, the plot and the switch. |

## Behaviour

### Reading it

Up is a higher score and right is a smaller measure, so the best trade sits at the top right. Each model's line climbs through its efforts from low to high; how steeply it climbs is what the next effort buys. The default effort is the larger, named point.

### Measures

The switch under the plot picks the measure on x, by default cost, tokens and steps per task. Every point eases along x to its place in the new measure, starting from where it was drawn, while the score stays put; the ticks and the axis title follow at once. metrics replaces the measures: any field the effort points carry can be one.

### Built on the scatter chart

ui-ai-benchmark-chart is a ui-scatter-chart with connect and reverseX on and the legend on top. The crosshair, the tips, a press to select a point and the legend's chips that light a model all come from it, as do its sheets.

### Accessibility

The plot is an image named by label, or by the benchmark and the measure. Every effort point's tip names the model, the effort, the score and the measure. The switch is a labelled group of choices, and the legend chips are toggle buttons in a toolbar.

## Examples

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

## Related

ui-scatter-chart · ui-toggle-group · ui-legend · ui-ai-model-select
