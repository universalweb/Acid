<i0-component-readme name="tree" tag="ui-tree" version="1.3.1">

# tree — `ui-tree`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tree` |
| **Class** | `UITree` |
| **Version** | 1.3.1 |
| **Author** | Thomas Marchi |
| **Date** | 2026-12-03 |

A list of nested items. A row selects one value, or several, and a press anywhere on a branch row opens or closes it. Only open branches are drawn. The arrow keys move between the rows and open or close a branch. A named tree submits value under single, and one entry per values item under multiple.

## Installation / Usage

### Basic

```html
<ui-tree
  .state.items=${this.state.nodes}
  .state.expandDepth=${1}
  .state.value=${this.state.picked}
  @tree:change=${this.handleChange}></ui-tree>
```

```js
// tree:change detail.data is value, values.
// tree:select detail.data is value, id, item, selected.
// The tree writes value. The handler writes the parent's key. The tree holds each node.
static state = {
  picked: '',
  nodes: [
    {
      id: 'ada',
      label: 'Ada',
      icon: 'file',
    },
    {
      id: 'team',
      label: 'Team',
      icon: 'folder',
      children: [
        {
          id: 'bea',
          label: 'Bea',
          icon: 'file',
        },
      ],
    },
  ],
};
handleChange(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Examples

### Select

```html
<button type="button" @click=${this.handleSelect}>Select Ada</button>
<ui-tree
  .state.items=${this.state.nodes}
  .state.value=${this.state.picked}
  @tree:change=${this.handleChange}></ui-tree>
```

```js
// tree:change detail.data is value, values.
static state = {
  picked: '',
  nodes: [
    {
      id: 'ada',
      label: 'Ada',
    },
    {
      id: 'bea',
      label: 'Bea',
    },
  ],
};
handleSelect() {
  this.state.picked = 'ada';
}
handleChange(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Nodes. Each is { id, label, icon?, value?, children?, disabled? }. value falls back to id. The tree keeps which branches are open and does not write that onto the item.<br>`id?` string — The node id. Empty keeps value.<br>`label?` string — The words. Empty keeps value, then id.<br>`icon?` string — A ui-icon name.<br>`value?` string — The selection value. Empty keeps id.<br>`children?` array — The child nodes. None makes a leaf.<br>`disabled?` boolean — True blocks the node. |
| `rows` | array | `[]` | Written from the open branches by flattenTree. options.order { key, direction, kind } sorts each level among its siblings. A page does not bind it.<br>`id` string — The node id.<br>`value?` string — The selection value.<br>`label` string — The words.<br>`icon?` string — The icon.<br>`depth` number — How deep the node sits. The root is 0.<br>`expandable` boolean — True when the node has children.<br>`expanded` boolean — True when those children are on show.<br>`selected` boolean — True when the node is selected.<br>`focused` boolean — True on the row that holds the focus.<br>`disabled` boolean — True blocks the row. |
| `value` | string | `''` | The selected value when multiple is off. A click writes it and emits tree:change. |
| `values` | Array<string> | `[]` | The selected values when multiple is on. A click writes the next list and emits tree:change. |
| `multiple` | boolean | `false` | Off selects one value. On toggles values. |
| `branchPress` | string | `'both'` | What a press anywhere on a branch row does. both opens or closes the row and selects it. toggle opens or closes it only. select selects it only, and the ui-disclosure-arrow caret and the arrow keys open it. A press on a leaf selects it, and under a filter, which shows every branch with a match open, a press selects a branch too. Any other word is both.<br>Values: `'both'`, `'toggle'`, `'select'` |
| `filter` | string | `''` | Seeds the search. The box writes this and emits nothing, so a parent key bound here does not hear typing. |
| `expandDepth` | number | `1` | How many levels start open. Changing it rebuilds which branches are open. |
| `activeIndex` | string | `''` | The tree writes it. An empty id becomes the first enabled row, and a focus move writes the row id. |
| `disabled` | boolean | `false` | Blocks the control. It ignores select, toggle, and keys. A disabled fieldset does the same through formDisabled. |
| `emptyMessage` | string | `'No items.'` | Shown when no row is visible. |
| `showFilter` | boolean | `false` | Shows the search box. |
| `name` | string | `''` | Form name. A named tree submits the pick, and nothing while it is empty. |
| `required` | boolean | `false` | The form rejects a tree with nothing picked. An empty value, or an empty values list, counts as empty. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `tree:select` | `value: string, id: string, item: object, selected: boolean` |
| `tree:change` | `value: any, values: array` |
| `tree:toggle` | `id: string, expanded: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--tree-root-padding` | `0.2rem` | Padding inside the tree frame. |
| `--tree-root-border` | `1px solid color-mix(in oklch, var(--text-muted) 18%, transparent)` | Border of the tree frame. |
| `--tree-root-background` | `var(--background-panel, transparent)` | Fill of the tree frame. |

## Row contract

ui-tree-node and ui-tree-table-row extend TreeRow, exported from this module. It owns a row's indent, caret, leaf and icon readings and its select and toggle events, named by eventPrefix(): tree-node:select, tree-table-row:toggle. The caret is a ui-disclosure-arrow. TreeRow owns focused, tabIndex() and focusFace() (the #face box). Only the focused row is tabindex 0.

## Pressing a row

A press anywhere on a row is the row's press: its icon, its words or the space after them. The pressed row takes the focus; a branch opens or closes and the row is selected, as branchPress says. The ui-disclosure-arrow caret opens or closes its row without selecting it. In multiple mode a press on a branch under both opens it and adds it to values, so a page that wants a folder opened without adding it uses the caret or toggle.

## Keys

The keys come from TreeKeys (uwc/tree/keys.js), which extends RowKeys (uwc/core/dom/rowKeys.js) and adds Right and Left. Up and Down step through the enabled rows and stop at the ends. Home and End go to the first and last enabled row. Right opens a closed branch, and on an open branch moves to its first child. Left closes an open branch, and otherwise moves to the parent. Enter and Space call activateRow. A key typed into a control inside the tree, such as the filter box, stays that control's. Only the row in activeIndex is focused, so it is the one tab stop. The box around the rows is tabindex -1, and a focus that lands on that box moves to the active row.

</i0-component-readme>
