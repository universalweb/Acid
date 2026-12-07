<i0-component-readme name="tracker" tag="ui-tracker" version="2.0.7">

# tracker — `ui-tracker`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tracker` |
| **Class** | `UITracker` |
| **Version** | 2.0.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A strip of status blocks. A press opens a detail panel under the strip.

## Installation / Usage

### Basic

```html
<ui-tracker
  .state.aria=${this.state.names}
  .state.items=${this.state.segments}
  .state.expandedIndex=${this.state.openIndex}
  @tracker:select=${this.handleSelect}
  @tracker:collapse=${this.handleCollapse}></ui-tracker>
```

```js
// tracker:select detail.data is index, item, tone, label, title, detail, icon, meta, actions, expanded.
// The select event can be cancelled. A cancelled select does not open.
// tracker:collapse detail.data is index. The handler clears the open key.
static state = {
  openIndex: -1,
  names: {
    label: 'Finality',
  },
  segments: [
    {
      tone: 'success',
      label: 'ok',
      detail: 'Finalized in 1s',
    },
    {
      tone: 'warning',
      label: 'slow',
      detail: 'Peer lag 400ms',
    },
    {
      tone: 'danger',
      label: 'missed',
      detail: 'Slot skipped',
    },
  ],
};
handleSelect(domEvent) {
  this.state.openIndex = domEvent.detail.data.index;
}
handleCollapse() {
  this.state.openIndex = -1;
}
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open first</button>
<ui-tracker
  .state.items=${this.state.segments}
  .state.expandedIndex=${this.state.openIndex}
  @tracker:collapse=${this.handleCollapse}></ui-tracker>
```

```js
// tracker:collapse detail.data is index.
static state = {
  openIndex: -1,
  segments: [
    {
      tone: 'success',
      label: 'ok',
      title: 'Final',
      detail: 'Finalized in 1s',
    },
    {
      tone: 'warning',
      label: 'slow',
      detail: 'Peer lag 400ms',
    },
  ],
};
handleOpen() {
  this.state.openIndex = 0;
}
handleCollapse() {
  this.state.openIndex = -1;
}
```

### Corner action

```html
<ui-tracker
  .state.actionStyle=${'corner'}
  .state.aria=${this.state.names}
  .state.items=${this.state.services}
  @tracker:action=${this.handleAction}></ui-tracker>
```

