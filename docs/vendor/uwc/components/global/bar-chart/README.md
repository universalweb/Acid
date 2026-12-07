<i0-component-readme name="bar-chart" tag="ui-bar-chart" version="1.3.3">

# bar-chart — `ui-bar-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-bar-chart` |
| **Class** | `UIBarChart` |
| **Version** | 1.3.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A bar chart, vertical or horizontal: grouped, stacked or 100% stacked bars with value labels. Bars come from items or series, can also form grouped stacks (series[].stack), and leave a surface gap between stacked segments.

## Installation / Usage

### Basic

```html
  <ui-bar-chart .state.categories=${['Q1', 'Q2']}
    .state.series=${[{ label: 'Direct', values: [34, 20] }, { label: 'Online', values: [28, 24] }]}
    .state.stacked=${true} .state.stackMode=${'percent'} .state.showValues=${true}></ui-bar-chart>
```

```js
  import { UIBarChart } from './index.js';
  const host = new UIBarChart({ series, categories, stacked: true });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | One bar per item: { id?, label, value, color? }. |
| `series` | array | `[]` | Several bars per category: { id?, label, values, color?, stack? }. |
| `categories` | array | `[]` | Category labels for series. |
| `orientation` | string | `'vertical'` | horizontal draws the bars in rows. Any other word is vertical.<br>Values: `'vertical'`, `'horizontal'` |
| `stacked` | boolean | `false` | Stack series. Series that share a stack key stack together. Distinct keys stand side by side. |
| `stackMode` | string | `'value'` | percent rescales each stack to a 0–100 share. Any other word keeps the values.<br>Values: `'value'`, `'percent'` |
| `showValues` | boolean | `false` | Labels inside stacked segments that fit them, and past the end of a lone bar. |
| `maxBarSize` | number | `56` | The thickest a bar is drawn, in px; a wide plot keeps the rest of each slot as room around a centred bar. 0 fills the slot. |
| `yMin` | number | `null` | Domain floor override (zero stays on the axis). Null, and any value that is not a finite number, leaves that end to the data. |
| `yMax` | number | `null` | Domain ceiling override. Null, and any value that is not a finite number, leaves that end to the data. |
| `plotPad` | object | `null` | { top, right, bottom, left } plot inset override, in px: the view box is as wide as the plot. Unset, the left side fits the widest value label. Null, and anything other than an object, leaves the inset to the axes. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `selectedId` | string | `''` | The selected mark's key. Empty is none. A click toggles it, and a parent may set it.<br>Values: `''`, `'reads:g-0'`, `'reads:g-1'`, `'reads:g-2'`, `'writes:g-0'`, `'writes:g-1'`, `'writes:g-2'` |
| `legendSelect` | boolean | `true` | Legend chips select series. A press keeps that series lit and steps the others back. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids. Empty is none. A press writes it, and a parent may set it. |
| `crosshair` | string | `'both'` | Hover shows the guides snapped to the nearest bar, with its tooltip. A click selects that bar. Horizontal bars snap along the category rows. none draws no guides. Any other word draws both.<br>Values: `'both'`, `'x'`, `'y'`, `'none'` |
| `aria` | object | `{}` | Screen-reader attributes. The image name is the painted heading, or Bar chart. aria.label overrides it. The heading stays on UIChart label.<br>`label?` string — The image name. It overrides the heading, or Bar chart. |
| `showTip` | boolean | `true` | A tooltip on the bar under the pointer. |
| `showLegend` | boolean | `true` | The legend. It stays hidden until series has two rows. |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a series change. false paints the next series at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `tone` | string | `'accent'` | Tone on the chart shell. Any other word, including none, leaves the shell without a named tone.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `showGrid` | boolean | `true` | Grid lines in the plot. false hides them. |
| `showXAxis` | boolean | `true` | The category axis. false hides it. |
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
| `bar-chart:select` | `id: string (the item id, else seriesId:index), item: object|null (the item, else the series), label: string, value: number, seriesId: string, series: string, index: number, mark: 'bar', selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-stack-aspect-ratio` | `the view box aspect` | Aspect ratio of the plot box. Unset, the box takes the view box aspect (its height follows its width between 200 and 340px), so nothing letterboxes. |
| `--chart-stack-min-block-size` | `11rem` | Minimum block size of the plot box. |
| `--chart-grid-color` | `text-main at 8%` | Grid line ink. |
| `--chart-axis-color` | `text-main at 24%` | Ink of the value baseline (the zero line). |
| `--chart-shell-gap` | `var(--space-4)` | Room between the plot and its legend. |

## Keyboard

The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.

## Related

- `ui-combo-chart`
- `ui-mekko-chart`

</i0-component-readme>
