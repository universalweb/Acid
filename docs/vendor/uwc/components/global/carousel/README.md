<i0-component-readme name="carousel" tag="ui-carousel" version="1.2.9">

# carousel — `ui-carousel`

| Field | Value |
| --- | --- |
| **Tag** | `ui-carousel` |
| **Class** | `UICarousel` |
| **Version** | 1.2.9 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-carousel — one slide at a time from a list, stepped by its arrows, its dots, a drag, the arrow keys or a timer. transition picks how the active slide shows: slide moves one track sideways, fade stacks the slides and cross-fades them, and any other panelSwitch transition, glide by default, stacks them and swaps them. The base of ui-feature-carousel and ui-loading-carousel.

## Installation / Usage

### Arrows and dots

```html
<ui-carousel
  .state.items=${this.state.slides}
  .state.arrows=${true}
  @carousel:change=${this.handleSlideChange}></ui-carousel>
```

```js
// carousel:change detail.data is index.
static state = {
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'Loads before you look.',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'Settles in one step.',
    },
  ],
  index: 0,
};
handleSlideChange(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

## Examples

### Autoplay with progress bars, square arrows shown under a pointer

```html
<ui-carousel
  .state.items=${this.state.slides}
  .state.arrows=${true}
  .state.autoplay=${true}
  .state.interval=${4500}
  .state.indicators=${'progress'}
  .state.arrowShape=${'square'}
  .state.arrowReveal=${true}></ui-carousel>
