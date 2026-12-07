<i0-component-readme name="statistic-table" tag="ui-statistic-table" version="1.2.6">

# statistic-table — `ui-statistic-table`

| Field | Value |
| --- | --- |
| **Tag** | `ui-statistic-table` |
| **Class** | `UIStatisticTable` |
| **Version** | 1.2.6 |
| **Author** | Thomas Marchi |
| **Date** | 2026-12-05 |

ui-statistic-table — A table of statistics whose columns line up across every row. Each row is a ui-statistic-table-row on the table's grid, and a screen reader reads the whole as a table of rows and cells. Rows accept an array of cells, an object with a cells array, or an object keyed by column id.

## Installation / Usage

### Basic

```html
  <ui-statistic-table .state=${{
    heading: 'Operation stats',
    columns: [
      { id: 'category', label: 'category', width: '2fr' },
      { id: 'count', label: 'count' },
    ],
    items: [
      { key: 'connect', cells: ['connect', 500] },
      { key: 'render', cells: ['render', 320] },
    ],
    density: 'compact',
    icon: 'activity',
  }}></ui-statistic-table>
```

```js
  import { UIStatisticTable } from './index.js';
  const host = new UIStatisticTable({ heading: 'Operation stats', columns, items });
  document.body.append(host);
```

## Examples

### Sort

```html
<ui-statistic-table
  .state.heading=${'VALIDATORS'}
  .state.hint=${'press a column to sort'}
  .state.columns=${this.state.columns}
  .state.items=${this.state.rows}
  .state.sortable=${true}
  .state.sortKey=${'stake'}
  .state.sortDirection=${'desc'}></ui-statistic-table>
```

```js
static state = {
  columns: [
    {
      id: 'validator',
      label: 'VALIDATOR',
      width: '1.4fr',
    },
    {
      id: 'stake',
      label: 'STAKE',
      width: '1fr',
    },
    {
      id: 'uptime',
      label: 'UPTIME',
      width: '0.9fr',
    },
    {
      id: 'blocks',
      label: 'BLOCKS',
      width: '0.9fr',
    },
  ],
  rows: [
    {
      key: 'atlas',
      validator: 'atlas-01',
      stake: {
        text: '1.24M',
        value: 1240000,
      },
      uptime: {
        text: '99.98%',
        value: 99.98,
      },
      blocks: {
        text: '18,420',
        value: 18420,
      },
    },
    {
      key: 'boreal',
      validator: 'boreal',
      stake: {
        text: '864K',
        value: 864000,
      },
      uptime: {
        text: '99.91%',
        value: 99.91,
      },
      blocks: {
        text: '12,904',
        value: 12904,
      },
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | array | `[]` | Column descriptors: id, label, width, sortable (a column's own boolean wins), sortAs (auto, text, number or date). A column's key is its id, else its index.<br>`id?` string — The column key. Empty keeps the column place. A row cell is the row value at this id.<br>`label?` string — The header. Empty keeps the id.<br>`width?` string — The column track, such as 1fr. Empty keeps 1fr.<br>`align?` string — start, center or end. Empty keeps start.<br>Values: `'start'`, `'center'`, `'end'`<br>`sortable?` boolean — Whether a press on the header sorts by this column. Empty keeps the table sortable.<br>`sortAs?` string — auto, text, number or date. How the column values are compared.<br>Values: `'auto'`, `'text'`, `'number'`, `'date'` |
| `sortable` | boolean | `false` | Every column title sorts the rows. A column's own sortable wins. |
| `sortKey` | string | `''` | The column the rows are sorted by. Empty keeps the order the rows came in. |
| `sortDirection` | string | `'asc'` | asc or desc. Any other word is asc.<br>Values: `'asc'`, `'desc'` |
| `serverSort` | boolean | `false` | The rows come in sorted. A press marks the column and reports statistic-table:sort, and the table keeps the order items gives. |
| `heading` | string | `''` | The title. It names the table. Empty leaves the title out. |
| `hint` | string | `''` | A line under the title. Empty leaves it out. |
| `icon` | string | `''` | A ui-icon name at the end of the title. Empty draws none. |
| `items` | array | `[]` | The rows. An entry is a list of cells, { key, cells }, or an object keyed by column id. Empty shows emptyMessage. |
| `emptyMessage` | string | `'no rows'` | The words when there are no rows. |
| `density` | string | `'normal'` | compact tightens the rows. Empty and any other word are normal.<br>Values: `'normal'`, `'compact'` |

## Events

| Name | Data |
| --- | --- |
| `statistic-table:sort` | `value: string, direction: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `sortBy(key, direction?)` | `string` | Sorts the rows by one column, or with serverSort marks the column. Returns the direction it set and emits nothing.<br>`key` string — The column key. An empty key keeps the order the rows came in.<br>`direction?` string — asc or desc. With none, the sorted column turns and any other sorts ascending. |

## Options

density is normal or compact. A row or cell tone paints the bid or ask colour. icon is a Lucide name shown at the top end of the title area ('' for none). emptyMessage shows when there are no rows.

## Sort

statistic-table:sort { value, direction } fires before anything changes and is cancelable. preventDefault leaves the header and the rows as they were.

</i0-component-readme>
