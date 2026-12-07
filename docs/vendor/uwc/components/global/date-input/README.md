<i0-component-readme name="date-input" tag="ui-date-input" version="1.0.3">

# date-input — `ui-date-input`

| Field | Value |
| --- | --- |
| **Tag** | `ui-date-input` |
| **Class** | `UIDateInput` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

ui-date-input — A date field that uses the browser's own date picker. It is a ui-input preset pinned to native type=date. ISO `YYYY-MM-DD`. min/max clamp on commit. Emits date-input:change { value }. A date reports '' for text that is not a real day, as the native date input does.

## Installation / Usage

### Basic

```html
<ui-date-input
  .state.value=${this.state.day}
  @date-input:change=${this.handleDay}></ui-date-input>
```

```js
// date-input:change detail.data is value.
static state = {
  day: '2026-08-30',
};
handleDay(domEvent) {
  this.state.day = domEvent.detail.data.value;
}
```

## Examples

### Bounded

```html
<ui-date-input
  .state.name=${'arrive'}
  .state.value=${this.state.day}
  .state.min=${'2026-01-01'}
  .state.max=${'2026-12-31'}
  @date-input:change=${this.handleDay}></ui-date-input>
```

```js
// date-input:change detail.data is value.
// A commit outside min or max is clamped onto that bound.
static state = {
  day: '2026-08-30',
};
handleDay(domEvent) {
  this.state.day = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The date, YYYY-MM-DD. The change event carries the same string. A date reports '' for text that is not a real day, as the native date input does. |
| `min` | string | `''` | Inclusive lower bound, YYYY-MM-DD. A commit before it becomes this day. |
| `max` | string | `''` | Inclusive upper bound, YYYY-MM-DD. A commit after it becomes this day. |
| `type` | string | `'date'` | Pinned to the native date input.<br>Values: `'date'` |
| `name` | string | `''` | Name on the native input and on the form value. |
| `placeholder` | string | `''` | Hint when the field is empty. |
| `disabled` | boolean | `false` | The field ignores input. |
| `required` | boolean | `false` | The form rejects an empty date. |

## Slots

| Name | Description |
| --- | --- |
| `leading` | Content beside the leading glyph. The cell stays hidden while icon is empty and nothing is assigned. |
| `input` | Replaces the shadow face. A light input assigned here is the field the shell reads. |
| `trailing` | Content beside the trailing glyph. The cell stays hidden while trailicon is empty and nothing is assigned. |

## Events

| Name | Data |
| --- | --- |
| `date-input:input` | `value: string` |
| `date-input:change` | `value: string` |
| `date-input:focus` |  |
| `date-input:blur` |  |

## Form

Extends ui-input, so it is a form control. el.value is the date string. The native date input is the validity anchor, and min, max, and required mirror onto the outer form.

</i0-component-readme>