```

```js
static state = {
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'Loads before you look.',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'Settles in one step.',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | The slides, in order. Each is a ui-carousel-slide: { id, eyebrow?, heading?, description?, image?, tone? }. The array is never written to, so two carousels can share one.<br>`id` string — Keys the slide and the dot.<br>`eyebrow?` string — A short line above the heading.<br>`heading?` string — The slide title.<br>`description?` string — The line under the title.<br>`image?` string — A picture address. Empty shows the plain media block.<br>`tone?` string — The slide tone. Empty is accent. |
| `activeIndex` | number | `0` | The slide shown. |
| `transition` | string | `'glide'` | slide is one track that moves sideways and follows a drag. fade stacks the slides and cross-fades them. glide, push, dissolve, zoom, stack, flip, wipe, reel, blur and none stack the slides, play that motion, and follow a drag as slide does. Any other word stacks them and fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionIn` | string | `''` | The enter half the arriving slide plays, in the stacked layout. Empty takes transition's own half. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionOut` | string | `''` | The leave half the slide going plays, in the stacked layout. Empty takes transition's own half. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `indicators` | string | `'dots'` | dots draws pips. progress draws bars, and the active one fills over the autoplay interval. none hides the row. Any other word shows the row with neither paint.<br>Values: `'dots'`, `'progress'`, `'none'` |
| `indicatorPlacement` | string | `'below'` | below sets the row under the slides. overlay floats it over the foot of the slides. Any other word is below.<br>Values: `'below'`, `'overlay'` |
| `arrows` | boolean | `false` | The previous and next arrows over the media. |
| `arrowShape` | string | `'circle'` | The shape of an arrow's disc. Any other word is circle.<br>Values: `'circle'`, `'rounded'`, `'square'` |
| `arrowReveal` | boolean | `false` | Hides the arrows until the carousel is under a pointer or holds focus. A hidden arrow takes no press. |
| `loop` | boolean | `true` | A step past the last slide lands on the first, and back. Off, the carousel has two ends: a step stops there and the arrow that would leave is disabled. |
| `autoplay` | boolean | `false` | Steps on a timer. It pauses under a pointer and during a drag, and starts over after a step made by hand. A parent writes it to pause or resume: off stops the timer, on starts it over. Slides that arrive after the mount start it. |
| `interval` | number | `4000` | Milliseconds between autoplay steps. A change starts the timer over at the new pace. |
| `advanceOnClick` | boolean | `false` | A press on a slide steps to the next. |
| `drag` | boolean | `true` | A sideways drag or swipe steps. In slide mode the track follows the finger. A stacked transition pulls the neighbour into the frame, and a release rides that pull home. goTo(index, false) lands with no transition, for a drag that has already carried the slides. |
| `wheel` | boolean | `true` | A horizontal wheel or a trackpad swipe follows like a drag and steps once per gesture. A vertical wheel stays the page's. The gesture settles 140ms after the wheel goes quiet. |
| `keyboard` | boolean | `true` | Left and Right step, Home and End jump, while the carousel holds focus. |
| `fill` | boolean | `false` | The carousel takes its host's box, so the host needs a height: an absolute layer, a sized cell. The viewport takes what the dots leave and every slide fills it. A hero's backdrop set is a fill carousel. |
| `aria` | object | `{}` | The screen-reader name of the slides. Empty keeps Carousel.<br>`label?` string — The slides' name. Empty keeps Carousel. |
| `dots` | array | `[]` | Rebuilt from the slides and the visible index for the indicator row. none clears it. A page does not bind it.<br>`id` number — The slide place.<br>`on` boolean — True on the visible slide. |

## Events

| Name | Data |
| --- | --- |
| `carousel:change` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `goTo(index, play?)` | `void` | Show the slide at that index. An empty carousel does nothing, and the index it is already showing does nothing. It emits carousel:change.<br>`index` number — The slide index. It wraps when the carousel loops, and it holds at the ends when it does not.<br>`play?` boolean — False lands with no transition. Omit it to play the change. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--carousel-navigation-hit` | `var(--hit-minimum)` | The size of an arrow, which is its press target. |
| `--carousel-arrow-bg` | `transparent` | The fill of an arrow's disc. Clear by default, so it never obscures the media. |
| `--carousel-arrow-hover-bg` | `var(--teal) at 32%` | The fill of the disc under a pointer. |
| `--carousel-arrow-color` | `oklch(1 0 0 / 0.92)` | The chevron. Light by default, because the stage is dark. |
| `--carousel-arrow-radius` | `50%` | The corner radius of the disc. arrowShape sets it. |
| `--carousel-viewport-bg` | `var(--background-dark)` | The stage behind the slides. |
| `--carousel-carousel-dot-color` | `var(--surface-tint-heavy)` | A dot or a progress bar at rest. |
| `--carousel-carousel-dot-active` | `var(--teal)` | The active dot, and the fill of the active progress bar. |
| `--carousel-fade-scale` | `0.96` | The scale a fading slide leaves and enters at. 1 keeps a full-bleed set edge to edge through the dissolve. |
| `--carousel-fade-duration` | `var(--duration-base)` | How long a fade takes. A backdrop dissolves slower than a card. |
| `--carousel-fade-ease` | `var(--ease-out)` | The curve of a fade's opacity. A slow full-bleed dissolve reads better on var(--ease-in-out). |

## Stepping

Every way of stepping ends in one place: the arrows, the dots, a drag or swipe, the arrow keys, a press on a slide (advanceOnClick) and the autoplay timer. carousel:change { index } reports the slide landed on, after wrap or clamp, and only when the slide changed.

With loop on, a step past either end wraps. With loop off, it stops, and the drag meets resistance past the end.

`wheel` (default true) treats a horizontal wheel or a trackpad swipe as that drag: the slides follow it, and it steps once when the gesture settles. A vertical wheel is left to the page.

A stacked transition has no track beside the slide, so a drag pulls the neighbour it heads toward into the frame. A release rides that pull on or back. `goTo(index, false)` lands on the index with no transition, because the drag has already carried the slides there.

The keys belong to the carousel that holds focus, so two carousels on a page never both answer one press.

## The arrows

Each arrow is a ui-arrow-button over an edge of the media, named Previous slide and Next slide. A press steps. An arrow key steps the same list, and the matching arrow answers it with its hop; an autoplay step is not answered, so nothing moves on the arrows while the carousel plays.

At an end of a carousel that does not loop, the arrow that would leave is disabled.

The disc is clear by default and the chevron is light with a drop shadow, so the arrows read over any frame without covering it. arrowShape picks circle, rounded or square. arrowReveal hides them until the carousel is under a pointer or holds focus.

Each arrow sits in a cell with a part: prev and next. Restyle from outside by setting the custom properties above on the part.

## Indicators and autoplay

dots draws one pip per slide and widens the active one. progress draws bars, and the active bar fills over the autoplay interval. A press on either goes to that slide. none draws neither.

Autoplay pauses while a pointer is over the carousel and during a drag, and its interval starts over after a step made by hand. Reduced motion keeps the steps and drops the easing.

## Related

- `ui-carousel-slide`
- `ui-feature-carousel`
- `ui-loading-carousel`
- `ui-arrow-button`
- `ui-media-stage`

</i0-component-readme>
