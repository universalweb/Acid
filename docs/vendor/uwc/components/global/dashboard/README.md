<i0-component-readme name="dashboard" tag="ui-dashboard" version="1.0.5">

# dashboard — `ui-dashboard`

| Field | Value |
| --- | --- |
| **Tag** | `ui-dashboard` |
| **Class** | `UIDashboard` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Panels the user drags between resizable columns. The panels stay the page's own children, so a move never rebuilds one.

## Installation / Usage

### Two columns

```html
<ui-dashboard .state.columns=${this.state.columns}>
  <ui-panel slot="sales" .state.heading=${'Sales'} .state.movable=${true}></ui-panel>
  <ui-panel slot="costs" .state.heading=${'Costs'} .state.dragHandle=${true}></ui-panel>
</ui-dashboard>
```

```js
// dashboard:change detail.data is columns, panel, column.
// A move names the panel. A resize names the column and leaves panel empty.
static state = {
  columns: [
    {
      id: 'main',
      panels: ['sales'],
      resize: 'end',
    },
    {
      id: 'side',
      panels: ['costs'],
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | array | `[]` | The layout, in order: { id, panels, resize?, size? }. panels is the panel ids top to bottom. A panel no column names goes to the end of the last column. A move rewrites panels in place. A resize writes size. An empty list is one column, column-1.<br>`id` string — The column. Its section slot uses this name.<br>`panels` array — Panel ids, top to bottom. A panel no column names goes to the end of the last column.<br>`resize?` string — Which edge of the column drags. Empty does not resize.<br>`size?` number — The column size. A resize writes it. |
| `structure` | string | `''` | A layout-vocabulary structure for the row. Empty takes halves, thirds or fourths for two, three or four columns, and equal shares past that. Any other word is set on the row.<br>Values: `''`, `'halves'`, `'thirds'`, `'fourths'`, `'rule-of-thirds'`, `'rule-of-thirds-reverse'`, `'golden'`, `'golden-reverse'`, `'golden-center'`, `'golden-cascade'`, `'golden-cascade-reverse'` |
| `words` | object | `grabbed, aimed, dropped, cancelled` | What a keyboard move says. {0} is the panel. aimed fills column, column count, position and position count. cancelled is the board move's cancelled sentence unless this replaces it.<br>`grabbed` string — Said when a panel is grabbed. {0} is the panel.<br>`aimed` string — Said as the panel moves. {0} is the column, {1} the column count, {2} the position, {3} the position count.<br>`dropped` string — Said when the panel is dropped. {0} is the panel, {1} the column, {2} the position.<br>`cancelled` string — Said when the move is cancelled. |

## Slots

| Name | Description |
| --- | --- |
| `panel id` | Each child ui-panel sets slot to its id. The dashboard's cell of that name takes it, and the cell's slot is the column the panel is in. The panel stays the page's child. |

## Events

| Name | Data |
| --- | --- |
| `dashboard:change` | `columns: array, panel: string, column: string` |
| `dashboard-columns:resize` | `id: string, size: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--dashboard-gap` | `var(--space-4)` | The room between the columns and between the panels of a column. |
| `--dashboard-drop-size` | `8rem` | How tall an empty column is while a panel is moving, so the column can still take the pointer. |

## Columns

ui-dashboard-columns is the row ui-dashboard draws. Its columns are { id, resize, size, empty } and its structure is the row's. Each column is a ui-section with a slot of the column's id, so a cell that names that slot lands there. A section resize emits dashboard-columns:resize { id, size }. ui-dashboard hears it, writes that size onto its column, and emits dashboard:change with panel '' and that column. A page can use the columns on their own.

## Moves

A panel with movable asks from its title bar, and one with dragHandle asks from the grip. The ask is panel:grab, after the press has travelled, so a click never lifts the panel. A keyboard grab is panel:grab { keyboard: true }. The arrow keys, Home and End emit panel:move-key. Space or Enter drops the panel and Escape puts it back. A finished move emits dashboard:change with the panel's id and the column it landed in. The panels are never rebuilt.

## Related

- `ui-panel`
- `ui-section`
- `ui-collection`

</i0-component-readme>
