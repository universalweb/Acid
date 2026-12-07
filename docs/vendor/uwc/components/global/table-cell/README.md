<i0-component-readme name="table-cell" tag="ui-table-cell" version="1.1.3">

# table-cell — `ui-table-cell`

| Field | Value |
| --- | --- |
| **Tag** | `ui-table-cell` |
| **Class** | `UITableCell` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One cell of a table row. The row holds it. It paints text, or an icon and the text.

## Installation / Usage

### Basic

```html
<ui-table
  .state.columns=${this.state.columns}
  .state.items=${this.state.rows}></ui-table>
```

```js
// The table holds each row. The row holds each cell and stamps text from the column key.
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
  ],
};
```

## Examples

### An icon

```html
<ui-table
  .state.columns=${this.state.columns}
  .state.items=${this.state.rows}></ui-table>
```

```js
// iconKey names the row field for the icon. iconToneKey names the icon tone.
static state = {
  columns: [
    {
      key: 'label',
      label: 'Part',
      iconKey: 'mark',
      iconToneKey: 'markTone',
    },
  ],
  rows: [
    {
      id: 'system',
      label: 'System prompt',
      mark: 'check',
      markTone: 'success',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | string | `''` | The column key. The row uses it to tell cells apart. The cell does not paint it. |
| `text` | string | `''` | The words in the cell. The table stamps this from the column key. |
| `align` | string | `'start'` | start, center, or end. Any other word lines up at the start. The table stamps this from the column.<br>Values: `'start'`, `'center'`, `'end'` |
| `value` | any | `null` | The raw column value. The table writes it for a function hook. The cell does not read it. |
| `item` | Record<string, unknown> | `null` | The source row, handed over unchanged by the table for a function hook. The cell does not read it. |
| `tone` | string | `''` | Tone on the cell, from the tone map: accent, success, warning, danger, info or neutral. Any other word, including none, leaves the cell without a named tone. The table does not stamp it.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `icon` | string | `''` | An icon name painted before the text. The table fills it from the column's iconKey. Empty paints text only. |
| `iconTone` | string | `''` | The icon's tone: default, muted, subtle, success, warning, danger, info or accent. Any other word leaves the icon without a named tone. Empty leaves the icon's own default. The table fills it from the column's iconToneKey.<br>Values: `'default'`, `'muted'`, `'subtle'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `renderCell` | class | `null` | A component class. The cell lists inner with it. A function hook is the table's own and never reaches this key. |
| `inner` | array | `[]` | Rows for renderCell. The table stamps one bag when renderCell is a class. A page does not bind it.<br>`key` string — The column key.<br>`text` string — The cell words.<br>`align` string — start, center or end.<br>Values: `'start'`, `'center'`, `'end'`<br>`value` any — The row field before it was turned into text.<br>`item` object — The source row. |

## Notes

Light-DOM host (useShadow=false) so the <td> is a light child of this element, which itself sits in ui-table-row's shadow. display:contents is set by table-row.css (.table-row > ui-table-cell) — a document-scoped light-DOM sheet cannot pierce the row shadow to reach this host. Function / default path: flatten already stamped `text` (auto-escaped). Class path: list('inner', Class) inside the <td> — collection renderRow duality. No nested html`` in a light row.

</i0-component-readme>
