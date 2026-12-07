<i0-component-readme name="spinner" tag="ui-spinner" version="1.0.3">

# spinner — `ui-spinner`

| Field | Value |
| --- | --- |
| **Tag** | `ui-spinner` |
| **Class** | `UISpinner` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-spinner — loading indicator. Indeterminate ring (or bars) by default; a finite value paints a determinate arc (progressbar). Size, stroke, speed, tone, optional label.

## Installation / Usage

### Basic

```html
<ui-spinner .state.label=${'Loading'}></ui-spinner>
```

## Examples

### A known amount

```html
<ui-spinner
  .state.value=${this.state.amount}
  .state.min=${0}
  .state.max=${100}
  .state.label=${'Saving'}></ui-spinner>
```

```js
static state = {
  amount: 40,
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `''` | Caption beside the mark. Empty still names it Loading for assistive tech. |
| `size` | string | `'md'` | Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `variant` | string | `'ring'` | bars is the bar mark. Any other word is the ring. A finite value always paints the ring.<br>Values: `'ring'`, `'bars'` |
| `value` | number\|null | `null` | null keeps the motion indeterminate. A finite number paints a determinate arc. |
| `min` | number | `0` | Start of the scale for a finite value. |
| `max` | number | `100` | End of the scale. A max that is not above min becomes min plus 100. |
| `stroke` | string\|number | `'md'` | sm, md, or lg. A positive number sets the stroke width. Any other word is md. |
| `speed` | string | `'md'` | How fast the indeterminate motion turns. Any other word is md. A finite value does not use it.<br>Values: `'slow'`, `'md'`, `'fast'` |
| `tone` | string | `''` | Empty and any other word keep the current colour.<br>Values: `''`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |

</i0-component-readme>
