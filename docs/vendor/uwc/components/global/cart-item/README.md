<i0-component-readme name="cart-item" tag="ui-cart-item" version="1.0.3">

# cart-item — `ui-cart-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-cart-item` |
| **Class** | `UICartItem` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-cart-item — one cart line: label, price, qty stepper, remove.

## Installation / Usage

### Basic

```html
<ui-cart-item
  .state.id=${'tee'}
  .state.label=${'Atlas Tee'}
  .state.price=${48}
  .state.quantity=${this.state.quantity}
  @cart-item:change=${this.handleQuantity}></ui-cart-item>
```

```js
// cart-item:change detail.data is id, value. value is the new quantity.
static state = {
  quantity: 1,
};
handleQuantity(domEvent) {
  this.state.quantity = domEvent.detail.data.value;
}
```

## Examples

### Remove

```html
<ui-cart-item
  .state.id=${'tee'}
  .state.label=${'Atlas Tee'}
  .state.price=${48}
  @cart-item:remove=${this.handleRemove}></ui-cart-item>
```

```js
// cart-item:remove detail.data is id.
// The line stays until the parent drops it. ui-cart drops it for you.
static state = {
  removed: '',
};
handleRemove(domEvent) {
  this.state.removed = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The line id. Both events carry it. |
| `label` | string | `''` | The product name. |
| `price` | number | `0` | The unit price, painted by ui-price. |
| `quantity` | number | `1` | The stepper value. A step writes it and emits cart-item:change. |
| `currency` | string | `'USD'` | The currency code of the price. Empty uses USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `maximumQuantity` | number | `99` | The stepper's upper bound. The lower bound is 1. |

## Events

| Name | Data |
| --- | --- |
| `cart-item:change` | `id: string, value: number` |
| `cart-item:remove` | `id: string` |

</i0-component-readme>
