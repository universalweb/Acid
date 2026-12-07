<i0-component-readme name="json-row" tag="ui-json-row" version="1.2.3">

# json-row — `ui-json-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-json-row` |
| **Class** | `UIJsonRow` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-json-row — one flat row of a ui-json-inspector tree. It carries only primitive display fields (key label, preview, value type, value text, depth, path), never the live subtree, and owns its caret, its three copy buttons (the path, the value, or both) and their copied flash; a click asks for the opposite state through json-row:toggle.

## Installation / Usage

### Inside the inspector

```html
<ui-json-inspector .data=${this.state.payload} .state.expandDepth=${1}></ui-json-inspector>
```

```js
// The inspector renders one ui-json-row per visible node.
// json-row:toggle detail.data is path, expanded. The inspector owns the toggle.
static state = {
  payload: {
    block: {
      height: 4182907,
    },
  },
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `keyLabel` | string | `''` | The key, or the index of an array item. |
| `isIndex` | boolean | `false` | The key is an array index; it paints muted. |
| `preview` | string | `''` | Display text of the value. A string longer than 60 characters ends in an ellipsis. |
| `valueType` | string | `'string'` | string, number, boolean, null, undefined, object, array or function. Tints the value through data-type. Any other word is set and keeps the row colour.<br>Values: `'string'`, `'number'`, `'boolean'`, `'null'`, `'undefined'`, `'object'`, `'array'`, `'function'` |
| `valueText` | string | `''` | The whole value as text: a string's JSON, a container's pretty JSON. The copy before the value copies it; the copy at the end appends it to the path. |
| `depth` | number | `0` | Nesting level. Indents the row (--depth) and sets aria-level. |
| `expandable` | boolean | `false` | The value has children. Only an expandable row answers a click, and only it shows a pointer. |
| `expanded` | boolean | `false` | The children are showing. The inspector writes it. |
| `path` | string | `''` | Accessor path from the root, such as root.block["gas price"]. The copy before the key copies it. |
| `childCount` | number | `0` | Number of children. |
| `matched` | boolean | `false` | The row matches the search and is highlighted. |
| `copyPath` | boolean | `true` | Shows the three copy buttons. |

## Events

| Name | Data |
| --- | --- |
| `json-row:toggle` | `path: string, expanded: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--json-row-hover` | `color-mix(in oklab, currentColor 7%, transparent)` | Row fill under the pointer. |
| `--json-match-bg` | `color-mix(in oklab, gold 24%, transparent)` | Fill of a row that matches the search. |
| `--json-indent` | `1.05rem` | Indent per level of depth. |

## Row

A click anywhere on an expandable row asks for the opposite state: json-row:toggle carries the path and the requested expanded value, and the inspector decides what shows. The row never selects text, because a click toggles it and the copy buttons carry the text. The caret is a ui-button in the ghost muted tone that holds a ui-disclosure-arrow. It is the keyboard toggle and is named Expand <key> or Collapse <key>. A leaf keeps the caret's box, hidden, so keys line up down the tree.

## Copy

The button before the key copies the path. The button before the value copies the value alone. The button at the end copies `path: value`. Both value copies read valueText, so a long string is copied whole. All three appear on hover or focus and keep their box while hidden, so keys and values line up across rows. A click on any of them never toggles the row.

## Related

- `ui-json-inspector`
- `ui-copy-button`
- `ui-button`
- `ui-disclosure-arrow`

</i0-component-readme>
