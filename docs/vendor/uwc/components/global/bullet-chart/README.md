<i0-component-readme name="bullet-chart" tag="ui-bullet-chart" version="1.1.3">

# bullet-chart — `ui-bullet-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-bullet-chart` |
| **Class** | `UIBulletChart` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-25 |

Bullet graph: one row per measure — the value as a bar over qualitative ranges (poor → good), a target tick, and its own scale and value label.

## Installation / Usage

### Basic

```html
  <ui-bullet-chart .state.items=${[
    { label: 'Revenue', sublabel: 'YTD, $k', value: 270, target: 250, ranges: [150, 225, 300], unit: 'k' },
    { label: 'Profit', sublabel: 'margin', value: 22.5, target: 26, ranges: [20, 25, 30], unit: '%' },
  ]}></ui-bullet-chart>
```

```js
  import { UIBulletChart } from './index.js';
  const host = new UIBulletChart({ items });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | [{ id?, label, sublabel?, value, target?, ranges?, min?, max?, unit?, color? }] — ranges are ascending thresholds; the band always spans the whole scale. |
| `showValues` | boolean | `true` | Value at the end of each row. |
| `showTicks` | boolean | `true` | Scale ticks under each band. |
| `showTip` | boolean | `true` | A tooltip on the measure under the pointer. |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'speed'`, `'care'`, `'reach'` |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Events

| Name | Data |
| --- | --- |
| `bullet-chart:select` | `id: string, item: object, label: string, value: number, target: number|null, index: number, mark: 'measure', selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-bullet-target` | `var(--text-main)` | Target tick colour. |

## One-svg family

One-svg family with `ui-waterfall-chart`, `ui-funnel-chart`, `ui-mekko-chart`.

## Keyboard

The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The role and the label sit on the plot, not the shell.

## Related

- `ui-meter-group`
- `ui-progress-bar`

</i0-component-readme>
