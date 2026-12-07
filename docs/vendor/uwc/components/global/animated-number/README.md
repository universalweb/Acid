<i0-component-readme name="animated-number" tag="ui-animated-number" version="1.0.2">

# animated-number — `ui-animated-number`

| Field | Value |
| --- | --- |
| **Tag** | `ui-animated-number` |
| **Class** | `UIAnimatedNumber` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A number that counts up to its value. Changing value rolls the count again.

## Installation / Usage

### Basic

```html
<ui-animated-number .state.value=${this.state.total}></ui-animated-number>
```

```js
static state = {
  total: 1280,
};
```

## Examples

### A cost

```html
<ui-animated-number
  .state.value=${this.state.total}
  .state.decimals=${2}
  .state.pre=${'$'}
  .state.suffix=${' VIAT'}></ui-animated-number>
```

```js
static state = {
  total: 12.5,
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | The number the count rolls to. |
| `decimals` | number | `0` | Digits after the decimal point. |
| `pre` | string | `''` | Text before the number. |
| `suffix` | string | `''` | Text after the number. |
| `group` | boolean | `true` | Groups thousands. false prints the digits plain. |
| `duration` | number | `900` | Roll length in milliseconds. Reduced motion jumps to the value. |
| `shown` | number | `0` | Written while the count rolls. A page does not bind it. |

</i0-component-readme>
