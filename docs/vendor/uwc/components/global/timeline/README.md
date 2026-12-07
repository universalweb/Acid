<i0-component-readme name="timeline" tag="ui-timeline" version="2.4.4">

# timeline — `ui-timeline`

| Field | Value |
| --- | --- |
| **Tag** | `ui-timeline` |
| **Class** | `UITimeline` |
| **Version** | 2.4.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A stream of events on a rail, vertical or horizontal. Each event is a marker (a dot, a disc with its glyph, a number or a ring) beside its time, label, badge and description, on one side of the rail or on alternate sides. An app's own component can draw an event's whole content, its title, its description or its time, for content richer than text. Group rows head the events under them, and a selectable timeline holds a pick. Rows arrive in turn and every change eases. A run of steps toward a goal is ui-stepper.

## Installation / Usage

### Basic

```html
<ui-timeline
  .state.items=${this.state.events}
  @timeline:select=${this.handleSelect}></ui-timeline>
```

```js
// timeline:select detail.data is { item, index }.
static state = {
  picked: '',
  events: [
    {
      time: '12:04',
      label: 'Block sealed',
      tone: 'success',
      icon: 'check',
    },
    {
      time: '12:03',
      label: 'Slow finality',
      description: '1.8s',
      tone: 'warning',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.item.label;
}
```

## Examples

### Alternate sides

```html
<ui-timeline
  .state.items=${this.state.events}
  .state.align=${'alternate'}
  .state.line=${'gradient'}></ui-timeline>
```

```js
// The sides take turns and each time sits across the rail. The gradient runs each tone into the next.
static state = {
  events: [
    {
      time: '09:12',
      label: 'Opened',
      tone: 'info',
      icon: 'wallet',
    },
    {
      time: '09:30',
      label: 'Funded',
      tone: 'success',
      icon: 'arrow-down-left',
    },
    {
      time: '10:02',
      label: 'Flagged',
      tone: 'warning',
      icon: 'shield-alert',
    },
  ],
};
```

### Groups and badges

```html
<ui-timeline
  .state.items=${this.state.feed}
  .state.timePosition=${'end'}></ui-timeline>
```

```js
// A { group } row heads the events after it. Its badge sits beside the heading.
static state = {
  feed: [
    {
      id: 'today',
      group: 'Today',
      badge: '1',
    },
    {
      time: '14:20',
      label: 'Merged #482',
      tone: 'success',
      icon: 'git-merge',
      badge: 'main',
    },
    {
      group: 'Yesterday',
    },
    {
      time: '18:42',
      label: 'Released 4.1.0',
      tone: 'accent',
      icon: 'tag',
      badge: 'stable',
    },
  ],
};
```

### Select

```html
<ui-timeline
  .state.items=${this.state.events}
  .state.selectable=${true}
  @timeline:select=${this.handlePick}></ui-timeline>
```

```js
// timeline:select detail.data is { item, index }. A selectable timeline also holds the pick in selectedId.
static state = {
  picked: '',
  events: [
    {
      id: 'opened',
      time: '09:12',
      label: 'Opened',
      tone: 'info',
    },
    {
      id: 'funded',
      time: '09:30',
      label: 'Funded',
      tone: 'success',
    },
  ],
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.item.label;
}
```

### A time of your own

```html
<ui-timeline
  .state.items=${this.state.events}
  .state.timeComponent=${EventTime}
  .state.timePosition=${'end'}></ui-timeline>
```

```js
// app owns EventTime, OwnTime. EventTime draws every time, once, in the place timePlace names. The second event's own class wins.
static state = {
  events: [
    {
      id: 'opened',
      time: '09:12',
      label: 'Opened',
    },
    {
      id: 'funded',
      time: '09:30',
      label: 'Funded',
      timeComponent: OwnTime,
    },
  ],
};
```

### Custom content

```html
<ui-timeline
  .state.items=${this.state.events}
  .state.contentComponent=${ReviewEvent}></ui-timeline>
```

