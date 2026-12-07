<i0-component-readme name="file-upload" tag="ui-file-upload" version="1.3.1">

# file-upload — `ui-file-upload`

| Field | Value |
| --- | --- |
| **Tag** | `ui-file-upload` |
| **Class** | `UIFileUpload` |
| **Version** | 1.3.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-file-upload — choose + drag/drop file list. el.files is the picked File list, as on a native file input, and el.value is the same list. `fileItems` is the reactive render buffer of `{ id, file }` (File by reference). Rows are `ui-file-upload-item`. Emits file-upload:select {files}, file-upload:remove {file,files}, file-upload:clear {files}.

## Installation / Usage

### Basic

```html
<ui-file-upload
  .state.multiple=${true}
  .state.accept=${'image/*'}
  @file-upload:select=${this.handleFiles}
  @file-upload:remove=${this.handleFiles}></ui-file-upload>
```

```js
// file-upload:select detail.data is files.
// file-upload:remove detail.data is file, files.
// The chosen files live on the control. The event hands the parent the list.
static state = {
  files: [],
};
handleFiles(domEvent) {
  this.state.files = domEvent.detail.data.files;
}
```

## Examples

### One file

```html
<ui-file-upload
  .state.accept=${'.pdf'}
  @file-upload:select=${this.handleFiles}
  @file-upload:clear=${this.handleClear}></ui-file-upload>
```

```js
// file-upload:select detail.data is files.
// file-upload:clear detail.data is files.
static state = {
  files: [],
};
handleFiles(domEvent) {
  this.state.files = domEvent.detail.data.files;
}
handleClear() {
  this.state.files = [];
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `accept` | string | `''` | The native accept filter. Empty allows every file. Any other accept filter works.<br>Values: `''`, `'image/*'`, `'.pdf'`, `'audio/*'` |
| `multiple` | boolean | `false` | Off keeps one file. On keeps every accepted file. |
| `disabled` | boolean | `false` | Drops, Choose, Clear and the file input are ignored. A disabled fieldset does the same. |
| `chooseLabel` | string | `'Choose'` | The button words. |
| `dropLabel` | string | `'Drop files here or click to browse'` | The words in the drop zone. |
| `emptyMessage` | string | `'No files selected.'` | The line when nothing is chosen. |
| `over` | boolean | `false` | A drag is over the zone. The control writes it. |
| `fileItems` | array | `[]` | The rows, { id, file }. Written from the chosen files. A page does not seed it.<br>`id` string — The file identity: name, size, and lastModified. The upload writes it.<br>`file` object — The browser File. The upload writes it. |
| `uploadIcon` | object | `{ name: 'upload', size: 'lg' }` | Glyph in the drop zone.<br>`name?` string — The glyph. The default is upload.<br>`size?` string — The icon size. The default is lg.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |

## Events

| Name | Data |
| --- | --- |
| `file-upload:select` | `files: array` |
| `file-upload:remove` | `file: object, files: array` |
| `file-upload:clear` | `files: array` |

## Form

The upload is a form control. name submits one entry per file, and each entry is the file itself. No files send nothing. required fails when nothing is chosen, with Please select a file, and the check focuses Choose. disabled blocks Choose, the drop, the file input and Clear, and a disabled fieldset does the same. el.files is the picked File list, as on a native file input, and el.value is the same list. A write takes one file, a list or a file list, drops anything that is not a file, keeps one of each, and keeps the first unless multiple is on. It does not apply the accept filter, and it sends no event. Reset puts back the files from when the element connected, which start empty. The hidden file input is out of the tab order, so Choose is the one keyboard stop.

</i0-component-readme>
