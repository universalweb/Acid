<i0-component-readme name="carousel-slide" tag="ui-carousel-slide" version="1.0.4">

# carousel-slide — `ui-carousel-slide`

| Field | Value |
| --- | --- |
| **Tag** | `ui-carousel-slide` |
| **Class** | `UICarouselSlide` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

One slide of a carousel: an eyebrow, a heading, a description, and an optional image. The carousel holds it and marks the visible slide.

## Installation / Usage

### Basic

```html
<ui-carousel
  .state.items=${this.state.slides}
  .state.activeIndex=${this.state.index}
  @carousel:change=${this.handleChange}></ui-carousel>
```

```js
// carousel:change detail.data is index.
// The carousel holds each slide and stamps active.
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
<ui-carousel
  .state.items=${this.state.slides}
  .state.activeIndex=${this.state.index}
  @carousel:change=${this.handleChange}></ui-carousel>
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
| `id` | string | `''` | Slide id. The carousel uses it to tell slides apart. |
| `eyebrow` | string | `''` | Small line above the heading. Empty hides it. |
| `heading` | string | `''` | The slide title. Empty hides it. |
| `description` | string | `''` | The line under the title. Empty hides it. |
| `image` | string | `''` | Image address. Empty keeps the tinted panel. A path the app serves. |
| `tone` | string | `'accent'` | Tint of the panel behind the picture. Empty and any other word are accent.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'` |
| `active` | boolean | `false` | The visible slide. The carousel writes it. A page does not bind it on the slide. |

</i0-component-readme>
