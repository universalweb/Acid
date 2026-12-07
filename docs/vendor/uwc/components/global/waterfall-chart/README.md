<i0-component-readme name="waterfall-chart" tag="ui-waterfall-chart" version="1.3.4">

# waterfall-chart — `ui-waterfall-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-waterfall-chart` |
| **Class** | `UIWaterfallChart` |
| **Version** | 1.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Waterfall: a running total built step by step. Increases and decreases float from the running level, total bars stand on zero, with signed labels, dashed connectors and a kind legend. Hover shows X and Y guide lines snapped to the nearest step, with its tooltip; a click anywhere in the plot selects that step.

## Installation / Usage

### Basic

```html
  <ui-waterfall-chart .state.items=${[
    { label: 'Revenue', value: 420, total: true },
    { label: 'COGS', value: -180 },
    { label: 'Gross', total: true },
    { label: 'Opex', value: -95 },
    { label: 'Net', total: true },
  ]}></ui-waterfall-chart>
```

```js
  import { UIWaterfallChart } from './index.js';
  const host = new UIWaterfallChart({ items });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | [{ id?, label, value?, total? }] — total: true draws the running total; a total that carries a value resets it (an opening balance). |
| `showValues` | boolean | `true` | Signed change on each step, the level on each total. |
| `showConnectors` | boolean | `true` | Dashed level lines between bars. |
| `increaseLabel` | string | `'Increase'` | Legend label for rises. |
| `decreaseLabel` | string | `'Decrease'` | Legend label for falls. |
| `totalLabel` | string | `'Total'` | Legend label for totals. |
| `crosshair` | string | `'both'` | Hover shows the guides snapped to the nearest step, with its tooltip. A click selects that step. none leaves each bar to its own tooltip and click. Any other word draws both. The guides glide from one step to the next.<br>Values: `'both'`, `'x'`, `'y'`, `'none'` |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'rev'`, `'cogs'`, `'ops'`, `'net'` |
| `legendSelect` | boolean | `true` | Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside. |
| `showTip` | boolean | `true` | A tooltip on the step under the pointer. |
| `showLegend` | boolean | `true` | The colour key for rises, falls and totals. It stays hidden until there are two legend rows. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `showGrid` | boolean | `true` | Grid lines in the plot. false hides them. |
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
| `waterfall-chart:select` | `id: string, item: object, label: string, value: number, total: number, step: 'up'|'down'|'total', index: number, mark: 'bar', selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-total` | `text-muted mixed into the panel` | Total bar fill. |

## One-svg family

One-svg family with `ui-bullet-chart`, `ui-funnel-chart`, `ui-mekko-chart`.

## Keyboard

The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.

## Related

- `ui-bar-chart`

</i0-component-readme>
