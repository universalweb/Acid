<i0-component-readme name="tree-table" tag="ui-tree-table" version="1.3.7">

# tree-table — `ui-tree-table`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tree-table` |
| **Class** | `UITreeTable` |
| **Version** | 1.3.7 |
| **Author** | Thomas Marchi |
| **Date** | 2026-12-05 |

A table of nested rows. The name column indents with the branch, and the other columns sit beside it. A press anywhere on a branch row opens or closes it. The arrow keys move between the rows and open or close a branch.

## Installation / Usage

### Basic

```html
<ui-tree-table
  .state.items=${this.state.nodes}
  .state.columns=${this.state.columns}
  .state.expandDepth=${1}
  .state.value=${this.state.picked}
  @tree-table:select=${this.handleSelect}></ui-tree-table>
```

```js
// tree-table:select detail.data is value, id, item.
// The table writes value. The handler writes the parent's key. The table holds each row.
static state = {
  picked: '',
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'size',
      label: 'Size',
      align: 'end',
    },
    {
      key: 'kind',
      label: 'Kind',
    },
  ],
  nodes: [
    {
      id: 'src',
      label: 'src',
      icon: 'folder',
      size: '12kb',
      kind: 'Folder',
      children: [
        {
          id: 'app',
          label: 'app.js',
          icon: 'file',
          size: '12kb',
          kind: 'js',
        },
      ],
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Examples

### Select

```html
<button type="button" @click=${this.handlePick}>Select app.js</button>
<ui-tree-table
  .state.items=${this.state.nodes}
  .state.columns=${this.state.columns}
  .state.value=${this.state.picked}
  @tree-table:select=${this.handleSelect}></ui-tree-table>
```

```js
// tree-table:select detail.data is value, id, item.
static state = {
  picked: '',
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'size',
      label: 'Size',
      align: 'end',
    },
  ],
  nodes: [
    {
      id: 'src',
      label: 'src',
      children: [
        {
          id: 'app',
          label: 'app.js',
          size: '12kb',
        },
      ],
    },
  ],
};
handlePick() {
  this.state.picked = 'app';
}
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

### Columns

```html
<ui-tree-table
  .state.items=${this.state.files}
  .state.columns=${this.state.columns}
  .state.sortable=${true}></ui-tree-table>
```

```js
static state = {
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'modified',
      label: 'Modified',
      sortAs: 'date',
    },
    {
      key: 'bytes',
      label: 'Size',
      align: 'end',
    },
    {
      key: 'kind',
      label: 'Kind',
    },
  ],
  files: [
    {
      id: 'src',
      label: 'src',
      icon: 'folder',
      bytes: 29594,
      modified: '2026-11-10T09:24',
      kind: 'Folder',
      children: [
        {
          id: 'app',
          label: 'app.js',
          icon: 'brand-javascript',
          bytes: 12595,
          modified: '2026-11-10T09:24',
          kind: 'JavaScript',
        },
      ],
    },
  ],
};
```

### Sort

```html
<ui-tree-table
  .state.items=${this.state.files}
  .state.columns=${this.state.columns}
  .state.sortable=${true}
  .state.sortKey=${'bytes'}
  .state.sortDirection=${'desc'}
  @tree-table:sort=${this.handleSort}></ui-tree-table>
```

