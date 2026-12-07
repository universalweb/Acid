<i0-component-readme name="image" tag="ui-image" version="1.2.2">

# image — `ui-image`

| Field | Value |
| --- | --- |
| **Tag** | `ui-image` |
| **Class** | `UIImage` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One image, with an optional caption. With preview on, a press opens it larger.

## Installation / Usage

### Basic

```html
<ui-image
  .state.src=${'/images/uwc-cats.jpg'}
  .state.alt=${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.caption=${'Meet the UWC mascots: kittens in UWC bandanas.'}
  .state.radius=${'lg'}></ui-image>
```

## Examples

### Preview

```html
<ui-image
  .state.src=${'/images/uwc-cats.jpg'}
  .state.alt=${'The UWC mascots poster: kittens in UWC bandanas'}
  .state.preview=${true}
  @image:open=${this.handleOpen}
  @image:close=${this.handleClose}></ui-image>
```

```js
// image:open detail.data is src.
// image:close detail.data is src.
static state = {
  openSrc: '',
};
handleOpen(domEvent) {
  this.state.openSrc = domEvent.detail.data.src;
}
handleClose() {
  this.state.openSrc = '';
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | string | `''` | Image address. A path the app serves. Applied once the image has loaded. |
| `alt` | string | `''` | Alt text. |
| `caption` | string | `''` | Line under the image. Empty hides it. |
| `radius` | string | `'md'` | none, sm, md, lg, or full. Anything else uses md.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'`, `'full'` |
| `shadow` | string | `'none'` | none, sm, md, or lg. Anything else uses none.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'` |
| `preview` | boolean | `false` | A press emits image:click and opens the larger view, which emits image:open. Closing it emits image:close. The larger view exists only while preview is on. |
| `fit` | string | `'cover'` | How the image fills its box: cover or contain. Other object-fit keywords work.<br>Values: `'cover'`, `'contain'` |
| `aspect` | string | `''` | A ratio such as 3/1 or 16 / 9. Empty keeps the natural shape. Anything else is ignored. |
| `lazy` | boolean | `true` | True waits until the image is on screen before painting the picture. |
| `loaded` | boolean | `false` | False shows a placeholder. Becoming visible sets this. |

## Events

| Name | Data |
| --- | --- |
| `image:click` | `src: string, alt: string` |
| `image:open` | `src: string` |
| `image:close` | `src: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--image-aspect` | `auto` | Written from aspect when the ratio is valid. A page sets aspect. |

## Preview

With preview on, the image is a button that announces a dialog (aria-haspopup). Keyboard focus, or a hover where the device can hover, shows a zoom cue in its bottom end corner. A click emits image:click, then opens a ui-whitebox-modal and emits image:open. image:close follows whitebox-modal:close. Without preview the image is not interactive and emits nothing.

</i0-component-readme>
