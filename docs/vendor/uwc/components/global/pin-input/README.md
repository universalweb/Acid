<i0-component-readme name="pin-input" tag="ui-pin-input" version="1.1.2">

# pin-input — `ui-pin-input`

| Field | Value |
| --- | --- |
| **Tag** | `ui-pin-input` |
| **Class** | `UIPinInput` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-pin-input — A PIN or one-time code entry with one box per character, that moves on as you type and fills from a paste. It has N single-character boxes with backspace-to-previous, arrow nav, SMS-autofill distribution, a filter for digits, letters or both, and masking. Use case: wallet unlock / one-time codes.

## Installation / Usage

### Basic

```html
<ui-pin-input
  .state.length=${this.state.length}
  .state.type=${'numeric'}
  .state.value=${this.state.code}
  @pin-input:input=${this.handleCode}
  @pin-input:complete=${this.handleComplete}></ui-pin-input>
```

```js
// pin-input:input detail.data is value.
// pin-input:complete detail.data is value. It fires when every box is filled and autosubmit is on.
static state = {
  length: 6,
  code: '',
  done: false,
};
handleCode(domEvent) {
  this.state.code = domEvent.detail.data.value;
}
handleComplete() {
  this.state.done = true;
}
```

## Examples

### Masked

```html
<ui-pin-input
  .state.length=${this.state.length}
  .state.type=${'numeric'}
  .state.masked=${true}
  .state.value=${this.state.code}
  @pin-input:complete=${this.handleComplete}></ui-pin-input>
```

```js
// pin-input:complete detail.data is value.
static state = {
  length: 4,
  code: '',
  done: false,
};
handleComplete(domEvent) {
  this.state.code = domEvent.detail.data.value;
  this.state.done = true;
}
```

### Letters and digits

```html
<ui-pin-input
  .state.length=${6}
  .state.type=${'alphanumeric'}
  .state.letterCase=${'upper'}
  @pin-input:input=${this.handleCode}></ui-pin-input>
```

```js
// pin-input:input detail.data is value. A pasted a7k-9q2 arrives as A7K9Q2.
static state = {
  code: '',
};
handleCode(domEvent) {
  this.state.code = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The characters entered, in order. Empty clears the boxes. |
| `length` | number | `6` | How many boxes. Changing it rebuilds them. |
| `type` | string | `'numeric'` | What each box takes. numeric is digits and asks for a number pad. alphabetic is the letters A to Z. alphanumeric is both. text, and any other word, takes any character. A key the boxes do not take leaves the box as it was, and a paste keeps only the characters they take.<br>Values: `'numeric'`, `'alphabetic'`, `'alphanumeric'`, `'text'` |
| `letterCase` | string | `'none'` | none keeps each letter as typed. upper and lower change it in the value. upper also asks the keyboard for capitals. Anything else is none.<br>Values: `'none'`, `'upper'`, `'lower'` |
| `words` | object | `{}` | The names the boxes are read by, over the defaults, one key at a time. {0} is the box's place, from 1.<br>`digit?` string — A box of a numeric code. Digit {0} by default.<br>`letter?` string — A box of an alphabetic code. Letter {0} by default.<br>`character?` string — A box of an alphanumeric or text code. Character {0} by default. |
| `masked` | boolean | `false` | Each box hides its character. |
| `disabled` | boolean | `false` | The boxes ignore input. |
| `autosubmit` | boolean | `true` | Emit pin-input:complete when every box is filled. |

## Events

| Name | Data |
| --- | --- |
| `pin-input:input` | `value: string` |
| `pin-input:complete` | `value: string` |

## Form

Extends FormControl. el.value is the joined boxes. A named control publishes that string, or null when it is empty. The first box is the validity anchor. A disabled fieldset disables the boxes.

## Autofill

The boxes sit in a form of their own (display: contents, novalidate). Chrome gathers every input that has no form, shadow DOM included, into one page-wide form; a masked box there made the text field before it the login username, whatever its autocomplete said. That form never submits. The host still publishes through FormControl.

## Notes

ARCHITECTURE: boxes are light `list('boxes', this.boxRow)` <input>s in ONE shadow root with CONTAINER-DELEGATED events — NOT a child component per box — because cross-box FOCUS coordination (advance, backspace-to-prev, paste spread) IS the feature. Focus moves via `this.refs.boxes.querySelector('[data-index]')` (accepted focusItem pattern). The boxes are UNCONTROLLED: `boxRow` never reads `value`, and `boxes` only rebuilds when `length` changes, so typing does not destroy focused inputs. Value flows OUT via `syncValue` and IN via an echo-guarded `observe('value')`. masked/type/letterCase/words/disabled mid-life → imperative attr sync (no list rebuild). Typing, a paste and autofill pass through one filter, `acceptedCharacters`, which keeps the type's characters (`characterSetTest` in core utilities, the same tests ui-input-mask reads for its 9, a and * slots) and applies letterCase. A refused key is stopped at `beforeinput`, so it never replaces the selected character. Focus and a click both select a box's character, so the next key overwrites it.

</i0-component-readme>
