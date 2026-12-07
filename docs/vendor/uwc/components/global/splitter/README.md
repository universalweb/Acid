<i0-component-readme name="splitter" tag="ui-splitter" version="1.0.5">

# splitter — `ui-splitter`

| Field | Value |
| --- | --- |
| **Tag** | `ui-splitter` |
| **Class** | `UISplitter` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-splitter — Panes side by side or stacked, resized by dragging the bars between them. It splits into any number of panes. sizes[] is the pane fractions (sum 1; normalised if not). primarySize is the 2-pane convenience over sizes[0] — writing it moves separator 0 only.

## Installation / Usage

### Basic

```html
<ui-splitter .state.sizes=${this.state.sizes}>
  <p slot="start">List</p>
  <p slot="end">Detail</p>
</ui-splitter>
```

```js
static state = {
  sizes: [0.4, 0.6],
};
```

## Examples

### A drag that reports the panes

```html
<ui-splitter
  .state.sizes=${this.state.sizes}
  .state.handle=${'icon'}
  @splitter:change=${this.handleChange}>
  <p slot="start">List</p>
  <p slot="end">Detail</p>
</ui-splitter>
```

```js
// splitter:change detail.data is primarySize, sizes, index.
static state = {
  sizes: [0.4, 0.6],
  primary: 0.4,
};
handleChange(domEvent) {
  this.state.primary = domEvent.detail.data.primarySize;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | string | `'horizontal'` | horizontal lays the panes in a row. vertical stacks them. Any other word lays them in a row.<br>Values: `'horizontal'`, `'vertical'` |
| `sizes` | number[] | `[0.4, 0.6]` | Pane fractions. They are normalised to sum to 1. At least two panes. |
| `primarySize` | number | `0.4` | The first pane's fraction. Writing it moves the first separator only. |
| `minSizes` | number[] | `[]` | A minimum fraction per pane. An empty entry falls through to the two-pane aliases. |
| `maxSizes` | number[] | `[]` | A maximum fraction per pane. |
| `minPrimary` | number | `0.15` | Minimum for the first pane when there are two panes and minSizes has no entry there. |
| `maxPrimary` | number | `0.85` | Maximum for the first pane when there are two panes and maxSizes has no entry there. |
| `minSecondary` | number | `0` | Minimum for the second pane when there are two panes and minSizes has no entry there. |
| `maxSecondary` | number | `1` | Maximum for the second pane when there are two panes and maxSizes has no entry there. |
| `handle` | string | `''` | Empty is a thin gutter. icon is a thicker bar with a grip. Any other word is the thin gutter.<br>Values: `''`, `'icon'` |
| `disabled` | boolean | `false` | The separators do not drag. |

## Slots

| Name | Description |
| --- | --- |
| `start` | The first pane. The same pane also accepts the slot named 0. |
| `end` | The last pane. The same pane also accepts the slot named with its index. |
| `0` | Each pane has a slot named with its index. A middle pane has only that name. |

## Events

| Name | Data |
| --- | --- |
| `splitter:change` | `primarySize: number, sizes: number[], index: number` |

## Notes

Per-panel min/max: minSizes[] / maxSizes[]. 2-pane aliases minPrimary / maxPrimary / minSecondary / maxSecondary apply only when there are two panes. Slots: pane 0 also name="start", last pane also name="end", every pane name="${index}". N-1 separators. handle: '' (default 0.35rem gutter) or 'icon' (thicker bar + ui-icon grip). splitter:change { primarySize, sizes, index } — primarySize stays the existing key; sizes and index are added for N-pane. Quiet at rest: emit only from user commits, never from connect/normalise.

</i0-component-readme>
