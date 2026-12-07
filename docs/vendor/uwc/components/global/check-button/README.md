<i0-component-readme name="check-button" tag="ui-check-button" version="1.2.2">

# check-button — `ui-check-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-check-button` |
| **Class** | `UICheckButton` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-check-button — the done, watched or complete toggle. An icon button whose check is a quiet stroke at rest, takes the done colour under a pointer, and sits bold on a solid face in that colour when pressed. variant link keeps the clear face and colours the check itself, and variant box is a checklist's empty square. Turning on, the check pulls back and writes itself again. The owner writes pressed; a press asks for the other state through check-button:toggle. Everything else is ui-icon-button.

## Installation / Usage

### Basic

```html
  <ui-check-button .state.tooltip=${'Watched'} .state.pressed=${this.state.watched} @check-button:toggle=${this.handleWatched}></ui-check-button>
```

```js
  import { UICheckButton } from './index.js';
  const check = new UICheckButton({ pressed: false, tooltip: 'Watched' });
  check.addEventListener('check-button:toggle', (domEvent) => {
    check.state.pressed = domEvent.detail.data.pressed;
  });
  document.body.append(check);
```

## Examples

### Glyph only

```html
  <ui-check-button .state.variant=${'link'} .state.pressed=${this.state.done} @check-button:toggle=${this.handleDone}></ui-check-button>
```

```js
  import { UICheckButton } from './index.js';
  const check = new UICheckButton({ pressed: false, variant: 'link', tooltip: 'Done' });
  check.addEventListener('check-button:toggle', (domEvent) => {
    check.state.pressed = domEvent.detail.data.pressed;
  });
  document.body.append(check);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `pressed` | boolean | `false` | Whether it is done. The owner writes it; the button never flips itself, so a change that was refused cannot show as made. It is also the button's aria-pressed, and the host reflects data-pressed before the first render. |
| `tooltip` | string | `'Done'` | The hover text, which is also the button's name. It stays the same in both states: pressed says which one it is. Watched, Complete and Mark as read are the same control. |
| `hoverTone` | string | `'success'` | The tone the check takes under a pointer that hovers. Empty leaves the check its own colour until it is pressed. Any other word is dropped. A pressed check on a solid face returns '' from hostHoverTone() before the host writes data-hover-tone, so the tone never hides the check. variant link keeps the tone, so a pressed check stays the done colour under a pointer.<br>Values: `''`, `'danger'`, `'warning'`, `'success'`, `'info'` |
| `icon` | string | `'check'` | The glyph. The draw is sized for the check, one stroke 22.6 units long. Another glyph shows, and does not draw cleanly. |
| `variant` | string | `'ghost'` | The face. link is the check alone: pressed keeps that clear face, and the check takes the done colour, a bolder stroke and the redraw. box is a checklist's empty square: an outline face with no check until it is pressed. icon is ghost. Every variant but link fills a solid face in the done colour when pressed. Any other word is set on the face.<br>Values: `'ghost'`, `'solid'`, `'outline'`, `'link'`, `'box'` |

## Events

| Name | Data |
| --- | --- |
| `check-button:toggle` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--button-success-bg` | `var(--color-success)` | The pressed face. It is the framework's solid success button, so its tokens set it: this one, --button-success-border, --button-success-color for the check, and the hover three. |

## Two faces

At rest the button is whatever the owner made it: ghost by default, outline or solid when variant says so, with a check in that face's text colour. Under a pointer that hovers the check takes the done colour, the ui-icon-button hoverTone; a tap does not leave it coloured. Pressed, the face is solid in the done colour, and the check is the face's own text colour, a little bolder and a little larger. variant link is the exception: pressed keeps the clear face, the check takes the done colour, and the hover tone stays so a pointer does not recolour it. A press sends check-button:toggle { pressed } with the state it asks for and changes nothing itself: the owner writes pressed back. disabled and loading send no toggle.

## The draw

Turning on, the face fills, and the check pulls back to its tip and writes itself again from the short arm, the way a hand draws it, landing with one beat. It is all transitions between the two resting states, with no keyframes. A dash and a gap, each as long as the check, lie on its stroke: rest is a whole period back and pressed is zero, so both show the whole check and easing between them crosses the point where none of it shows. Because nothing is a keyframe, a check that starts pressed is drawn done from the first paint, and one that is moved in a list does not play again. Turning off, the face empties and the check eases back to its resting size and weight. Its stroke is not drawn again. On an empty box, a pointer that hovers draws the check in from its short arm, on the clock of ui-icon's tick, and takes it back when it leaves; a press keeps the stroke it drew. Reduced motion: the check changes at once.

## Notes

Every other key is ui-icon-button's: size, variant, tone, radius, circle, disabled, loading, aria. The toggle itself (the owner writes pressed, a press asks) is IconToggleBase in the icon-button folder, shared with ui-heart-button. This is a button that reports aria-pressed; a form field that holds a value is ui-checkbox. REJECTED: the heart's swap tokens (the check is one glyph in both states, so ui-icon has nothing to swap); the icon's filled flag (it paints a wedge inside an open stroke); keyframes on the pressed state (they play on load and again when the node moves); a ring that ripples outside the button (a clipping parent would cut it); a colour of its own for the face (the framework's success button already pairs a fill with readable text).

## Related

- `ui-heart-button`
- `ui-icon-button`
- `ui-icon`
- `ui-hero-section`
- `ui-checkbox`

</i0-component-readme>
