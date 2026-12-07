<i0-component-readme name="price" tag="ui-price" version="1.1.2">

# price — `ui-price`

| Field | Value |
| --- | --- |
| **Tag** | `ui-price` |
| **Class** | `UIPrice` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-price — formatted currency amount. Blank-slate primitive; the caller supplies `amount` and `currency`. Optional `original` paints a strike-through compare price and a computed discount percent.

## Installation / Usage

### Basic

```html
<ui-price
  .state.amount=${1299}
  .state.currency=${'USD'}
  .state.size=${'lg'}></ui-price>
```

## Examples

### A sale

```html
<ui-price
  .state.amount=${2590}
  .state.original=${4317}></ui-price>
```

### A plan price

```html
<ui-price
  .state.amount=${399}
  .state.trim=${true}
  .state.cadence=${'Once'}
  .state.size=${'display'}></ui-price>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `amount` | number | `0` | The price, formatted as currency in en-US: 1299 paints $1,299.00. A value that is not a number paints nothing. |
| `currency` | string | `'USD'` | The currency code. Empty uses USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `original` | number | `null` | A compare price, struck through before the amount. Hidden when empty, not a number, or equal to amount. |
| `showPercent` | boolean | `true` | Shows the discount beside a compare price, rounded: 2590 against 4317 paints -40%. The percent shows only when original is above amount. false hides it. |
| `size` | string | `'md'` | display is the pricing-tier size, on the scale of the display text variant. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'`, `'display'` |
| `cadence` | string | `''` | Small caps after the amount, on its baseline. Empty hides it. |
| `trim` | boolean | `false` | True drops the fraction of a whole amount: $399, not $399.00. An amount with cents keeps both digits. |

</i0-component-readme>
