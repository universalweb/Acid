<i0-component-readme name="ai-search" tag="ui-ai-search" version="1.1.0">

# ai-search — `ui-ai-search`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-search` |
| **Class** | `UIAiSearch` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-09-07 |

A search field for a chat log. Typing writes query and emits ai-search:input. Enter emits ai-search:submit. The page filters the log.

## Installation / Usage

### Basic

```html
<ui-ai-search
  .state.query=${this.state.query}
  @ai-search:input=${this.handleInput}
  @ai-search:submit=${this.handleSubmit}></ui-ai-search>
```

```js
// ai-search:input detail.data is query.
// ai-search:submit detail.data is query.
static state = {
  query: '',
  sent: '',
};
handleInput(domEvent) {
  this.state.query = domEvent.detail.data.query;
}
handleSubmit(domEvent) {
  this.state.sent = domEvent.detail.data.query;
}
```

## Examples

### Disabled

```html
<ui-ai-search
  .state.placeholder=${'Find a turn'}
  .state.disabled=${true}></ui-ai-search>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `query` | string | `''` | The field text. Typing writes it and emits ai-search:input. |
| `placeholder` | string | `'Search conversation…'` | Shown while query is empty. |
| `disabled` | boolean | `false` | Disables the field. Enter does not emit ai-search:submit. |

## Events

| Name | Data |
| --- | --- |
| `ai-search:input` | `query: string` |
| `ai-search:submit` | `query: string` |

## On ui-search-input

The field is ui-search-input: the search glyph, the clear button, Escape to clear, and Enter to submit. ui-ai-search keeps its own contract: query is the two-way value, ai-search:input { query } fires on every edit including a clear, and ai-search:submit { query } fires on Enter. The inner search-input events are absorbed, so only the ai-search pair leaves the component.

## Related

- `ui-search-input`
- `ui-ai-session-list`

</i0-component-readme>
