<i0-component-readme name="table-row" tag="ui-table-row" version="1.1.3">

# table-row — `ui-table-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-table-row` |
| **Class** | `UITableRow` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One body row of a table. The table holds it and fills index and cells. press() emits table-row:click, the same press a click makes. ui-table writes pressable and focused. A body row is exposed as a row of cells to assistive tech.

## Installation / Usage

### Basic

```html
<ui-table
  .state.heading=${'Context'}
  .state.columns=${this.state.columns}
  .state.items=${this.state.rows}></ui-table>
```

```js
// The table holds each row and fills index and cells. Each cell is a table cell.
static state = {
  columns: [
    {
      key: 'label',
      label: 'Part',
    },
    {
      key: 'tokens',
      label: 'Tokens',
      align: 'end',
    },
  ],
  rows: [
    {
      id: 'system',
      label: 'System prompt',
      tokens: '3.1K',
    },
    {
      id: 'notes',
      label: 'Notes',
      tokens: '12K',
    },
  ],
};
```

## Examples

### A press

```html
<ui-table
  .state.columns=${this.state.columns}
  .state.items=${this.state.rows}
  @table:row-click=${this.handleRow}></ui-table>
```

```js
// table:row-click detail.data is item, index.
// The row emits table-row:click with the same fields. The table forwards it.
static state = {
  picked: '',
  columns: [
    {
      key: 'label',
      label: 'Part',
    },
  ],
  rows: [
    {
      id: 'system',
      label: 'System prompt',
    },
    {
      id: 'notes',
      label: 'Notes',
    },
  ],
};
handleRow(domEvent) {
  this.state.picked = domEvent.detail.data.item.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `index` | number | `0` | The row's place in the table's items. The table writes it. The click carries it. |
| `cells` | array | `[]` | Cell bags. Each is { key, text, align, icon?, iconTone? }. The table builds them from columns. The row draws one table cell per bag.<br>`key` string — The column key. The row keys the cell by it.<br>`text` string — The words in the cell.<br>`align?` string — start, center or end. Empty keeps start.<br>Values: `'start'`, `'center'`, `'end'`<br>`icon?` string — A ui-icon name painted before the text.<br>`iconTone?` string — The icon's ui-icon tone. |
| `pressable` | boolean | `false` | Written by ui-table, not by an author. Gives the row the pointer cursor and a tabindex: 0 while the row holds the table's tab stop, -1 on the rest. |
| `focused` | boolean | `false` | Written by ui-table, not by an author. The row holds the table's one tab stop. |

## Events

| Name | Data |
| --- | --- |
| `table-row:click` | `index: number, item: object` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `press()` |  | Emits table-row:click { index, item }, the same press a click makes. ui-table calls it on Enter and Space. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--table-cell-pad-block` | `0.65rem` | Block padding of a cell. The table's density sets this on the frame, and the row reads it. |
| `--table-cell-pad-inline` | `0.85rem` | Inline padding of a cell. The table's density sets this on the frame, and the row reads it. |

## Press

table-row:click { index, item } is the row's press. index is the row's place in the table's items. A press or a key on a control inside a cell stays that control's: a link with an href, a button, a field, a summary, a label, an interactive role, or a tabindex of 0 or more. A drag that selected text is not a press.

</i0-component-readme>
