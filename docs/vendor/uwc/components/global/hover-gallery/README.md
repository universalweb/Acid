<i0-component-readme name="hover-gallery" tag="ui-hover-gallery" version="1.0.3">

# hover-gallery — `ui-hover-gallery`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hover-gallery` |
| **Class** | `UIHoverGallery` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A picture box that shows a different picture for each place the pointer rests across it, and the first picture again when the pointer leaves. Up to ten pictures, one invisible equal column each. A finger scrubs sideways (touch-action pan-y) and the picture it ends on stays after release: a lifted finger fires pointerleave, so release never snaps back. One tab stop, role group, aria-roledescription image gallery, named by aria.label, default Images; no tab stop with one picture. Left and Right step and Home and End jump, and a polite live region reads `Image 2 of 4: <alt>` after a key step only. Only the first picture is fetched until the first pointer, finger, focus or step. A swap waits until the new picture has loaded and decoded, so the box never shows empty. The swap is an opacity-only crossfade, the incoming picture over the held one, and it is instant under reduced motion because the duration tokens collapse. A picture with no alt is named by its place.

## Installation / Usage

### Basic

```html
<ui-hover-gallery
  .state.items=${this.state.shots}
  @hover-gallery:change=${this.handleChange}></ui-hover-gallery>
```

```js
// hover-gallery:change detail.data is index, id.
static state = {
  picked: 0,
  shots: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
    },
    {
      id: 'mascots',
      src: '/images/uwc-cats.jpg',
      alt: 'The UWC mascots poster',
    },
    {
      id: 'mino',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
    },
    {
      id: 'bot',
      src: '/images/mino-bot.png',
      alt: 'Mino in a white mech suit and a blue UWC cape, thumbs up',
    },
  ],
};
handleChange(domEvent) {
  this.state.picked = domEvent.detail.data.index;
}
```

## Examples

### Indicator under

```html
<ui-hover-gallery
  .state.items=${this.state.shots}
  .state.indicator=${'under'}></ui-hover-gallery>
```

```js
static state = {
  shots: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
    },
    {
      id: 'mascots',
      src: '/images/uwc-cats.jpg',
      alt: 'The UWC mascots poster',
    },
  ],
};
```

### In a product card

```html
<ui-product-card
  .state.heading=${'Mino mech figure'}
  .state.amount=${32}
  .state.media=${this.state.shots}
  .state.mediaMode=${'hover'}></ui-product-card>
```

```js
static state = {
  shots: [
    {
      id: 'armour',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour, holding up a coin',
    },
    {
      id: 'cape',
      src: '/images/mino-bot.png',
      alt: 'Mino in a white mech suit and a blue UWC cape, thumbs up',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | The pictures, in order: { id?, src, alt? }. The first ten are the columns. The array is never written to.<br>`id?` string — Sent on hover-gallery:change.<br>`src` string — The picture.<br>`alt?` string — The picture name. Empty uses its place. |
| `activeIndex` | number | `0` | The picture asked for. 0 is the one at rest. A pointer, a finger or a key writes it and sends hover-gallery:change. A host's own write does not. |
| `indicator` | string | `'over'` | over lays the bars on the picture, under puts them below it, and none shows the bars only while the keys hold the gallery. Any other value is over.<br>Values: `'over'`, `'under'`, `'none'` |
| `fit` | string | `'cover'` | How the picture fills the box: cover or contain. Any other value is cover.<br>Values: `'cover'`, `'contain'` |
| `aspect` | string | `''` | The picture box's aspect-ratio. Empty keeps the sheet's 4 / 3, or the page's --hover-gallery-aspect. |
| `loading` | string | `'lazy'` | The first picture's loading: lazy or eager. The rest stay lazy until the first pointer, finger, focus or step. Any other value is lazy.<br>Values: `'lazy'`, `'eager'` |
| `aria` | object | `{}` | Screen-reader names. label names the gallery. The default name is Images.<br>`label?` string — The gallery name. It replaces Images. |

## Events

| Name | Data |
| --- | --- |
| `hover-gallery:change` | `index: number, id: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--hover-gallery-fade` | `var(--duration-fast)` | How long the incoming picture takes to fade in. The duration tokens collapse under reduced motion, so the swap is instant there. |
| `--hover-gallery-radius` | `var(--radius-md)` | Corner radius of the picture box. |
| `--hover-gallery-ground` | `color-mix(in oklab, var(--text-main) 6%, transparent)` | The box behind the pictures. |
| `--hover-gallery-bar-size` | `0.1875rem` | Block size of the bars. |
| `--hover-gallery-bar-gap` | `0.25rem` | Gap between the bars. |
| `--hover-gallery-bar-inset` | `0.625rem` | Inset of the bars when they sit on the picture. |
| `--hover-gallery-bar` | `color-mix(in oklab, var(--text-main) 16%, transparent)` | A bar at rest. On the picture this becomes --hover-gallery-art-bar. |
| `--hover-gallery-lit` | `var(--cyan, var(--teal))` | The bar of the picture on show. On the picture this becomes --hover-gallery-art-lit. |
| `--hover-gallery-art-bar` | `oklch(1 0 0 / 0.4)` | A bar at rest when the bars sit on the picture. Art does not follow the theme. |
| `--hover-gallery-art-lit` | `oklch(1 0 0)` | The lit bar when the bars sit on the picture. |
| `--hover-gallery-art-rim` | `oklch(0 0 0 / 0.28)` | The hairline around a bar that sits on the picture. |
| `--hover-gallery-aspect` | `4 / 3` | The picture box's aspect-ratio while nothing else sets its height. aspect writes it; empty leaves this, or the page's own value. |

## Related

- `ui-product-card`
- `ui-gallery`
- `ui-product-gallery`
- `ui-media-stage`
- `ui-image`

</i0-component-readme>
