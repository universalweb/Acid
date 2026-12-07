<i0-component-readme name="password" tag="ui-password" version="1.4.0">

# password — `ui-password`

| Field | Value |
| --- | --- |
| **Tag** | `ui-password` |
| **Class** | `UIPassword` |
| **Version** | 1.4.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

Password field composing ui-input. A reveal toggle (a ui-icon-button named Show password or Hide password, both renamable), and an optional strength meter (ui-progress-bar) and feedback panel.

## Installation / Usage

### Basic

```html
  <ui-password .state.toggleMask=${true} .state.feedback=${true}
    @password:change=${this.onSecret}></ui-password>
```

```js
  import { UIPassword } from './index.js';
  const host = new UIPassword({ toggleMask: true, feedback: true });
  document.body.append(host);
```

## Examples

### Your words

```html
<ui-password
  .state.placeholder=${'Your passphrase'}
  .state.showLabel=${'Show passphrase'}
  .state.hideLabel=${'Hide passphrase'}
  .state.feedback=${false}
  @password:change=${this.handlePassphrase}></ui-password>
```

```js
// password:change detail.data is value, strength.
// keepPassphrase is the app's own method.
handlePassphrase(domEvent) {
  this.keepPassphrase(domEvent.detail.data.value);
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | Password text. |
| `toggleMask` | boolean | `true` | Draws the reveal/hide button. false leaves it out. |
| `revealed` | boolean | `false` | When true, the field is type=text. |
| `autocomplete` | string | `'current-password'` | Passed to the inner input. Signup uses new-password. |
| `minlength` | number | `0` | Reaches the inner ui-input. The minlength attribute sets it. 0 leaves the limit off. |
| `maxlength` | number | `0` | Reaches the inner ui-input. The maxlength attribute sets it. 0 leaves the limit off. |
| `pattern` | string | `''` | Reaches the inner ui-input. The pattern attribute sets it. |
| `inputmode` | string | `''` | Reaches the inner ui-input. The inputmode attribute sets it. |
| `readonly` | boolean | `false` | Reaches the inner ui-input. The readonly attribute sets it. A read-only field skips validation, as a native input does. |
| `icon` | string | `''` | The field's leading icon, passed to the inner ui-input. Empty draws none. |
| `placeholder` | string | `''` | The inner input's placeholder. |
| `placeholderCase` | string | `''` | How the hint is cased. Empty is none, so the hint shows as written. none, first, lower and upper are the cases the field takes. Any other word is upper.<br>Values: `''`, `'none'`, `'first'`, `'lower'`, `'upper'` |
| `size` | string | `'md'` | sm, md or lg, passed to the field.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `invalid` | boolean | `false` | Marks the field. |
| `showLabel` | string | `Show password` | The eye's name while the password is masked. |
| `hideLabel` | string | `Hide password` | The eye's name while the password is shown. |
| `aria` | object | `{}` | The screen-reader object for the inner field. A ui-field around the password writes its label here.<br>`label?` string — The field name. A ui-field around the password writes it. |
| `feedback` | boolean | `true` | Show the strength panel. |
| `promptLabel` | string | `Enter a password` | Empty-value meter label. |
| `weakLabel` | string | `Weak` | Weak meter label. |
| `mediumLabel` | string | `Medium` | Medium meter label. |
| `strongLabel` | string | `Strong` | Strong meter label. |
| `mediumRegex` | string | `(see source)` | Regex for medium strength. |
| `strongRegex` | string | `(see source)` | Regex for strong strength. |
| `rules` | array | `[]` | Optional checklist { label, pattern }.<br>`label` string — The checklist line.<br>`pattern` string — A regular expression the value must match. |

## Events

| Name | Data |
| --- | --- |
| `password:input` | `value: string, strength: string` |
| `password:change` | `value: string, strength: string` |
| `password:reveal` | `revealed: boolean` |
| `password:strength` | `level: string, value: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `mask()` |  | Put the mask back at once, for a form about to send or save the password. The observer on revealed would do it a microtask later, which is after a save that runs in the same task. |

## Form

Extends FormControl and publishes itself. The inner ui-input is not the form owner. The wrapper holds it by ref: nestedControl() returns this.refs.field ?? null, never a search of its tree, and it is null before the first render. validityFlags() reads that ref on every validity sync, the one at mount included, and validityAnchor() reads it when that sync has a report. The wrapper passes controlDisabled() to that input, so a disabled fieldset reaches the native field, and passes name and autocomplete through. autocomplete defaults to current-password. nativeInput() is the inner validityAnchor(), so a slotted light input is the face the reveal toggle flips. A `<slot name="input" slot="input">` forwards that light input. The validity report and the anchor are that same input. While a light input is slotted through, isFormControl() is false: that input is the form control, and the wrapper publishes nothing beside it.

## Mask

mask() puts a shown password back under its mask in the same task, for a form that is about to send it or save it: a browser offers to save from a password field. Setting revealed to false does the same a microtask later, which is after a save that runs at once. mask() does nothing while the password is already masked. Showing or masking never changes what the field holds, including a value a password manager filled without an input event.

## Name

aria is the screen-reader object of the inner field, read on every render, so a ui-field's label reaches the input and follows a later change. The reveal button's name says what a press does: showLabel (Show password) while the password is masked, hideLabel (Hide password) while it is shown. The name already follows the state, so the button carries no pressed state: a reader would otherwise hear Hide password, pressed.

## Autofill

Put ui-password in a `<form>`, beside its username field when it has one. Chrome gathers every input that has no form, shadow DOM included, into one page-wide form. A password field there makes the nearest earlier text field the username, so a search box offers saved logins, whatever its autocomplete says. The component does not wrap itself in a form: that would split it from the username field in the author's form.

## Strength bar

REUSED ui-progress-bar (single determinate fill, tone, size sm, showValue false, animated false). REJECTED ui-meter-group: it is a multi-item proportional stack with legend/select — the wrong shape for one strength fill that recolors. REJECTED a hand-rolled bar.

## Scope

toggleMask and the eye's showLabel / hideLabel, feedback, the prompt / weak / medium / strong labels, and mediumRegex / strongRegex. Feedback is an inline aria-live panel, not a popover. A checklist comes from rules[].

</i0-component-readme>
