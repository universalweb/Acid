<i0-component-readme name="scatter-chart" tag="ui-scatter-chart" version="1.5.3">

# scatter-chart — `ui-scatter-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-scatter-chart` |
| **Class** | `UIScatterChart` |
| **Version** | 1.5.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Scatter chart: x/y points or series; an optional point size maps to area (bubbles, see ui-bubble-chart), with labels inside marks that fit them, at 11px. connect joins each series' points with a line, reverseX runs the x axis right to left, and xFormat/yFormat print costs, percents and compact numbers. A point can name itself beside its mark, step back as a faint mark, or carry its own tip. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.

## Installation / Usage

### Basic

```html
<ui-scatter-chart .state.points=${this.state.points}
  .state.xLabel=${'Hours of practice'} .state.yLabel=${'Score'}></ui-scatter-chart>
```

```js
static state = {
  points: [
    { x: 1, y: 52 },
    { x: 3, y: 61 },
    { x: 5, y: 74 },
    { x: 8, y: 88 },
  ],
};
```

## Examples

### Connected series on a cost axis

```html
<ui-scatter-chart .state.series=${this.state.models} .state.connect=${true}
  .state.reverseX=${true} .state.xFormat=${'cost'} .state.yFormat=${'percent'}
  .state.xLabel=${'Cost per task'} .state.yLabel=${'Score'}></ui-scatter-chart>
```

```js
static state = {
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
};
```

### Selecting a point

```html
<ui-scatter-chart .state.points=${this.state.points}
  @scatter-chart:select=${this.handleSelect}></ui-scatter-chart>
```

```js
// scatter-chart:select detail.data is id, item, seriesId, series, label, x, y, size, index, mark and selected.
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
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `points` | Array<object> | `[]` | [{ id?, x, y, size?, r?, label?, color?, tip?, callout?, faint? }] — one series. tip is the point's own tooltip text; callout draws its label beside the mark in its colour; faint draws a lighter mark.<br>`id?` string — Point id. Empty keeps the series id and the place.<br>`x` number — Horizontal value.<br>`y` number — Vertical value.<br>`size?` number — Bubble area. Empty keeps the point radius.<br>`r?` number — Radius in viewBox units. It wins over size.<br>`label?` string — Point name. Empty keeps the series name.<br>`color?` string — Mark color. Empty keeps the series color.<br>`tip?` string — Tooltip. Empty names the point and both values.<br>`callout?` boolean — Draw the label beside the mark.<br>`faint?` boolean — Draw a lighter step of its colour, mixed toward --chart-halo, for a series' minor points. |
| `series` | Array<object> | `[]` | [{ id?, label, color?, points }] — several series, each point as in points.<br>`id?` string — Series id. Empty keeps the label, then the place.<br>`label?` string — Series name. Empty keeps the id.<br>`color?` string — Series color.<br>`points` array — Points. Each one matches the points row. |
| `connect` | boolean | `false` | Join each series' points with a line, in the order they are given. The line steps back with its series when the legend leaves it out, and the line of the selected point's series stays lit. |
| `reverseX` | boolean | `false` | The x axis runs from its largest value at the left to its smallest at the right, for a measure where less is better: cost, time, tokens. The room for an edge label swaps sides with the axis. |
| `xFormat` | string | `''` | How the x ticks and tips print. Empty keeps the tick format (1.2k). cost drops the zeros of a whole amount. percent reads a value already in percent points. Any other word is number.<br>Values: `''`, `'number'`, `'compact'`, `'cost'`, `'percent'` |
| `yFormat` | string | `''` | How the y ticks and tips print, as xFormat. Empty keeps the tick format. Any other word is number.<br>Values: `''`, `'number'`, `'compact'`, `'cost'`, `'percent'` |
| `currency` | string | `''` | ISO 4217 code for an axis in cost. Empty is USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `pointRadius` | number | `4` | Radius of an unsized point. |
| `minBubbleRadius` | number | `4` | Smallest sized radius. |
| `maxBubbleRadius` | number | `22` | Radius of the largest size. |
| `sizeLabel` | string | `'size'` | Names the size measure in tooltips. |
| `showLabels` | boolean | `false` | Point labels inside marks that fit them, at 11px. |
| `crosshair` | string | `'both'` | Hover shows the guides snapped to the nearest point, with its tooltip. A click selects that point. none draws no guides. Any other word draws both. The guides glide from one point to the next.<br>Values: `'both'`, `'x'`, `'y'`, `'none'` |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'s0:0'`, `'s0:1'`, `'s0:2'`, `'s0:3'`, `'s0:4'`, `'s0:5'` |
| `legendSelect` | boolean | `true` | Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside. |
| `lineLayers` | Array<object> | `[]` | Written by the component when connect is on: one series line per row. A page does not bind it.<br>`id` string — Series id.<br>`d` string — Stroke path.<br>`areaD` string — Area path. Empty draws none.<br>`showArea` boolean — Draw the area.<br>`stacked` boolean — The area is stacked.<br>`selected` boolean — The line owns the selection.<br>`legendMuted` boolean — The legend has dimmed this series.<br>`tip` string — Tooltip on the stroke.<br>`viewBox` string — SVG view box.<br>`variant` string — line.<br>`style` string — Series color as a custom property. |
| `showTip` | boolean | `true` | A tooltip on the point under the pointer. |
| `showLegend` | boolean | `true` | The colour key. It stays hidden until there are two legend rows. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `tone` | string | `'accent'` | Tone on the chart shell. Any other word, including none, leaves the shell without a named tone.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `showGrid` | boolean | `true` | Grid lines in the plot. false hides them. |
| `showXAxis` | boolean | `true` | The value axis along x. false hides it. |
| `showYAxis` | boolean | `true` | The value axis along y. false hides it. |
| `showXTicks` | boolean | `true` | Tick labels on x. false hides them. |
| `showYTicks` | boolean | `true` | Tick labels on y. false hides them. |
| `xLabel` | string | `''` | Title of the x axis. Empty hides it. |
| `yLabel` | string | `''` | Title of the y axis. Empty hides it. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Slots

