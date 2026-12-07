<i0-component-readme name="gallery" tag="ui-gallery" version="1.3.1">

# gallery — `ui-gallery`

| Field | Value |
| --- | --- |
| **Tag** | `ui-gallery` |
| **Class** | `UIGallery` |
| **Version** | 1.3.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

An image gallery. The viewer shows one picture on a stage, with previous and next, a toolbar beside it and a rail of thumbnails. A grid is ui-image-list, and a press there opens this gallery's lightbox. The rail scrolls on ui-scroll-area: an arrow shows over an edge that has more, and the selected thumbnail stays in view.

## Installation / Usage

### Viewer

```html
<ui-gallery
  .state.items=${this.state.shots}
  .state.showThumbs=${true}
  @gallery:open=${this.handleOpen}
  @gallery:select=${this.handleSelect}></ui-gallery>
```

```js
// gallery:open detail.data is index, item.
// gallery:select detail.data is index, item.
// gallery:close detail.data is index.
static state = {
  shots: [
    {
      id: 'dawn',
      src: '/images/dawn.jpg',
      alt: 'Dawn over the ridge',
      caption: 'First light',
    },
    {
      id: 'dusk',
      src: '/images/dusk.jpg',
      alt: 'Dusk on the plateau',
    },
  ],
  index: 0,
};
handleOpen(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
handleSelect(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

## Examples

### A grid that opens the lightbox

```html
<ui-gallery
  .state.items=${this.state.shots}
  .state.layout=${'grid'}
  .state.columns=${4}
  @gallery:open=${this.handleOpen}></ui-gallery>
