<i0-component-readme name="scheduler-event" tag="ui-scheduler-event" version="1.0.8">

# scheduler-event — `ui-scheduler-event`

| Field | Value |
| --- | --- |
| **Tag** | `ui-scheduler-event` |
| **Class** | `UISchedulerEvent` |
| **Version** | 1.0.8 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-scheduler-event — one timed block: a job on a ui-schedule-board lane, or a row on its own. Receives the event as-is ({ id, label, date, start, end, tone }). On ui-schedule-board, startAt and endAt (minutes on the board's axis, which counts from its first day) place it; elsewhere its clocks do. Emits scheduler-event:select { item, additive, range } on a click anywhere on the host, where a board that drags on pointerdown captures the pointer. additive = ctrl/cmd, range = shift. Space, Enter, Escape and the arrows on the block emit a cancelable scheduler-event:key; only a key the board cancels loses its default. focus() focuses the block's button. data-grabbed on the host draws a dashed ring. Narrower than 7.5rem it shows its label without the time. A locked event, or one in a series (a recurrence rule or an occurrenceOf clone), shows a lock or repeat glyph with a tooltip. The class is-refused on the host plays a short shake. Each edge emits scheduler-event:resize { id, edge, phase, clientX, clientY }: begin on the press, move, then end on the release, or cancel on a pointer cancel or a window blur. An edge drag starts no move, and the click it ends with selects nothing. A locked or repeating block leaves out its edges.

## Installation / Usage

### Basic

```html
  <ui-scheduler-event
    .state.label=${'HVAC service'}
    .state.start=${'09:00'}
    .state.end=${'10:30'}
    .state.tone=${'accent'}></ui-scheduler-event>
```

```js
  import { UISchedulerEvent } from './index.js';
  const host = new UISchedulerEvent({
    id: 'hvac',
    label: 'HVAC service',
    start: '09:00',
    end: '10:30',
    tone: 'accent',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The block's key. The select, key and resize events carry it. |
| `label` | string | `''` | The words on the block. |
| `date` | string | `''` | The ISO day. A recurrence with no start of its own uses it. |
| `start` | string | `''` | The start clock, such as 09:00. With end it is the time line. On a board, startAt wins when it is a number. |
| `end` | string | `''` | The end clock. On a board, endAt wins when it is a number. |
| `startAt` | number\|null | `null` | Minutes from the board's first day. null places the start by the clock. |
| `endAt` | number\|null | `null` | Minutes from the board's first day. null places the end by the clock. |
| `tone` | string | `'accent'` | Written as data-tone. Empty is accent. The theme paints the fill.<br>Values: `'accent'`, `'danger'`, `'info'`, `'muted'`, `'neutral'`, `'primary'`, `'subtle'`, `'success'`, `'warning'` |
| `track` | number | `0` | The lane row, written as --event-track. Anything that is not a number is 0. |
| `conflict` | boolean | `false` | Draws the conflict mark. |
| `selected` | boolean | `false` | aria-selected on the button. |
| `locked` | boolean | `false` | A block that holds its place. It shows a lock and leaves out its edges. A series shows a repeat glyph instead. |
| `recurrence` | object\|null | `null` | A series rule. null is a single block. The expander reads freq, and uses date when start is empty.<br>`freq` string — daily, weekly or monthly. Anything else is not a series.<br>Values: `'daily'`, `'weekly'`, `'monthly'`<br>`interval?` number — How many of freq between occurrences. Empty, and anything that is not above 0, is 1.<br>`byDay?` Array<string> — Weekdays to keep: su, mo, tu, we, th, fr, sa.<br>`start?` string — The ISO day the series starts. Empty uses date.<br>`until?` string — An exclusive ISO end.<br>`count?` number — How many occurrences from the start, not the size of the window. |
| `occurrenceOf` | string | `''` | The id of the series this block was cloned from. Set, the block holds its place like a locked one. |

## Events

| Name | Data |
| --- | --- |
| `scheduler-event:select` | `item: object, additive: boolean, range: boolean` |
| `scheduler-event:resize` | `id: string, edge: string, phase: string, clientX: number, clientY: number` |
| `scheduler-event:key` | `id: string, key: string, additive: boolean, range: boolean, alt: boolean, repeat: boolean` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `focus()` |  | Focuses the block's button. ui-schedule-board calls it after a keyboard move, once the block has painted. |

## Keys

A keydown of Space, Enter, Escape or an arrow on the block emits scheduler-event:key { id, key, additive, range, alt, repeat }, cancelable. A listener that calls preventDefault() claims the key and the block cancels the keydown. An unclaimed Escape is left for the layer stack: that is how a grab is cancelled. Any other unclaimed key keeps its default: Enter clicks the button, which selects the block, and an arrow scrolls the lanes. In Chromium a cancelled Space keydown also stops the click on keyup. ui-schedule-board claims the keys it acts on and sets data-grabbed on a block grabbed from the keyboard. With no grab, Escape clears the selection. With neither a grab nor a selection, the key is left for the surface around the board.

## Related

- `ui-schedule-board`
- `ui-schedule-lane`

</i0-component-readme>
