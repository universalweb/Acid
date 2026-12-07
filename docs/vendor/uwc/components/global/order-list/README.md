<i0-component-readme name="order-list" tag="ui-order-list" version="1.1.8">

# order-list — `ui-order-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-order-list` |
| **Class** | `UIOrderList` |
| **Version** | 1.1.8 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

An ordered list of rows. The up and down buttons and a drag commit a new order.

## Installation / Usage

### Basic

```html
<ui-order-list
  .state.heading=${'Stops'}
  .state.items=${this.state.rows}
  @order-list:change=${this.handleChange}></ui-order-list>
```

```js
// order-list:change detail.data is items, from, to.
// The list splices the same array. Each row is an order item.
static state = {
  rows: [
    {
      id: 'north',
      label: 'North',
    },
    {
      id: 'south',
      label: 'South',
    },
  ],
};
handleChange(domEvent) {
  this.state.rows = domEvent.detail.data.items;
}
```

## Examples

### A disabled row

```html
<ui-order-list .state.items=${this.state.rows}></ui-order-list>
```

```js
static state = {
  rows: [
    {
      id: 'north',
      label: 'North',
      disabled: true,
    },
    {
      id: 'south',
      label: 'South',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Rows. Each is { id?, label, value?, disabled?, selected? }. A move splices this array in place.<br>`id?` string — Row id. Empty falls through to the label, then the value.<br>`label` string — The row text.<br>`value?` string — A name kept when the label is empty.<br>`disabled?` boolean — The row cannot be selected or moved.<br>`selected?` boolean — The row is selected. |
| `heading` | string | `''` | Title above the rows. Empty leaves it out. |

## Events

| Name | Data |
| --- | --- |
| `order-list:input` | `items: array, from: number, to: number` |
| `order-list:change` | `items: array, from: number, to: number` |
| `order-list:drop` | `items: array, from: number, to: number, id: string, clientX: number, clientY: number` |

</i0-component-readme>
