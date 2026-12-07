<i0-component-readme name="filter-grid" tag="ui-filter-grid" version="1.1.1">

# filter-grid — `ui-filter-grid`

| Field | Value |
| --- | --- |
| **Tag** | `ui-filter-grid` |
| **Class** | `UIFilterGrid` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-filter-grid — ui-filter-bar laid out as a grid. Every filter is a cell of equal width, filled by its control, so a line of filters ends on one edge. A wide filter takes its own line. The descriptors, the value and the events are the bar's. It joins forms like ui-filter-bar.

## Installation / Usage

### Basic

```html
<ui-filter-grid
  .state.minimumColumnWidth=${this.state.minimumColumnWidth}
  .state.columns=${this.state.columns}
  .state.filters=${this.state.filters}
  @filter-bar:change=${this.handleFilters}></ui-filter-grid>
```

```js
// filter-bar:change detail.data is value, the criteria keyed by each filter.
static state = {
  minimumColumnWidth: '12rem',
  columns: 0,
  filters: [
    {
      key: 'q',
      type: 'search',
      label: 'Search',
      wide: true,
    },
    {
      key: 'status',
      type: 'select',
      label: 'Status',
    },
  ],
};
handleFilters(domEvent) {
  this.state.value = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `minimumColumnWidth` | string | `'12rem'` | The narrowest a column may be. Empty is 12rem. Any other length works. Filters that do not fit go to the next line at the same width.<br>Values: `'8rem'`, `'12rem'`, `'16rem'` |
| `columns` | number | `0` | 0 fits as many columns as the width holds. A number caps them, and never above the cell count. |

## Events

| Name | Data |
| --- | --- |
| `filter-bar:change` | `value: object` |

## Grid

The row is a grid. Each cell is filled by its control. minimumColumnWidth is written as --filter-bar-column, and the cell count, capped by columns, as --filter-bar-cells, so a line that holds every cell ends flush. A descriptor with wide true spans the line. columns 0 means as many as fit.

## Related

- `ui-filter-bar`

</i0-component-readme>
