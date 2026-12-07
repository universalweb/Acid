<i0-component-readme name="media-stage" tag="ui-media-stage" version="1.2.8">

# media-stage — `ui-media-stage`

| Field | Value |
| --- | --- |
| **Tag** | `ui-media-stage` |
| **Class** | `UIMediaStage` |
| **Version** | 1.2.8 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-media-stage — One image on a stage, with previous and next arrows over its edges and optional copy and dots under it. The copy is a heading, a caption, a subtitle and a description, and the dots are index dots. The owner keeps the collection and the zoom, rotate and flip math; the stage paints one src and reports previous, next, a dot and a press on the image. A drag slides the next or the previous picture in beside the one in view. A picture change plays a panelSwitch transition on two layers. fit contain (the default) centres the image at its natural size; fit cover fills the box.

## Installation / Usage

### One image, stepped by its owner

```html
<ui-media-stage
  .state.src=${this.state.src}
  .state.alt=${this.state.alt}
  .state.caption=${this.state.caption}
  @media-stage:prev=${this.handlePrevious}
  @media-stage:next=${this.handleNext}></ui-media-stage>
```

```js
// media-stage:prev and media-stage:next carry no detail.data.
// The owner swaps src. showNextShot and showPreviousShot are the app's own.
static state = {
  src: '/images/dawn.jpg',
  alt: 'Dawn over the ridge',
  caption: 'First light',
  step: 0,
};
handlePrevious(domEvent) {
  this.state.step -= 1;
}
handleNext(domEvent) {
  this.state.step += 1;
}
```

## Examples

### A cover image with dots

```html
<ui-media-stage
  .state.src=${this.state.src}
  .state.alt=${this.state.alt}
  .state.fit=${'cover'}
  .state.showDots=${true}
  .state.dotCount=${this.state.dotCount}
  .state.activeIndex=${this.state.index}
  @media-stage:dot=${this.handleDot}></ui-media-stage>
```

```js
// media-stage:dot detail.data is index.
static state = {
  src: '/images/dawn.jpg',
  alt: 'Dawn over the ridge',
  dotCount: 4,
  index: 0,
};
handleDot(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | string | `''` | The image shown. |
| `alt` | string | `''` | Its text alternative. |
| `fit` | string | `'contain'` | contain: the image at its natural size, centred, never stretched. cover: the image fills the stage's box and is cropped from its centre. Any other value is contain.<br>Values: `'contain'`, `'cover'` |
| `showNav` | boolean | `true` | The previous and next arrows. |
| `showDots` | boolean | `false` | The index dots. They show only with two or more. |
| `dotCount` | number | `0` | How many dots. |
| `activeIndex` | number | `0` | The dot drawn as current. |
| `heading` | string | `''` | Copy under the image: its title. |
| `caption` | string | `''` | Copy under the image: its caption. |
| `subtitle` | string | `''` | Copy under the image: a second line. |
| `description` | string | `''` | Copy under the image: a longer note. |
| `captionAlign` | string | `'center'` | start, center or end: how the copy is aligned. Any other value is center.<br>Values: `'start'`, `'center'`, `'end'` |
| `showHeading` | boolean | `true` | Shows the heading when it has text. |
| `showCaption` | boolean | `true` | Shows the caption when it has text. |
| `showSubtitle` | boolean | `true` | Shows the subtitle when it has text. |
| `showDescription` | boolean | `true` | Shows the description when it has text. |
| `transform` | string | `''` | An inline style for the image, which is how the owner applies zoom, rotate and flip. |
| `interactive` | boolean | `false` | A press on the image reports media-stage:activate, and the pointer shows it can zoom. |
| `overlay` | boolean | `false` | The stage of a fullscreen surface: no backdrop of its own, the image capped by the stage on both axes, light copy. |
| `drag` | boolean | `true` | A drag across the stage steps to the picture on either side, while previousSrc or nextSrc names one. An owner turns it off while its picture is zoomed (zoomAtRest). |
| `previousSrc` | string | `''` | The picture a drag toward the end brings in. Empty holds the drag at that end, where the pull gives like a band. Fetched ahead, so a drag finds it loaded. |
| `nextSrc` | string | `''` | The picture a drag toward the start brings in. Empty holds the drag at that end. Fetched ahead. |
| `transition` | string | `'glide'` | The motion of a picture change: glide, push, dissolve, zoom, stack, flip, wipe, reel, slide, blur, fade or none. Any other word fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionIn` | string | `''` | Takes the arriving picture's half from another transition. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionOut` | string | `''` | Takes the leaving picture's half from another transition. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |

