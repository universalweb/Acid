<i0-component-readme name="heart-button" tag="ui-heart-button" version="1.1.1">

# heart-button — `ui-heart-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-heart-button` |
| **Class** | `UIHeartButton` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-heart-button — the favourite or like toggle. An icon button whose heart is an outline at rest, turns red under a pointer, and fills red with one beat when pressed. variant link is that heart with no face, in the colour of the text around it. The owner writes pressed; a press asks for the other state through heart-button:toggle. Everything else is ui-icon-button.

## Installation / Usage

### Basic

```html
  <ui-heart-button .state.pressed=${this.state.saved} @heart-button:toggle=${this.handleSaved}></ui-heart-button>
```

```js
  import { UIHeartButton } from './index.js';
  const heart = new UIHeartButton({ pressed: false, tooltip: 'Like' });
  heart.addEventListener('heart-button:toggle', (domEvent) => {
    heart.state.pressed = domEvent.detail.data.pressed;
  });
  document.body.append(heart);
```

## Examples

### Glyph only

```html
  <ui-heart-button .state.variant=${'link'} .state.pressed=${this.state.saved} @heart-button:toggle=${this.handleSaved}></ui-heart-button>
```

```js
  import { UIHeartButton } from './index.js';
  const heart = new UIHeartButton({ pressed: false, variant: 'link' });
  heart.addEventListener('heart-button:toggle', (domEvent) => {
    heart.state.pressed = domEvent.detail.data.pressed;
  });
  document.body.append(heart);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `pressed` | boolean | `false` | Whether the heart is filled. The owner writes it; the button never flips itself, so a save that was refused cannot show a filled heart. It is also the button's aria-pressed, and the host reflects data-pressed. |
| `tooltip` | string | `'Favourite'` | The hover text, which is also the button's name. It stays the same in both states: pressed says which one it is. Like, Save and Add to wishlist are the same control. |
| `hoverTone` | string | `'danger'` | The tone the outline takes under a pointer that hovers. Empty leaves the outline its own colour until it is pressed. Any other word is dropped.<br>Values: `''`, `'danger'`, `'warning'`, `'success'`, `'info'` |
| `icon` | string | `'heart'` | The glyph. Another single closed shape (star, bookmark) fills and beats the same way. |
| `variant` | string | `'ghost'` | The face. link is the heart alone: no background at rest, under a pointer, pressed or active. It takes the colour of the text around it, turns red under a pointer, and fills red when pressed. ghost, outline and solid keep their faces. icon is ghost. Any other word is set on the face.<br>Values: `'ghost'`, `'solid'`, `'outline'`, `'link'` |

## Events

| Name | Data |
| --- | --- |
| `heart-button:toggle` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--heart-button-color` | `var(--color-danger)` | The red of the hover outline and of the filled heart. |
| `--icon-fill` | `none` | The inside of the outline heart. A heart on artwork sets a scrim tint here so the outline reads on any picture. The filled heart ignores it. |

## Three faces

At rest the heart is an outline. A ghost heart, the default paint, takes the colour of the text around it, so color on the host sets the outline: white on artwork, in every theme. variant link is the same heart with no face at rest, under a pointer, pressed or active, and it takes that same surrounding colour. A solid or outline heart keeps its button colour. Under a pointer that hovers the outline turns red, the ui-icon-button hoverTone; a tap does not leave it red. Pressed, the heart is filled red. A press sends heart-button:toggle { pressed } with the state it asks for and changes nothing itself: the owner writes pressed back, as ui-maximize-button's owner writes maximized. disabled and loading send no toggle.

## The beat

The outline heart and the filled heart are two glyphs to ui-icon (iconFilled on ui-icon-button, filled on ui-icon), so a flip is the icon's own cross-fade. When pressed turns on, the swap tokens on the host shape it into one beat: the filled heart starts at 60%, grows to about a quarter past its size and settles back, over half a second. Turning it off is the plain short cross-fade. The tokens (--icon-swap-duration, --icon-swap-ease, --icon-swap-enter-from, --icon-swap-exit-to) inherit into the icon, and a rule on the host from outside overrides them. Reduced motion: ui-icon drops the swap transition and the heart fills at once.

## Notes

Every other key is ui-icon-button's: size, variant, tone, radius, circle, disabled, loading, aria. The toggle itself (the owner writes pressed, a press asks) is IconToggleBase in the icon-button folder, shared with ui-check-button. REJECTED: a second filled layer animated by this component (ui-icon already cross-fades an outline and a filled glyph); transitioning the fill colour (a fill declared inside ui-icon cannot be eased from outside); a heart that flips itself (a refused save would show as saved); a label that changes with the state (a toggle keeps its name and reports aria-pressed); styling the heart in each owner, as ui-product-card and ui-product-detail did.

## Related

- `ui-icon-button`
- `ui-check-button`
- `ui-maximize-button`
- `ui-icon`
- `ui-product-card`
- `ui-product-detail`

</i0-component-readme>
