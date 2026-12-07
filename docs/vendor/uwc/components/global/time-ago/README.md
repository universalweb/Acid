<i0-component-readme name="time-ago" tag="ui-time-ago" version="1.0.2">

# time-ago — `ui-time-ago`

| Field | Value |
| --- | --- |
| **Tag** | `ui-time-ago` |
| **Class** | `UITimeAgo` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

How long ago an instant was, or how long until it comes, in words that keep themselves current: 5 months ago, in 3 days. The phrase names the largest whole unit on the local calendar, and the exact date and time show in a tooltip.

## Installation / Usage

### Basic

```html
<ui-time-ago .state.time=${this.state.updatedAt}></ui-time-ago>
```

```js
static state = {
  updatedAt: '2026-06-15T09:30:00Z',
};
```

## Examples

### A prefix and a pinned now

```html
<ui-time-ago
  .state.time=${'2026-06-15T09:30:00Z'}
  .state.now=${'2026-11-15T12:00:00Z'}
  .state.prefix=${'Edited'}></ui-time-ago>
```

### Short words in a byline

```html
<div data-direction="row" data-wrap data-align="baseline" data-gap="xs">
  <span>Ada Lovelace</span>
  <ui-time-ago
    .state.time=${'2026-11-14T08:00:00Z'}
    .state.now=${'2026-11-15T12:00:00Z'}
    .state.style=${'short'}></ui-time-ago>
</div>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `time` | number \| Date \| string | `0` | The instant: epoch milliseconds, a Date or a date string. 0, or a string that does not parse, shows nothing. |
| `now` | number \| Date \| string | `0` | The instant the words count from, in the same forms as time. 0 counts from the clock and keeps the words current. Any other value pins them, so a test, a print or a past report reads the same each time. |
| `prefix` | string | `''` | Words before the phrase: Updated, Edited. Empty shows the phrase alone. |
| `style` | string | `'long'` | long is 5 months ago, short is 5 mo. ago, narrow is 5mo ago, in the runtime locale. Any other word is long.<br>Values: `'long'`, `'short'`, `'narrow'` |
| `clock` | number | `0` | Written by the component each time the words can change, and read by the words while now is 0. A host leaves it alone. |

## Units

The phrase names the largest whole unit: years, months, weeks, days, hours or minutes. Within a minute either way it reads now. Units are counted on the local calendar, so a month is a calendar month and a day is a day on the wall clock, across a clock change too. A month counts once its day of the month comes round: January 31 to February 28 is 4 weeks. A unit is cut, never rounded up: 1 hour 59 minutes is 1 hour ago. The number is always written, so a day back reads 1 day ago, never yesterday, because a count of whole days does not say which calendar day it was. An instant ahead reads in 3 days.

## Live words

While now is 0 the component reads the words again when they can next change: on the next whole minute while they count minutes, then on the next whole hour, where a day, a month or a year also turns. One timer does it, and a disconnected element keeps none. New words fade up into place on the core animation-fade-in-up class. The tooltip is the exact local date and time as written (formatLocaleStamp), and the time element carries the instant in its datetime attribute.

## Engines

The counting is core/time/since.js. Temporal counts the units where the browser has it. Elsewhere the framework fetches its Date reading of the same rules (core/time/sinceCalendar.js) once, before the first paint. If that fetch fails, the words are the exact date and time.

## Related

- `ui-timeline`
- `ui-comment`
- `ui-notification-item`

</i0-component-readme>
