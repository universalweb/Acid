<i0-component-readme name="source-list" tag="ui-source-list" version="1.2.5">

# source-list — `ui-source-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-source-list` |
| **Class** | `UISourceList` |
| **Version** | 1.2.5 |
| **Author** | Thomas Marchi |
| **Date** | 2026-12-05 |

A compact list of sources: other items, files and links, each a row with its kind's glyph and a label. A link opens in a new tab. An item or a file emits source-list:open. A source that cannot be followed is muted words.

## Installation / Usage

### Basic

```html
<ui-source-list
  .state.items=${this.state.sources}
  .state.itemLabels=${this.state.cardLabels}></ui-source-list>
```

```js
static state = {
  sources: [
    {
      id: 's1',
      kind: 'item',
      target: 'gasket',
    },
    {
      id: 's2',
      kind: 'file',
      target: 'specs/pump-manual.pdf',
    },
    {
      id: 's3',
      kind: 'link',
      target: 'https://example.com/parts',
    },
  ],
  cardLabels: {
    gasket: 'Order 40mm gasket',
  },
};
```

## Examples

### Open event

```html
<ui-source-list
  .state.items=${this.state.sources}
  @source-list:open=${this.handleSourceOpen}></ui-source-list>
```

```js
// source-list:open detail.data is item (a copy of the source) and index.
static state = {
  opened: '',
  sources: [
    {
      id: 's1',
      kind: 'file',
      target: 'specs/pump-manual.pdf',
    },
  ],
};
handleSourceOpen(domEvent) {
  this.state.opened = domEvent.detail.data.item.target;
}
```

### Unavailable

```html
<ui-source-list
  .state.items=${this.state.sources}
  .state.itemLabels=${this.state.cardLabels}
  .state.unavailableText=${this.state.missingWord}></ui-source-list>
```

```js
static state = {
  missingWord: 'Not on this board',
  sources: [
    {
      id: 's1',
      kind: 'item',
      target: 'deleted-card',
      label: 'Bleed the east riser',
    },
  ],
  cardLabels: {
    gasket: 'Order 40mm gasket',
  },
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Sources { id?, kind, target, label?, icon?, detail? }. kind is item, file or link, and any other kind is a link. target is an item's id, a file's path or URL, or a link's URL. icon replaces the kind's glyph. detail is words after a live row's label, such as a file's size.<br>`id?` string — The source id. The open event returns it with the source.<br>`kind` string — item, file or link. Any other kind is a link.<br>Values: `'item'`, `'file'`, `'link'`<br>`target` string — An item id, a file path or URL, or a link URL.<br>`label?` string — The words. Empty keeps the item label, the file name, or the link host.<br>`icon?` string — A glyph in place of the kind glyph.<br>`detail?` string — Words after the label, such as a file size. Empty draws none. |
| `itemLabels` | Record<string, string> | `null` | Labels of the items an item source can name, by id. An item source shows its item's label, and one whose id the map does not hold is unavailable. null looks nothing up: an item shows its own label or its id and is never unavailable. |
| `unavailableText` | string | `Unavailable` | The word after a source that cannot be followed. |
| `tone` | string | `neutral` | neutral or muted. muted rests every row in the muted ink, and a row lights to full ink under the pointer. Empty and any other word are neutral.<br>Values: `'neutral'`, `'muted'` |
| `aria` | object | `{ label: 'Sources' }` | aria-* on the list. label is its accessible name.<br>`label?` string — The list name. The default is Sources. |

## Events

| Name | Data |
| --- | --- |
| `source-list:open` | `item: object, index: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--source-list-row-size` | `auto` | Least height of a row. A row is as tall as its line; a roomier place sets the house row floor, var(--row-min-block-size). |
| `--source-list-font-size` | `var(--text-sm)` | Size of a row's words. |

## Kinds

An item names another record the page knows by id, such as a card on a board, and shows the square-kanban glyph. A file is a path or a URL, and its glyph follows its name through fileIcon in file-kind.js, as ui-attachment's does. Both are buttons: a press emits source-list:open with a copy of the source and its index, and the page decides what opening means. A link is a native link that opens in a new tab, with an arrow that leans out under the pointer, and emits nothing. Rows are the house ghost button, so the hover wash and the press ripple are the framework's.

## Labels

A source's own label wins. Without one, an item shows its label from itemLabels, a file its name without folders, query or fragment, and a link its host. The target stands in when there is none of those. A file or a link shows its whole target in a tooltip. An item has none, because its label is all there is to read. On paper a label prints whole, wrapped.

## Unavailable

A source that cannot be followed is words, not a control: an item whose id itemLabels does not hold, a link that is not http, https, mailto or a same-site path (core safeHref), and any source with no target. It shows a broken-link glyph, its label and unavailableText, muted, in a row as tall as a live one. Rows are worked out at render from the sources and the map, so nothing is written onto the caller's sources: a new map, such as a board's after a card is renamed or deleted, repaints the rows on screen.

## Helpers

index.js exports the rules the rows use, for an editor or a board that needs the same answers: sourceKind, sourceTarget, sourceLabel, sourceDefaultLabel (the label a source shows when it has none of its own), sourceIcon and sourceAvailable. sourcesOf(value) is a record's sources: its array, else one shared frozen empty array, so a binding never sees a new empty one.

## In a frame

The list has no frame, fill or padding of its own. Inside a frame, pull it out by the row's inline padding (margin-inline: calc(var(--row-padding-inline) * -1)) so the glyphs line up with the text around it and the hover wash reaches toward the edge. Under other text, such as a card's description, tone muted keeps the rows quieter than the words above them: ui-task-card and ui-task-column set it.

## Related

- `ui-ai-sources`
- `ui-attachment`
- `ui-ai-context`

</i0-component-readme>
