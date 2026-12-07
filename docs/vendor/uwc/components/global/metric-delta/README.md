<i0-component-readme name="metric-delta" tag="ui-metric-delta" version="1.0.3">

# metric-delta — `ui-metric-delta`

| Field | Value |
| --- | --- |
| **Tag** | `ui-metric-delta` |
| **Class** | `UIMetricDelta` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A signed change, as a pill or as text. The arrow points the way the number moved, and the tone says whether that is good: invert treats a fall as good. No delta, or a delta of 0, draws nothing.

## Installation / Usage

### Pill

```html
  <ui-metric-delta .state.delta=${this.state.rise} .state.suffix=${this.state.suffix}></ui-metric-delta>
  <ui-metric-delta .state.delta=${this.state.fall} .state.suffix=${this.state.suffix} .state.invert=${this.state.invert}></ui-metric-delta>
```

```js
  static state = {
    rise: 1.8,
    fall: -3.1,
    suffix: '%',
    invert: true,
  };
```

## Examples

### Text

```html
  <ui-metric-delta .state.variant=${this.state.variant} .state.delta=${this.state.delta} .state.suffix=${this.state.suffix}></ui-metric-delta>
```

```js
  static state = {
    variant: 'text',
    delta: -0.1,
    suffix: '%',
  };
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `delta` | number \| null | `null` | The signed change. No number, or 0, draws nothing. |
| `suffix` | string | `'%'` | What follows the amount. |
| `invert` | boolean | `false` | A fall is good (costs, latency). The tone flips. The arrow still points the way the number moved. |
| `variant` | string | `'pill'` | pill is an arrow and the signed amount, in a pill in the tone. text is a triangle and the amount, in the tone. Any other word is pill.<br>Values: `'pill'`, `'text'` |
| `tooltip` | string | `''` | The hover hint. Empty leaves none. |

## Related

- `ui-metric`

</i0-component-readme>
