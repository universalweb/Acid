<i0-component-readme name="pie-chart" tag="ui-pie-chart" version="1.3.4">

# pie-chart — `ui-pie-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-pie-chart` |
| **Class** | `UIPieChart` |
| **Version** | 1.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Pie and donut chart: slices by value. The donut hole shows the total, or the hovered slice's share and name; thickness sets the ring; items[].children draw outer rings (a sunburst) with labels fitted to each arc. Slice labels and the centre text never draw under the 11px chart floor at the measured width, and a label shows only where its box sits inside its ring.

## Installation / Usage

### Basic

```html
  <ui-pie-chart .state.items=${[
    { label: 'Americas', children: [{ label: 'USA', value: 42 }, { label: 'Canada', value: 12 }] },
    { label: 'Europe', children: [{ label: 'Germany', value: 18 }] },
  ]} .state.showLabels=${true} .state.centerLabel=${'Revenue (M)'}></ui-pie-chart>
```

```js
  import { UIPieChart } from './index.js';
  const host = new UIPieChart({ items, variant: 'donut', centerLabel: 'Total' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | [{ id?, label, value, color?, children? }] or numbers; children draw outer rings. |
| `variant` | string | `'donut'` | donut leaves a hole. Any other word is a pie.<br>Values: `'donut'`, `'pie'` |
| `thickness` | number | `null` | Ring width as a share of the radius, above 0 and at most 1. Anything else, including null, sizes it to the ring count. |
| `showLabels` | boolean | `false` | Label each arc whose box sits inside its ring: its name, else its share, set level, along the arc or along the radius. The type never draws under the 11px chart floor at the measured width. |
| `showTotal` | boolean | `true` | Centre text in the donut hole. It never draws under the 11px chart floor at the measured width. |
| `centerValue` | string | `''` | Replaces the total in the centre. |
| `centerLabel` | string | `''` | Caption under the centre value. |
| `legendPosition` | string | `'left'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'reads'`, `'writes'`, `'waits'` |
| `legendSelect` | boolean | `true` | Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside. |
| `showTip` | boolean | `true` | A tooltip on the slice under the pointer. |
| `showLegend` | boolean | `true` | The colour key. A pie shows it from the first slice. |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `tone` | string | `'accent'` | Tone on the chart shell. Any other word, including none, leaves the shell without a named tone.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Slots

| Name | Description |
| --- | --- |
| `legend-actions` | Controls for the legend toolbar, after its Clear button. |

## Events

| Name | Data |
| --- | --- |
| `pie-chart:select` | `id: string, item: object|null, label: string, value: number, pct: number, depth: number, mark: 'slice', selected: boolean` |

## Labels

Slice labels and the centre text never draw under the 11px chart floor at the measured width. A label shows only where its box sits inside its ring: the name, else the share, set level, then along the arc, then along the radius.

## Keyboard

The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.

## Related

- `ui-treemap`

</i0-component-readme>
