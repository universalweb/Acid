<i0-component-readme name="command-preview" tag="ui-command-preview" version="1.0.0">

# command-preview — `ui-command-preview`

| Field | Value |
| --- | --- |
| **Tag** | `ui-command-preview` |
| **Class** | `UICommandPreview` |
| **Version** | 1.0.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-24 |

The preview of one command palette row: a picture or a block of text, a title and detail rows. It sits in the palette's pane and in its Quick Look sheet, and it paints what the row gives and nothing else.

## Installation / Usage

### Basic

```html
  <ui-command-preview .state.item=${this.state.row} .state.variant=${'pane'}></ui-command-preview>
```

```js
  // The row is a palette item. A row with no preview shows its icon, label and description.
  static state = {
    row: {
      id: 'pump',
      label: 'Pump station',
      icon: 'gauge',
      preview: {
        image: '/images/robot-frien.jpg',
        alt: 'The pump station',
        description: 'Three pumps feed the north loop.',
        meta: [
          { label: 'Zone', value: 'North' },
          { label: 'Pumps', value: '3' },
        ],
      },
    },
  };
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | object | `null` | The palette row to preview: { id, label, icon, description, preview }, or null for none. preview is { kind?, image?, alt?, title?, description?, meta? }: kind is image when it has a picture and text otherwise, title falls back to the row's label, alt to the title, and meta is a list of { label, value } detail rows. A row with no preview shows its icon, label and its own description. A change of row plays a short swap.<br>`id?` string — The row's id.<br>`label?` string — The row's name. It is the title when the preview has none.<br>`icon?` string — A glyph beside the title.<br>`description?` string — The row's own line, shown only while the row has no preview.<br>`preview?` object — The preview: { kind?, image?, alt?, title?, description?, meta? }. |
| `variant` | string | `'pane'` | pane is compact, for beside the list or above the field. sheet is roomier, for a modal, and holds its picture to a 3 / 2 ratio. Any other word is pane.<br>Values: `'pane'`, `'sheet'` |
| `showTitle` | boolean | `true` | False leaves the title, and the icon beside it, to the container, such as a modal whose heading already names the row. |

## Kinds

previewKind(preview) is the kind of a preview: its own kind, else image when it has a picture, else text. The module exports it, and the palette uses it to pick between a lightbox and a sheet for Quick Look. The host carries the variant and the kind as data-variant and data-kind. Everything is a binding: the text and the picture address are never read as markup.

## Related

- `ui-command-palette`
- `ui-command-item`
- `ui-search-palette`
- `ui-image`
- `ui-detail-list`

</i0-component-readme>