```js
// app owns ReviewEvent, DiffStat. Each class mounts with the event's fields as its state.
// ReviewEvent draws every event. r2 names its own description class, so it keeps the built-in title and DiffStat draws the description.
static state = {
  events: [
    {
      id: 'r1',
      time: '11:05',
      label: 'asked for a review',
      author: 'Ada',
    },
    {
      id: 'r2',
      time: '11:40',
      label: 'Approved',
      tone: 'success',
      descriptionComponent: DiffStat,
      added: 120,
      removed: 34,
    },
  ],
};
```

### Across

```html
<ui-timeline
  .state.items=${this.state.events}
  .state.orientation=${'horizontal'}
  .state.density=${'compact'}></ui-timeline>
```

```js
// One column per event. The strip scrolls sideways, with arrows while it overflows.
static state = {
  events: [
    {
      time: '12:04',
      label: 'Block sealed',
      tone: 'success',
    },
    {
      time: '12:03',
      label: 'Slow finality',
      tone: 'warning',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Events. Each is { id?, time?, label, description?, tone?, icon?, tooltip?, badge? }, plus a class for the content, the label, the description or the time, and any fields of the app's own. An empty tone reads neutral. A row of { group, id?, badge? } heads the events after it.<br>`id?` string — The event id. A heading with an id keeps its row when events arrive above it.<br>`group?` string — A heading row. The events after it sit under this heading.<br>`time?` string — When the event sits.<br>`label?` string — The event's words.<br>`description?` string — The line under the label.<br>`tone?` string — accent, success, warning, danger, info or neutral. Empty is neutral. Any other word is set on the row and paints no named tone.<br>`icon?` string — The marker glyph. The tooltip falls back to the label.<br>`tooltip?` string — The marker's hover words. Empty keeps the label.<br>`badge?` string — A ui-badge after the label, or beside a heading.<br>`marker?` string — This event's marker. It wins over the timeline's. auto is a disc when the event has an icon, and a dot otherwise. Any other word uses the timeline's marker.<br>`spin?` boolean — True turns a disc's glyph.<br>`contentComponent?` function — Draws this event's whole content.<br>`labelComponent?` function — Draws this event's label.<br>`descriptionComponent?` function — Draws this event's description.<br>`timeComponent?` function — Draws this event's time. |
| `orientation` | string | `'vertical'` | horizontal lays one column per event in a sideways scroller. Any other word is vertical.<br>Values: `'vertical'`, `'horizontal'` |
| `density` | string | `'normal'` | compact tightens the gaps and the markers. Any other word keeps the normal gaps.<br>Values: `'normal'`, `'compact'` |
| `align` | string | `'start'` | start sits the events after the rail, end before it. alternate takes turns and puts the time across the rail. Any other word is start.<br>Values: `'start'`, `'end'`, `'alternate'` |
| `marker` | string | `'auto'` | auto is a disc when the event has an icon, and a dot otherwise. icon is a disc for every event. number is the event's place, group rows not counted. Any other word is auto.<br>Values: `'auto'`, `'dot'`, `'icon'`, `'number'`, `'ring'` |
| `line` | string | `'solid'` | dashed, dotted, gradient (each event's tone into the next) or none. Any other word is a solid rail.<br>Values: `'solid'`, `'dashed'`, `'dotted'`, `'gradient'`, `'none'` |
| `timePosition` | string | `'above'` | above puts the time over the label, end at the end of the label's line, opposite across the rail. align alternate always puts it across the rail. Any other word leaves the time out of those three places.<br>Values: `'above'`, `'end'`, `'opposite'` |
| `timeComponent` | function | `null` | A WebComponent class that draws every event's time, mounted once, in the one place timePlace() names. An event's own timeComponent wins. An event drawn by a content component shows no time part. With a time component the row's time words are empty, and the event still counts as timed. A change rebuilds the rows. See Custom content. |
| `selectable` | boolean | `false` | A press, Enter or Space picks an event and holds its key in selectedId. The list becomes a listbox of focusable options, and the picked one washes in its tone. |
| `selectedId` | string | `''` | The picked event's key: its id, else its label and time joined by a middle dot, else its place. A parent may write it.<br>Values: `''`, `'ship'`, `'review'`, `'note'` |
| `currentId` | string | `''` | The event a run is on: a halo and a wash in its tone, and aria-current. It is not a pick, and selectable may stay off. The key is the event's id, else its label and time.<br>Values: `''`, `'ship'`, `'review'`, `'note'` |
| `contentComponent` | function | `null` | A WebComponent class that draws every event's whole content in place of the time beside the label, the label, the badge and the description. It mounts with the event as its state (Custom content). An event it draws shows no time part. The marker and the rail stay the timeline's. A value that is not a registered WebComponent class keeps the built-in words. |
| `labelComponent` | function | `null` | A WebComponent class that draws every event's label, its title, in the label's place beside the badge and the time, with the event as its state. It inherits the label's text style. The marker's tooltip still reads the label. |
| `descriptionComponent` | function | `null` | A WebComponent class that draws every event's description, under the timeline's own time, label and badge, with the event as its state. It shows on an event with no description too, and inherits the description's muted text style. It combines with labelComponent. |

## Events

| Name | Data |
| --- | --- |
| `timeline:select` | `item: object, index: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--timeline-item-gap` | `var(--space-5)` | Space after each event. compact sets --space-3. |
| `--timeline-cell-gap` | `var(--space-4)` | Room between the rail and the words on either side of it. compact sets --space-3. |
| `--timeline-dot-size` | `0.75rem` | Diameter of a dot marker. compact sets 0.625rem. |
| `--timeline-ring-size` | `0.875rem` | Diameter of a ring marker. compact sets 0.75rem. |
| `--timeline-disc-size` | `1.75rem` | Diameter of an icon or number disc. compact sets 1.5rem. |
| `--timeline-halo-size` | `0.1875rem` | The halo round a dot. A picked event's halo is a pixel wider. |
| `--timeline-line-size` | `2px` | Thickness of the rail. |
| `--timeline-line-gap` | `var(--space-1)` | Room between a marker and the rail on either side of it. |
| `--timeline-line-color` | `color-mix(in oklab, var(--text-main) 14%, transparent)` | Colour of the rail. A gradient rail takes the tones instead. |
| `--timeline-min-width` | `10rem` | The narrowest column an event takes in a horizontal timeline. |

## Structure

The list is a grid and every row a subgrid of it, so the rails, the bodies and the times across the rail share one set of tracks: the side before the rail, the rail, and the side after it. A marker's middle meets the middle of its label's line whatever the marker and wherever the time sits. The rows are built from items by the component (state.rows), so a row reads only its own fields; never write rows. The host's data-time equals timePlace(): opposite while align is alternate, otherwise timePosition. A change of timePosition or timeComponent rebuilds the rows, and the time part moves with that place.

## Motion

Rows arrive in turn: the marker springs up, the body rises in and the rail draws on to the next event. The first ten rows stagger and the rest come in with the last of them. Every colour eases. Rows are keyed by id, else label and time, so a feed that grows at the top keeps its rows and only the new ones arrive.

## Custom content

For content richer than text, an app's own WebComponent class can draw an event's whole content (contentComponent), its label, the event's title (labelComponent), its description (descriptionComponent), or its time (timeComponent). A label, a description and a time class combine; a content class takes the whole body and that event shows no time part. Set one on the timeline for every event, or on an event for that event alone. The event's own class wins: an event that names its own label, description or time class keeps the built-in head even when the timeline sets a contentComponent, and an event's own timeComponent wins over the timeline's. The time class mounts once, in the one place timePlace() names (opposite under align alternate, otherwise timePosition), and it moves when that place changes. With a time component the row's time words are empty while the event still counts as timed. The class mounts with the event's fields as its state, plus id (the event's key), index (its place in items), tone (neutral when it has none), side (start or end, the side it sits on) and selected. A changed event reaches the mounted element, and a new class mounts a new one. The marker, the rail, selection and timeline:select stay the timeline's. A content component starts where the label would, so its first line meets the marker when it is as tall as the label's.

## Select

Every press emits timeline:select { item, index } with the source event. selectable also holds the pick: the list is a listbox, each event an option that takes focus and answers Enter and Space, with aria-selected. A selectable event washes under its words on hover and focus, and in its tone while picked, with a wider halo on its marker. A plain timeline is a list of listitems; group rows are presentation.

## Related

- `ui-stepper`
- `ui-gantt-chart`
- `ui-changelog-release`
- `ui-scroll-area`
- `ui-badge`

</i0-component-readme>
