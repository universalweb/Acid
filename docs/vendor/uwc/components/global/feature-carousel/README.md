<i0-component-readme name="feature-carousel" tag="ui-feature-carousel" version="1.0.3">

# feature-carousel — `ui-feature-carousel`

| Field | Value |
| --- | --- |
| **Tag** | `ui-feature-carousel` |
| **Class** | `UIFeatureCarousel` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A feature carousel. Slides cross-fade, dots show the place, and it advances on its own.

## Installation / Usage

### Basic

```html
<ui-feature-carousel
  .state.items=${this.state.slides}
  .state.activeIndex=${this.state.index}
  @carousel:change=${this.handleChange}></ui-feature-carousel>
```

```js
// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'The quote settles in one step.',
      tone: 'accent',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'The day picker keeps its month.',
      tone: 'info',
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
<ui-feature-carousel
  .state.items=${this.state.slides}
  .state.activeIndex=${this.state.index}
  @carousel:change=${this.handleChange}></ui-feature-carousel>
```

```js
// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'The quote settles in one step.',
      tone: 'accent',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'The day picker keeps its month.',
      tone: 'info',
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
| `items` | array | `[]` | Slides. Each is { id?, eyebrow?, heading?, description?, image?, tone? }. The carousel draws one slide per item.<br>`id` string — Keys the slide. Two slides need different ids.<br>`eyebrow?` string — A short line above the heading.<br>`heading?` string — The slide title.<br>`description?` string — The line under the title.<br>`image?` string — The picture.<br>`tone?` string — The slide tone. Empty is accent. |
| `transition` | string | `'fade'` | This preset starts on fade, a cross-fade. slide is one track. glide, push, dissolve, zoom, stack, flip, wipe, reel, blur and none stack the slides and play that motion. Any other word stacks them and fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `autoplay` | boolean | `true` | Advances on its own when there are two or more slides. |
| `interval` | number | `3000` | Milliseconds between advances. |
| `advanceOnClick` | boolean | `true` | A click on the slide advances. |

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
| `--carousel-carousel-dot-color` | `var(--surface-tint-heavy)` | Fill of an idle dot. |
| `--carousel-carousel-dot-active` | `var(--teal)` | Fill of the current dot. |

</i0-component-readme>
