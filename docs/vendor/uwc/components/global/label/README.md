<i0-component-readme name="label" tag="ui-label" version="1.0.4">

# label — `ui-label`

| Field | Value |
| --- | --- |
| **Tag** | `ui-label` |
| **Class** | `UILabel` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-label — A label for a form control. Optional required marker and description line. Use with forId to associate a control.

## Installation / Usage

### Basic

```html
<ui-label
  .state.text=${'Email'}
  .state.forId=${'email'}
  .state.required=${true}
  .state.description=${'We never share this.'}></ui-label>
<ui-input
  id="email"
  .state.value=${this.state.email}
  @input:input=${this.handleEmail}></ui-input>
```

```js
// input:input detail.data is value.
// forId is the host id of the control this label names.
static state = {
  email: '',
};
handleEmail(domEvent) {
  this.state.email = domEvent.detail.data.value;
}
```

## Examples

### Disabled

```html
<ui-label
  .state.text=${'Locked'}
  .state.disabled=${true}></ui-label>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `''` | The label words. Slot content follows them in the same line. |
| `forId` | string | `''` | Id of the control this label names. Empty ties it to nothing. |
| `required` | boolean | `false` | Draws a marker after the words. |
| `description` | string | `''` | A second line under the words. Empty leaves it out. |
| `disabled` | boolean | `false` | Dims the label. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Extra words after text, in the same line. |

</i0-component-readme>
