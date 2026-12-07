<i0-component-readme name="media-toolbar" tag="ui-media-toolbar" version="1.1.2">

# media-toolbar — `ui-media-toolbar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-media-toolbar` |
| **Class** | `UIMediaToolbar` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Rotate, zoom, flip, download, fullscreen, and close, in a row or a column.

## Installation / Usage

### Basic

```html
<ui-media-toolbar @media-toolbar:action=${this.handleAction}></ui-media-toolbar>
```

```js
// media-toolbar:action detail.data is action.
static state = {
  last: '',
};
handleAction(domEvent) {
  this.state.last = domEvent.detail.data.action;
}
```

## Examples

### A column

```html
<ui-media-toolbar
  .state.orientation=${'vertical'}
  .state.showDownload=${false}
  @media-toolbar:action=${this.handleAction}></ui-media-toolbar>
```

```js
// media-toolbar:action detail.data is action.
static state = {
  last: '',
};
handleAction(domEvent) {
  this.state.last = domEvent.detail.data.action;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `showRotate` | boolean | `true` | Shows the rotate-left and rotate-right tools. |
| `showZoom` | boolean | `true` | Shows the zoom-in and zoom-out tools. |
| `showFlip` | boolean | `true` | Shows the flip tools. |
| `showDownload` | boolean | `true` | Shows the download tool. |
| `overlay` | boolean | `false` | The media is full screen. The fullscreen tool draws minimize, and the close tool shows. The page writes it. The toolbar only asks, with action fullscreen or close. |
| `orientation` | string | `'horizontal'` | horizontal is a row packed to the end. vertical is a column packed to the top. Any other value is horizontal.<br>Values: `'horizontal'`, `'vertical'` |

## Events

| Name | Data |
| --- | --- |
| `media-toolbar:action` | `action: string` |

## Actions

Every tool emits media-toolbar:action with its action: rotate-left, rotate-right, zoom-in, zoom-out, flip-x, flip-y, download, fullscreen and close. The fullscreen tool is ui-maximize-button (kind fullscreen): its glyph turns from maximize into minimize when the host sets overlay, and its own maximize-button:toggle stops at the toolbar.

</i0-component-readme>
