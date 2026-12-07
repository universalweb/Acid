<i0-component-readme name="combo-chart" tag="ui-combo-chart" version="1.4.2">

# combo-chart — `ui-combo-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-combo-chart` |
| **Class** | `UIComboChart` |
| **Version** | 1.4.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Columns and lines in one chart, on one shared value axis. Both come from one series source, and series[].kind picks the layer. A ui-bar-chart and a ui-line-chart overlay in one plot with a shared domain and inset, under one legend, so it reads as one chart. Hover shows X and Y guide lines snapped to the nearest bar or line point, with its tooltip; a click anywhere in the plot selects that mark. The guides glide from one key to the next, and the layer fades in and out. A column-only chart draws the guides on the bars. With a line, the line layer draws them and snaps to the bars as well.

## Installation / Usage

### Basic

```html
  <ui-combo-chart .state.categories=${['Jan', 'Feb', 'Mar']}
    .state.series=${[
      { label: 'Online', kind: 'column', values: [40, 52, 61] },
      { label: 'In-store', kind: 'column', values: [30, 28, 35] },
      { label: 'Forecast', kind: 'line', values: [75, 82, 90] },
    ]}
    .state.stacked=${true} .state.curve=${'smooth'}></ui-combo-chart>
```

```js
  import { UIComboChart } from './index.js';
  const host = new UIComboChart({ categories, series, stacked: true });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `categories` | array | `[]` | Category labels; every series is padded or cut to this length. |
| `series` | array | `[]` | [{ id?, label, kind: 'column' \| 'line', values, color?, stack? }] — one source for both layers. Any kind other than line is a column. |
| `stacked` | boolean | `false` | Stack the column series; series[].stack keys make grouped stacks. |
| `stackMode` | string | `'value'` | percent rescales each stack to a 0–100 share. Any other word keeps the values.<br>Values: `'value'`, `'percent'` |
| `showValues` | boolean | `false` | Value labels on the columns. |
| `curve` | string | `'linear'` | smooth is a monotone cubic that never overshoots. step holds each value until the next. Any other word is linear. The line series uses this.<br>Values: `'linear'`, `'smooth'`, `'step'` |
| `pointMarker` | string | `'always'` | hover draws a ring under the pointer. always draws a dot on every line point. never leaves the hit target only. Any other word is hover.<br>Values: `'hover'`, `'always'`, `'never'` |
| `yMin` | number | `null` | Override the domain floor (zero stays on the axis). Null, and any value that is not a finite number, leaves that end to the data. |
| `yMax` | number | `null` | Override the domain ceiling. Null, and any value that is not a finite number, leaves that end to the data. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `crosshair` | string | `'both'` | Hover shows the guides snapped to the nearest bar or line point, with its tooltip. A click selects that mark. none hands the pointer back to the marks. Any other word draws both. The guides glide from one mark to the next.<br>Values: `'both'`, `'x'`, `'y'`, `'none'` |
| `selectedId` | string | `''` | 'column:<bar key>' or 'line:<line key>', '' when none. One selection spans both layers; the layer without it steps back.<br>Values: `''`, `'column:reads:g-0'`, `'column:reads:g-1'`, `'column:reads:g-2'`, `'column:reads:g-3'`, `'column:reads:g-4'`, `'column:cache:g-0'`, `'column:cache:g-1'`, `'column:cache:g-2'`, `'column:cache:g-3'`, `'column:cache:g-4'`, `'line:writes:0'`, `'line:writes:1'`, `'line:writes:2'`, `'line:writes:3'`, `'line:writes:4'` |
| `legendSelect` | boolean | `true` | Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside. |
| `showLegend` | boolean | `true` | The colour key. It stays hidden until there are two legend rows. |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `showGrid` | boolean | `true` | Grid lines in the plot. false hides them. |
| `showYAxis` | boolean | `true` | The value axis. false hides it. |
| `showXTicks` | boolean | `true` | Category tick labels. false hides them. |
| `showYTicks` | boolean | `true` | Value tick labels. false hides them. |
| `xLabel` | string | `''` | Title of the category axis. Empty hides it. |
| `yLabel` | string | `''` | Title of the value axis. Empty hides it. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Slots

| Name | Description |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |

## Events

| Name | Data |
| --- | --- |
| `combo-chart:select` | `id: string (seriesId:index), item: object|null (the caller's series), label: string, value: number, seriesId: string, series: string, index: number, mark: 'bar'|'point', layer: 'column'|'line', selected: boolean` |

## One axis by design

A dual-axis chart invents a relationship between two scales. Series that share a unit share the axis; series in different units belong in two charts or indexed to a common base.

## Selection

One `selectedId` (`column:…` | `line:…`) dims the other layer through `:host([data-dimmed])`.

## Keyboard

The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off. The combo is the one stop, and its layers leave the keyboard off. It walks each series by category, columns included, on the lines when the chart has line series and on the columns otherwise.

## Related

- `ui-bar-chart`
- `ui-line-chart`

</i0-component-readme>