```

```js
// gallery:open detail.data is index and item. A press on the grid also emits gallery:select.
static state = {
  shots: [
    {
      id: 'dawn',
      src: '/images/dawn.jpg',
      alt: 'Dawn over the ridge',
      caption: 'First light',
    },
    {
      id: 'dusk',
      src: '/images/dusk.jpg',
      alt: 'Dusk on the plateau',
    },
  ],
  index: 0,
};
handleOpen(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | The images, in order. Each is { src, id?, alt?, heading?, caption?, subtitle?, description?, captionAlign? }. An older label is read as the caption. The array is never written to. |
| `layout` | string | `'viewer'` | viewer: a stage, with the thumbnails as a rail. grid: ui-image-list, and a press opens this gallery's lightbox. Any other value is viewer.<br>Values: `'viewer'`, `'grid'` |
| `activeIndex` | number | `0` | The image shown. Writing it moves the selection and brings its thumbnail into the rail's view. |
| `transition` | string | `'glide'` | The motion of a picture change: glide, push, dissolve, zoom, stack, flip, wipe, reel, slide, blur, fade or none. Any other word fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionIn` | string | `''` | The arriving picture's half. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionOut` | string | `''` | The leaving picture's half. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `showThumbs` | boolean | `true` | The viewer's thumbnail rail, here and in the lightbox. A grid has no rail. |
| `columns` | number | `3` | Columns of the grid, forwarded to ui-image-list. Above 0 the count is fixed. 0 fits as many as the width holds. |
| `gap` | string | `'sm'` | The gap token of the grid, forwarded to ui-image-list: none, 2xs, xs, sm, md, base, lg or xl. Other words are forwarded as written.<br>Values: `'none'`, `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'base'`, `'lg'`, `'xl'` |
| `radius` | string | `'md'` | Corner radius: none, sm, md or lg. Any other value is md.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'` |
| `fit` | string | `'contain'` | How the image fills the stage: contain or cover. Any other value is contain.<br>Values: `'contain'`, `'cover'` |
| `showNav` | boolean | `true` | Previous and next on the stage, with two images or more. |
| `showDots` | boolean | `false` | One dot per image under the stage, with two images or more. |
| `interactive` | boolean | `true` | A press on the image sends gallery:activate and, while lightbox is on, opens the lightbox. |
| `lightbox` | boolean | `true` | Mounts the fullscreen lightbox. False leaves it out and nothing opens one: a press on the picture is the page's own action (gallery:activate), and the cursor turns to a pointer. |
| `fill` | boolean | `false` | The viewer takes its host's box, so the host needs a height (an absolute layer, a sized cell). The stage takes all of it, however small, in the box's own shape rather than an aspect. ui-audio-player's cover and banner are filled galleries. |
| `open` | boolean | `false` | True while the lightbox is open. The gallery writes it. |
| `showToolbar` | boolean | `true` | The toolbar, here and in the lightbox. |
| `toolbarPosition` | string | `'top'` | The toolbar's own area: top, bottom, start or end of the image. Beside it (start or end) the toolbar stacks vertically. Forwarded to the lightbox. Any other value is top.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'` |
| `showFlip` | boolean | `true` | The toolbar's flip buttons. |
| `showZoom` | boolean | `true` | The toolbar's zoom buttons. |
| `showRotate` | boolean | `true` | The toolbar's rotate buttons. |
| `showDownload` | boolean | `true` | The toolbar's download button. |
| `showHeading` | boolean | `true` | The image's heading line. |
| `showCaption` | boolean | `true` | The image's caption line. |
| `showSubtitle` | boolean | `true` | The image's subtitle line. |
| `showDescription` | boolean | `true` | The image's longer note. |
| `captionAlign` | string | `'center'` | How the copy lines up: start, center or end. Any other value is center.<br>Values: `'start'`, `'center'`, `'end'` |
| `slideshow` | boolean | `false` | Steps to the next image every slideshowMs, around to the first after the last. |
| `slideshowMs` | number | `4000` | The time each image shows in a slideshow, in milliseconds. |
| `zoom` | number | `1` | The image's zoom. The toolbar writes it, and it resets when the image changes. |
| `rotate` | number | `0` | The image's rotation in degrees. The toolbar writes it, and it resets when the image changes. |
| `flipX` | boolean | `false` | Flips the image on the horizontal axis. The toolbar writes it, and it resets when the image changes. |
| `flipY` | boolean | `false` | Flips the image on the vertical axis. The toolbar writes it, and it resets when the image changes. |

## Events

| Name | Data |
| --- | --- |
| `gallery:select` |  |
| `gallery:activate` | `index: number, item: object` |
| `gallery:open` |  |
| `gallery:close` |  |
| `gallery:download` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--gallery-thumb-inline-size` | `4.5rem` | Width of a thumbnail in the rail. |
| `--gallery-thumb-padding` | `0.5rem` | Room around the thumbnails in the rail. A step of the rail lands a thumbnail that far inside its edge. 0 sets the tiles flush. |
| `--gallery-radius` | `var(--radius-md)` | The corner radius, set by radius. |

## The thumbnail rail

In the viewer the thumbnails are a strip inside a ui-scroll-area. With more thumbnails than fit, an arrow shows over each edge that has more and a press scrolls one pane. The strip also scrolls by wheel along it, by touch and by keys; a wheel down the page over the rail scrolls the page. No scrollbar is drawn.

The selected thumbnail stays in view: when activeIndex changes (a thumbnail, previous or next, a dot, the slideshow, the lightbox) the rail scrolls just far enough to show it, and never moves the page. showActiveThumb(behavior) does the same on request; behavior is 'smooth' or 'instant'.

The rail never makes the gallery wider than its container: with more thumbnails than fit, it scrolls.

A grid has no rail and no scrolling box. It is ui-image-list, sitting in the page flow, and a press opens this gallery's lightbox.

## Events and methods

gallery:select { index, item } reports a new selection. gallery:activate { index, item } reports a press on the picture, before the lightbox opens; with lightbox off it is the whole press, for a page that sets its own action. gallery:open { index, item } and gallery:close { index } report the lightbox. gallery:download carries what the download produced.

step(delta) moves the selection by that many images and wraps. showLightbox(index) opens the lightbox on an image and hideLightbox() closes it.

## Drag

A drag on the stage slides the next or the previous image in beside the one in view: the gallery hands its stage the neighbours (neighborSrc, wrapping as the arrows do), and a drag that steps moves the selection as an arrow would. While the image is zoomed the drag is off (zoomAtRest), so it never leaves a view the reader made. The lightbox drags the same way.

## Related

- `ui-media-stage`
- `ui-media-toolbar`
- `ui-media-lightbox`
- `ui-gallery-thumb`
- `ui-product-gallery`
- `ui-scroll-area`
- `ui-image-list`

</i0-component-readme>
