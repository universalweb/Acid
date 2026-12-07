<i0-component-readme name="number-stepper" tag="ui-number-stepper" version="2.0.12">

# number-stepper — `ui-number-stepper`

| Field | Value |
| --- | --- |
| **Tag** | `ui-number-stepper` |
| **Class** | `UINumberStepper` |
| **Version** | 2.0.12 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

ui-number-stepper — a numeric field with step buttons. variant, orientation, glyphs and size change the face. The field is a spinbutton.

## Installation / Usage

### Basic

```html
<ui-number-stepper
  .state.value=${this.state.qty}
  .state.min=${this.state.min}
  .state.max=${this.state.max}
  @number-stepper:change=${this.handleQty}></ui-number-stepper>
```

```js
// number-stepper:change detail.data is value.
static state = {
  qty: 1,
  min: 0,
  max: 10,
};
handleQty(domEvent) {
  this.state.qty = domEvent.detail.data.value;
}
```

## Examples

### A step

```html
<ui-number-stepper
  .state.value=${this.state.scale}
  .state.step=${this.state.step}
  .state.precision=${this.state.precision}
  .state.suffix=${'×'}
  @number-stepper:change=${this.handleScale}></ui-number-stepper>
```

```js
// number-stepper:change detail.data is value.
static state = {
  scale: 1.5,
  step: 0.5,
  precision: 1,
};
handleScale(domEvent) {
  this.state.scale = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | The amount. A step or a commit clamps it to min, max, and precision, then emits number-stepper:change. |
| `min` | number\|null | `null` | Lowest amount. null does not clamp the low side. |
| `max` | number\|null | `null` | Highest amount. null does not clamp the high side. |
| `step` | number | `1` | How far − and + move the amount. |
| `precision` | number | `0` | Digits after the decimal. The field shows the clamped amount at this precision. |
| `suffix` | string | `''` | Text after the amount. Empty leaves it out. |
| `disabled` | boolean | `false` | The field and both buttons ignore input. |
| `name` | string | `''` | Form name. A named control publishes the amount as a string. Zero still submits. |
| `required` | boolean | `false` | The form rejects an empty amount. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |
| `aria` | object | `{}` | Screen-reader attributes. The input name defaults to Value. aria.label overrides it. The field is a spinbutton: aria-valuenow, aria-valuemin, aria-valuemax and aria-valuetext are the stepper's own. Decrease and Increase stay on the step buttons.<br>`label?` string — The input name. Empty keeps Value. |
| `variant` | string | `'field'` | field is the bordered amount. pill and open use button faces. spin is the arrows-only face. Anything else is field.<br>Values: `'field'`, `'pill'`, `'open'`, `'spin'` |
| `orientation` | string | `'horizontal'` | horizontal or vertical. Anything else is horizontal. Every variant takes both.<br>Values: `'horizontal'`, `'vertical'` |
| `buttonVariant` | string | `''` | The button face on pill and open. Empty, and any other word, is the variant's own: solid on pill, icon on open. Field and spin draw their own segments and ignore it.<br>Values: `''`, `'icon'`, `'ghost'`, `'solid'`, `'outline'` |
| `buttonTone` | string | `'neutral'` | Tone of the pill and open step buttons. Empty is neutral. Field and spin ignore it.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'` |
| `glyphs` | string | `''` | math is minus and plus. arrows point the way the buttons sit. Empty, and any other word, is the variant's own: arrows on spin, math elsewhere.<br>Values: `''`, `'math'`, `'arrows'` |
| `size` | string | `'md'` | sm, md or lg. Anything else is md. sm reads --control-size-sm. A coarse pointer raises the control scale.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `repeat` | boolean | `true` | A held button keeps stepping, faster as the hold goes on. |

## Events

| Name | Data |
| --- | --- |
| `number-stepper:change` | `value: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--stepper-hit` | `var(--hit-minimum, max(2.75rem, 44px))` | Minimum box of each step button. |

## Form

Extends FormControl. The model is a number. A named control publishes it as a string. Zero is filled. The text field is the validity anchor, and it is disabled when the control or its fieldset is. Enter in the field submits the form, as from a native number field: it clicks the form's first submit button, or, with none, submits a form that holds no other text field. A keydown listener that calls preventDefault stops it.

## Face

variant is field, pill, open or spin, and orientation is horizontal or vertical on every one. buttonVariant and buttonTone paint the pill and open buttons. glyphs is math or arrows. size is xs, sm, md or lg. sm reads --control-size-sm, and a coarse pointer raises the control scale. A held button repeats while repeat is on. The field is a spinbutton: Up and Down step, and Page Up and Page Down take a larger step.

</i0-component-readme>
