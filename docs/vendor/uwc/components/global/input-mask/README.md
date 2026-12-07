<i0-component-readme name="input-mask" tag="ui-input-mask" version="1.1.0">

# input-mask — `ui-input-mask`

| Field | Value |
| --- | --- |
| **Tag** | `ui-input-mask` |
| **Class** | `UIInputMask` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

Pattern mask over ui-input. mask is required. 9 is a digit, a is a letter, * is alphanumeric, and any other character is a literal. ? marks the rest optional and is not a slot. The field rejects a character that does not fit, and an empty mask accepts nothing.

## Installation / Usage

### Basic

```html
  <ui-input-mask .state.mask=${'999-99-9999'} .state.slotChar=${'_'}
    @input-mask:complete=${this.onDone}></ui-input-mask>
```

```js
  import { UIInputMask } from './index.js';
  const host = new UIInputMask({ mask: '(999) 999-9999' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `mask` | string | `''` | Required pattern. 9 digit, a letter, * alphanumeric. Any other character is a literal. ? marks the rest optional and is not a buffer position. An empty mask accepts nothing. |
| `slotChar` | string | `_` | Placeholder for an unfilled slot. A multi-character string maps by position, then repeats its first character. |
| `autoClear` | boolean | `true` | On blur, clear the field when the required part is incomplete. |
| `value` | string | `''` | Masked field text. A programmatic write is normalized and emits nothing. unmaskedValue is the slot characters only. |
| `placeholder` | string | `''` | Passed through to ui-input. |
| `size` | string | `'md'` | Passed through to ui-input.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `disabled` | boolean | `false` | Passed through to ui-input. Edits are ignored. |
| `invalid` | boolean | `false` | Passed through to ui-input. |
| `readonly` | boolean | `false` | Reaches the inner ui-input. The readonly attribute sets it. A read-only field skips validation, as a native input does, and edits are ignored. |
| `minlength` | number | `0` | Reaches the inner ui-input. The minlength attribute sets it. 0 leaves the limit off. |
| `maxlength` | number | `0` | Reaches the inner ui-input. The maxlength attribute sets it. 0 leaves the limit off. |
| `pattern` | string | `''` | Reaches the inner ui-input. The pattern attribute sets it. |
| `autocomplete` | string | `''` | Reaches the inner ui-input. The autocomplete attribute sets it. |
| `inputmode` | string | `''` | Reaches the inner ui-input. The inputmode attribute sets it. An author inputmode wins over the mask's own. |

## Events

| Name | Data |
| --- | --- |
| `input-mask:input` | `value: string, unmaskedValue: string` |
| `input-mask:change` | `value: string, unmaskedValue: string` |
| `input-mask:complete` | `value: string, unmaskedValue: string` |

## Form

Extends FormControl and publishes itself. value and the submission are the masked text. data-filled follows a non-empty mask. The inner ui-input is not the form owner. The wrapper holds it by ref: nestedControl() returns this.refs.field ?? null, never a search of its tree, and it is null before the first render. validityFlags() reads that ref on every validity sync, the one at mount included, and validityAnchor() reads it when that sync has a report. The wrapper passes controlDisabled() and name through. The validity report and the anchor are the inner input's.

## Editing

beforeinput owns every edit. The caret skips literals. Paste is filtered to the slots. Backspace and Delete step over a literal onto the neighboring slot. A rejected character changes nothing, including a selection. input-mask:input fires for each user edit, including a blur that changes the text. input-mask:change fires on blur when the masked text differs from the focus-time value. input-mask:complete fires when the required part becomes complete. Escape restores the focus-time value and calls preventDefault only when the raw slots differ from the focus-time raw value. A programmatic write normalizes the text, emits no event, and moves the focus-time values.

## Masking

Mask buffer tokens, slotChar, the optional marker ?, autoClear, and the buffer engine. value is always the masked text. unmaskedValue, and every input, change, and complete payload, carry the raw slots. There is no unmask model flag.

Edits go through beforeinput, not keypress. A rejected character does not delete a selection. Enter does not blur the field. An empty focus does not show the placeholder buffer.

</i0-component-readme>
