<i0-component-readme name="result-row" tag="ui-result-row" version="1.0.4">

# result-row — `ui-result-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-result-row` |
| **Class** | `UIResultRow` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-result-row — One benchmark result on its own line: the case name, a bar scaled to the largest result, its figure and a verdict. It is the sub-item ui-result-rows paints for each item, with a ui-progress-bar scaled to max and the figure as ui-animated-number with its unit. Tone success (fastest) / danger (slowest) / neutral colours the name, bar and verdict; the bar paints neutral in the accent. A value of zero or less shows a dash. A live update animates the bar and rolls the figure. Below 30rem of its query container it folds onto two lines.

## Installation / Usage

### Basic

```html
  <ui-result-row
    .state.label=${'wrapCall'}
    .state.value=${307571501}
    .state.max=${749425195}
    .state.verdict=${'2.44× slower'}></ui-result-row>
```

```js
  import { UIResultRow } from './index.js';
  const host = new UIResultRow({
    label: 'wrapArg',
    value: 749425195,
    tone: 'success',
    verdict: 'fastest',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The row key when a list owns the row. |
| `label` | string | `''` | The case name. Truncated with an ellipsis when it does not fit its track. |
| `value` | number | `0` | The figure: operations per second, or whatever unit names. Zero, negative or a value that is not a number shows a dash and an empty bar. |
| `max` | number | `0` | The largest value in the row's group. The bar fills value / max. 0 scales the bar to the row's own value, so a lone row is full. ui-result-rows sets it. The row does not. |
| `unit` | string | `'ops/s'` | Shown after the figure. ui-result-rows sets it. |
| `tone` | string | `'neutral'` | success is the fastest and danger the slowest. Empty and any other word are neutral. A neutral row's bar paints accent.<br>Values: `'success'`, `'danger'`, `'neutral'` |
| `verdict` | string | `''` | The trailing word, such as fastest or 2.44× slower. |

## Live updates

Each new value moves the ui-progress-bar fill (0.55s) and rolls the ui-animated-number figure from the number on screen. A tone change eases the name and verdict colours. The row is reused, not re-mounted: assign new state, or pass a new item through ui-result-rows. Reduced motion turns the motion off.

## Layout

A data-grid row: name minmax(6rem, 1.4fr), bar minmax(3.75rem, 3fr), figure minmax(19ch, auto), verdict minmax(13ch, auto). The figure and verdict floors fit a ten-digit figure with its unit and a two-digit "N.NN× slower", so the rows of a group share their track widths and the bars line up. Below 30rem of its query container the row folds onto two lines: name and figure, then bar and verdict. Inside ui-result-rows that container is the list.

## Related

- `ui-result-rows`
- `ui-result-card`
- `ui-progress-bar`
- `ui-animated-number`

</i0-component-readme>
