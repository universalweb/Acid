<i0-component-readme name="json-inspector" tag="ui-json-inspector" version="1.3.7">

# json-inspector — `ui-json-inspector`

| Field | Value |
| --- | --- |
| **Tag** | `ui-json-inspector` |
| **Class** | `UIJsonInspector` |
| **Version** | 1.3.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-json-inspector — A collapsible tree view of any value or JSON text, with search and copy. It takes any JS value or a JSON string, such as raw tx/block payloads or agent tool I/O. Type-tinted values, a per-row copy of the path, the value, or both, live search/filter, and a starting depth limit. The toolbar never sets the inspector's minimum width: the filter field takes a 12rem basis and grows into the row, and the buttons wrap under it in a narrow container. ARCHITECTURE — FLAT ROWS, PARENT OWNS THE DATA.

## Installation / Usage

### Basic

```html
<ui-json-inspector
  .data=${this.state.payload}
  .state.expandDepth=${1}
  .state.filter=${'signer'}></ui-json-inspector>
```

```js
static state = {
  payload: {
    signer: 'ada',
    block: {
      height: 4182907,
    },
  },
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `rootLabel` | string | `'root'` | Label of the top row and the first segment of every path. A change re-reads the data. |
| `expandDepth` | number | `1` | Levels open on load. A change re-reads the data. |
| `filter` | string | `''` | Search text, matched case-insensitively against keys and primitive values. Matching rows show with their ancestors. |
| `copyPath` | boolean | `true` | Shows each row's three copy buttons and builds the copy text. |
| `items` | array | `[]` | The visible rows the inspector derives, one ui-json-row each. Read it; do not write it.<br>`id` string — The row. It is the path.<br>`path` string — The path from the root.<br>`keyLabel` string — The key, or the index of an array entry.<br>`isIndex` boolean — True when the key is an array index.<br>`depth` number — How deep the row sits. The root is 0.<br>`valueType` string — The kind of value, such as string, number, array, or object.<br>`expandable` boolean — True when the row has children under the depth cap.<br>`expanded` boolean — True when those children are in the list.<br>`childCount` number — How many children the value has.<br>`preview` string — The short reading of the value.<br>`valueText` string — The copy text. Empty when copy is off.<br>`matched` boolean — True when the row itself matches the filter.<br>`copyPath` boolean — True when a row copies its path. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--json-string` | `var(--color-success, oklch(0.74 0.15 150))` | Colour of a string. It reads --color-success and keeps the oklch fallback. |
| `--json-number` | `var(--teal, oklch(0.72 0.13 220))` | Colour of a number. |
| `--json-boolean` | `light-dark(oklch(0.52 0.2 300), oklch(0.68 0.2 300))` | Colour of a boolean. A light-dark() pair, because no theme carries a purple. |
| `--json-null` | `var(--text-muted)` | Colour of null and undefined. |
| `--json-key` | `currentColor` | Colour of a key. It is currentColor. |
| `--json-index` | `var(--text-muted)` | Colour of an array index. |
| `--json-match-bg` | `color-mix(in oklab, var(--color-warning, oklch(0.8 0.16 85)) 24%, transparent)` | Fill of a row that matches the search. A 24% mix of --color-warning, keeping the oklch fallback. |
| `--json-row-hover` | `color-mix(in oklab, currentColor 7%, transparent)` | Fill of a row under the pointer. |
| `--json-indent` | `1.05rem` | Indent of a row per level. The row multiplies it by --depth. |
| `--json-max-height` | `24rem` | Block size cap of the tree. A row does not read it. |

## Data

`.data` is a plain property, not state: `.data=${payload}` keeps the object's identity, so a cycle shows [Circular] instead of hanging. A JSON string is parsed; any other string stays a string. A new value resets the expansion to expandDepth.

## Search

The filter keeps matching rows and their ancestors. Ancestors open on their own; a match with no matching children stays closed. Every row still toggles under a filter: a click opens a closed match to all of its children, unfiltered, and closes an ancestor the search opened. Expand all and Collapse all act on the filtered tree. Those toggles last until the filter text changes. Clearing the filter returns the tree to the expansion it had before the search.

## Copy

Each row has three copy buttons. Before the key, the path: `root.block.transactions[0].hash` (a key that is not an identifier is bracketed and quoted). Before the value, the value alone. At the end of the row, the path and the value: `root.block.height: 4182907`. A string is copied whole as JSON, even when the preview is cut short. A container is pretty JSON with [Circular] where the tree shows a cycle; BigInt keeps its n. The text is built once per row for each data value, and only while copyPath is true.

## Methods

expandAll() opens every container; collapseAll() closes them; clearFilter() empties the search.

## Notes

The component holds the value + the expand-set and re-flattens the *visible* nodes into `items`; each row is a <ui-json-row> carrying only primitive display fields (a string preview, value type, value text, depth, path) — NEVER the live subtree. That keeps the keyed-list diff cheap and sidesteps deep-cloning a payload into every node (the wrong fit for recursive child-nesting on large inputs). BOUNDED — every walk stops at MAX_DEPTH, so a pathologically deep (or cyclic) payload can't overrun the stack / hang the tab. THAT cap is the guarantee. A cycle assigned RAW (identity intact) is additionally labelled `[Circular]` by an ancestor-scoped `seen` set — but data arriving through another component's reactive state is a lazy clone that mints infinite distinct wrappers, defeating identity, so there MAX_DEPTH alone holds the line. (`data` is held as a plain field, not reactive state, precisely so a raw assignment keeps real identity.)

## Related

- `ui-json-row`

</i0-component-readme>
