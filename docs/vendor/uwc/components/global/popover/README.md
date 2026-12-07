<i0-component-readme name="popover" tag="ui-popover" version="1.10.6">

# popover — `ui-popover`

| Field | Value |
| --- | --- |
| **Tag** | `ui-popover` |
| **Class** | `UIPopover` |
| **Version** | 1.10.6 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-popover — compact morph popover. Grows from its trigger; transparent outside-click catcher (no page dim). On a touch the press alone opens and closes it. triggerIcon makes the trigger icon-only: just the icon, with no padding, border or fill, laid out like a bare icon in its row.

## Installation / Usage

### Basic

```html
<ui-popover .state.text=${'Details'} .state.heading=${'City'}>
  <p>Sydney</p>
</ui-popover>
```

```js
// A click opens the panel against the trigger.
// The heading is City. The default slot's text is Sydney.
```

## Examples

### In a button row

```html
<ui-popover
  .state.text=${'Effort'}
  .state.triggerIcon=${'gauge'}
  .state.triggerVariant=${'ghost'}
  .state.triggerTone=${'inherit'}
  .state.triggerSize=${'xs'}
  .state.heading=${'Effort'}>
  <p>Medium</p>
</ui-popover>
```

```js
// A click opens the panel. The trigger is a ghost icon button at xs, the face ui-ai-prompt's effort control uses.
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `'Open'` | Trigger words. The trigger slot paints them. The dialog name uses them when heading is empty. With triggerIcon they name the trigger instead of painting. |
| `triggerIcon` | string | `''` | A ui-icon name for an icon-only trigger. The button shows just the icon and drops its padding, border and fill (the plain rule), and the host lays out as a flex box, so no text line adds space under the icon. A text tooltip names the trigger, else text does. The trigger slot still overrides the face. |
| `triggerIconSize` | string | `'sm'` | ui-icon size of the icon-only trigger: xs, sm, md, lg or xl.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `triggerVariant` | string | `''` | Empty keeps the framed popover trigger. A button variant such as ghost paints the trigger with the framework button face, in triggerTone at triggerSize, so it can sit in a row of ghost icon buttons. With triggerIcon the trigger is the square icon-only face, and its glyph is 1.05em, the same size as the icon buttons beside it. ui-ai-prompt's effort control uses ghost, inherit and xs.<br>Values: `'solid'`, `'outline'`, `'ghost'`, `'link'`, `'icon'` |
| `triggerTone` | string | `'neutral'` | Button tone when triggerVariant is set. Ignored while triggerVariant is empty.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `triggerSize` | string | `'sm'` | Button size when triggerVariant is set.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `tooltip` | string\|ComponentPartialTemplate\|ComponentHTMLTemplate\|Element | `''` | Tooltip on the trigger. Text shows a tooltip and names an icon-only trigger. Rich content (a this.partial template, an html template or an element) opens a hover card. |
| `heading` | string | `''` | Painted title. It is the dialog name. |
| `plainTrigger` | boolean | `false` | The trigger slot is the whole look: the trigger button drops its border, fill, padding and hover scale. Put a visually-hidden name in an icon-only face. |
| `description` | string | `''` | Painted under the heading. When set, it describes the dialog (aria-describedby). |
| `icon` | string | `''` | ui-icon name painted before the heading, in the same row. |
| `dialogRole` | string | `'dialog'` | The surface role: dialog, or alertdialog for a prompt that waits on an answer, as ui-confirm-popup sets it. Any other value is dialog. |
| `aria` | object | `{}` | Screen-reader attributes. The dialog name is the painted heading, or the trigger text. aria.label overrides it. |
| `anchor` | Element | `null` | An element outside the popover that the surface grows from and sits beside, held by reference. While one is set the popover draws no trigger of its own. openFrom(anchor) writes it and opens. |
| `side` | string | `'bottom'` | The edge of the trigger the surface opens on: top, bottom, left or right. It flips to the opposite edge when the surface would leave the screen and that side fits. Any other value is bottom.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `align` | string | `'center'` | Where the surface lines up along that edge: start, center or end. Any other value is center.<br>Values: `'start'`, `'center'`, `'end'` |
| `offset` | number | `8` | The gap between the trigger and the surface, in pixels. |
| `showArrow` | boolean | `false` | An arrow stands out of the edge that faces the trigger and points at its middle (see Arrow). |
| `tabIndex` | number | `0` | The trigger's tab index. -1 takes it out of the Tab order and leaves it to the pointer, as a card that is not its host's Tab stop does. |
| `lazy` | boolean | `false` | True keeps the surface's parts, and anything the owner slots into them, out of the DOM until the popover opens, and lets the parts go once a close has landed. The owner writes that slot as it hears popover:open, and the open waits for it. |

## Slots

| Name | Description |
| --- | --- |
| `trigger` | Replaces the trigger face. With triggerIcon the slot still overrides the icon. |
| `default` | The card body, under the heading and the description. |

## Events

| Name | Data |
| --- | --- |
| `popover:open` | `open: boolean` |
| `popover:close` | `open: boolean, returnValue: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--popover-card-min-inline-size` | `11rem` | The floor of the card's width beside its anchor, never more than its container's width. A card of icons alone sets it low so it hugs them. The card is never wider than 20rem, or than the viewport less 2rem. |

## Escape

An open popover registers on the layer stack through its OverlayController. closing is true from the start of close(), so a key during the leave reaches the layer beneath, and closing from the trigger leaves no layer behind.

## Arrow

With showArrow on, the surface points at its trigger with the dialog's arrow: a square turned an eighth, half out of the edge that faces the trigger, in the surface's own fill and rim, at the trigger's middle along that edge. ui-popover draws it at 0.55rem, so its tip stays inside the default 8px offset, and keeps it 14px from either corner of that edge (arrowInset), so it clears the 6px round and still points near the middle of a short trigger. It moves to the other edge with a flip, and points at the anchor that openFrom sets.

## Scrolling

The heading, the description and the content scroll in a ui-scroll-area, up to 60% of the viewport's height or 24rem, whichever is less, with the surface's room inside it, so its edge fade passes over room rather than words. While the content overflows, the wheel stays in it at either end, so reading to the end never scrolls the page under the popover. The surface itself does not scroll, so nothing clips the arrow.

## Anchored

`openFrom(anchor)` opens the popover against any element: the surface grows from that element and sits beside it, and the popover's own trigger is hidden while an anchor is set. On a popover that is already open it moves the surface to the new element. It returns true when that call opened the surface and false when it only moved it, so a caller resets its content only on a fresh open. One popover can serve many elements this way: ui-task-board opens one for every created-date icon. Clear `anchor` to show the trigger again. openFrom is the dialog's, so a close shrinks into the last box the anchor drew.

## Room

A surface above or below its anchor that fits that side or the opposite one keeps its natural height, and computeAnchor flips it when it must. One taller than the room on both sides takes the roomier side and caps its scroll area to that room (fitRoom writes --popover-room on #surface; core/dom/anchor.js roomOn measures it), so its body scrolls inside the viewport instead of running past the edge. Each placement measures again, so a surface that fits after a resize or a shorter body drops the cap. A surface beside its anchor (left, right) keeps its side.

## Focus

The popover is not modal: opening it leaves focus where it was, and Tab may leave the surface. A close hands focus back, without scrolling, when the surface held it: to what had focus as it opened, else the anchor, else the trigger. A control inside the surface pressed and then closed with Escape, or a press on the backdrop that dropped focus to the page body, both land back on the tile or button it opened from. A hover leave, or a close after another node took focus, moves nothing. The rule is the dialog's.

</i0-component-readme>
