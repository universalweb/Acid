<i0-component-readme name="checkout-summary" tag="ui-checkout-summary" version="1.0.2">

# checkout-summary — `ui-checkout-summary`

| Field | Value |
| --- | --- |
| **Tag** | `ui-checkout-summary` |
| **Class** | `UICheckoutSummary` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-checkout-summary — subtotal / tax / total + submit. Composes ui-price and ui-button. Caller supplies the figures.

## Installation / Usage

### Basic

```html
<ui-checkout-summary
  .state.subtotal=${96}
  .state.tax=${8}
  .state.total=${104}></ui-checkout-summary>
```

## Examples

### Submit

```html
<ui-checkout-summary
  .state.subtotal=${96}
  .state.tax=${8}
  .state.total=${104}
  .state.submitLabel=${'Pay now'}
  .state.busy=${this.state.busy}
  @checkout-summary:submit=${this.handleSubmit}></ui-checkout-summary>
```

```js
// checkout-summary:submit detail.data is subtotal, tax, total.
// placeOrder is the app's own method.
static state = {
  busy: false,
};
async handleSubmit(domEvent) {
  this.state.busy = true;
  try {
    await this.placeOrder(domEvent.detail.data);
  } finally {
    this.state.busy = false;
  }
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `'Summary'` | The title. |
| `subtotal` | number | `0` | The subtotal row. |
| `tax` | number | `0` | The tax row. |
| `total` | number | `0` | The total row. The summary does not add subtotal and tax. The parent supplies all three figures. |
| `currency` | string | `'USD'` | The currency code of all three rows. Empty uses USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `submitLabel` | string | `'Checkout'` | The button words. |
| `busy` | boolean | `false` | Disables the button and shows its loading state, so a second press does not submit again. The parent sets it while the order is in flight and clears it after. |

## Events

| Name | Data |
| --- | --- |
| `checkout-summary:submit` | `subtotal: number, tax: number, total: number` |

</i0-component-readme>
