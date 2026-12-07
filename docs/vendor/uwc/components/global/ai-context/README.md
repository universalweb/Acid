<i0-component-readme name="ai-context" tag="ui-ai-context" version="1.1.7">

# ai-context — `ui-ai-context`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-context` |
| **Class** | `UIAiContext` |
| **Version** | 1.1.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Attached-context chip row for files, urls, and selections pinned into a prompt. size is sm, md, or lg. Past a cap, +N more expands the row and Show less collapses it. A long label is cut. The remove control names its item.

## Installation / Usage

### Basic

```html
<ui-ai-context
  .state.items=${this.state.items}
  .state.maxVisible=${this.state.maxVisible}
  @ai-context:remove=${this.handleRemove}></ui-ai-context>
```

```js
// ai-context:remove detail.data is id, item.
static state = {
  items: [
    {
      id: 'file-1',
      label: 'notes.md',
      kind: 'file',
    },
  ],
  maxVisible: 3,
};
handleRemove(domEvent) {
  const removed = domEvent.detail.data.id;
  const next = [];
  const items = this.state.items;
  for (let index = 0; index < items.length; index += 1) {
    if (items[index].id !== removed) {
      next.push(items[index]);
    }
  }
  this.state.items = next;
}
```

## Examples

### Overflow

```html
<ui-ai-context
  .state.items=${this.state.items}
  .state.maxVisible=${this.state.maxVisible}
  .state.expanded=${this.state.contextExpanded}
  @ai-context:toggle=${this.handleToggle}></ui-ai-context>
```

```js
// ai-context:toggle detail.data is expanded.
static state = {
  contextExpanded: false,
  maxVisible: 3,
  items: [
    {
      id: 'file-1',
      label: 'notes.md',
      kind: 'file',
    },
    {
      id: 'file-2',
      label: 'plan.md',
      kind: 'file',
    },
    {
      id: 'url-1',
      label: 'https://example.test/spec',
      kind: 'url',
    },
    {
      id: 'sel-1',
      label: 'The selected sentence.',
      kind: 'selection',
    },
  ],
};
handleToggle(domEvent) {
  this.state.contextExpanded = domEvent.detail.data.expanded;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Attached context. Each item is { id, label, kind, icon? }.<br>`id` string — The chip's value, and the id a remove reports.<br>`label` string — The words on the chip.<br>`kind?` string — file, url, or selection. It picks the glyph when icon is empty. Empty and any other word draw no kind glyph.<br>`icon?` string — A glyph name. It wins over the kind. |
| `maxVisible` | number | `0` | Visible chip cap. 0 means unlimited. Past the cap, +N more expands the row. |
| `size` | string | `'sm'` | The chip text size for every row and the overflow chip. Empty and any other word are md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `expanded` | boolean | `false` | When a cap hides items, the row shows every item and a Show less chip. It falls to false, with ai-context:toggle, when the hidden count falls to zero. |
| `moreText` | string | `'more'` | Word after the hidden count. The chip reads +N more. |
| `lessText` | string | `'Show less'` | The chip that collapses an expanded row. |

## Events

| Name | Data |
| --- | --- |
| `ai-context:remove` | `id: string, item: object` |
| `ai-context:toggle` | `expanded: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ai-context-item-max` | `24ch` | Longest an attached item may run. Set on ui-ai-context. ch is the row's font, so the smaller chip text fits more characters than the number. |

## Remove

After a remove whose control held focus, focus moves to the remove now at that place in the row, once the page drops the item. Focus the page has moved elsewhere is left alone. UIAiContextItem.focusRemove() moves focus to its remove and returns whether it landed.

## Related

- `ui-chip`
- `ui-ai-prompt`
- `ui-ai-suggestions`

</i0-component-readme>
