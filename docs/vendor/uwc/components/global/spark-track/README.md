<i0-component-readme name="spark-track" tag="ui-spark-track" version="1.1.3">

# spark-track — `ui-spark-track`

| Field | Value |
| --- | --- |
| **Tag** | `ui-spark-track` |
| **Class** | `UISparkTrack` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-spark-track — A heat strip with one cell per timing sample, coloured from slowest to fastest. It mirrors jsperf's `.tp-spark-track`. Each cell is one timing sample in run order; colour mixes danger→success by rank in the series. Not a polyline (ui-sparkline) and not a tab strip (ui-tracker).

## Installation / Usage

### Basic

```html
  <ui-spark-track .state.label=${'Runs'} .state.scaleLabel=${'ms'}
    .state.values=${[12.4, 11.8, 13.1, 12.0, 11.6]}></ui-spark-track>
```

```js
  import { UISparkTrack } from './index.js';
  const host = new UISparkTrack({ label: 'Runs', values: [12.4, 11.8, 13.1] });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `values` | array | `[]` | The samples in run order; a non-number paints as the lowest rank. |
| `label` | string | `''` | Leading caption. The accessible name defaults to this, or sample track. |
| `aria` | object | `{}` | Screen-reader attributes. aria.label overrides the caption name.<br>`label?` string — The track name. Empty keeps the caption, or sample track. |
| `scaleLabel` | string | `''` | Trailing caption, such as the unit. |
| `selectedId` | string | `''` | The selected cell's key (c<index>), '' when none. A click on a cell toggles it. |
| `keyboard` | boolean | `true` | false leaves the plot an image (role img) with no Tab stop. |

## Events

| Name | Data |
| --- | --- |
| `spark-track:select` | `id: string (the sample's index), item: * (the caller's value), label: string (index + 1), value: number|null, index: number, mark: 'cell', selected: boolean` |

## Keyboard

The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The reading adds the mark's place, as in "12.4, 1 of 3".

</i0-component-readme>