```js
// tracker:action detail.data is index, action and item. action is the action's id, else its label.
static state = {
  picked: '',
  names: {
    label: 'Services',
  },
  services: [
    {
      tone: 'success',
      label: 'engram',
      detail: 'Memory store answering in 12ms.',
      actions: [
        {
          id: 'open',
          label: 'Open',
          tone: 'accent',
        },
      ],
    },
    {
      tone: 'danger',
      label: 'nexus',
      detail: 'Not answering on :8412.',
      actions: [
        {
          id: 'open',
          label: 'Open',
          tone: 'accent',
        },
      ],
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.item.label;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Segments. Each is { tone?, label?, title?, detail?, icon?, meta?, actions?, empty?, display?, color?, start?, end? }. actions is { id?, label?, tone?, icon?, variant? }[]: the open segment's actions are built into the panel's bottom edge. A string item is a tone name. empty, or filled false, cannot be selected. start and end are seconds and set the width when timeGuide is on.<br>`tone?` string — A segment tone. accent and info paint as the primary button. A string item is this tone and nothing else.<br>`label?` string — The short words.<br>`title?` string — The open panel's title. Empty keeps the label.<br>`detail?` string — The open panel's words.<br>`icon?` string — A glyph before the words.<br>`meta?` string — A second short line.<br>`actions?` array — The open segment's actions: id, label, tone, icon and variant.<br>`empty?` boolean — True cannot be selected.<br>`filled?` boolean — False cannot be selected, the same as empty.<br>`display?` string — How the segment shows its words.<br>`color?` string — A colour the tone does not name.<br>`start?` number — The start, in seconds. With end it sets the width when timeGuide is on.<br>`end?` number — The end, in seconds. It must be past start. |
| `tabItems` | array | `[]` | The strip's rows, rebuilt from items, timeGuide and labelPlace.<br>`id` string — The segment's place, as text.<br>`label?` string — The short words.<br>`icon?` string — The glyph.<br>`tone` string — The segment tone.<br>`empty` boolean — True cannot be selected.<br>`display?` string — How the segment shows its words.<br>`color?` string — A colour the tone does not name.<br>`weight` number — The share of the strip this segment takes.<br>`labelPlace?` string — over or in, from the tracker's labelPlace.<br>`tickStart?` string — The start time, while timeGuide is on.<br>`tickEnd?` string — The end time on the last segment, while timeGuide is on. |
| `aria` | object | `{}` | Screen-reader attributes on the strip. An empty object leaves it unnamed. aria.label names it.<br>`label?` string — The strip name. An empty object leaves it unnamed. |
| `expandedIndex` | number | `-1` | The open segment. -1 is closed. A press writes it when expandOnSelect is on. The parent resets it on tracker:collapse. |
| `expandOnSelect` | boolean | `true` | A press opens the detail. Off emits tracker:select and leaves the panel closed. |
| `openOnHover` | boolean | `true` | Once a segment is open, hovering another opens that one and emits tracker:hover. A press on the segment a hover opened picks it: it stays open and emits tracker:select, and the next press closes it. A touch is no hover. |
| `join` | string | `'detached'` | Forwarded to the strip. detached is a clip-path of the open block's face, so a hover splits it the moment it opens. Any other word is detached.<br>Values: `'detached'`, `'attached'` |
| `actionStyle` | string | `'fill'` | fill shares the panel's bottom edge: ghost buttons, one taking all of it and two taking half each. corner is solid buttons as wide as their words, in the corner actionAlign names. Any other word is fill.<br>Values: `'fill'`, `'corner'` |
| `actionAlign` | string | `'end'` | The corner of the corner style. Any other word is end.<br>Values: `'end'`, `'start'` |
| `actionRadius` | string | `''` | The corner that faces the body. Empty is the slight corner, and rounded is that same corner. square and circle are the other two. Any other word is the slight corner. The corners on the panel's walls stay square.<br>Values: `''`, `'square'`, `'circle'` |
| `actionItems` | array | `[]` | ui-button-group rows rebuilt from the open segment's actions.<br>`key` number — The action's place. Two actions with the same label stay two rows.<br>`value` string — What tracker:action reports: the id, else the label.<br>`text` string — The button words.<br>`tone` string — The button tone. accent and info paint as primary.<br>`leadicon?` string — The glyph before the words.<br>`variant?` string — The button variant. Empty keeps the action style. |
| `slideDir` | string | `'none'` | The body's slide when the open segment changes. none is closed. in is the first open, next a later segment, prev an earlier one. Any other word does not play a slide.<br>Values: `'none'`, `'in'`, `'next'`, `'prev'` |
| `slideRun` | string | `''` | a and b name two copies of the same slide, so a repeated direction plays again. Empty has not opened.<br>Values: `''`, `'a'`, `'b'` |
| `navStyle` | string | `'fixed'` | Forwarded to the strip. fixed gives the arrows a track beside the blocks. float lays a round arrow over the edges. float-rounded, float-square and float-open are the other arrow faces. default and float-circle are float. Any other word is float.<br>Values: `'fixed'`, `'float'`, `'float-rounded'`, `'float-square'`, `'float-open'` |
| `timeGuide` | boolean | `false` | Weights each block by its duration and prints clock ticks. start and end are seconds. |
| `labelPlace` | string | `'in'` | in paints the label inside the block. over paints it above. Any other word is in.<br>Values: `'in'`, `'over'` |

## Events

| Name | Data |
| --- | --- |
| `tracker:select` | `index: number, item: object, tone: string, label: string, title: string, detail: string, icon: string, meta: string, actions: array, expanded: boolean` |
| `tracker:hover` | `index: number, item: object, tone: string, label: string, title: string, detail: string, icon: string, meta: string` |
| `tracker:collapse` | `index: number` |
| `tracker:action` | `index: number, action: string, item: object` |

## Expand + hover

Selecting a block expands the detail via `grid-template-rows: 0fr → 1fr` (same pattern as `ui-fieldset`), which animates in every engine. `display: none` is not used — it would snap.

Hover on a status block keeps the tone fill and mixes in the wash recipe (`color-mix(in oklab, var(--text-main) 8%, …)`). `[data-hover='wash']` is rejected here: its util `background` shorthand would replace the fill with a near-transparent wash.

Every visual change uses an explicit transition list, not `transition: all` (that would animate `display` / `z-index`). `prefers-reduced-motion: reduce` snaps.

## Notes

Emits cancelable tracker:select so a parent can hijack via event.preventDefault(). A press on another block while one is open switches to it. toggleActive on the strip collapses on a second click of the open block. openOnHover (default true): once a block is open, hovering another activates it. A press on that block picks it rather than closing it: the tracker cancels the strip's tabs:toggle, emits tracker:select with expanded true, and the next press closes it. While the pointer rests on the strip nothing moves under it: the open size stays on the block that had it, and the strip settles, sizing and scrolling to the open block, when the pointer leaves. A touch is no hover, so a tap switches straight to the block. Overflow buttons live on the ui-tabs strip. `navStyle` is forwarded to that strip: `fixed`, the default, gives the arrows a track beside the blocks, and `float` lays them over the strip's edges. A press scrolls one view of the strip and lands so that only blocks that were not fully shown come in. `timeGuide` weights each block by its duration and prints clock ticks under it. It COMPOSES with `join` rather than overriding it: detached splits the open block apart, attached expands it in place. The split is painted inside the block, a clip of its face, so no box moves: a hover or a press splits a block at once, and under the guide every box and its ticks stay on the clock.

## Detail panel

The panel is one framed object that clips what it holds to its radius: a `ui-surface-edge` tone bar along its top, a header strip in a faint wash of the segment's tone (the tone dot, or the segment's icon in that tone, the title, and the close), the body, then the actions. The frame, the header and the actions stay still; only the body slides when the open segment changes. Each open flips `slideRun`, and the two runs name two copies of the slide, so a direction that repeats plays it again with no style written from script. A label that is the title in another case is not repeated in the caption. The panel is a region named by the title; only the body is a live region, so moving between segments reads the new caption and body, not the close or the actions. The action group is named after the title.

## Actions

A segment's `actions` render as a `ui-button-group` built into the panel's bottom edge (its `edge` option), outside the body's padding. `actionStyle: 'fill'` (the default) spans the edge: the rows share its width on a strip with a hairline toward the body. `'corner'` keeps each row as wide as its words in the bottom end corner, or the start corner with `actionAlign: 'start'`. The corners on the panel's walls are square and the panel rounds its own; only the corner that faces the body takes `actionRadius`. A segment with no actions folds the strip away on the collapse grid. A press emits `tracker:action` with the action's id, else its label.

## Composition

Composes `ui-tabs` (`variant:'blocks'`, `toggleActive`, `contentMode:'remote'`); no private `::after` indicator. Forwards `join` and `navStyle`. The strip is the tabs strip, which a `ui-scroll-area` scrolls. The detail panel composes `ui-surface-edge` and `ui-button-group`.

## Related

- `ui-tabs`
- `ui-button-group`
- `ui-surface-edge`

</i0-component-readme>
