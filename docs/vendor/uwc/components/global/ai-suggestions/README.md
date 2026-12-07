<i0-component-readme name="ai-suggestions" tag="ui-ai-suggestions" version="1.1.4">

# ai-suggestions — `ui-ai-suggestions`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-suggestions` |
| **Class** | `UIAiSuggestions` |
| **Version** | 1.1.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Starter chips for an empty chat. A press emits ai-suggestions:select. An empty list hides the block.

## Installation / Usage

### Basic

```html
<ui-ai-suggestions
  .state.items=${this.state.starters}
  @ai-suggestions:select=${this.handleSelect}></ui-ai-suggestions>
```

```js
// ai-suggestions:select detail.data is value, label, item.
static state = {
  picked: '',
  starters: [
    'Quote a swap',
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Examples

### Disabled

```html
<ui-ai-suggestions
  .state.heading=${'Start here'}
  .state.disabled=${true}
  .state.items=${this.state.starters}></ui-ai-suggestions>
```

```js
static state = {
  starters: [
    {
      label: 'Quote a swap',
      value: 'quote',
      icon: 'sparkles',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `'Try asking'` | The line above the chips. Empty hides it. |
| `items` | array | `[]` | Chips. A string, or { id?, label, value?, icon? }. Empty hides the block.<br>`id?` string — A chip id. Empty uses the label, then the value.<br>`label?` string — The words on the chip. Empty uses the value, then the id. A string item is the label.<br>`value?` string — The value a press reports. Empty uses the label, then the id. A string item is the value.<br>`icon?` string — A lead glyph. A string item has none. |
| `disabled` | boolean | `false` | Disables every chip. A press does not emit. |
| `rows` | array | `[]` | One chip per item, with the block's disabled flag copied on. Written from items. A page does not bind it.<br>`value` string — The value a press reports.<br>`label` string — The words on the chip.<br>`icon?` string — The lead glyph. Empty shows none.<br>`disabled` boolean — The chip cannot be pressed. Copied from the block's disabled flag.<br>`index` number — The chip's place in items. The select event reads the source item there. |

## Events

| Name | Data |
| --- | --- |
| `ai-suggestions:select` | `value: string, label: string, item: object` |

</i0-component-readme>
