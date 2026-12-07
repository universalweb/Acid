<i0-component-readme name="bar-list" tag="ui-bar-list" version="1.3.0">

# bar-list — `ui-bar-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-bar-list` |
| **Class** | `UIBarList` |
| **Version** | 1.3.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-02 |

ui-bar-list — a list of horizontal bars. Each row is a label, a bar sized against the largest value, and the value at the end. Rows keep the order given. A row with an href is a link. A row color, a #hex or a chart series colour, paints that bar. Any other value leaves the list tone.

## Installation / Usage

### Scores

```html
  <ui-bar-list .state.items=${[
    { label: '5 stars', value: 212, color: '#e65100' },
    { label: '4 stars', value: 96 },
    { label: '3 stars', value: 31 },
  ]} .state.tone=${'accent'}></ui-bar-list>
```

```js
  import { UIBarList } from './index.js';
  const list = new UIBarList({
    items: [{ label: 'Search', value: 9410, href: '#search' }, { label: 'Direct', value: 6120 }],
  });
  document.body.append(list);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The rows, in the order given. Each is { label, value, href? }. The list does not sort them. A row with an href is a link.<br>`label` string — The row words. They are also the tooltip.<br>`value` number — The amount. The longest bar is the full track, and the others take their share.<br>`href?` string — Makes the label a link. Empty keeps it text.<br>`color?` string — A hex or series fill for this bar. Anything else keeps the list tone. |
| `tone` | string | `'accent'` | It colours the bars and their end caps. Empty and any other word are accent.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `format` | string | `''` | How the value at the end of each row prints, in a house measure format: number is grouped with at most two decimals, compact is 1.2K, and percent reads a value already in percent points, so 52.1 prints 52.1%. Empty and any other word print number. A row prints in the format the list holds when it is drawn.<br>Values: `'number'`, `'compact'`, `'percent'` |

## Bars

Each bar is a share of the largest value in the list, so the longest bar fills its track. A bar is never under 2% wide, so a small value still shows. The value is printed at the end of the row in format, a grouped number by default. A value that is not a number prints nothing and draws the 2% bar.

## Labels

The label never crosses the end cap of its bar. It sits inside the bar when it fits. A label longer than its bar goes after the cap when the bar is under half the track, and is cut with an ellipsis inside the bar otherwise. The type is monospace, so the sheet works this out from the number of characters and measures nothing. Wide characters count as two. Every label carries its whole text as its tooltip, so a label that was cut can still be read by pointing at it.

## Notes

Use it for a breakdown the reader compares by length: scores from five stars down to one, traffic by source, votes. The order is the caller order, so pass ranked items already sorted. REJECTED: sorting inside the list (a score breakdown must stay five to one); measuring each label in script (the column count does it in the sheet).

## Related

- `ui-meter-group`
- `ui-progress-bar`
- `ui-rating`

</i0-component-readme>
