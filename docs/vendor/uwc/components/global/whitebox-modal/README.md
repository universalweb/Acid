<i0-component-readme name="whitebox-modal" tag="ui-whitebox-modal" version="2.0.1">

# whitebox-modal — `ui-whitebox-modal`

| Field | Value |
| --- | --- |
| **Tag** | `ui-whitebox-modal` |
| **Class** | `UIWhiteboxModal` |
| **Version** | 2.0.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One picture or clip, edge to edge, in a window. It is ui-media-lightbox with a single item built from src, alt and caption. open() shows it and close() hides it.

## Installation / Usage

### Basic

```html
<ui-whitebox-modal
  .state.src=${'/images/uwc-cats.jpg'}
  .state.alt=${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.caption=${'Meet the UWC mascots: kittens in UWC bandanas.'}></ui-whitebox-modal>
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-whitebox-modal #box
  .state.src=${'/images/uwc-cats.jpg'}
  .state.alt=${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.caption=${'Meet the UWC mascots: kittens in UWC bandanas.'}></ui-whitebox-modal>
```

```js
handleOpen() {
  this.refs.box.open();
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | string | `''` | The image or clip. A path ending in mp4, webm, mov, m4v, or ogv is a video. Anything else is an image. |
| `alt` | string | `''` | Text for the image when it does not load. A clip ignores it. |
| `caption` | string | `''` | A line under the media. Empty hides it. |

## Events

| Name | Data |
| --- | --- |
| `whitebox-modal:close` | `index: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open()` |  | Shows the one item. |
| `close()` | `Promise` | Hides it. whitebox-modal:close follows once the dialog has closed. |

## One item

src, alt and caption are the one item on ui-media-lightbox. With no src there is none, and open() does nothing. A path ending in mp4, webm, mov, m4v or ogv is a video. The picture's alt is the text it was given. The caption shows under the media while showCaption is on. The window is the lightbox's: the media runs to the card's edges and sizes the card, and maximized the media fills the view.

## Opening

open() shows that item and close() hides it. whitebox-modal:close fires once per open, with the index, from the same close the lightbox uses: Escape, the window's close, and close().

## Related

- `ui-media-lightbox`

</i0-component-readme>