| Name | Description |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |

## Events

| Name | Data |
| --- | --- |
| `scatter-chart:select` | `id: string (the point's id, else seriesId:index), item: object, seriesId: string, series: string, label: string, x: number, y: number, size: number|null, index: number, mark: 'point', selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-stack-aspect-ratio` | `the view box aspect` | Aspect ratio of the plot box. Unset, the box takes the view box aspect (its height follows its width between 200 and 340px), so nothing letterboxes. |
| `--chart-stack-min-block-size` | `11rem` | Minimum block size of the plot box. |
| `--chart-grid-color` | `text-main at 8%` | Grid line ink. |
| `--chart-axis-color` | `text-main at 24%` | Ink of the value baseline (the zero line). |
| `--chart-shell-gap` | `var(--space-4)` | Room between the plot and its legend. |
| `--chart-halo` | `var(--background-body)` | The surface the chart sits on: the halo behind a callout and the mix of a faint mark. A chart on a panel sets it to the panel colour. |

## Sizes

A point's size maps to its area: the radius is maxBubbleRadius times the square root of its size over the largest, floored at minBubbleRadius. An explicit r wins, and a point with neither takes pointRadius.

## Lines

connect draws each series as a line through its points in the order they are given, under the marks, so a series can trace one thing changing step by step: a model at rising effort, a city over the years. The line eases with the marks when the data changes, steps back when the legend leaves its series out, and stays lit with the selected point's series.

## Axes

reverseX puts the largest x at the left, so a measure where less is better reads better to the right, and the room for an edge label swaps sides with the axis. xFormat and yFormat print the ticks and the tips in one of the house formats (formatMeasure in core/format/number.js; docs/library/format/number.md): number, compact, cost in currency, or percent for a value already in percent points. An empty string keeps formatTick. Never a chart-local Intl.NumberFormat.

## Callouts and faint marks

A point with callout names itself beside its mark in its own colour, over a halo of --chart-halo, and moves to the left of the mark where the name would pass the plot's right edge. A faint point is a lighter step of its colour, mixed toward --chart-halo, for the minor points of a series. A point's tip replaces the tooltip the chart writes.

## Motion

New points or series ease every mark from where it is drawn to where it belongs. When the new data moves the axes (a wider range, another measure), the drawn marks are carried into the new axes first, so none jumps; the ticks move at once. Marks match by series id and point position; a point with no match appears in place. animate false or reduced motion paints at once.

## Controls

A subclass places controls of its own under the plot, outside the plot's image role, by returning an element with the chart-controls class from renderControls(). With the legend on top the chart reads legend, plot, controls.

## Keyboard

The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.

## Related

- `ui-bubble-chart`
- `ui-line-chart`
- `ui-ai-benchmark-chart`

</i0-component-readme>
