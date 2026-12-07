<i0-component-readme name="table" tag="ui-table" version="1.4.4">

# table — `ui-table`

| Field | Value |
| --- | --- |
| **Tag** | `ui-table` |
| **Class** | `UITable` |
| **Version** | 1.4.4 |
| **Author** | Thomas Marchi |
| **Date** | 2026-11-21 |

ui-table — A data table whose column titles can sort its rows. columns: [{ key, label, align?, renderCell?, iconKey?, iconToneKey? }]; items: row objects. renderCell is the same duality as ui-collection renderRow: a function returns a plain cell value (auto-escaped text in the <td>) or a component class is list()'d inside the <td>. Absent → String(item[key]) text. iconKey names the row field holding a ui-icon name, painted before the text in the same cell; iconToneKey names the field holding that icon's ui-icon tone. The title area shows the heading and anything slotted into caption. sortable turns the titles into sort buttons. table:sort reports a press before anything changes and is cancelable, and serverSort keeps the order items gives, for rows a server sorts.

## Installation / Usage

### Basic

```html
<ui-table
  .state.heading=${'Context'}
  .state.columns=${this.state.columns}
  .state.items=${this.state.parts}>
  <span slot="caption">45.2K of 200K</span>
</ui-table>
```

```js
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
  parts: [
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

### A row press

```html
<ui-table
  .state.columns=${this.state.columns}
  .state.items=${this.state.parts}
  @table:row-click=${this.handleRow}></ui-table>
