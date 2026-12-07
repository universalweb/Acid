<i0-component-readme name="cursor-follower" tag="ui-cursor-follower" version="1.2.4">

# cursor-follower — `ui-cursor-follower`

| Field | Value |
| --- | --- |
| **Tag** | `ui-cursor-follower` |
| **Class** | `UICursorFollower` |
| **Version** | 1.2.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-cursor-follower — a ring that trails the pointer inside its scope. It grows over a control and shrinks while pressed. A label sits beside the ring. cursor virtual hides the system cursor in the scope and draws one on the pointer. Off on touch, on a coarse pointer and in forced colours.

## Installation / Usage

### In a region

```html
<ui-surface data-direction="column" data-gap="md" .state.padding=${'lg'}>
  <ui-cursor-follower></ui-cursor-follower>
  <p>The ring follows the pointer while it is over this surface.</p>
</ui-surface>
```

```js
// The scope is the ui-surface the follower sits in.
```

## Examples

### A label on a target

```html
<ui-surface data-direction="row" data-wrap data-gap="sm" .state.padding=${'lg'}>
  <ui-cursor-follower></ui-cursor-follower>
  <ui-button .state.text=${'Open'} data-cursor-text="View"></ui-button>
</ui-surface>
```

### The whole page, inverted

```html
<ui-cursor-follower .state.scope=${this.state.scope} .state.blend=${this.state.blend}></ui-cursor-follower>
```

```js
static state = {
  scope: 'document',
  blend: 'difference',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `scope` | string | `'parent'` | parent follows inside the element the follower sits in. document follows across the window. Any other word is parent.<br>Values: `'parent'`, `'document'` |
| `ease` | number | `0.18` | The share of the way to the pointer the ring covers in a 60Hz frame, the same speed at any frame rate. 1 sticks to the pointer. |
| `blend` | string | `''` | Empty paints the ring in its own colour. difference paints it white and inverts whatever it passes over. Any other word paints no blend.<br>Values: `''`, `'difference'` |
| `disabled` | boolean | `false` | Stops following and hides the ring. |
| `label` | string | `''` | Words the label shows anywhere in the scope. A target's data-cursor-text wins. Empty shows the label only over such a target. |
| `labelPlacement` | string | `'right-center'` | A side (right, left, top or bottom) and an align (center, start or end). A side alone uses center. It flips, slides along that side, and falls back to the other axis to stay on screen. Anything else is right-center.<br>Values: `'right-center'`, `'right-start'`, `'right-end'`, `'left-center'`, `'left-start'`, `'left-end'`, `'top-center'`, `'top-start'`, `'top-end'`, `'bottom-center'`, `'bottom-start'`, `'bottom-end'` |
| `cursor` | string | `'system'` | system shows the system cursor and the ring trails it. virtual hides the system cursor in the scope and draws a dot, or the element in the cursor slot, on the pointer. Any other word is system. A text field keeps its caret, and a surface in the top layer keeps the system cursor.<br>Values: `'system'`, `'virtual'` |
| `active` | boolean | `false` | The pointer is in the scope and the ring shows. The follower writes it from the pointer. |
| `hover` | boolean | `false` | The pointer is over a control. The follower writes it from the pointer. |
| `pressed` | boolean | `false` | A button is down. The follower writes it from the pointer. |
| `text` | string | `''` | The words the label shows. The follower writes them. A target's data-cursor-text wins over label. |
| `labelSide` | string | `'right'` | The side the label took, after any flip. The follower writes it. |
| `drawn` | boolean | `false` | The drawn cursor shows: the cursor is virtual and the system cursor is hidden under the pointer. The follower writes it. |

## Slots

| Name | Description |
| --- | --- |
| `cursor` | Replaces the dot when cursor is virtual. The hotspot, the point that is the pointer, is the middle of the dot; --cursor-follower-hotspot-x and --cursor-follower-hotspot-y name another point. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--cursor-follower-size` | `2rem` | The ring's diameter. |
| `--cursor-follower-color` | `var(--cyan, var(--teal))` | The ring and the label. difference ignores it and paints white. |
| `--cursor-follower-hover-scale` | `1.75` | How much the ring grows over a control. |
| `--cursor-follower-press-scale` | `0.75` | How much the ring or the label shrinks while pressed. |
| `--cursor-follower-hotspot-x` | `50%` | The point of the drawn cursor that is the pointer, across its box. An arrow's tip is 0. |
| `--cursor-follower-hotspot-y` | `50%` | The point of the drawn cursor that is the pointer, down its box. An arrow's tip is 0. |
| `--cursor-follower-dot-size` | `0.5rem` | The diameter of the dot that stands in for the system cursor. |

## Targets

A control is a link with an href, a button, a form control or its label, a summary, an element with an interactive ARIA role, or one with a tabindex of 0 or more; a disabled one does not count. The nearest element with data-cursor-text wins over any control under it, and over the follower's own label.

## Drawn cursor

cursor virtual hides the system cursor over the scope and draws a dot on the pointer, ahead of the ring. An element in the cursor slot takes the dot's place. The hotspot is the middle of the dot; --cursor-follower-hotspot-x and --cursor-follower-hotspot-y name another point, such as an arrow's tip. A text field keeps its caret and the dot fades there, and a surface in the top layer keeps the system cursor. The system cursor stays hidden over the scope (the parent, or the whole document for scope document) while the follower tracks on a device that allows it, so crossing the scope's edge restyles nothing. A drawn cursor replaces the reader's own cursor size and shape, so keep it to a region about the pointer, such as a canvas or a showcase, not a whole app.

## Label

The label is a pill of words beside the ring, never under the pointer. It shows label anywhere in the scope, and a target's data-cursor-text wins; empty shows it only over such a target. labelPlacement names a side and an align, right-center unless it names one of those. The tooltip engine places it: it flips to the other side, slides along that side, and falls back to the other axis to stay on screen. It eases to a new place, a fresh show snaps, and it grows out of the edge that faces the ring. Under reduced motion it snaps to each place.

## When it shows

Only for a pointer that hovers and points finely, without forced colours, and never for a touch. It hides when the pointer leaves the scope or the window, and steps aside over a modal dialog or an open popover, which would paint under it. The ring is a popover="manual" element, so the top layer places it against the viewport even inside a transformed or contained ancestor.

## Motion

The shared pointer feed (core/gestures/pointerTrack.js) runs one animation frame for every follower on the page, only while a pointer moves or a ring is still catching up; a pointer at rest costs no frames. The ring moves by translate and changes by scale and opacity, all on the compositor. Under reduced motion the ring sticks to the pointer and the scale changes are instant.

## Related

- `ui-parallax`
- `ui-hover-card`

</i0-component-readme>
