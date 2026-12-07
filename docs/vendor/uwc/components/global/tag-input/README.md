<i0-component-readme name="tag-input" tag="ui-tag-input" version="1.1.5">

# tag-input — `ui-tag-input`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tag-input` |
| **Class** | `UITagInput` |
| **Version** | 1.1.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-tag-input — a token / tag entry field (filter chips, recipient lists, label sets). A flex-wrap field of removable <ui-chip>s followed by a growing text input.

## Installation / Usage

### Basic

```html
<ui-tag-input
  .state.values=${this.state.tags}
  .state.placeholder=${'Add a tag'}
  @tag-input:change=${this.handleTags}></ui-tag-input>
```

```js
// tag-input:change detail.data is values.
// values is the seed, read on connect. A later write does not change the chips.
// The event does not write state.values.
static state = {
  tags: [
    'solo',
  ],
  picked: [],
};
handleTags(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}
```

## Examples

### A limit

```html
<ui-tag-input
  .state.values=${this.state.tags}
  .state.max=${this.state.max}
  .state.placeholder=${'Add a tag'}
  @tag-input:change=${this.handleTags}></ui-tag-input>
```

```js
// tag-input:change detail.data is values.
// values is the seed, read on connect. A later write does not change the chips.
static state = {
  tags: [],
  max: 3,
  picked: [],
};
handleTags(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `values` | array | `[]` | Seed tags, strings or { label, value }. Read on connect into the chips. A later write does not change the chips. tag-input:change does not write this key.<br>`label?` string — The words the chip shows. A string tag is that string. An object falls back to value.<br>`value?` string — The tag identity. An object falls back to label. A string tag is that string. |
| `placeholder` | string | `'Add tag…'` | Hint in the text box. |
| `max` | number | `0` | Most tags. 0 does not cap. |
| `size` | string | `'md'` | Chip and field size. sm and lg are the sized steps. md is the resting size. Any other word is drawn at that resting size.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'neutral'` | Chip tone: neutral, success, warning, danger, info or accent. Any other word sets no named fill.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `removable` | boolean | `true` | Each chip can be removed. |
| `disabled` | boolean | `false` | The field and the chips ignore input. |
| `allowDuplicates` | boolean | `false` | The same text can be added twice. |
| `delimiter` | string | `','` | Typing this character commits the box. Any other character commits the same way.<br>Values: `','`, `' '`, `';'` |
| `name` | string | `''` | Form name. The submitted value is the tag strings. |
| `required` | boolean | `false` | The form rejects an empty set. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `tag-input:add` | `value: string` |
| `tag-input:remove` | `value: string` |
| `tag-input:change` | `values: array` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--tag-input-border` | `var(--border-light-color, var(--dark-divider))` | Stroke of the field. |
| `--tag-input-bg` | `var(--background-dark)` | Fill of the field. |

## Form

Extends FormControl. readValue is the tag strings. A named control publishes one FormData entry per tag. writeValue replaces the chips and emits nothing. An empty set is not filled.

## Notes

Type + Enter (or the delimiter key) commits a tag; Backspace on an empty input removes the last; pasting delimited text splits into many; the ✕ on a chip removes that chip, even when another chip has the same text. A ✕ that held focus hands it to the remove of the chip now in its place, else the one before it, else the text field (FocusAfterRemove, core/dom/focus.js).

## Motion

Chips arrive with spring-in and leave with zoom-out, on the list's motion, one clock of 300ms. The text field is not a chip: a change holds where it sat and flies it from there on that clock, once per frame. The field is a wrapping row packed from its start, so its height glides when a tag opens or closes a line. Focus rides the stretch clocks: the rest rim takes the trail clock and the focused rim the lead clock. While duplicates are refused, the tag already there nods, a hop and a settle, and nothing is added.

</i0-component-readme>
