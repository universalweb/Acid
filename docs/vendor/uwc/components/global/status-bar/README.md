<i0-component-readme name="status-bar" tag="ui-status-bar" version="1.1.2">

# status-bar — `ui-status-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-status-bar` |
| **Class** | `UIStatusBar` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A bar along the bottom. items draw ui-status-cell rows in the start. The end slot is the trailing region: a ui-status-cell there is a cell on the right, such as a connection light.

## Installation / Usage

### Basic

```html
<ui-status-bar .state.items=${this.state.cells}></ui-status-bar>
```

```js
static state = {
  cells: [
    {
      label: 'Branch',
      value: 'main',
    },
  ],
};
```

## Examples

### A trailing mark

```html
<ui-status-bar .state.items=${this.state.cells} .state.dividers=${false}>
  <span slot="end">Ready</span>
</ui-status-bar>
```

```js
static state = {
  cells: [
    {
      label: 'Branch',
      value: 'main',
      tone: 'success',
    },
  ],
};
```

### A cell on the right

```html
<ui-status-bar .state.items=${this.state.cells}>
  <ui-status-cell slot="end"
    .state.icon=${'wifi'}
    .state.tone=${'success'}
    .state.glow=${true}
    .state.tooltip=${'Connected'}></ui-status-cell>
</ui-status-bar>
```

```js
static state = {
  cells: [
    {
      id: 'user',
      icon: 'user',
      value: 'admin',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Cells. Each is a ui-status-cell: { id?, label, value, icon?, glow?, tooltip?, valueClass?, tone?, variant?, dot? }. A cell keys by id, else by label, so a glyph-only cell gives an id. An item with hidden is omitted.<br>`id?` string — The cell key. Empty keys by the label, so a glyph-only cell gives an id.<br>`label?` string — The cell name. Empty leaves it out.<br>`value?` string — The cell value. Empty leaves it out.<br>`icon?` string — A glyph when nothing is slotted.<br>`glow?` boolean — True lights the glyph in the tone colour.<br>`tooltip?` string — Hover text. A cell with no label and no value is named by it.<br>`valueClass?` string — A class on the value.<br>`tone?` string — The cell tone.<br>`variant?` string — text colours the value. fill tints the whole cell.<br>`dot?` boolean — True draws a status light before the label.<br>`hidden?` boolean — True leaves the cell out. |
| `dividers` | boolean | `true` | Rules between the cells. false draws them flush. |

## Slots

| Name | Description |
| --- | --- |
| `end` | Trailing content at the bar's end. A ui-status-cell here is a cell on the right: the last child draws no divider, and a glyph-only cell with glow is a connection light. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--status-bar-bg` | `var(--background-dark)` | The bar fill. |
| `--status-bar-backdrop` | `blur(0.625rem) saturate(1.2)` | Backdrop filter. A solid fill makes it a no-op. |
| `--status-bar-border` | `var(--dark-divider)` | The line along the top edge. |
| `--status-bar-height` | `2.5rem` | The bar's block size. |
| `--status-bar-edge-inline-start` | `0px` | Where the bar's inline start sits. A layout that owns the corners sets it. Standalone chrome keeps 0. |
| `--status-bar-edge-inline-end` | `0px` | Where the bar's inline end sits. A layout that owns the corners sets it. Standalone chrome keeps 0. |
| `--status-bar-edge-block-end` | `0px` | Where the bar sits off the bottom wall. Standalone chrome keeps 0. |
| `--status-bar-radius` | `0px` | Corner radius. Standalone chrome is square. A floating layout sets the bar's radius. |
| `--status-bar-shadow` | `none` | The lift when the bar floats as a panel. Standalone chrome draws none. |

## Notes

Per-cell `hidden` drops a cell reactively (the `filter` keep-predicate), and the inter-cell separator is positional CSS (status-cell/index.css) gated by the shared `dividers` flag — no per-item enrichment.

The inset moves on `--duration-slow` and `--ease-out`, the same clock as the rail. `--status-bar-edge-inline-start`, `--status-bar-edge-inline-end` and `--status-bar-edge-block-end` place the bar, and `--status-bar-radius` and `--status-bar-shadow` float it as a panel. Each falls back to a square bar on the wall.

Cells wider than the bar scroll sideways in `.status-cells` (`overflow-x: auto`, no scrollbar). The shared adaptive inline fade marks the edge that has more cells beyond it.

</i0-component-readme>
