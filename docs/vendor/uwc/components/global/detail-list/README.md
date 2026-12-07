<i0-component-readme name="detail-list" tag="ui-detail-list" version="1.3.9">

# detail-list — `ui-detail-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-detail-list` |
| **Class** | `UIDetailList` |
| **Version** | 1.3.9 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

Compact labelled key/value grid. A copyable row is a ui-copy-button: the value is the click target and the glyph trails it. A value cuts at its cell's edge and, while cut, carries its full text as a tooltip, shown as written (tooltipVerbatim), or wraps onto the lines it needs when wrap is set. Every row keeps room on each side, so a list set straight into a panel or a drawer does not run into its edge.

## Installation / Usage

### Basic

```html
  <ui-detail-list .state.columns=${2} .state.items=${[
    { label: 'Hash', value: '0x9f3a', mono: true, copy: true },
    { label: 'Status', value: 'Confirmed' },
  ]}></ui-detail-list>
```

```js
  import { UIDetailList } from './index.js';
  const host = new UIDetailList({
    columns: 2,
    items: [
      { label: 'Hash', value: '0x9f3a', mono: true, copy: true },
      { label: 'Status', value: 'Confirmed' },
    ],
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Pairs of { label, value, mono?, copy? }. copy:true wraps the value in ui-copy-button. copied is not a row field: the button owns that flash. Each value's cell carries the full value as a tooltip.<br>`label` string — The term. The row is keyed by it.<br>`value` string — The definition. The cell tooltip is the full value.<br>`mono?` boolean — True sets the value in a mono face.<br>`copy?` boolean — True wraps the value in a copy button. |
| `columns` | number | `1` | Column count, clamped to 1–4 (open-ended input, bounded CSS). Reflected as data-columns on the host so last-row borders can be selected per count. |
| `toast` | boolean | `false` | When true, a successful copy also publishes toast:notify { message, itemType:'success' } on the document bus. AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell — the list never renders its own stack. |
| `wrap` | boolean | `false` | When true, a value takes as many lines as it needs and is never cut; one with no space in it breaks where its line ends. Use it where the values are sentences, names or addresses and the list has the height to give. With more than one column, a pair beside a taller one keeps its value under its label. False keeps every value on one line. |

## Events

| Name | Data |
| --- | --- |
| `detail-list:copy` | `label: string, value: string` |
| `toast:notify` | `message: string, itemType: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--detail-list-pair-padding-block` | `var(--space-3)` | Room above and below each row's words. |
| `--detail-list-pair-padding-inline` | `var(--space-3)` | Room between each row's words and the list's edges. 0 lines a list up with the text around it. |

## Copy affordance

A copyable row mounts ui-copy-button in icon mode. The row value is the default slot, so the whole value is the click target and the glyph trails it. The button's text is "Copy {label}" (the accessible name). The flash, the check, and the revert live on the button — the list does not write copied onto the caller's item. Non-copyable rows have no control.

## Copy events

Every successful copy emits detail-list:copy { label, value }. A rejected copy emits nothing. toast:true publishes toast:notify from that same success, read at event time (message "Copied {label}"). The button does not carry the list's toast flag: an unchanged row is not rebuilt, so a flag baked in at first paint would go stale. The notice is inbound to AppShell's listening ui-toast.

## Full values

A value sits on one line and cuts with an ellipsis at its cell's edge. While it is cut, its cell carries the full value as a text tooltip, on copyable and plain rows alike; a value that fits has none. Inside a rich tooltip card the card stays open: an enter on a value is an enter on the card. wrap:true shows the label and the value whole, so no tooltip shows. Each pair lays out itself, so a long label cannot stretch the row. At 32rem or narrower the label sits above the value, and a cut value there still carries its tooltip.

## Layout

The list is a grid of `minmax(0,max-content) minmax(0,1fr)` pairs, repeated `columns` times. The 0 minimum keeps a long label inside the panel. Each .detail-list-pair is a subgrid spanning two columns so labels and values line up down a column. wrap drops the subgrid and stacks the label over the value, so the pair cannot leave its box. A wrapped value starts its line, copyable or not: the copy control is only as wide as its value there, since filling the cell would set its words at the far end. Bottom rules are stripped from the last ROW via `:host([data-columns=N]) .detail-list-pair:nth-last-child(-n+N)` — `:not(:last-child)` is wrong once pairs auto-place across columns.

</i0-component-readme>
