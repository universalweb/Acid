<i0-component-readme name="gallery-thumb" tag="ui-gallery-thumb" version="1.0.7">

# gallery-thumb — `ui-gallery-thumb`

| Field | Value |
| --- | --- |
| **Tag** | `ui-gallery-thumb` |
| **Class** | `UIGalleryThumb` |
| **Version** | 1.0.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One thumbnail in a gallery. The gallery holds it. A press selects that shot.

## Installation / Usage

### Basic

```html
<ui-gallery
  .state.items=${this.state.shots}
  .state.activeIndex=${this.state.index}
  @gallery:select=${this.handleSelect}></ui-gallery>
```

```js
// gallery:select detail.data is index, item.
// The thumb emits gallery-thumb:select with id, src, and item. The gallery holds each thumb.
static state = {
  index: 0,
  shots: [
    {
      id: 'day',
      src: '/images/day.png',
      alt: 'Day',
      caption: 'Day',
    },
    {
      id: 'night',
      src: '/images/night.png',
      alt: 'Night',
      caption: 'Night',
    },
  ],
};
handleSelect(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

## Examples

### A caption

```html
<ui-gallery
  .state.items=${this.state.shots}></ui-gallery>
```

```js
// The gallery holds each thumb and stamps the caption fields.
static state = {
  shots: [
    {
      id: 'day',
      src: '/images/day.png',
      alt: 'Day',
      heading: 'Day',
      caption: 'The yard at noon.',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | Shot id. The select event carries it. |
| `src` | string | `''` | Image address. A path the app serves. |
| `alt` | string | `''` | Alt text for the image. |
| `heading` | string | `''` | Title under the image. An item's title lands here. |
| `caption` | string | `''` | Line under the title. An older item's label is read here while caption is empty. |
| `subtitle` | string | `''` | A second line under the caption. |
| `description` | string | `''` | A longer line under the subtitle. |
| `captionAlign` | string | `'center'` | start, center, or end. Any other value is center.<br>Values: `'start'`, `'center'`, `'end'` |
| `showHeading` | boolean | `true` | Shows the title. |
| `showCaption` | boolean | `true` | Shows the caption. |
| `showSubtitle` | boolean | `true` | Shows the subtitle. |
| `showDescription` | boolean | `true` | Shows the description. |
| `thumbIndex` | number | `0` | Place in the gallery. The gallery writes it. It sets the stagger delay. |
| `active` | boolean | `false` | The current shot. The gallery writes it. |
| `inLightbox` | boolean | `false` | Written when this thumb sits in the lightbox. A page does not bind it. |
| `lightboxOpen` | boolean | `false` | Written when that lightbox is open. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `gallery-thumb:select` | `id: string, src: string, item: object` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--thumb-index` | `0` | Written from thumbIndex. The lightbox stagger multiplies it by 0.04s. A page sets thumbIndex. |

## Selection

`active` reflects as `data-active` and `aria-current="true"` on the button. The selected thumb gets full opacity and an inset 2px ring in the toggle-group accent (`--cyan`), and its caption switches to `--text-main`. The ring is inset so neither the host's clip nor the rail's scrollport can cut it, and it takes no layout, so moving the selection never shifts the rail. A lightbox passes `inLightbox` and `lightboxOpen` through `rowState`. This host reflects them as `data-lightbox` and `data-open`. `--thumb-index` still sets the stagger delay. A thumb outside a lightbox carries neither attribute.

</i0-component-readme>
