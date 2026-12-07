<i0-component-readme name="stepper" tag="ui-stepper" version="1.0.8">

# stepper — `ui-stepper`

| Field | Value |
| --- | --- |
| **Tag** | `ui-stepper` |
| **Class** | `UIStepper` |
| **Version** | 1.0.8 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-stepper — a multi-step progress rail. DISTINCT from ui-number-stepper (the ± amount control). Steps-only is the default. Panels and custom step content are opt-in slots. Each step is a node on a rail: a step done turns to a check and fills the line on with its tone, the step reached wears a halo (and pings with pulse), a step ahead waits hollow, and an error wins the node.

## Installation / Usage

### Basic

```html
  <ui-stepper>
    <p slot="panel-pay">Payment fields</p>
  </ui-stepper>
```

```js
  import { UIStepper } from './index.js';
  const host = new UIStepper({
    label: 'Checkout',
    activeIndex: 1,
    items: [
      { id: 'plan', label: 'Plan', icon: 'pencil' },
      { id: 'pay', label: 'Pay' },
    ],
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Steps. Each { id, label, description, optional, error, disabled, icon }. id is a token: it builds slot names and element ids, so it cannot contain spaces. An empty id falls through to the index. 0 is a valid id.<br>`id?` string — The step token. It builds the slot names and the element ids, so it cannot contain spaces. Empty keeps the index. 0 is a valid id.<br>`label` string — The step name.<br>`description?` string — A line under the name.<br>`optional?` boolean — True marks the step optional.<br>`error?` boolean — True draws the step as failed.<br>`disabled?` boolean — True blocks the step, even when it is the active one.<br>`icon?` string — The glyph while the step is waiting. Empty keeps the number. |
| `activeIndex` | number | `0` | Active step. items.length means every step is done. A direct write does not emit stepper:change. |
| `orientation` | string | `'horizontal'` | vertical stacks the steps and draws a panel under each one. Any other word is a row, and the panels sit in the region after the list.<br>Values: `'horizontal'`, `'vertical'` |
| `linear` | boolean | `true` | Back-only. A click cannot move past the active step. next, prev, and goTo bypass it. |
| `clickable` | boolean | `true` | false disables every step except the active one. The active step stays focusable. That is the linear mode. |
| `label` | string | `''` | aria-label on the step list. There is no ariaLabel key. |
| `pulse` | boolean | `false` | The step reached pings: a disc of its tone grows out from behind the node and fades, faint enough that the glyph stays legible. For a run that is live. |

## Slots

| Name | Description |
| --- | --- |
| `start` | Leading edge. Hidden until filled. |
| `end` | Trailing edge. Hidden until filled. |
| `panel-<key>` | Opt-in step panel. key is item.id, or the index when id is missing. Steps-only stays the default until one of these is filled. |
| `step-<key>` | Replaces that step's label block. The button, the node, the status text, and roving stay. The content sits inside the button, so it must be non-interactive. |

## Events

| Name | Data |
| --- | --- |
| `stepper:change` | `index: number, previousIndex: number, item: object | null, id: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `next()` |  | Move to the next step. The index is clamped to the last step, and the same index does not emit. |
| `prev()` |  | Move to the previous step. The index is clamped to the first step, and the same index does not emit. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--stepper-node-size` | `2rem` | Node diameter. The line centres on it. |
| `--stepper-halo-size` | `0.25rem` | Width of the halo round the step reached. |
| `--stepper-connector-width` | `2px` | Thickness of the line between nodes. |
| `--stepper-connector-color` | `color-mix(in oklab, var(--text-main) 14%, transparent)` | The line ahead of the step reached. |
| `--stepper-connector-done-color` | `color-mix(in oklab, var(--tone-fill) 72%, transparent)` | The fill of the line after a step done. Unset, it takes the step's tone. |
| `--stepper-line-gap` | `var(--space-1)` | Room between a node and the line on either side of it. |
| `--stepper-line-min` | `2rem` | The shortest line between two horizontal steps. A step is never narrower than its node, both line gaps, this and --stepper-item-gap. |
| `--stepper-cell-gap` | `var(--space-3)` | Room between a node and its words. A vertical panel starts this far past the node. |
| `--stepper-item-gap` | `var(--space-5)` | Room after each step: at its inline end in a row, under it in a column. |
| `--stepper-head-size` | `calc(var(--text-sm) * 1.45)` | Line height of a step's label. The node's middle meets the middle of that line. |
| `--stepper-wash-block` | `var(--row-padding-block, 0.25rem)` | How far the hover wash reaches past a step's words, block axis. |
| `--stepper-wash-inline` | `var(--row-padding-inline, 0.5rem)` | How far the hover wash reaches past a step's words, inline axis. |
| `--stepper-node-color` | `var(--tone-fill)` | Node ink. Unset, the node takes the step's tone. |
| `--stepper-text-color` | `var(--text-muted)` | Step label colour. |
| `--stepper-muted-color` | `var(--text-muted)` | Optional and description colour. |

## Commands

`next()`, `prev()`, and `goTo(index)` move the active step. `goTo` clamps to `0..items.length`. Programmatic moves bypass `linear` and `clickable`. A click still respects `linear`, `clickable`, and `item.disabled`. The same index does not emit. A direct `activeIndex` write stays silent.

## Keyboard

Arrow keys move focus only. They do not activate the step. Horizontal uses Left and Right, swapped under RTL. Vertical uses Up and Down. Home and End move to the first and last focusable step, in DOM order. Enter and Space are the button. One tab stop: the active step when it can take focus, otherwise the first focusable step.

## ARIA

Steps-only keeps `ol` / `li`. The active button has `aria-current="step"`. `label` is the list's `aria-label`.

Horizontal panels, only while a panel slot is filled: the list is `role="tablist"` with `aria-orientation="horizontal"`. Each button is `role="tab"` with `aria-selected` and `aria-controls`. Each panel is `role="tabpanel"` with `aria-labelledby`. Arrows stay focus-only. This is the tabs manual-activation pattern.

Vertical inline panels keep `ol` / `li`. A tablist cannot own the panels. The button has `aria-controls` and `aria-expanded`. The body is `role="region"` with `aria-labelledby`. A closed body is inert. Switching orientation clears the other mode's roles.

## Motion

Steps arrive in turn: the node springs up, the words rise in and the line draws on. What comes forward (a step done, the step reached) takes the lead clock and what steps back the trail clock, so moving on fills the line and lights the next node, and moving back drains it. The line fills from the inline start, so it runs right to left under RTL. pulse adds the ping on the step reached. Every clock is built on the duration tokens, so reduced motion lands at once. The arrival is in keyframes with animation-fill-mode backwards, and the stagger is that delay, so a later row's hover and press are not delayed. Horizontal panels leave once for a run of switches. Only the newest switch cancels that leave and plays the enter.

## Parts

`item` on the row, `step` on the button, `node`, `label`, `description`, and `panel` on the panel body. Done and error glyphs replace `item.icon`. The node stays `aria-hidden`. Status text is Completed, Error, or Current, in a visually hidden span. The visible Optional label is not repeated there.

## Controls

`clickable: false` disables every step except the active one. The active step stays focusable. `linear: true` is back-only. A click cannot jump ahead. Panels are `panel-<key>` slots. The stepper is steps-only until one is filled. `orientation: 'vertical'` draws the panel under the step. `step-<key>` replaces the step face. The stepper keeps the button. `next`, `prev`, and `goTo` move the active step. `activeIndex` is the current step. There is no value key.

Intentionally different: arrows do not activate; a direct `activeIndex` write does not emit; programmatic moves bypass `linear` and `clickable`; `item.id` is a token with no spaces; `step-<key>` content sits inside the button and must be non-interactive. There is no hidden form input. Parts and tokens style the nodes.

## Related

- `ui-timeline`
- `ui-progress`
- `ui-tabs`
- `ui-number-stepper`

</i0-component-readme>
