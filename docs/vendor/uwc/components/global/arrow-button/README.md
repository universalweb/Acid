<i0-component-readme name="arrow-button" tag="ui-arrow-button" version="1.1.5">

# arrow-button — `ui-arrow-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-arrow-button` |
| **Class** | `UIArrowButton` |
| **Version** | 1.1.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-arrow-button — steps back or forward, and the chevron leans, presses in, and hops while the disc stays still. A press sends arrow-button:step; launch() plays the same answer for a step made another way. Everything else is ui-icon-button.

## Installation / Usage

### Basic

```html
  <ui-arrow-button .state.direction=${'start'} .state.tooltip=${'Previous'}
    @arrow-button:step=${this.handlePrevious}></ui-arrow-button>
  <ui-arrow-button .state.direction=${'end'} .state.tooltip=${'Next'}
    @arrow-button:step=${this.handleNext}></ui-arrow-button>
```

```js
  import { UIArrowButton } from './index.js';
  const next = new UIArrowButton({ direction: 'end', tooltip: 'Next' });
  next.addEventListener('arrow-button:step', (domEvent) => {
    console.log(domEvent.detail.data.direction);
  });
  document.body.append(next);
  // A step made by a key or a timer: the button answers it too.
  next.launch();
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `direction` | string | `'end'` | The way a press steps. It picks the chevron and the way the chevron leans and hops. start and end follow the writing direction, so they mirror where text runs right to left. The host reflects data-direction. Any other word is end.<br>Values: `'up'`, `'down'`, `'start'`, `'end'` |
| `icon` | string | `''` | The chevron for the direction. The direction sets it. A page does not bind it. |
| `tooltip` | string | `''` | The hover text, which is also the button's name. Without one the direction names it: Up, Down, Previous or Next. |
| `circle` | boolean | `true` | A round face. false is the rounded square of ui-icon-button; the ring follows the shape. |
| `disabled` | boolean | `false` | No press, no step event and no hover or press motion. The host reflects data-disabled. |

## Events

| Name | Data |
| --- | --- |
| `arrow-button:step` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `launch()` | `void` | Play the hop and the ring for a step made another way. Reduced motion plays neither. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--arrow-button-disc` | `transparent` | A fill behind the button, on the host. An arrow that floats over content sets a tint here so it reads on any picture. A change of tint eases. |
| `--arrow-button-radius` | `var(--radius-pill) when circle, else var(--radius-md)` | The radius of the host, which the disc and the ring follow. |
| `--arrow-button-glass` | `var(--slight-glass-filter)` | The disc's frost. none for a clear disc, or the blur alone draws a soft patch over what is behind it. |

## Step

A press sends arrow-button:step { direction } and plays the answer: the chevron hops the way it steps and a ring leaves the button. Only the chevron moves, so the disc behind it (--arrow-button-disc) stays where it is. The button steps nothing itself. Its owner does the step (the next clip, the next pane) and disables the arrow at an end. disabled and loading send no event.

## Routing a step

An owner with handlePrev and handleNext routes the step through routeArrowStep(owner, domEvent), exported from this module. It stops arrow-button:step at the owner and calls handlePrev for start and handleNext otherwise; the owner reports the step in its own words. ui-carousel and ui-media-stage route their arrows this way.

## launch()

A step is not always a press. An arrow key, a swipe or a clip that ended steps the same list, and the arrow should answer it. The owner calls launch() on the arrow for that way, and the hop and the ring play as they do for a press. Reduced motion plays neither.

## Motion

Under a pointer that hovers the chevron grows and leans the way it steps. A press pushes the chevron further and shrinks it; the face and the disc keep their size and place. The hop of a step adds to that lean, on the chevron alone. A tap does not leave the hover on. Every motion stays inside the button's box: the chevron moves through the ui-icon-button glyph tokens, and the ring is an outline, which is paint only. So an arrow that sits flush against the edge of a scroll container never widens it.

## Look

size, variant, tone and the other paint keys are ui-icon-button's. The default is a ghost circle. solid with size lg is the round arrow that sits beside media; circle false with size xs is the small square arrow of a toolbar.

## In an owner's sheet

An owner never styles the arrow's host: a transition set on it from outside would replace the ease of its disc. Place the arrow with grid or flex alignment, never translate, scale or transform on its host (the hop and the press animate those). The owner wraps the arrow in a cell, places and hides the cell, and sets custom properties on it. Over an image the cell sets --arrow-button-disc to a dark oklch tint and --text-main to a light ink, so the ghost arrow reads in every theme (ui-media-stage sets --arrow-button-disc to oklch(0 0 0 / 0.45) and --text-main to oklch(1 0 0)). An owner whose hit target is wider than the arrow takes the press on that target, skips a press that came through the arrow (domEvent.composedPath().includes(arrow)), and calls launch(), so the arrow answers a press it did not take.

## Related

- `ui-icon-button`
- `ui-scroll-area`
- `ui-video-short`
- `ui-media-stage`

</i0-component-readme>
