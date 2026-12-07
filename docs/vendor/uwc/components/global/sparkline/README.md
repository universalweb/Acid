<i0-component-readme name="sparkline" tag="ui-sparkline" version="1.3.2">

# sparkline — `ui-sparkline`

| Field | Value |
| --- | --- |
| **Tag** | `ui-sparkline` |
| **Class** | `UISparkline` |
| **Version** | 1.3.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-sparkline — A tiny trend line that sits in a line of text or a table cell. It is hand-rolled in SVG (zero-dep, no build). Feed it a number series; it draws a line, optionally filled into an area. Stretches to its box via preserveAspectRatio="none" + non-scaling-stroke (crisp 1.5px line at any width). A hover anywhere snaps the guides to the nearest value, and a click selects it. crosshair none leaves a chart behind other content to its own dots. The KPI-card gateway.

## Installation / Usage

### Basic

```html
  <ui-sparkline .state.values=${[4, 7, 5, 9, 8, 12]} .state.variant=${'area'}
    .state.aria=${{ label: 'Weekly sales' }}></ui-sparkline>
```

```js
  import { UISparkline } from './index.js';
  const host = new UISparkline({ values: [4, 7, 5, 9, 8, 12], aria: { label: 'Weekly sales' } });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `values` | array | `[]` | The number series. A non-number reads as 0. |
| `variant` | string | `'line'` | area fills under the line. Any other word draws the line only.<br>Values: `'line'`, `'area'` |
| `tone` | string | `'accent'` | The line colour. Any other word, including none, paints accent.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `aria` | object | `{}` | Screen-reader attributes. An empty aria leaves the chart unnamed. aria.label names it.<br>`label?` string — The chart name. Empty leaves the chart unnamed. |
| `showTips` | boolean | `true` | A tooltip on each point. Points stay clickable either way. |
| `crosshair` | string | `'both'` | A hover snaps to the nearest value and shows its guides and tooltip. A click selects that value. none leaves each value to its own dot. Any other word draws both guides. The guides glide from one key to the next.<br>Values: `'both'`, `'x'`, `'y'`, `'none'` |
| `selectedId` | string | `''` | The selected point's key (p and its index). Empty is none. A click selects the snapped value and a second click clears it. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Events

| Name | Data |
| --- | --- |
| `sparkline:select` | `id: string (the point's index), item: * (the caller's value), label: string (index + 1), value: number, index: number, mark: 'point', selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--spark-color` | `the tone's colour` | Draws the whole sparkline in a colour of the host's own, and wins over tone. A Metro tile's trend sets its hue here. |
| `--spark-area-mix` | `18%` | How much of the colour the area under the line takes. |

## Notes

Points are this.partial HTML dots (not SVG circles — preserveAspectRatio none would squash them) with framework tooltip=.

`crosshair` is `both`, `x`, `y` or `none`. A hover anywhere over the line snaps to the nearest value, with its tooltip, and a click selects it. `sparkline:select` carries `id`, `item`, `label`, `value`, `index`, `mark` `'point'` and `selected`. `static crosshairFit` is `'none'`: the line stretches to its box, and the guides stretch with it. A chart behind other content, including a metric card, sets `crosshair` to `'none'`.

## Keyboard

The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off. The reading adds the mark's place, as in "12.4, 1 of 3".

</i0-component-readme>
