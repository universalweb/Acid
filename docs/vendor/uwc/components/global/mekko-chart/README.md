<i0-component-readme name="mekko-chart" tag="ui-mekko-chart" version="1.2.3">

# mekko-chart — `ui-mekko-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-mekko-chart` |
| **Class** | `UIMekkoChart` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Mekko (Marimekko): column widths are each category's share of the total and segments stack to 100% within each column — a two-way part-of-a-whole.

## Installation / Usage

### Basic

```html
  <ui-mekko-chart .state.categories=${['Enterprise', 'SMB']}
    .state.series=${[
      { label: 'Northwind', values: [42, 9] },
      { label: 'Contoso', values: [25, 14] },
    ]}></ui-mekko-chart>
```

```js
  import { UIMekkoChart } from './index.js';
  const host = new UIMekkoChart({ categories, series });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `categories` | array | `[]` | One column per category. |
| `series` | array | `[]` | [{ id?, label, values, color? }] — one value per category. |
| `showValues` | boolean | `true` | Share labels inside segments that fit them. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'reads:0'`, `'reads:1'`, `'reads:2'`, `'reads:3'`, `'reads:4'`, `'writes:0'`, `'writes:1'`, `'writes:2'`, `'writes:3'`, `'writes:4'` |
| `legendSelect` | boolean | `true` | Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside. |
| `showTip` | boolean | `true` | A tooltip on the segment under the pointer. |
| `showLegend` | boolean | `true` | The colour key. It stays hidden until there are two legend rows. |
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
| `mekko-chart:select` | `id: string (seriesId:column), item: object|null (the series), label: string, value: number, pct: number, seriesId: string, series: string, index: number, mark: 'segment', selected: boolean` |

## One-svg family

One-svg family with `ui-bullet-chart`, `ui-waterfall-chart`, `ui-funnel-chart`.

## Keyboard

The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.

## Related

- `ui-bar-chart`
- `ui-treemap`

</i0-component-readme>
