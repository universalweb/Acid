<i0-component-readme name="range-calendar" tag="ui-range-calendar" version="1.1.3">

# range-calendar — `ui-range-calendar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-range-calendar` |
| **Class** | `UIRangeCalendar` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-range-calendar — a ui-calendar preset in range mode. Click a start day then an end day; the span between fills. Emits calendar:range-change { from, to }. All grid + nav logic inherited from UICalendar.

## Installation / Usage

### Basic

```html
<ui-range-calendar
  .state.rangeStart=${this.state.from}
  .state.rangeEnd=${this.state.to}
  @calendar:range-change=${this.handleSpan}></ui-range-calendar>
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
| `selectMode` | string | `'range'` | single picks value. range picks rangeStart, then rangeEnd, and fills the days between. Any other word picks one day. The preset starts on range.<br>Values: `'single'`, `'range'` |

## Events

| Name | Data |
| --- | --- |
| `calendar:range-change` | `from: string, to: string` |
| `calendar:change` | `value: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--calendar-bg` | `var(--background-panel)` | Fill of the month card. The preset uses the calendar sheet. |
| `--calendar-border` | `var(--border-light-color)` | Stroke of the month card. |
| `--calendar-accent` | `var(--teal)` | Tint of the span and of today. |
| `--calendar-cell-hover-bg` | `var(--surface-tint)` | Fill of a day under the pointer. |
| `--calendar-focus-ring` | `var(--calendar-accent, var(--teal))` | Outline of a focused day. |

## Form

The preset is a form control in range mode. A full span submits the start and then the end under the name. A span with only a start submits nothing, and required then asks for the end, or for both days when the start is empty.

</i0-component-readme>
