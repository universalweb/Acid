<i0-component-readme name="time-input" tag="ui-time-input" version="1.0.3">

# time-input — `ui-time-input`

| Field | Value |
| --- | --- |
| **Tag** | `ui-time-input` |
| **Class** | `UITimeInput` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-time-input — A time field that uses the browser's own time picker. It is a ui-input preset pinned to native type=time. Canonical `HH:MM` 24h. `step` is the native seconds grid (HTML). Commit snaps onto that grid via core snapTo and clamps to min/max.

## Installation / Usage

### Basic

```html
<ui-time-input
  .state.value=${this.state.clock}
  @time-input:change=${this.handleClock}></ui-time-input>
```

```js
// time-input:change detail.data is value.
static state = {
  clock: '09:30',
};
handleClock(domEvent) {
  this.state.clock = domEvent.detail.data.value;
}
```

## Examples

### Bounded

```html
<ui-time-input
  .state.value=${this.state.clock}
  .state.min=${'09:00'}
  .state.max=${'17:00'}
  .state.step=${'300'}
  @time-input:change=${this.handleClock}></ui-time-input>
```

```js
// time-input:change detail.data is value.
// step is seconds. A commit is snapped onto that grid inside min and max.
static state = {
  clock: '09:30',
};
handleClock(domEvent) {
  this.state.clock = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The time, HH:MM. The change event carries the same string. |
| `min` | string | `''` | Earliest time. A commit before it moves up. |
| `max` | string | `''` | Latest time. A commit after it moves down. |
| `step` | string | `''` | Grid in seconds. 60 is a minute, 300 is five minutes, 900 is fifteen. Empty leaves the native step. Any other number of seconds works.<br>Values: `''`, `'60'`, `'300'`, `'900'` |
| `type` | string | `'time'` | Pinned to the native time input.<br>Values: `'time'` |
| `name` | string | `''` | Name on the native input and on the form value. |
| `placeholder` | string | `''` | Hint when the field is empty. |
| `disabled` | boolean | `false` | The field ignores input. |
| `required` | boolean | `false` | The form rejects an empty time. |

## Slots

| Name | Description |
| --- | --- |
| `leading` | Content beside the leading glyph. |
| `input` | Replaces the shadow face. |
| `trailing` | Content beside the trailing glyph. |

## Events

| Name | Data |
| --- | --- |
| `time-input:input` | `value: string` |
| `time-input:change` | `value: string` |
| `time-input:focus` |  |
| `time-input:blur` |  |

## Form

Extends ui-input, so it is a form control. el.value is the time string. The native time input is the validity anchor, and min, max, step, and required mirror onto the outer form.

</i0-component-readme>