```

```js
// table:row-click detail.data is item, index.
static state = {
  picked: '',
  columns: [
    {
      key: 'label',
      label: 'Part',
    },
  ],
  parts: [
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

### Sort

```html
<ui-table
  .state.heading=${'Services'}
  .state.columns=${this.state.columns}
  .state.items=${this.state.services}
  .state.sortable=${true}
  .state.sortKey=${'requests'}
  .state.sortDirection=${'desc'}
  @table:sort=${this.handleSort}></ui-table>
```

```js
// table:sort detail.data is value, direction.
static state = {
  sortedBy: 'requests desc',
  columns: [
    {
      key: 'label',
      label: 'Service',
    },
    {
      key: 'requests',
      label: 'Requests',
      align: 'end',
    },
    {
      key: 'latency',
      label: 'p95',
      align: 'end',
    },
    {
      key: 'deployed',
      label: 'Deployed',
      sortAs: 'date',
    },
  ],
  services: [
    {
      id: 'api',
      label: 'api-gateway',
      requests: 184200,
      latency: 42,
      deployed: '2026-11-10T08:12',
    },
    {
      id: 'auth',
      label: 'auth',
      requests: 96350,
      latency: 18,
      deployed: '2026-11-09T22:40',
    },
  ],
};
handleSort(domEvent) {
  const data = domEvent.detail.data;
  this.state.sortedBy = `${data.value} ${data.direction}`;
}
```

### Server sort

```html
<ui-table
  .state.heading=${'Services'}
  .state.columns=${this.state.columns}
  .state.items=${this.state.services}
  .state.sortable=${true}
  .state.serverSort=${true}
  .state.sortKey=${'requests'}
  .state.sortDirection=${'desc'}
  @table:sort=${this.handleSort}></ui-table>
```

```js
// table:sort detail.data is value, direction.
static state = {
  columns: [
    {
      key: 'label',
      label: 'Service',
    },
    {
      key: 'requests',
      label: 'Requests',
      align: 'end',
    },
    {
      key: 'latency',
      label: 'p95',
      align: 'end',
    },
    {
      key: 'deployed',
      label: 'Deployed',
      sortAs: 'date',
    },
  ],
  // The first page, as the server sent it with the page.
  services: [
    {
      id: 'cache',
      label: 'edge-cache',
      requests: 412300,
      latency: 6,
      deployed: '2026-11-08T11:02',
    },
    {
      id: 'search',
      label: 'search',
      requests: 251900,
      latency: 64,
      deployed: '2026-11-11T07:55',
    },
  ],
};
requested = '';
handleSort(domEvent) {
  const data = domEvent.detail.data;
  return this.loadServices(data.value, data.direction);
}
async loadServices(sort, direction) {
  const query = new URLSearchParams({
    sort,
    direction,
    limit: '6',
  });
  const url = `/api/services?${query}`;
  this.requested = url;
  const response = await fetch(url);
  if (!response.ok) {
    return;
  }
  const services = await response.json();
  // A later press asked for another order, so this answer is stale.
  if (this.requested === url) {
    this.state.services = services;
  }
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | array | `[]` | Column descriptors: key, label, align (start, center or end), sortable (a column's own boolean wins), sortAs (auto, text, number or date), renderCell (a function returns the cell's text, or a component class is mounted in the cell), iconKey, iconToneKey.<br>`key` string — The column key, and the row field it reads.<br>`label?` string — The header. Empty keeps the key.<br>`align?` string — center and end set the cell's text edge. Empty and any other word are start.<br>`sortable?` boolean — Whether a press on the header sorts by this column. Empty keeps the table sortable.<br>`sortAs?` string — How the column values are compared. Empty and any other word are auto. auto reads two numbers as numbers, two dates as dates, and anything else as text.<br>`renderCell?` Function — A function returns the cell text. A component class is mounted in the cell.<br>`iconKey?` string — The row field that names a glyph before the text.<br>`iconToneKey?` string — The row field that names that glyph tone. |
| `sortable` | boolean | `false` | Every column title sorts the rows. A column's own sortable wins. |
| `sortKey` | string | `''` | The column the rows are sorted by. Empty keeps the order the rows came in. |
| `sortDirection` | string | `'asc'` | desc only when the word is desc. Empty and any other word are asc.<br>Values: `'asc'`, `'desc'` |
| `serverSort` | boolean | `false` | The rows come in sorted: a press marks the column and reports table:sort, the table keeps the order items gives, and the rows glide into place when the sorted rows arrive. |
| `items` | array | `[]` | Row objects. A row is keyed by id, then key, then its index.<br>`id?` string — The row key. Empty keeps key, then the row place.<br>`key?` string — The row key when id is empty. |
| `pressable` | boolean | `false` | A press anywhere on a row is the row's action. The rows hold one tab stop. Up and Down move it over the drawn rows, skipping disabled rows and stopping at the ends. Home and End go to the first and last row. Enter and Space press the row. Rows show the pointer cursor. |
| `columnLines` | boolean | `false` | A 1px rule between columns, in the header and the body. --table-column-rule is none unless this is set. |
| `activeIndex` | number | `-1` | The index in items of the row that holds the tab stop. It is seeded on the first drawn row when pressable, and a press moves it. |
| `heading` | string | `''` | Title text at the start of the title area. |
| `density` | string | `'md'` | Cell padding. sm is tighter and lg is looser. Empty and any other word keep the md padding.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `emptyMessage` | string | `'No data.'` | Shown when items is empty. |

## Slots

| Name | Description |
| --- | --- |
| `caption` | Title-area content after the heading: a total, a meter, a control. The title area shows when a heading is set or this slot has content. The heading sits at the start and slotted content at the end; a slotted element with data-basis="full" takes its own line. |

## Events

| Name | Data |
| --- | --- |
| `table:row-click` | `item: object, index: number` |
| `table:sort` | `value: string, direction: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `sortBy(key, direction?)` | `string` | Sorts the rows by one column, or with serverSort marks the column the page sorts by. Returns the direction it set and emits nothing.<br>`key` string — The column key. An empty key keeps the order the rows came in.<br>`direction?` string — asc or desc. With none, the sorted column turns and any other sorts ascending. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--table-cell-pad-block` | `0.65rem` | Block padding of a cell. density sm uses 0.4rem and lg uses 0.9rem. |
| `--table-cell-pad-inline` | `0.85rem` | Inline padding of a cell. density sm uses 0.65rem and lg uses 1.1rem. |
| `--table-glass-filter` | `blur(3px)` | The backdrop filter on the see-through frame, so what shows through it is slightly blurred. styles/variables.css sets it from --slight-glass-filter; none turns it off. Reduced motion drops it, as with the house glass. |
| `--table-column-rule` | `none` | The rule on the start edge of every column but the first, header and body. none unless columnLines, which sets a 1px rule. |

## Row press

table:row-click { item, index } is the one row-press event. A pointer press emits it, and so do Enter and Space. index is the row's place in items, not the sorted place. It fires with or without pressable. With pressable, the rows hold one tab stop: Up and Down move it over the drawn rows, skipping disabled rows and stopping at the ends, Home and End go to the first and last row, and Enter and Space press the row. A press moves activeIndex, which is seeded on the first drawn row. A press on a control inside a cell stays that control's, and so does a key typed into one. A control is a link with an href, a button, a field, a summary, a label, an interactive role, or a tabindex of 0 or more. A drag that selected text is not a press.

## Hover

On every table, one glide pill follows the pointer and the keyboard focus over the rows and fills the row band end to end. It moves the frame the pointer reaches a new row and measures nothing while the pointer stays on one. The keyboard-focused row adds a cyan bar along the pill's start edge. ui-tree-table and ui-comparison-table draw the same row pill (HoverPill, core/table/row-pill.css).

## Sort

table:sort { value, direction } fires before anything changes and is cancelable. preventDefault keeps the header and the rows as they were.

## Related

- `ui-usage-table`

</i0-component-readme>
