<i0-component-readme name="line-chart" tag="ui-line-chart" version="1.4.2">

# line-chart — `ui-line-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-line-chart` |
| **Class** | `UILineChart` |
| **Version** | 1.4.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A line chart: series over categories as straight, smooth or stepped lines, areas, stacked areas or candlesticks. Smooth curves are monotone, areas can also stack to 100%, and points and series carry tooltips. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.

## Installation / Usage

### Basic

```html
  <ui-line-chart .state.categories=${['Mon', 'Tue', 'Wed']}
    .state.series=${[{ label: 'Visits', values: [12, 18, 15] }]}
    .state.curve=${'smooth'}></ui-line-chart>
```

```js
  import { UILineChart } from './index.js';
  const host = new UILineChart({ series, categories, curve: 'smooth' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `series` | array | `[]` | [{ id?, label, values, color? }], or ohlc rows for candles. |
| `categories` | array | `[]` | Category labels. |
| `variant` | string | `'line'` | area fills under the line. candle draws candlesticks, and candlestick is that same word. Any other word draws a line.<br>Values: `'line'`, `'area'`, `'candle'` |
| `curve` | string | `'linear'` | smooth is a monotone cubic that never overshoots. step holds each value until the next. Any other word is linear.<br>Values: `'linear'`, `'smooth'`, `'step'` |
| `stacked` | boolean | `false` | Stack series into bands. |
| `stackMode` | string | `'value'` | percent rescales each index to a 0–100 share. Any other word keeps the values.<br>Values: `'value'`, `'percent'` |
| `xPlacement` | string | `'point'` | point puts the first and last values on the plot edges. band centres each value in a category slot, as bars do. A candle is always banded. Any other word is point.<br>Values: `'point'`, `'band'` |
| `pointMarker` | string | `'hover'` | hover draws a ring under the pointer. always draws a dot on every point. never leaves the hit target only. Any other word is hover.<br>Values: `'hover'`, `'always'`, `'never'` |
| `yMin` | number | `null` | Domain floor override. Null, and any value that is not a finite number, leaves that end to the data. |
| `yMax` | number | `null` | Domain ceiling override. Null, and any value that is not a finite number, leaves that end to the data. |
| `plotPad` | object | `null` | { top, right, bottom, left } plot inset override, in px: the view box is as wide as the plot. Unset, the left side fits the widest value label. Null, and anything other than an object, leaves the inset to the axes. |
| `legendPosition` | string | `'bottom'` | A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `crosshair` | string | `'both'` | Hover shows the guides snapped to the nearest point, with its tooltip. A click selects that point. none draws no guides. Any other word draws both. The guides glide from one point to the next.<br>Values: `'both'`, `'x'`, `'y'`, `'none'` |
| `selectedId` | string | `''` | The selected mark's key. Empty is none. A click toggles it, and a parent may set it.<br>Values: `''`, `'Reads:0'`, `'Reads:1'`, `'Reads:2'`, `'Reads:3'`, `'Reads:4'`, `'Writes:0'`, `'Writes:1'`, `'Writes:2'`, `'Writes:3'`, `'Writes:4'` |
| `legendSelect` | boolean | `true` | Legend chips select series. A press keeps that series lit and steps the others back. false leaves a plain colour key. |
| `legendSelection` | array | `[]` | The legend's selected ids. Empty is none. A press writes it, and a parent may set it. |
| `showTip` | boolean | `true` | Hover text on the line and its points. |
| `tipMode` | string | `'both'` | points is a vertex only, series is the path only, both is both, and none is neither. auto is the points when the line has them. Any other word is auto.<br>Values: `'auto'`, `'points'`, `'series'`, `'both'`, `'none'` |
| `pointHitRadius` | number | `8` | Point hit radius in view-box units. |
| `pointMarkerRadius` | number | `3.5` | Drawn point radius when pointMarker is always. |
| `showLegend` | boolean | `true` | The legend. It stays hidden until series has two rows. |
| `legendOrientation` | string | `'auto'` | auto is vertical beside the plot and horizontal above or below it. Any other word is auto.<br>Values: `'auto'`, `'horizontal'`, `'vertical'` |
| `layout` | string | `'auto'` | auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.<br>Values: `'auto'`, `'fixed'` |
| `animate` | boolean | `true` | Tweens a series change. false paints the next series at once. |
| `motionMs` | number | `480` | Tween length in milliseconds. |
| `tone` | string | `'accent'` | Tone on the chart shell. Any other word, including none, leaves the shell without a named tone.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `label` | string | `''` | Heading. Empty hides it. |
| `emptyLabel` | string | `'No data'` | Shown when series is empty. |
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
| `line-chart:select` | `id: string (seriesId:index), item: object|null (the series), label: string, value: number (point), open: number (candle), high: number (candle), low: number (candle), close: number (candle), seriesId: string, series: string, index: number, mark: 'point'|'candle', selected: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--chart-stack-aspect-ratio` | `the view box aspect` | Aspect ratio of the plot box. Unset, the box takes the view box aspect (its height follows its width between 200 and 340px), so nothing letterboxes. |
| `--chart-stack-min-block-size` | `11rem` | Minimum block size of the plot box. |
| `--chart-grid-color` | `text-main at 8%` | Grid line ink. |
| `--chart-axis-color` | `text-main at 24%` | Ink of the value baseline (the zero line). |
| `--chart-shell-gap` | `var(--space-4)` | Room between the plot and its legend. |

## Keyboard

The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off. Candlesticks walk to the nearest mark on that side.

## Related

- `ui-area-chart`
- `ui-combo-chart`

</i0-component-readme>
