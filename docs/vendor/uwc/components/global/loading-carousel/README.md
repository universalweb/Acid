<i0-component-readme name="loading-carousel" tag="ui-loading-carousel" version="1.0.3">

# loading-carousel — `ui-loading-carousel`

| Field | Value |
| --- | --- |
| **Tag** | `ui-loading-carousel` |
| **Class** | `UILoadingCarousel` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Tips that slide on their own. Bars fill across each wait, and arrows step between them.

## Installation / Usage

### Basic

```html
<ui-loading-carousel
  .state.items=${this.state.slides}
  .state.activeIndex=${this.state.index}
  @carousel:change=${this.handleChange}></ui-loading-carousel>
```

```js
// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'While you wait',
      heading: 'Fast',
      description: 'The quote settles in one step.',
    },
    {
      id: 'final',
      eyebrow: 'While you wait',
      heading: 'Final',
      description: 'The day picker keeps its month.',
    },
  ],
};
handleChange(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

## Examples

### Show the second

```html
<button type="button" @click=${this.handleShow}>Show the second</button>
<ui-loading-carousel
  .state.items=${this.state.slides}
  .state.activeIndex=${this.state.index}
  @carousel:change=${this.handleChange}></ui-loading-carousel>
```

```js
// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'While you wait',
      heading: 'Fast',
      description: 'The quote settles in one step.',
    },
    {
      id: 'final',
      eyebrow: 'While you wait',
      heading: 'Final',
      description: 'The day picker keeps its month.',
    },
  ],
};
handleShow() {
  this.state.index = 1;
}
handleChange(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Slides. Each is { id?, eyebrow?, heading?, description?, image?, tone? }. The carousel draws one slide per item.<br>`id?` string — Keys the slide and the bar.<br>`eyebrow?` string — A short line above the heading.<br>`heading?` string — The slide title.<br>`description?` string — The line under the title.<br>`image?` string — A picture address. Empty shows the plain media block.<br>`tone?` string — The slide tone. Empty is accent. |
| `transition` | string | `'slide'` | This preset starts on slide, one track. fade stacks and cross-fades. glide, push, dissolve, zoom, stack, flip, wipe, reel, blur and none stack the slides and play that motion. Any other word stacks them and fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `indicators` | string | `'progress'` | progress draws bars that fill across the interval. dots draws pips. none hides the row. Any other word shows the row with neither paint.<br>Values: `'dots'`, `'progress'`, `'none'` |
| `autoplay` | boolean | `true` | Advances on its own when there are two or more slides. |
| `interval` | number | `4500` | Milliseconds between advances. The bar fill uses the same wait. |
| `arrows` | boolean | `true` | Shows the previous and next arrows. |

## Events

| Name | Data |
| --- | --- |
| `carousel:change` | `index: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--carousel-navigation-hit` | `var(--hit-minimum, max(2.75rem, 44px))` | Size of an arrow hit target. |
| `--carousel-viewport-bg` | `var(--background-dark)` | Fill behind the slides. |
| `--carousel-arrow-bg` | `transparent` | Fill of an arrow. |
| `--carousel-arrow-color` | `oklch(1 0 0 / 0.92)` | Color of an arrow. |
| `--carousel-arrow-hover-bg` | `color-mix(in oklab, var(--teal) 32%, transparent)` | Fill of an arrow on hover. |
| `--carousel-arrow-radius` | `50%` | Corner of an arrow. rounded and square set their own. |
| `--carousel-carousel-dot-color` | `var(--surface-tint-heavy)` | Fill of an idle bar. |
| `--carousel-carousel-dot-active` | `var(--teal)` | Fill of the current bar. |
| `--carousel-interval` | `4500ms` | Written from interval. A page sets interval. |

</i0-component-readme>
