<i0-component-readme name="ai-export" tag="ui-ai-export" version="1.2.2">

# ai-export — `ui-ai-export`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-export` |
| **Class** | `UIAiExport` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Export the current items as markdown or JSON. Download saves a file. Copy writes the body at click time and emits ai-export:complete or ai-export:error. Markdown lists the message turns; JSON keeps every item as given.

## Installation / Usage

### Basic

```html
<ui-ai-export
  .state.items=${this.state.items}
  .state.filename=${'chat'}
  @ai-export:complete=${this.handleComplete}></ui-ai-export>
```

```js
// ai-export:complete detail.data is format, mode, bytes.
static state = {
  items: [
    {
      author: 'user',
      content: 'Hello',
    },
  ],
  saved: false,
};
handleComplete(domEvent) {
  this.state.saved = domEvent.detail.data.bytes > 0;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The chat items: bare items (role, author, content) and session envelopes ({ kind, id, data }). Empty disables the control.<br>`id?` string — The row id. A host that omits it on a call gets one back from appendMessage or appendEntry.<br>`role?` string — Who speaks, for the model. On a bare message this is also the author when author is empty.<br>`author?` string — Who the row shows. A bare message copies role here. An envelope keeps it in data.<br>`content?` string — The message text. An envelope keeps it in data.<br>`reasoning?` string — The thinking text on a bare message.<br>`streaming?` boolean — The message is still arriving.<br>`hidden?` boolean — The row stays out of the log.<br>`kind?` string — The row kind. Empty, message, html, or text is a message and can be sent as a turn. Any other kind is a row and is not.<br>`data?` object — The row's payload. A message envelope keeps the author and the content here.<br>`time?` number\|string — The stamp on the row. |
| `format` | string | `'markdown'` | markdown lists the message turns. json keeps every item as given. Empty and any other word are markdown.<br>Values: `'markdown'`, `'json'` |
| `mode` | string | `'download'` | download saves a file named filename plus .md or .json. copy writes the body to the clipboard through ui-copy-button. Empty and any other word are download.<br>Values: `'download'`, `'copy'` |
| `filename` | string | `'chat-export'` | The download name without its extension. |
| `label` | string | `'Export'` | The control text and its tooltip. |
| `disabled` | boolean | `false` | Disables the control. A disabled click emits nothing. |
| `busy` | boolean | `false` | true while a copy is in flight. The class sets it on the click and clears it when the copy finishes or fails. A page can set it to hold the control. |

## Events

| Name | Data |
| --- | --- |
| `ai-export:complete` | `format: string, mode: string, bytes: number` |
| `ai-export:error` | `message: string` |

## Markdown

Each message turn is a ### heading with its role in capitals, then its content. A turn is read with the session envelope rules (ai-session-history/envelope.js): an item with no kind is a message, a kind of message keeps author and content in data, and every other kind (a tool call, a plan, an approval) is a UI row, so markdown leaves it out. JSON writes the items verbatim, typed rows included.

## Download

Download is a ui-button (ghost, xs, a download icon); copy is a ui-copy-button at the same variant and size. Download builds the body on the click and saves it with downloadText from core/files/download.js: one detached anchor click, then the object URL is revoked. Nothing is added to the document.

## Related

- `ui-ai-chat`
- `ui-copy-button`

</i0-component-readme>
