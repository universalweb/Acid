<i0-component-readme name="loading-bar" tag="ui-loading-bar" version="1.1.2">

# loading-bar — `ui-loading-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-loading-bar` |
| **Class** | `UILoadingBar` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Unknown-percent activity. The default face is an indeterminate segmented bar. setProgress switches it to a known amount and emits progress-loader:change.

## Installation / Usage

### Basic

```html
<ui-loading-bar .state.aria=${this.state.busy}></ui-loading-bar>
```

```js
static state = {
  busy: {
    label: 'Saving',
  },
};
```

## Examples

### A known amount

```html
<ui-loading-bar
  .setProgress(${this.state.amount})
  @progress-loader:change=${this.handleLoad}></ui-loading-bar>
```

```js
// progress-loader:change detail.data is reason, value, min, max, ratio, indeterminate, running, animated.
static state = {
  amount: 40,
  shown: 0,
};
handleLoad(domEvent) {
  this.state.shown = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `aria` | object | `{}` | Screen-reader attributes forwarded to the inner bar. The name defaults to Loading. aria.label replaces it.<br>`label?` string — The bar name. It replaces Loading. |
| `indeterminate` | boolean | `true` | The bar shows unknown-percent motion. setProgress sets this false. |
| `tone` | string | `'accent'` | The fill, forwarded to the bar. Empty is accent. cyan is accent. Any other word paints that same cyan.<br>Values: `'primary'`, `'accent'`, `'success'`, `'danger'`, `'warning'`, `'info'`, `'neutral'` |
| `size` | string | `'md'` | The track height, forwarded to the bar. xs is a hairline. Empty and any other word are md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `variant` | string | `'solid'` | The fill's motion, forwarded to the bar. Empty and any other word are solid.<br>Values: `'solid'`, `'striped'`, `'glow'`, `'pulse'`, `'liquid'` |
| `segmentShape` | string | `'round'` | none is one continuous bar. The other shapes are a row of cells. Empty and any other word are round.<br>Values: `'none'`, `'circle'`, `'round'`, `'square'`, `'triangle'` |
| `segments` | number | `16` | How many cells a segmented face draws. The bar clamps a count to 1–48. |
| `trackFit` | string | `'fill'` | fill stretches the cells. content sizes them to the text. Empty is fill. Any other word is content.<br>Values: `'content'`, `'fill'` |
| `value` | number | `0` | The amount, on the min to max scale. Unused while indeterminate is true. setProgress writes it. |
| `min` | number | `0` | Start of the scale. |
| `max` | number | `100` | End of the scale. |
| `animated` | boolean | `true` | Motion is on. false holds the face still. |
| `running` | boolean | `true` | The motion is running. stop sets it false. |

## Events

| Name | Data |
| --- | --- |
| `progress-loader:change` |  |

</i0-component-readme>
