<i0-component-readme name="input" tag="ui-input" version="1.5.0">

# input — `ui-input`

| Field | Value |
| --- | --- |
| **Tag** | `ui-input` |
| **Class** | `UIInput` |
| **Version** | 1.5.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-input — a styled text field over a native <input>. value, placeholder, type, name and the native constraints (maxlength, minlength, pattern, autocomplete, inputmode) pass through, alongside tone, size, disabled and readonly. icon and trailicon draw inside the shell. aria is the screen-reader object on the native input. invalid stays on the component. A date reports '' for text that is not a real day, as the native date input does.

## Installation / Usage

### Basic

```html
<ui-input
  .state.type=${'email'}
  .state.placeholder=${'you@example.com'}
  .state.autocomplete=${'username'}
  .state.value=${this.state.email}
  @input:input=${this.handleEmail}></ui-input>
```

```js
// input:input detail.data is value.
static state = {
  email: '',
};
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}
```

## Examples

### With an icon

```html
<ui-input
  .state.icon=${'mail'}
  .state.type=${'email'}
  .state.placeholder=${'you@example.com'}
  .state.autocomplete=${'username'}
  .state.value=${this.state.email}
  @input:input=${this.handleEmail}></ui-input>
```

```js
// input:input detail.data is value.
static state = {
  email: '',
};
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}
```

### With a trailing icon

```html
<ui-input
  .state.icon=${'search'}
  .state.trailicon=${'corner-down-left'}
  .state.type=${'search'}
  .state.placeholder=${'Search'}
  .state.placeholderCase=${'none'}
  .state.value=${this.state.query}
  @input:input=${this.handleQuery}></ui-input>
```

```js
// input:input detail.data is value.
static state = {
  query: '',
};
handleQuery(domEvent) {
  this.state.query = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The field text. A date reports '' for text that is not a real day, as the native date input does. |
| `placeholder` | string | `''` | Hint when the field is empty. |
| `type` | string | `'text'` | The native input type. These are the ones the field treats as a face. A date, a time, a number, a color and a file take no writing direction.<br>Values: `'text'`, `'email'`, `'search'`, `'password'`, `'tel'`, `'url'`, `'number'`, `'date'`, `'time'`, `'datetime-local'`, `'month'`, `'week'`, `'color'`, `'file'`, `'range'` |
| `name` | string | `''` | Form name. |
| `autocomplete` | string | `''` | The native autocomplete token.<br>Values: `''`, `'email'`, `'username'`, `'name'`, `'tel'`, `'current-password'`, `'new-password'` |
| `inputmode` | string | `''` | The keyboard the field asks for. Empty leaves the type's own.<br>Values: `''`, `'text'`, `'email'`, `'tel'`, `'numeric'`, `'decimal'`, `'url'`, `'search'`, `'none'` |
| `placeholderCase` | string | `'upper'` | How the hint is cased. Anything else is upper.<br>Values: `'upper'`, `'first'`, `'lower'`, `'none'` |
| `size` | string | `'md'` | sm, md or lg. Each sets the control height and the type size.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'default'` | default is the resting shell. error marks it. invalid forces error.<br>Values: `'default'`, `'error'` |
| `disabled` | boolean | `false` | The field ignores input. |
| `readonly` | boolean | `false` | The field shows its text and ignores edits. |
| `required` | boolean | `false` | The form rejects an empty field. Once the user empties it and leaves it, its rim takes the error tone. |
| `invalid` | boolean | `false` | Marks the field and forces tone error. |
| `maxlength` | number | `0` | Most characters the field keeps. 0 leaves the limit off. |
| `icon` | string | `''` | Leading glyph, drawn inside the shell and hidden from the accessibility tree. Empty builds none. The size follows the field size. |
| `trailicon` | string | `''` | Trailing glyph. The same key ui-button uses. Empty builds none. A slotted trailing node still shows. |

## Slots

| Name | Description |
| --- | --- |
| `leading` | Content beside the leading glyph. The cell stays hidden while icon is empty and nothing is assigned. |
| `input` | Replaces the shadow face. A light input assigned here is the field the shell reads. |
| `trailing` | Content beside the trailing glyph. The cell stays hidden while trailicon is empty and nothing is assigned. |

## Events

