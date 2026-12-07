<i0-component-readme name="area-chart" tag="ui-area-chart" version="1.2.1">

# area-chart — `ui-area-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-area-chart` |
| **Class** | `UIAreaChart` |
| **Version** | 1.2.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Area chart: ui-line-chart preset to filled areas on smooth curves — overlaid, stacked, or 100% stacked. Every line-chart option applies. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.

## Installation / Usage

### Basic

```html
  <ui-area-chart .state.categories=${['Q1', 'Q2', 'Q3']}
    .state.series=${[{ label: 'Web', values: [4, 6, 5] }, { label: 'App', values: [2, 3, 5] }]}
    .state.stacked=${true} .state.stackMode=${'percent'}></ui-area-chart>
```

```js
  import { UIAreaChart } from './index.js';
  const host = new UIAreaChart({ series, categories, stacked: true });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | array | `[]` | [{ id?, label, values, color? }]. With stacked on, each series is a band on top of the one before it. |
| `variant` | string | `'area'` | area fills under the line. candle draws candlesticks, and candlestick is that same word. Any other word draws a line. This preset starts filled.<br>Values: `'line'`, `'area'`, `'candle'` |
| `curve` | string | `'smooth'` | smooth is a monotone cubic that never overshoots. step holds each value until the next. Any other word is linear. This preset starts smooth.<br>Values: `'linear'`, `'smooth'`, `'step'` |

## Events

| Name | Data |
| --- | --- |
| `area-chart:select` | `id: string (seriesId:index), item: object|null (the series), label: string, value: number, seriesId: string, series: string, index: number, mark: 'point', selected: boolean` |

## Keyboard

The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.

## Related

- `ui-line-chart`

</i0-component-readme>
