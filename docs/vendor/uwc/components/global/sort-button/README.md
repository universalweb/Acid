<i0-component-readme name="sort-button" tag="ui-sort-button" version="1.0.2">

# sort-button — `ui-sort-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-sort-button` |
| **Class** | `UISortButton` |
| **Version** | 1.0.2 |
| **Author** | Thomas Marchi |
| **Date** | 2026-11-21 |

ui-sort-button — A column title that asks for a sort: a press names its column and the next direction, and whatever owns the rows sorts them. The arrow shows on hover and while sorted, up for ascending and down for descending. The button never changes its own state, and its owner passes sorted and direction back. In a header cell, the cell lends its padding through the CSS variables; out of a cell, set them yourself.

## Installation / Usage

### Sort bar

```html
<div data-direction="row" data-wrap data-gap="xs" data-align="center" @sort-button:change=${this.handleSort}>
  <ui-text .state.variant=${'caption'} .state.tone=${'muted'}>Sort by</ui-text>
  <ui-sort-button .state.label=${'Service'} .state.value=${'label'} .state.sorted=${this.state.sortKey === 'label'} .state.direction=${this.state.sortDirection}></ui-sort-button>
  <ui-sort-button .state.label=${'Requests'} .state.value=${'requests'} .state.sorted=${this.state.sortKey === 'requests'} .state.direction=${this.state.sortDirection}></ui-sort-button>
  <ui-sort-button .state.label=${'Deployed'} .state.value=${'deployed'} .state.sorted=${this.state.sortKey === 'deployed'} .state.direction=${this.state.sortDirection}></ui-sort-button>
</div>
<ui-text .state.variant=${'caption'}>${this.state.order}</ui-text>
```

```js
// sort-button:change detail.data is value and the next direction.
static state = {
  sortKey: 'label',
  sortDirection: 'asc',
  services: [
    {
      label: 'api-gateway',
      requests: 184200,
      deployed: '2026-11-10T08:12',
    },
    {
      label: 'auth',
      requests: 96350,
      deployed: '2026-11-09T22:40',
    },
  ],
  order: 'api-gateway · auth',
};
handleSort(domEvent) {
  const data = domEvent.detail.data;
  const services = sortRows(this.state.services, data.value, data.direction);
  const labels = [];
  const serviceCount = services.length;
  for (let index = 0; index < serviceCount; index += 1) {
    labels.push(services[index].label);
  }
  this.assignState({
    sortKey: data.value,
    sortDirection: data.direction,
    order: labels.join(' · '),
  });
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `''` | The column title. |
| `value` | string | `''` | The column key a press names. |
| `sorted` | boolean | `false` | The rows are sorted by this column. The owner sets it. A press does not. |
| `direction` | string | `'asc'` | The arrow points up for ascending and down for descending. Empty and any other word are asc. A press reports the other direction when the column is sorted, and asc on any other.<br>Values: `'asc'`, `'desc'` |
| `align` | string | `'start'` | end keeps the words on the end edge and puts the arrow before them. Empty and any other word are start.<br>Values: `'start'`, `'end'` |

## Events

| Name | Data |
| --- | --- |
| `sort-button:change` | `value: string, direction: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--sort-button-padding-block` | `0` | Block padding. 0 until the cell or the row sets it. A header cell lends its own padding through this. Outside a cell, set it yourself. |
| `--sort-button-padding-inline` | `0` | Inline padding. 0 until the cell or the row sets it. A header cell lends its own padding through this. Outside a cell, set it yourself. |
| `--sort-button-radius` | `0` | Corner radius of the press. 0 until the cell or the row sets it, so a hover wash never hugs the text. |

## Related

- `ui-table`
- `ui-tree-table`
- `ui-statistic-table`
- `ui-collection`

</i0-component-readme>
