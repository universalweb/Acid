<i0-component-readme name="file-upload-item" tag="ui-file-upload-item" version="1.0.6">

# file-upload-item — `ui-file-upload-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-file-upload-item` |
| **Class** | `UIFileUploadItem` |
| **Version** | 1.0.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-file-upload-item — one selected-file row. Thumbnail (object URL for image/video, type-icon glyph otherwise) plus a type icon, name, size, and close. Emits file-upload-item:remove { id }.

## Installation / Usage

### Basic

```html
<ui-file-upload
  .state.multiple=${true}
  @file-upload:select=${this.handleFiles}
  @file-upload:remove=${this.handleFiles}></ui-file-upload>
```

```js
// ui-file-upload draws one ui-file-upload-item per chosen file. A page does not place the row.
// file-upload:select detail.data is files.
// file-upload:remove detail.data is file, files.
// file-upload-item:remove detail.data is id. The upload handles that event.
static state = {
  files: [],
};
handleFiles(domEvent) {
  this.state.files = domEvent.detail.data.files;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | name:size:lastModified. The remove event carries it. |
| `file` | object\|null | `null` | The chosen file. The upload writes it.<br>`name` string — The file name. The row shows it, and the remove control names it.<br>`type` string — The media type. An image or a video gets a preview.<br>`size` number — The size in bytes. The row shows it. |
| `hasMedia` | boolean | `false` | An image or video preview is showing. The row writes it from the file. |

## Events

| Name | Data |
| --- | --- |
| `file-upload-item:remove` | `id: string` |

</i0-component-readme>
