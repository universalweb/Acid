<i0-component-readme name="funnel-chart" tag="ui-funnel-chart" version="1.1.2">

# funnel-chart — `ui-funnel-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-funnel-chart` |
| **Class** | `UIFunnelChart` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Funnel: stages as centred bars scaled to the widest stage; tapered necks carry the step conversion at 11px, and each stage reports its share of the first.

## Installation / Usage

### Basic

```html
  <ui-funnel-chart .state.items=${[
    { label: 'Visits', value: 12400 },
    { label: 'Add to cart', value: 2600 },
    { label: 'Purchase', value: 820 },
  ]}></ui-funnel-chart>
```

```js
  import { UIFunnelChart } from './index.js';
  const host = new UIFunnelChart({ items });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | [{ id?, label, value }] — stages in order. |
| `showConversion` | boolean | `true` | Share of the first stage beside each bar and the step conversion on each neck. The step label is 11px. |
| `showTip` | boolean | `true` | A tooltip on the stage under the pointer. |
| `animate` | boolean | `true` | Tweens a data change. false paints the next frame at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when there is nothing to plot. |
| `selectedId` | string | `''` | The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.<br>Values: `''`, `'see'`, `'try'`, `'keep'` |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Events

| Name | Data |
| --- | --- |
| `funnel-chart:select` | `id: string, item: object, label: string, value: number, index: number, mark: 'stage', selected: boolean` |

## One-svg family

One-svg family with `ui-bullet-chart`, `ui-waterfall-chart`, `ui-mekko-chart`.

## Keyboard

The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The role and the label sit on the plot, not the shell.

## Related

- `ui-bar-chart`

</i0-component-readme>