| Name | Data |
| --- | --- |
| `input:input` | `value: string` |
| `input:change` | `value: string` |
| `input:focus` |  |
| `input:blur` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `setSlottedType(kind)` |  | Set the slotted input type. The shadow face takes its type from the template, so this returns without writing one.<br>`kind` string — The native type to show, such as text or password. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--input-bg` | `rgb(255 255 255 / 0.04)` | Background of the shell. |
| `--input-border` | `rgb(255 255 255 / 0.12)` | Border color of the shell. |
| `--input-bg-hover` | `rgb(255 255 255 / 0.06)` | Background of the shell while the pointer is over it and it is not disabled. |
| `--input-border-hover` | `rgb(255 255 255 / 0.2)` | Border color of the shell in that hover. |
| `--input-bg-focus` | `rgb(255 255 255 / 0.07)` | Background of the shell while focus is inside. |
| `--input-bg-readonly` | `rgb(255 255 255 / 0.02)` | Background of the shell when the field is readonly. |
| `--input-error-border` | `var(--color-danger)` | Border color of the shell when the tone is error. |
| `--input-pad-inline` | `0.7rem` | Inline padding of the shell. When it is unset, sm uses 0.55rem, md uses 0.7rem and lg uses 0.9rem. A parent that frames the input itself sets 0. |
| `--focus-ring-color` | `var(--teal)` | Accent color of the native control (a date or color picker). Falls back to var(--teal, var(--cyan)) when it is unset. Focus does not paint a ring. |

## Sizes

size is sm, md or lg. The shell's block size reads the control scale: sm is --control-size-sm (2rem), md is --control-size-md (2.25rem) and lg is --control-size-lg (2.5rem). --input-pad-inline is the shell's inline padding at every size. Unset, sm is 0.55rem, md is 0.7rem and lg is 0.9rem. A parent that frames the input itself sets it to 0.

## Form

Extends FormControl. el.value is the text. valueAsNumber reads a number or range field, valueAsDate a date field at UTC midnight, and valueAsString the submitted text. data-filled follows a non-empty value. A named control publishes that string, or null when it is empty. validityAnchor() is the native input. type, pattern, minlength, maxlength, min, max, and step mirror onto the outer form, and input and change re-sync that report. name, autocomplete, and required stay on the native input. A face the user has edited into a failed check (:user-invalid: required and emptied, too short, a pattern miss) takes the error rim. A check that fails before any edit shows only on a submit or reportValidity(), as on a native field.

Enter in a text-like field submits the form, as from a native text field: it clicks the form's first submit button, or, with none, submits a form that holds no other text field. A disabled first button stops it, an invalid field shows the validity note instead, and a keydown listener that calls preventDefault stops it. An Enter that confirms an input-method composition submits nothing. A ui-input inside ui-password, ui-input-mask or ui-search-input submits that control's form.

A light `<input slot="input">` replaces the shadow face. validityAnchor() returns that input. focus, blur, select, and the constraint report use the same accessor. isFormControl() is false in this mode, so the host does not publish a second value. The author's type, name, id, autocomplete, and required stay on that input. Disabled, readonly, and aria are applied to it. The model's value is written to it once for each value the model takes: a password manager can fill a light input without an input event, and a value that differs while the model has said nothing new is that fill, so a later sync (a change of type, of aria, of disabled) leaves it alone and the form reads the input. Its input and change events still leave the host. The component emits input:input and input:change with detail.data { value }, and input:focus and input:blur with an empty object. The prefix is state.feature, which defaults to input. Layer order wins for the shadow face, so its box is a normal declaration. The light input is painted by the tree it sits in, so slotted-face.css resets that box with important. A component that forwards the input adopts the same sheet. The placeholder's color and case are --field-placeholder-color and --field-placeholder-transform, which the base placeholder rule paints in whichever tree the input sits in. Focus paints no ring. A light `<input type="search" slot="input">` keeps the UA cancel button, because Chromium rejects `::slotted()::-webkit-search-cancel-button`.

## Clear motion

A host that clears the field sets data-clearing on it, and the text sweeps out toward the inline end as it blurs and fades. The host then empties the value and removes the attribute in one write. ui-search-input does this for its clear button. prefers-reduced-motion lands the clear at once.

</i0-component-readme>
