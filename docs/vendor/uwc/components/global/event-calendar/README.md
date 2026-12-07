<i0-component-readme name="event-calendar" tag="ui-event-calendar" version="1.0.4">

# event-calendar — `ui-event-calendar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-event-calendar` |
| **Class** | `UIEventCalendar` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A month grid that draws event chips inside each day. A press picks that day.

## Installation / Usage

### Basic

```html
<ui-event-calendar
  .state.viewYear=${2026}
  .state.viewMonth=${9}
  .state.value=${this.state.day}
  @calendar:change=${this.handleChange}></ui-event-calendar>
```

```js
// calendar:change detail.data is value.
// Month is 0 through 11, so 9 is October. A second press on the picked day clears it.
static state = {
  day: '2026-10-13',
};
handleChange(domEvent) {
  this.state.day = domEvent.detail.data.value;
}
```

## Examples

### Events

```html
<ui-event-calendar
  .state.viewYear=${2026}
  .state.viewMonth=${9}
  .state.showEvents=${true}
  .state.items=${this.state.events}></ui-event-calendar>
```

```js
static state = {
  events: [
    {
      date: '2026-10-13',
      label: 'DAO vote',
      tone: 'accent',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `showEvents` | boolean | `true` | Draws up to three chips inside each day from items. |
| `weekdays` | array | `[]` | Written for the weekday row. A page does not bind it.<br>`id` number — The column, 0 through 6. The calendar writes it.<br>`label` string — The short weekday name. |
| `days` | array | `[]` | Written for the day cells. A page does not bind it.<br>`id` string — The day, YYYY-MM-DD. The calendar writes it.<br>`day` number — The day of the month.<br>`iso` string — The same day as text.<br>`inMonth` boolean — False on a leading or trailing day from the next month.<br>`isToday` boolean — True on today.<br>`isSelected` boolean — True on the picked day.<br>`isRangeStart` boolean — True on the first day of a range.<br>`isRangeEnd` boolean — True on the last day of a range.<br>`isInRange` boolean — True on a day between the ends.<br>`hasChips` boolean — True when the day has an event chip.<br>`chip0?` string — The first chip words.<br>`chip0Tone?` string — The first chip tone.<br>`chip1?` string — The second chip words.<br>`chip1Tone?` string — The second chip tone.<br>`chip2?` string — The third chip words.<br>`chip2Tone?` string — The third chip tone.<br>`direction` string — How the day cell stacks.<br>`align` string — Cross-axis alignment of the day cell.<br>`justify` string — Main-axis alignment of the day cell.<br>`gap` string\|boolean — The gap inside the day cell. False when events are off. |

## Events

| Name | Data |
| --- | --- |
| `calendar:change` | `value: string` |
| `calendar:range-change` | `from: string, to: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--calendar-bg` | `var(--background-panel)` | Fill of the month card. |
| `--calendar-border` | `var(--border-light-color)` | Stroke of the month card. |
| `--calendar-accent` | `var(--teal)` | Tint of the picked day, the range, and today. |
| `--calendar-cell-hover-bg` | `var(--surface-tint)` | Fill of a day under the pointer. |
| `--calendar-focus-ring` | `var(--calendar-accent, var(--teal))` | Outline of a focused day. |

## Form

The event view stays out of forms. It submits nothing, and a disabled fieldset does not make it inert.

</i0-component-readme>
