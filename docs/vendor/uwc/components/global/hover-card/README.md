<i0-component-readme name="hover-card" tag="ui-hover-card" version="1.2.2">

# hover-card — `ui-hover-card`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hover-card` |
| **Class** | `UIHoverCard` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-hover-card — content that appears on hover/focus. A touch does not open it from the enter; focus still does. Slots: name="trigger"; default = card body. openDelay / closeDelay in ms. Surface is `popover="manual"` (top-layer) so it escapes preview clip. HideOnScroll dismisses on stage / page scroll, Escape dismisses by key.

## Installation / Usage

### Basic

```html
<ui-hover-card>
  <span slot="trigger">Ada</span>
  <p>Wrote the notes.</p>
</ui-hover-card>
```

## Examples

### To the end

```html
<ui-hover-card .state.side=${'end'} .state.openDelay=${100} .state.closeDelay=${80}>
  <span slot="trigger">Ada</span>
  <p>Wrote the notes.</p>
</ui-hover-card>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `aria` | object | `{}` | Screen-reader attributes for the card surface. aria.label names the dialog; give it one when the card holds controls. |
| `side` | string | `'bottom'` | The side of the trigger: start, end, block-start or block-end, with left, right, top and bottom as their aliases.<br>Values: `'start'`, `'end'`, `'block-start'`, `'block-end'`, `'left'`, `'right'`, `'top'`, `'bottom'` |
| `align` | string | `'start'` | Where the card lines up along that side: start, center or end.<br>Values: `'start'`, `'center'`, `'end'` |
| `openDelay` | number | `200` | Milliseconds of hover or focus before the card opens. |
| `closeDelay` | number | `150` | Milliseconds after the pointer and focus leave before it closes. |
| `open` | boolean | `false` | True while the card is showing. The surface writes it. Writing it opens or closes the card, as on ui-dialog. |

## Slots

| Name | Description |
| --- | --- |
| `trigger` | The element the card describes: a link, an avatar, a name. |
| `default` | Card body. It may hold controls, such as a ui-profile-card with a Follow button. |

## Events

| Name | Data |
| --- | --- |
| `hover-card:open` | `open: boolean` |
| `hover-card:close` | `open: boolean, returnValue: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--hover-card-padding` | `0.85rem 1rem` | Surface padding. Set 0 when the body brings its own padding, such as a card. |

## Interactive content

The surface is a non-modal dialog (role="dialog", no aria-modal), not a tooltip, because it may hold controls. It stays open while either the pointer or focus is on it: leaving with the pointer does not close it while focus is inside, and tabbing out does not close it while the pointer rests on it. Tab moves from the trigger into the card in document order. Escape closes it through the layer stack, and scrolling the page closes it; when focus was inside the card, it goes back to the trigger, and the card does not reopen for that focus. Focus inside is found by walking from the focused control across shadow roots to this host's light child: Chromium does not carry :focus-within from the top-layer surface up to the host.

</i0-component-readme>
