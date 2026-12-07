<i0-component-readme name="bubble-chart" tag="ui-bubble-chart" version="1.2.1">

# bubble-chart — `ui-bubble-chart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-bubble-chart` |
| **Class** | `UIBubbleChart` |
| **Version** | 1.2.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A bubble chart: points on two measures, with a third measure in each bubble's size. It builds on ui-scatter-chart points: bubble area follows size (square-root radius), with see-through fills and labels inside bubbles that fit them. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.

## Installation / Usage

### Basic

```html
  <ui-bubble-chart .state.series=${[
    { label: 'Asia', points: [{ label: 'India', x: 2.5, y: 70, size: 1430 }, { label: 'Japan', x: 34, y: 84, size: 124 }] },
  ]} .state.sizeLabel=${'population (M)'}></ui-bubble-chart>
```

```js
  import { UIBubbleChart } from './index.js';
  const host = new UIBubbleChart({ series, sizeLabel: 'population (M)' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `minBubbleRadius` | number | `5` | Smallest radius, so a tiny size stays visible. |
| `maxBubbleRadius` | number | `28` | Radius of the largest size. |
| `showLabels` | boolean | `true` | Point labels inside bubbles that fit them. |

## Events

| Name | Data |
| --- | --- |
| `bubble-chart:select` | `id: string (the point's id, else seriesId:index), item: object, seriesId: string, series: string, label: string, x: number, y: number, size: number|null, index: number, mark: 'point', selected: boolean` |

## Keyboard

The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.

## Related

- `ui-scatter-chart`

</i0-component-readme>
