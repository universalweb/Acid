<i0-component-readme name="ai-message-actions" tag="ui-ai-message-actions" version="1.2.2">

# ai-message-actions — `ui-ai-message-actions`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-message-actions` |
| **Class** | `UIAiMessageActions` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A toolbar for one message. Each action is an icon button. Copy takes the message text at the click. Every action emits ai-message-actions:action. remember and restore are opt-in.

## Installation / Usage

### Basic

```html
<ui-ai-message-actions
  .state.messageId=${'m1'}
  .state.content=${'The quote is ready.'}
  @ai-message-actions:action=${this.handleAction}></ui-ai-message-actions>
```

```js
// ai-message-actions:action detail.data is action, messageId.
static state = {
  picked: '',
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.action;
}
```

## Examples

### Remember

```html
<ui-ai-message-actions
  .state.messageId=${'m4'}
  .state.actions=${this.state.tools}
  @ai-message-actions:action=${this.handleAction}></ui-ai-message-actions>
```

```js
// ai-message-actions:action detail.data is action, messageId.
static state = {
  picked: '',
  tools: [
    {
      id: 'remember',
    },
    {
      id: 'restore',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.action;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `messageId` | string | `''` | Rides on ai-message-actions:action. |
| `content` | string | `''` | The message text. Only the copy action reads it, at the click. |
| `actions` | array | `[{ id: 'copy' }, { id: 'regenerate' }, { id: 'edit' }, { id: 'delete' }]` | Rows { id, icon?, label? }. The default ids are copy, regenerate, edit, and delete. A known id supplies its icon and label. A host icon or label wins.<br>`id` string — The action. copy, regenerate, edit, delete, remember, and restore supply a glyph and words.<br>`icon?` string — The glyph. Empty uses the known face for the id.<br>`label?` string — The name. Empty uses the known face for the id. |
| `disabled` | boolean | `false` | Disables every action. A press does not emit. |
| `rows` | array | `[]` | One row per action, with its face and the disabled flag. Written from actions. A page does not bind it.<br>`id` string — The action id.<br>`icon?` string — The glyph the row paints.<br>`label?` string — The name and the tooltip.<br>`disabled` boolean — The control cannot be pressed. Copied from the block's disabled flag. |

## Events

| Name | Data |
| --- | --- |
| `ai-message-actions:action` | `action: string, messageId: string` |

## Remember and restore

remember and restore are opt-in action ids. They render with their label and emit ai-message-actions:action { action, messageId }. The payload is the same event as every other id. The host handles the action.

</i0-component-readme>
