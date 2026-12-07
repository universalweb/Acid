<i0-component-readme name="textarea" tag="ui-textarea" version="1.3.0">

# textarea — `ui-textarea`

| Field | Value |
| --- | --- |
| **Tag** | `ui-textarea` |
| **Class** | `UITextarea` |
| **Version** | 1.3.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-textarea — A multi-line text field, styled like the single-line input. It shares the shell language of ui-input (tone / size / disabled / readonly / invalid). Emits textarea:input and textarea:change with { value }. aria names the native textarea, so a ui-field around it names it with the field label.

## Installation / Usage

### Basic

```html
  <ui-field .state.label=${'Notes'}>
    <ui-textarea .state.rows=${3}></ui-textarea>
  </ui-field>
```

```js
  import { UITextarea } from './index.js';
  const host = new UITextarea();
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The text. el.value reads and writes it. Null and undefined write as an empty string. A write sends no event. |
| `placeholder` | string | `''` | The hint while the field is empty. |
| `name` | string | `''` | Form name. A named control publishes the text, or nothing when it is empty. |
| `tone` | string | `'default'` | default is the resting shell. error marks it. invalid forces error. Any other word draws the resting shell.<br>Values: `'default'`, `'error'` |
| `size` | string | `'md'` | sm, md or lg. Each sets the type size. Any other word draws the resting type.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `rows` | number | `4` | The starting height, in lines. |
| `maxlength` | number | `0` | Most characters the field keeps. 0 leaves the limit off. |
| `minlength` | number | `0` | The least characters a form accepts. 0 leaves the check off. |
| `autoResize` | boolean | `false` | The field grows with its words and gives the height back when they are cleared. |
| `readonly` | boolean | `false` | The field shows its text and ignores edits. |
| `disabled` | boolean | `false` | The field ignores input. |
| `invalid` | boolean | `false` | Marks the field and forces tone error. |
| `required` | boolean | `false` | The form rejects an empty field. Once the user empties it and leaves it, its rim takes the error tone. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |
| `tooltip` | string | `''` | Hover hint on the native textarea. It is never a native title. |
| `aria` | object | `{}` | Screen-reader attributes for the native textarea, keyed by suffix ({ label: 'Notes' } writes aria-label). ui-field writes its label here when the author left it empty. invalid stays owned by the invalid state.<br>`label?` string — The textarea name. It writes aria-label. ui-field sets it when the author left it empty. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--textarea-min-block-size` | `5rem` | The least height of the field. A one-line box, such as a comment composer, sets a control size here and lets the field grow with its words. |
| `--textarea-resize` | `vertical` | The resize grip. none takes it away, for a field that follows its text. |

## Height

rows sets the starting height, and --textarea-min-block-size the least. With autoResize true the field is as tall as its words: it grows as they are typed and follows a value set from code, so a draft emptied after it is sent gives its height back.

## Form

Extends FormControl. el.value reads and writes the text. Null and undefined write as an empty string. data-filled follows a non-empty value. A named control publishes that string, or null when it is empty. The textarea is the validity anchor. A face the user has edited into a failed check (:user-invalid: required and emptied, too short) takes the error rim. A check that fails before any edit shows only on a submit or reportValidity(), as on a native field.

</i0-component-readme>
