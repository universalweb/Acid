<i0-component-readme name="schedule-lane" tag="ui-schedule-lane" version="1.0.5">

# schedule-lane — `ui-schedule-lane`

| Field | Value |
| --- | --- |
| **Tag** | `ui-schedule-lane` |
| **Class** | `UIScheduleLane` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One resource row on a schedule board. Assignments paint as blocks on a clock. Ghosts outline where a drag would land. With showAdd the rail's plus emits schedule-lane:add { id }.

## Installation / Usage

### Basic

```html
<ui-schedule-lane
  .state.id=${'ada'}
  .state.label=${'Ada'}
  .state.items=${this.state.blocks}></ui-schedule-lane>
```

```js
// The board holds this row and sets the clock.
static state = {
  blocks: [
    {
      id: 'job-1',
      label: 'North',
      start: '09:00',
      end: '10:00',
    },
  ],
};
```

## Examples

### A landing ghost

```html
<ui-schedule-lane
  .state.id=${'ada'}
  .state.label=${'Ada'}
  .state.ghosts=${this.state.ghosts}></ui-schedule-lane>
```

```js
static state = {
  ghosts: [
    {
      id: 'job-2',
      start: 600,
      end: 660,
      refused: false,
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The resource id. Written on the row. |
| `label` | string | `''` | The rail label. |
| `tone` | string | `'accent'` | The row tone, set on the row. Empty is accent. Any other word is set on the row.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `items` | array | `[]` | Assignments, passed through to the block. Each needs an id.<br>`id` string — The assignment id. The lane keys its event by it.<br>`label?` string — The words on the block.<br>`date?` string — The ISO day.<br>`start?` string — The start clock, such as 09:00.<br>`end?` string — The end clock, such as 10:30.<br>`startAt?` number\|null — Minutes of the start on the board axis. Empty places it by the clock.<br>`endAt?` number\|null — Minutes of the end on the board axis. Empty places it by the clock.<br>`tone?` string — The block tone. Empty keeps accent.<br>`track?` number — The track in the lane. Empty keeps 0.<br>`conflict?` boolean — True draws the block as overlapping.<br>`selected?` boolean — True marks the block selected.<br>`locked?` boolean — True holds the block in place.<br>`recurrence?` object — A repeat rule. freq names how often it repeats.<br>`occurrenceOf?` string — The id of the series this block was copied from. Empty is not a copy. |
| `trackCount` | number | `1` | How many stacked tracks the canvas is tall enough for. |
| `ghosts` | array | `[]` | Landing outlines { id, start, end, refused }. start and end are minutes on the board clock.<br>`id` string — The outline id.<br>`start` number — The start, in minutes on the board clock.<br>`end` number — The end, in minutes on the board clock.<br>`refused?` boolean — True draws the outline as refused. |
| `showAdd` | boolean | `false` | Shows the plus on the rail. The plus emits schedule-lane:add { id }. |

## Events

| Name | Data |
| --- | --- |
| `schedule-lane:add` | `id: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `eventFor(id)` | `Element\|null` | The painted event of one assignment, or null while this lane does not paint it.<br>`id` * — The assignment's id, as the lane keys its events. |
| `minutesAt(clientX)` | `number` | Minutes on the lane window at clientX, from the canvas width and the board start and span. No canvas, or a canvas with no width, returns NaN.<br>`clientX` number — Pointer x in viewport pixels. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--schedule-board-rail` | `9rem` | The rail width. The board sets it. |
| `--schedule-board-canvas-min` | `0px` | The canvas minimum. The board sets it. |
| `--schedule-board-grid` | `none` | The clock grid painted on the canvas. |
| `--schedule-board-start` | `0` | First minute of the board clock. minutesAt reads it. |
| `--schedule-board-span` | `1440` | Length of the board clock in minutes. minutesAt reads it. |
| `--schedule-board-min-span` | `15` | The shortest block or ghost, in minutes. |
| `--event-track-height` | `2.35rem` | The height of one track. |
| `--event-track-gap` | `0.3rem` | The gap between tracks. |

</i0-component-readme>