## Events

| Name | Data |
| --- | --- |
| `media-stage:prev` |  |
| `media-stage:next` |  |
| `media-stage:dot` |  |
| `media-stage:activate` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--media-stage-cursor` | `zoom-in` | The cursor over an interactive picture. An owner that takes the press for its own action (a gallery with its lightbox off) sets pointer. |
| `--media-stage-dots-inset` | `0.7rem` | How far the dots sit above the stage's bottom edge. A small stage, such as ui-audio-player's cover, sets a smaller step. |
| `--media-stage-aspect` | `4 / 3` | The ratio of a cover stage whose parent gives it no height. object-fit: cover needs a box the image cannot size. |
| `--media-stage-glass-filter` | `var(--slight-glass-filter)` | The blur behind the stage's tinted ground. An owner whose picture always covers the stage sets none: ui-audio-player does, because a blurred backdrop escapes a rounded clip around the stage as square corners. |
| `--media-navigation-zone` | `25%` | The share of the stage's width each arrow's zone takes. A zone is never wider than half the stage. |

## Previous and next

Each arrow is a ui-arrow-button at the outer edge of a zone a quarter of the stage wide and as tall as the stage. The whole zone takes a press, so a pointer does not have to find the arrow: a press anywhere in it steps once, and the arrow answers with its hop. The keyboard reaches the arrow itself, which is named Previous or Next.

The arrows lie over an image, so they keep a dark disc and a light chevron in every theme. The disc darkens while a pointer is in the zone.

The two zones never cross: each is at most half the stage. In a zone narrower than the arrow, the arrow is drawn smaller.

The stage does not step anything. It reports media-stage:prev and media-stage:next, and the owner changes src.

## Drag

While drag is on and previousSrc or nextSrc names a picture, the picture in view follows a horizontal drag and the one it heads for rides beside it, a stage width away; the page still scrolls under a vertical drag. Toward an end with no picture the pull gives (EDGE_GIVE) and springs home. On release a long enough drag or a fling carries the pair on, on SETTLE_EASE: the picture beside becomes the one in view, its arrow hops, and the stage reports media-stage:prev or media-stage:next, whose picture already shows. A short drag carries the pair home. A picture the owner sends during a drag waits for the release, so a slideshow tick never drops the pair in hand. The figure isolates its layers' stacking, so the arrows stay on top and take a press while a change runs. The cursor is a grab over a draggable picture and grabbing while it moves.

## Picture changes

A new src plays the transition on two layers in one cell (PictureSwap): the old picture's leave half and the new one's enter half run at once, the new one held on its first frame until it has decoded. transitionIn and transitionOut each take one half from another transition. A change that nobody can see (a hidden tab, a stage out of view) lands at once.

## Events

media-stage:prev and media-stage:next carry no detail. media-stage:dot { index } reports the dot pressed. media-stage:activate reports a press on the image, and only while interactive is on.

## Dots

The dots stay off until showDots is on and dotCount is 2 or more. The owner writes activeIndex; the stage draws that dot as current.

## A cover stage keeps its own box

With fit cover the stage takes the box its layout gives it, and falls back to --media-stage-aspect where the parent's height is not definite. The image never sizes the stage, so stepping between a square shot and a wide one moves nothing around it.

## Related

- `ui-arrow-button`
- `ui-gallery`
- `ui-product-gallery`
- `ui-media-lightbox`
- `ui-media-toolbar`

</i0-component-readme>