```js
// tree-table:sort detail.data is value, direction.
static state = {
  sortedBy: 'bytes desc',
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'bytes',
      label: 'Size',
      align: 'end',
    },
    {
      key: 'kind',
      label: 'Kind',
      sortable: false,
    },
  ],
};
handleSort(domEvent) {
  const data = domEvent.detail.data;
  this.state.sortedBy = `${data.value} ${data.direction}`;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Nodes. Each is { id, label, icon?, value?, children?, disabled? } plus one field per extra column. value falls back to id. A new array keeps the open branches. Nodes the table never held open to expandDepth. The table keeps which branches are open and does not write that onto the item.<br>`id?` string — The node id. Empty keeps value.<br>`label?` string — The name cell. value falls back to id.<br>`icon?` string — The row icon. It is not its own column.<br>`value?` string — The selection value. Empty keeps id.<br>`children?` array — The child nodes.<br>`disabled?` boolean — True blocks the row. |
| `columns` | array | `[]` | Columns. Each is { key, label, align, width, sortable, sortAs (auto, text, number or date), renderCell }. key label is the name column. key icon is the row icon and is not its own column. A column's own sortable wins. renderCell returns the cell's text, or a component class is mounted in the cell.<br>`key` string — The node field. key label is the name column. key icon is the row icon and is not its own column.<br>`label?` string — The header words. Empty on the name column keeps Name.<br>`align?` string — start, center or end. Empty keeps start. Any other word is set as given.<br>`width?` string — The column's track. Empty keeps the name track or the cell track.<br>`sortable?` boolean — A column's own sortable wins over the table's.<br>`sortAs?` string — auto, text, number or date. The rows sort by the field, never by the words. Any other word is auto.<br>Values: `'auto'`, `'text'`, `'number'`, `'date'`<br>`renderCell?` function — Returns the cell's text. A component class is mounted in the cell. |
| `sortable` | boolean | `false` | Every column title sorts the rows. A column's own sortable wins. A header press sorts siblings within each branch, and open branches stay open. |
| `sortKey` | string | `''` | The column the rows are sorted by. Empty keeps the order the rows came in. |
| `sortDirection` | string | `'asc'` | asc or desc. Any other word is asc.<br>Values: `'asc'`, `'desc'` |
| `serverSort` | boolean | `false` | The rows come in sorted. A press marks the column and reports tree-table:sort, and the table keeps the order items gives. |
| `rows` | array | `[]` | Written from the open branches, with cells attached. A page does not bind it.<br>`id` string — The node id.<br>`value?` string — The selection value.<br>`label` string — The name.<br>`icon?` string — The row icon.<br>`depth` number — How deep the node sits.<br>`expandable` boolean — True when the node has children.<br>`expanded` boolean — True when those children are on show.<br>`selected` boolean — True when the node is selected.<br>`focused` boolean — True on the row that holds the focus.<br>`disabled` boolean — True blocks the row.<br>`cells?` array — The cells the table attached. Each is id, key, text and align. |
| `value` | string | `''` | The selected value. A press writes it and emits tree-table:select. |
| `branchPress` | string | `'both'` | What a press anywhere on a branch row does, on any cell. both opens or closes the row and selects it. toggle opens or closes it only. select selects it only, and the caret opens it. A press on a leaf selects it. Any other word is both.<br>Values: `'both'`, `'toggle'`, `'select'` |
| `expandDepth` | number | `1` | How many levels start open. A change opens the tree again to that depth. |
| `activeIndex` | string | `''` | The table writes it. An empty id becomes the first enabled row, and a focus move writes the row id. |
| `emptyMessage` | string | `'No rows.'` | Shown when no row is visible. |

## Events

| Name | Data |
| --- | --- |
| `tree-table:select` | `value: string, id: string, item: object` |
| `tree-table:toggle` | `id: string, expanded: boolean` |
| `tree-table:sort` | `value: string, direction: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `sortBy(key, direction?)` | `string` | Sorts the siblings within each branch by one column, or with serverSort marks the column. Returns the direction it set and emits nothing.<br>`key` string — The column key. An empty key keeps the order the rows came in.<br>`direction?` string — asc or desc. With none, the sorted column turns and any other sorts ascending. |
| `activateRow(id)` |  | Selects the row and emits tree-table:select. A press, Enter and Space land here. A disabled row is never selected.<br>`id` string — The row's id. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--tree-table-cols` | `minmax(12rem, 1.6fr) minmax(5rem, 1fr)` | Written from the columns as the grid tracks. A page does not set it. |

## Hover

One glide pill marks the row under the pointer, else the row the keys reached, and fills the row band end to end, as ui-table's does (HoverPill, core/table/row-pill.css). The rows paint no hover or focus wash of their own. The keys' row adds a cyan bar along the pill's start edge, on a selected row too. A press deepens the pill, and when a branch opens or closes or the rows sort, the pill follows its row to its new place.

## Pressing a row

A press anywhere on a row is the row's press: its caret's cell, its words, another column or the space between them. A branch opens or closes and the row is selected, as branchPress says. The caret opens or closes its row without selecting it. A disabled row takes no press.

## Sort

A header press sorts siblings within each branch, and open branches stay open. tree-table:sort { value, direction } fires before anything changes and is cancelable. preventDefault leaves the header and the rows as they were. serverSort keeps the order items gives.

## Keys

The keys come from TreeKeys (uwc/tree/keys.js), which extends RowKeys (uwc/core/dom/rowKeys.js) and adds Right and Left. Up and Down step through the enabled rows and stop at the ends. Home and End go to the first and last enabled row. Right opens a closed branch, and on an open branch moves to its first child. Left closes an open branch, and otherwise moves to the parent. Enter and Space call activateRow, which selects the row and emits tree-table:select. A disabled row is never activated. A key typed into a control inside the tree, such as the filter box, stays that control's. Only the row in activeIndex is focused, so it is the one tab stop. The box around the rows is tabindex -1, and a focus that lands on that box moves to the active row.

</i0-component-readme>
