<i0-component-readme name="cart" tag="ui-cart" version="1.1.3">

# cart — `ui-cart`

| Field | Value |
| --- | --- |
| **Tag** | `ui-cart` |
| **Class** | `UICart` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-cart — shopping cart. Renders items as ui-cart-item via list().

## Installation / Usage

### Basic

```html
<ui-cart
  .state.heading=${'Cart'}
  .state.items=${this.state.lines}
  @cart:change=${this.handleCart}></ui-cart>
```

```js
// cart:change detail.data is items, the new array after a quantity change or a removal.
static state = {
  lines: [
    {
      id: 'tee',
      label: 'Atlas Tee',
      price: 48,
      quantity: 1,
    },
    {
      id: 'cap',
      label: 'Field Cap',
      price: 24,
      quantity: 2,
    },
  ],
};
handleCart(domEvent) {
  this.state.lines = domEvent.detail.data.items;
}
```

## Examples

### With a total

```html
<ui-cart
  .state.items=${this.state.lines}
  @cart:change=${this.handleCart}></ui-cart>
<ui-checkout-summary
  .state.subtotal=${this.state.subtotal}
  .state.total=${this.state.subtotal}></ui-checkout-summary>
```

```js
// cart:change detail.data is items.
static state = {
  subtotal: 96,
  lines: [
    {
      id: 'tee',
      label: 'Atlas Tee',
      price: 48,
      quantity: 2,
    },
  ],
};
handleCart(domEvent) {
  const items = domEvent.detail.data.items;
  const count = items.length;
  let subtotal = 0;
  for (let index = 0; index < count; index += 1) {
    subtotal += items[index].price * items[index].quantity;
  }
  this.state.lines = items;
  this.state.subtotal = subtotal;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The title above the lines. Empty hides it. |
| `items` | array | `[]` | The lines. Each is { id, label, price, quantity, currency?, maximumQuantity? } and renders as a ui-cart-item. A quantity change or a removal replaces this array and emits cart:change. The parent's own array is not written.<br>`id` string — The line id on cart:change and cart-item:remove.<br>`label` string — The line words.<br>`price` number — The unit price.<br>`quantity` number — How many. A change replaces this array.<br>`currency?` string — The price currency. Empty is USD.<br>`maximumQuantity?` number — The stepper cap. Empty is 99. |
| `currency` | string | `'USD'` | The currency of a line that names none. A line's own currency wins. Empty uses USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |

## Events

| Name | Data |
| --- | --- |
| `cart:change` | `items: array` |
| `cart:remove` | `id: string` |

</i0-component-readme>
