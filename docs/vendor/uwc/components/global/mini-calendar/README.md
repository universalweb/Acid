<i0-component-readme name="mini-calendar" tag="ui-mini-calendar" version="1.1.3">

# mini-calendar — `ui-mini-calendar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-mini-calendar` |
| **Class** | `UIMiniCalendar` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A compact month grid. A press picks that day, and a second press on the same day clears it.

## Installation / Usage

### Basic

```html
<ui-mini-calendar
  .state.viewYear=${2026}
  .state.viewMonth=${9}
  .state.value=${this.state.day}
  @calendar:change=${this.handleChange}></ui-mini-calendar>
```

```js
// calendar:change detail.data is value.
// Month is 0 through 11, so 9 is October.
static state = {
  day: '2026-10-13',
};
handleChange(domEvent) {
  this.state.day = domEvent.detail.data.value;
}
```

## Examples

### A range

```html
<ui-mini-calendar
  .state.viewYear=${2026}
  .state.viewMonth=${9}
  .state.selectMode=${'range'}
  .state.rangeStart=${this.state.from}
  .state.rangeEnd=${this.state.to}
  @calendar:range-change=${this.handleSpan}></ui-mini-calendar>
```

```js
// calendar:range-change detail.data is from, to.
static state = {
  from: '2026-10-13',
  to: '2026-10-15',
};
handleSpan(domEvent) {
  this.state.from = domEvent.detail.data.from;
  this.state.to = domEvent.detail.data.to;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `density` | string | `'compact'` | compact is this preset's default. normal is the full grid. Any other word is the full grid.<br>Values: `'normal'`, `'compact'` |
| `weekdays` | array | `[]` | Written for the weekday row. A page does not bind it.<br>`id` number — The column index.<br>`label` string — The short weekday name. |
| `days` | array | `[]` | Written for the day cells. A page does not bind it.<br>`id` string — The day, YYYY-MM-DD.<br>`day` number — The day of the month.<br>`iso` string — The day, YYYY-MM-DD.<br>`inMonth` boolean — The day is in the month on show.<br>`isToday` boolean — The day is today.<br>`isSelected` boolean — The day is the selected one.<br>`isRangeStart` boolean — The day starts a range.<br>`isRangeEnd` boolean — The day ends a range.<br>`isInRange` boolean — The day sits inside a range.<br>`chip0` string — The first event chip.<br>`chip0Tone` string — The first chip tone.<br>`chip1` string — The second event chip.<br>`chip1Tone` string — The second chip tone.<br>`chip2` string — The third event chip.<br>`chip2Tone` string — The third chip tone.<br>`hasChips` boolean — The day has an event chip.<br>`direction` string — The cell flow.<br>`align` string — The cell alignment.<br>`justify` string — The cell justification.<br>`gap` string\|boolean — The cell gap. False draws none. |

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

The compact grid is a form control, the same as ui-calendar.

</i0-component-readme>
