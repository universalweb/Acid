<i0-component-readme name="result-card" tag="ui-result-card" version="1.0.4">

# result-card — `ui-result-card`

| Field | Value |
| --- | --- |
| **Tag** | `ui-result-card` |
| **Class** | `UIResultCard` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-result-card — A benchmark result tile: a bar filled to its share, the speed figure, and optional error margin, relative speed and samples. It mirrors jsperf's .tp-result: a ui-progress-bar filled to percent, the ops figure as ui-animated-number with its unit, and an optional tag and heap too. Three tones mapped from the source classes: is-fastest → success, is-slowest → danger, default/tiedWithFastest → neutral, whose bar paints in the accent. A live update animates the bar, rolls the figure and eases the card into a new tone. Optional error string replaces the figures row.

## Installation / Usage

### Basic

```html
  <ui-result-card
    .state.tone=${'success'}
    .state.ops=${9410}
    .state.percent=${100}
    .state.tag=${'fastest'}></ui-result-card>
```

```js
  import { UIResultCard } from './index.js';
  const host = new UIResultCard({
    tone: 'neutral',
    ops: 6120,
    percent: 65,
    rel: '65% of fastest',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tone` | string | `'neutral'` | success is the fastest and danger the slowest. Empty and any other word are neutral. A neutral card's bar paints accent.<br>Values: `'success'`, `'danger'`, `'neutral'` |
| `percent` | number | `0` | The bar's fill, 0 to 100. The bar clamps anything outside. A value that is not a number reads as 0. |
| `ops` | number | `0` | The figure. It rolls from the number on screen to each new value. |
| `unit` | string | `'ops/sec'` | Shown after the figure. |
| `moe` | string | `''` | Margin of error, such as ±0.8%. Hidden when empty. |
| `tag` | string | `''` | A word in the tone's colour, such as fastest. Hidden when empty. |
| `rel` | string | `''` | Relative speed, such as 65% of fastest. Hidden when empty. |
| `samples` | string | `''` | Sample count, such as 42 samples. Hidden when empty. |
| `heap` | string | `''` | Heap figure. Hidden when empty. |
| `errorText` | string | `''` | When set, replaces the bar and the figures. |

## Live updates

Set new state on the same card. percent moves the ui-progress-bar fill (0.55s), ops rolls the ui-animated-number figure from the number on screen, and a tone change eases the card's fill and border (0.28s). Reduced motion turns all three off.

## Related

- `ui-result-rows`
- `ui-progress-bar`
- `ui-animated-number`

</i0-component-readme>
