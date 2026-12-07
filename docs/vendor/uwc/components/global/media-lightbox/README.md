<i0-component-readme name="media-lightbox" tag="ui-media-lightbox" version="2.1.0">

# media-lightbox — `ui-media-lightbox`

| Field | Value |
| --- | --- |
| **Tag** | `ui-media-lightbox` |
| **Class** | `UIMediaLightbox` |
| **Version** | 2.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A viewer for one picture, or a set of them. One picture opens as a window whose media sizes the card. A set opens maximized, with the toolbar, the stage and the rail. ui-dialog is the frame: it owns the top layer, the scrim, focus, Escape, the layer stack and the layer outlet.

## Installation / Usage

### Open on an image

```html
<ui-button @button:click=${this.handleDawn}>Dawn</ui-button>
<ui-button @button:click=${this.handleDusk}>Dusk</ui-button>
<ui-media-lightbox
  .state.items=${this.state.shots}
  .show(${this.state.openIndex})
  @media-lightbox:change=${this.handleChange}
  @media-lightbox:close=${this.handleClose}></ui-media-lightbox>
```

```js
// media-lightbox:change detail.data is index, item.
// media-lightbox:close detail.data is index.
// .show(index) opens the lightbox on that image. No index opens the first. A press writes openIndex.
// null and any other non-integer do nothing, so a closed parent holds null.
static state = {
  openIndex: null,
  shots: [
    {
      id: 'dawn',
      src: '/images/dawn.jpg',
      alt: 'Dawn over the ridge',
    },
    {
      id: 'dusk',
      src: '/images/dusk.jpg',
      alt: 'Dusk on the plateau',
    },
  ],
};
handleDawn() {
  this.state.openIndex = 0;
}
handleDusk() {
  this.state.openIndex = 1;
}
handleChange(domEvent) {
  this.state.openIndex = domEvent.detail.data.index;
}
handleClose() {
  this.state.openIndex = null;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | object[] | `[]` | The images, in order: { src, id?, alt?, label?, heading?, caption?, subtitle?, description?, captionAlign? }. The array is never written to. |
| `activeIndex` | number | `0` | The image shown. Writing it brings its thumbnail into the rail's view. |
| `showThumbs` | boolean | `true` | The thumbnail rail. |
| `showToolbar` | boolean | `true` | The toolbar's tools: showFlip, showZoom, showRotate and showDownload pick them. False hides every tool. Fullscreen and close always show, so a tap can always leave the lightbox. |
| `toolbarPosition` | string | `'top'` | The toolbar's grid area around the stage: top, bottom, start or end. start and end stack it vertically. Any other value is top.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'` |
| `radius` | string | `'md'` | Corner radius: none, sm, md or lg. Any other value is md.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'` |
| `showFlip` | boolean | `true` | The toolbar's flip buttons. |
| `showZoom` | boolean | `true` | The toolbar's zoom buttons. |
| `showRotate` | boolean | `true` | The toolbar's rotate buttons. |
| `showDownload` | boolean | `true` | The toolbar's download button. |
| `showHeading` | boolean | `true` | The image's heading line. |
| `showCaption` | boolean | `true` | The image's caption line. |
| `showSubtitle` | boolean | `true` | The image's subtitle line. |
| `showDescription` | boolean | `true` | The image's longer note. |
| `captionAlign` | string | `'center'` | How the copy lines up: start, center or end. Any other value is center.<br>Values: `'start'`, `'center'`, `'end'` |
| `transition` | string | `'glide'` | The motion of a picture change: glide, push, dissolve, zoom, stack, flip, wipe, reel, slide, blur, fade or none. Any other word fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionIn` | string | `''` | The arriving picture's half. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionOut` | string | `''` | The leaving picture's half. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `zoom` | number | `1` | The image's zoom. The toolbar writes it, and it resets when the image changes. |
| `rotate` | number | `0` | The image's rotation in degrees. The toolbar writes it, and it resets when the image changes. |
| `flipX` | boolean | `false` | Flips the image on the horizontal axis. The toolbar writes it, and it resets when the image changes. |
| `flipY` | boolean | `false` | Flips the image on the vertical axis. The toolbar writes it, and it resets when the image changes. |

## Events

| Name | Data |
| --- | --- |
| `media-lightbox:change` |  |
| `media-lightbox:close` |  |
| `media-lightbox:download` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `show(index?)` |  | Opens the dialog on that image.<br>`index?` number — The image to show. No index opens the first. A non-integer does nothing. |
| `hide()` | `Promise` | Closes the dialog and resolves when it has closed. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--media-thumb-padding` | `0.5rem` | Room around the thumbnails in the rail. A step of the rail lands a thumbnail that far inside its edge. |

## The dialog

refs.dialog is a ui-dialog, mode modal, bleed. dialogOpen() reads that dialog's open state. show(index) calls its open(). hide() returns its close(). The dialog owns the top layer, the scrim, focus, Escape, the layer stack and the layer outlet.

## One picture and a set

data-view on the dialog is set with two or more pictures, and window with one. A set's windowState is maximized. Every dialog close resets that state to normal, so the close handler sets maximized again and the next open shows maximized with no morph. A window keeps windowState normal, and showClose and showMaximize are on.

## The window

One picture paints an img, or a video when the path ends in mp4, webm, mov, m4v or ogv. The alt is the text the item was given. The caption shows only while showCaption is on. The stage is given an empty src, so the window's clip is not fetched as a picture.

## Close

media-lightbox:close { index } fires once per open, from the dialog's close. Escape, the toolbar close, hide(), and a click whose target is the set itself each close it once. A click on the stage, the bar or the rail does not.

## Opening and stepping

show(index) opens the dialog on an image and hide() closes it, after the leave has played. A non-integer index does nothing, so a parent that binds .show() holds null while the lightbox is closed. step(delta) moves by that many images and wraps. The left and right arrow keys do the same, from a keydown on the dialog. A key whose default was already prevented is ignored, and so is either arrow with fewer than two pictures. media-lightbox:change { index, item } reports a new image, and media-lightbox:download what a download produced.

## Drag

A drag on the image slides the next or the previous one in beside it, as ui-gallery's stage does: the lightbox hands its ui-media-stage the neighbours (neighborSrc, wrapping as the arrows do), and a drag that steps moves the selection and emits media-lightbox:change. While the image is zoomed the drag is off (zoomAtRest), so a drag never steps away from a view the reader made.

## The thumbnail rail

The thumbnails are a strip inside a ui-scroll-area. With more thumbnails than fit, an arrow shows over each edge that has more and a press scrolls one pane; the strip also scrolls by wheel, touch and keys. Opening puts the shown image's thumbnail in view at once, and each step scrolls just far enough to show the next one. Each thumb's lightboxOpen follows dialogOpen(), and stays on until the dialog's close has landed.

## A dark surface in every theme

The scrim is dark whatever the theme, so the dialog sets --text-main and --text-muted to light values for everything inside it. The toolbar, the thumbnails' words and the rail's arrows read those, so they stay legible in a light theme. The rail's arrows sit on a dark chip (--scroll-area-arrow-disc).

## The page while it is open

The dialog owns the top layer. While it is open the page behind it is inert, and the dialog holds the page's tooltip for what sits inside it: a tooltip on a toolbar control opens there, and a rich card takes presses.

</i0-component-readme>
