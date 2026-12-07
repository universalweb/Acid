<i0-component-readme name="calendar" tag="ui-calendar" version="1.2.3">

# calendar — `ui-calendar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-calendar` |
| **Class** | `UICalendar` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

A month grid. One day, or a start and an end. The header moves the month.

## Installation / Usage

### Basic

```html
<ui-calendar
  .state.value=${this.state.day}
  @calendar:change=${this.handleDay}></ui-calendar>
```

```js
// calendar:change detail.data is value.
static state = {
  day: '',
};
handleDay(domEvent) {
  this.state.day = domEvent.detail.data.value;
}
```

## Examples

### A range

```html
<ui-calendar
  .state.selectMode=${'range'}
  .state.rangeStart=${this.state.from}
  .state.rangeEnd=${this.state.to}
  @calendar:range-change=${this.handleSpan}></ui-calendar>
```

```js
// calendar:range-change detail.data is from, to.
static state = {
  from: '',
  to: '',
};
handleSpan(domEvent) {
  this.state.from = domEvent.detail.data.from;
  this.state.to = domEvent.detail.data.to;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The picked day, YYYY-MM-DD. Empty is none. A second press on that day clears it. selectMode range ignores this key. |
| `selectMode` | string | `'single'` | single picks value. range picks rangeStart, then rangeEnd, and fills the days between. Any other word picks one day.<br>Values: `'single'`, `'range'` |
| `rangeStart` | string | `''` | First day of a range, YYYY-MM-DD. Empty starts a new span on the next press.<br>Values: `''`, `'2026-11-18'`, `'2026-11-21'`, `'2026-11-25'` |
| `rangeEnd` | string | `''` | Last day of a range, YYYY-MM-DD. Empty means the span is still one day.<br>Values: `''`, `'2026-11-21'`, `'2026-11-25'`, `'2026-11-28'` |
| `viewYear` | number | `0` | Year the grid shows. 0, on connect, becomes the current year. |
| `viewMonth` | number | `0` | Month the grid shows, 0 through 11. With viewYear 0, connect sets the current month. |
| `weekStart` | number | `0` | First column. 0 is Sunday. Any integer works. |
| `density` | string | `'normal'` | normal is the full grid. compact tightens the gap and the type. Any other word is the full grid.<br>Values: `'normal'`, `'compact'` |
| `showEvents` | boolean | `false` | Draws up to three chips inside each day from items. |
| `items` | array | `[]` | Event chips: { date, label, tone }. date is YYYY-MM-DD. Read when showEvents is on.<br>`date` string — The day, YYYY-MM-DD. A chip shows on that day when showEvents is on.<br>`label?` string — The chip words. Empty draws a chip with no words.<br>`tone?` string — accent, success, warning, danger, or info. Empty is accent. Any other word is kept as the tone token. |
| `name` | string | `''` | Form name. One day submits its ISO date. A full range submits the start, then the end. |
| `required` | boolean | `false` | Empty fails with Please select a date. A range with no start asks for both days. A range with only a start asks for the end. |
| `disabled` | boolean | `false` | The grid ignores presses. A disabled fieldset does the same. The month face dims and is inert, and nothing submits. |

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

## Notes

One base owns the grid math, month navigation, and selection; config flips it between modes, so ui-range-calendar / ui-event-calendar / ui-mini-calendar are thin presets over the same engine. • selectMode 'single' → pick one day (emits calendar:change). • selectMode 'range' → pick start → end, the span fills (emits calendar:range-change). • showEvents → render event chips inside day cells. • density 'compact' → tight mini layout. Weekday labels + day cells render via `list()` light html rows (auto-escaped chip labels; no escapeText / `^html` string builder). Grid rebuilds into `state.days` / `state.weekdays` at observe-time.

## Form

The calendar is a form control. valueAsDate is the picked day at UTC midnight. name submits the picked day. In range mode a full span submits two entries under the name, the start and then the end, and a span with only a start submits nothing. required fails on an empty day with Please select a date, on a range with no start with Please select a start and an end date, and on a range with only a start with Please select an end date. The check focuses the day grid. disabled blocks the grid, and a disabled fieldset does the same: the month face dims and is inert, and nothing submits. The value is the ISO day, or in range mode the pair of days, with an empty string for a day not picked. A write keeps only real days, cuts a longer ISO string to its day, puts a range in order, and shows that month, the start's month for a range. An empty write leaves the view. It sends no calendar:change and no calendar:range-change. Text that is not a day clears the pick. A range write that is not a list clears the span, and a list with one day keeps that day as the start. Reset puts back the days from when the element connected and shows their month. The event view stays out of forms: it submits nothing, and a disabled fieldset does not make it inert. The day grid is out of the tab order, so a failed check focuses it and the next Tab reaches the first day.

</i0-component-readme>
