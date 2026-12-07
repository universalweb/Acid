<i0-component-readme name="result-rows" tag="ui-result-rows" version="1.0.3">

# result-rows — `ui-result-rows`

| Field | Value |
| --- | --- |
| **Tag** | `ui-result-rows` |
| **Class** | `UIResultRows` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-result-rows — Benchmark results compared one per line, each bar scaled to the largest result. Each line is one ui-result-row per item, like the jsperf results list. Each item is { id, label, value, tone, verdict }; every bar scales to the largest value in the list. Tone success (fastest) / danger (slowest) / neutral. Assign a new items array to update live: rows are keyed by id and reused, so bars animate and figures roll, and a row whose item did not change still rescales when a new fastest arrives.

## Installation / Usage

### Basic

```html
  <ui-result-rows .state.items=${[
    { id: 'for', label: 'for-loop', value: 9410, tone: 'success', verdict: 'fastest' },
    { id: 'map', label: 'map', value: 6120, verdict: '1.54× slower' },
    { id: 'forEach', label: 'forEach', value: 4100, tone: 'danger', verdict: '2.30× slower' },
  ]}></ui-result-rows>
```

```js
  import { UIResultRows } from './index.js';
  const host = new UIResultRows({
    items: [
      { id: 'for', label: 'for-loop', value: 9410, tone: 'success', verdict: 'fastest' },
      { id: 'map', label: 'map', value: 6120, verdict: '1.54× slower' },
    ],
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Results, one ui-result-row each: { id, label, value, tone, verdict }. Keyed by id, else by position. Replace the array to update. A write into an item in place is not seen. The list gives each row max, the largest value here. |
| `unit` | string | `'ops/s'` | Shown after every figure. |

## Scaling

The list's rowState gives every row max (the largest value in items) and the list's unit, and items or unit changing re-applies it to every mounted row. A row whose item object did not change is not patched by the list, so without that its bar would keep the old scale when another row becomes the fastest.

## Layout

The list is a column with the static-list gap (sm), and it is the inline-size container its rows query: below 30rem each row folds onto two lines. A size container takes its width from its parent and has none of its own, so inside a shrink-to-fit parent (an inline-flex row, a fit-content box) give it a width.

## Related

- `ui-result-row`
- `ui-result-card`

</i0-component-readme>
