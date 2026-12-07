<i0-component-readme name="ai-sources" tag="ui-ai-sources" version="1.2.6">

# ai-sources — `ui-ai-sources`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-sources` |
| **Class** | `UIAiSources` |
| **Version** | 1.2.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A numbered list of sources. A file row emits ai-sources:open. A url row is a link.

## Installation / Usage

### Basic

```html
<ui-ai-sources
  .state.items=${this.state.rows}
  @ai-sources:open=${this.handleOpen}></ui-ai-sources>
```

```js
// ai-sources:open detail.data is file, range, item.
static state = {
  opened: '',
  rows: [
    {
      id: 'n1',
      title: 'Notes',
      file: 'notes.md',
      snippet: 'The quote.',
    },
  ],
};
handleOpen(domEvent) {
  this.state.opened = domEvent.detail.data.file;
}
```

## Examples

### A link

```html
<ui-ai-sources .state.items=${this.state.rows}></ui-ai-sources>
```

```js
static state = {
  rows: [
    {
      id: 'w1',
      title: 'Atlas',
      url: 'https://example.com/atlas',
      snippet: 'A page.',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `'Sources'` | Heading. Empty hides it. |
| `items` | array | `[]` | Rows { id?, title, url?, file?, range?, snippet? }. range is { start?, end? }. A file row emits ai-sources:open. A url row stays a link.<br>`id?` string — The row key. Empty uses the file, then the url, then the title.<br>`title?` string — The words. A file row falls back to the path. A link falls back to the url.<br>`url?` string — A link row. It opens in a new tab.<br>`file?` string — A file row. A press emits ai-sources:open.<br>`range?` object — The file span. start and end are kept when they are finite numbers.<br>`snippet?` string — The line under the title. |

## Events

| Name | Data |
| --- | --- |
| `ai-sources:open` | `file: string, range: object, item: object` |

## Links

A source url goes through core safeHref (core/net/url.js): http, https, mailto, or a same-site path or fragment stays a link; any other scheme becomes the inert #.

## Notes

Drive with items and an optional label. A file row reads file and range from the item. range keeps finite start and end. The click emits ai-sources:open { file, range, item }.

</i0-component-readme>
