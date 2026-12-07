<i0-component-readme name="attachment" tag="ui-attachment" version="1.0.4">

# attachment — `ui-attachment`

| Field | Value |
| --- | --- |
| **Tag** | `ui-attachment` |
| **Class** | `UIAttachment` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A file already sent or received. It shows the name, the size, and a type icon. It can be a link, or removable.

## Installation / Usage

### Basic

```html
<ui-attachment
  .state.name=${'quote.pdf'}
  .state.size=${248000}
  .state.mime=${'application/pdf'}></ui-attachment>
```

## Examples

### Removable

```html
<ui-attachment
  .state.id=${'quote'}
  .state.name=${'quote.pdf'}
  .state.size=${248000}
  .state.removable=${true}
  @attachment:remove=${this.handleRemove}></ui-attachment>
```

```js
// attachment:remove detail.data is id, name.
// The row stays until the parent drops it.
static state = {
  removed: '',
};
handleRemove(domEvent) {
  this.state.removed = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The record id. Remove and open carry it. |
| `name` | string | `''` | The file name. The extension picks the icon when mime is empty. |
| `size` | number | `0` | Size in bytes. 0 and a blank hide the size line. |
| `mime` | string | `''` | The media type. Empty uses the extension. A thumbnail is drawn only for an image. |
| `src` | string | `''` | Preview image for an image kind. A path the app serves. A failed image falls back to the type icon. |
| `description` | string | `''` | A caption under the name. Empty hides it. |
| `href` | string | `''` | When set, the row is a link and attachment:open does not fire. Empty emits attachment:open on a press. |
| `removable` | boolean | `false` | Shows the remove control. The press emits attachment:remove and does not drop the row. |
| `disabled` | boolean | `false` | Ignores remove and open. A link press is cancelled. |
| `size_` | string | `'md'` | sm, md, or lg. The row's own size. size stays the byte count. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `failedSrc` | string | `''` | Written to the src that failed to load. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `attachment:remove` | `id: string, name: string` |
| `attachment:open` | `id: string, name: string, href: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--attachment-figure-size` | `2rem` | Side of the type icon or thumbnail. sm sets 1.5rem and lg sets 2.75rem. |

## Notes

NOT a picker. ui-file-upload owns choosing files, and its row (ui-file-upload-item) is bound to a live `File` object with an object-URL preview it must revoke. An attachment is the settled counterpart: it takes plain values — a name, a byte count, a URL — because by the time it renders there is no File in hand, only a record of one. Both answer "what kind of file is this" through the shared ../file-kind.js, so they cannot disagree.

</i0-component-readme>
