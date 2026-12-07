<i0-component-readme name="product-gallery" tag="ui-product-gallery" version="1.0.4">

# product-gallery — `ui-product-gallery`

| Field | Value |
| --- | --- |
| **Tag** | `ui-product-gallery` |
| **Class** | `UIProductGallery` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-product-gallery — A product's pictures on a stage, with a rail of thumbnails. It is a UIGallery preset. Cover fit, dots, no lightbox / toolbar / copy.

## Installation / Usage

### Basic

```html
<ui-product-gallery
  .state.items=${this.state.shots}
  .state.showThumbs=${true}
  @gallery:select=${this.handleSelect}></ui-product-gallery>
```

```js
// gallery:select detail.data is index, item.
// gallery:open detail.data is index, item, and gallery:close detail.data is index.
// Both belong to the lightbox, which this preset leaves off.
// gallery:download forwards what a download produced.
static state = {
  picked: 0,
  shots: [
    {
      id: 'front',
      src: '/images/front.jpg',
      alt: 'Front of the case',
    },
    {
      id: 'side',
      src: '/images/side.jpg',
      alt: 'Side of the case',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.index;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | The shots, in order: { id?, src, alt?, caption? }. The array is never written to.<br>`id?` string — Shot id. Empty falls through to the address.<br>`src` string — Picture address.<br>`alt?` string — Picture text. Empty keeps the label.<br>`label?` string — Caption when caption is empty, and picture text when alt is empty.<br>`heading?` string — Title over the picture.<br>`title?` string — Title when heading is empty.<br>`caption?` string — Line under the picture.<br>`subtitle?` string — A second line under the caption.<br>`description?` string — A longer line under the caption.<br>`captionAlign?` string — start, center, or end.<br>Values: `'start'`, `'center'`, `'end'` |
| `activeIndex` | number | `0` | The shot on the stage. A thumbnail, a dot, or previous and next write it. |
| `fit` | string | `'cover'` | How the stage crops the shot: cover or contain. Any other value is contain.<br>Values: `'cover'`, `'contain'` |
| `showDots` | boolean | `true` | The dots under the stage. |
| `showNav` | boolean | `true` | Previous and next. |
| `showThumbs` | boolean | `true` | The thumbnail rail. |
| `layout` | string | `'viewer'` | viewer is the stage and the rail. grid is the tiles alone. Any other value is viewer.<br>Values: `'viewer'`, `'grid'` |
| `lightbox` | boolean | `false` | Off. A press stays on the stage. |
| `interactive` | boolean | `false` | Off. The stage does not take a press of its own. |
| `showToolbar` | boolean | `false` | Off. The stage has no toolbar. |
| `showFlip` | boolean | `false` | Off. No flip tools. |
| `showZoom` | boolean | `false` | Off. No zoom tools. |
| `showRotate` | boolean | `false` | Off. No rotate tools. |
| `showDownload` | boolean | `false` | Off. No download tool. |
| `showHeading` | boolean | `false` | Off. No heading under the shot. |
| `showCaption` | boolean | `false` | Off. No caption under the shot. |
| `showSubtitle` | boolean | `false` | Off. No subtitle under the shot. |
| `showDescription` | boolean | `false` | Off. No longer note under the shot. |

## Events

| Name | Data |
| --- | --- |
| `gallery:select` |  |
| `gallery:open` |  |
| `gallery:close` |  |
| `gallery:download` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--gallery-thumb-inline-size` | `3.5rem` | Width of a thumbnail in the rail. |

</i0-component-readme>
