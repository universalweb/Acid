<i0-component-readme name="ai-chat" tag="ui-ai-chat" version="1.4.0">

# ai-chat — `ui-ai-chat`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-chat` |
| **Class** | `UIAiChat` |
| **Version** | 1.4.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-02 |

A live chat. The log is one row per item. A bare item is a message. manual emits ai-chat:submit and does not open a stream. Clear empties the log and emits ai-chat:clear.

## Installation / Usage

### Basic

```html
<ui-ai-chat
  .state.manual=${true}
  .state.heading=${'Atlas'}
  .state.placeholder=${'Ask'}
  @ai-chat:submit=${this.handleSubmit}
  @ai-chat:clear=${this.handleClear}></ui-ai-chat>
```

```js
// ai-chat:submit detail.data is text.
// ai-chat:clear detail.data has no fields. The composer clears its own draft. The event carries the text.
static state = {
  sent: '',
  cleared: false,
};
handleSubmit(domEvent) {
  this.state.sent = domEvent.detail.data.text;
}
handleClear(domEvent) {
  this.state.cleared = true;
}
```

## Examples

### A compact composer

```html
<ui-ai-chat
  .state.manual=${true}
  .state.chrome=${'compact'}
  .state.suggestions=${this.state.starters}></ui-ai-chat>
```

```js
static state = {
  starters: [
    'Quote a swap',
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `endpoint` | string | `''` | Base address ending in /v1. Empty skips the connection check. manual ignores it. |
| `model` | string | `'local-model'` | The model id sent with a turn. The header picker writes it. |
| `modelItems` | array | `[]` | Picker rows { value, label }. Empty hides the picker.<br>`label?` string — The words on the row. Empty uses the value.<br>`value?` string — The pick this row stands for. The menu matches a row by it.<br>`description?` string — A second line under the label.<br>`icon?` string — The lead glyph.<br>`activeIcon?` string — The lead glyph while the row is picked. Empty keeps the icon.<br>`leadText?` string — A short text lead. It wins over the icon.<br>`avatar?` string\|boolean — A photo address, or true for the label's initials. It wins over the text lead and the icon.<br>`iconTone?` string — The lead glyph's tone. Empty uses the row's own ink.<br>`keyboard?` string — Shortcut words at the end of the row.<br>`endIcon?` string — A glyph after the shortcut.<br>`href?` string — Makes the row a link.<br>`target?` string — The link's target. _blank also sets rel.<br>`danger?` boolean — Paints the row as a danger action.<br>`disabled?` boolean — The row cannot be picked.<br>`separator?` boolean — A rule, not a choice.<br>`heading?` boolean — A group label, not a choice.<br>`checkable?` boolean — The row is a checkbox.<br>`checked?` boolean — The row starts checked.<br>`active?` boolean — The row starts as the picked one.<br>`items?` array — Nested rows. The row opens them as a submenu.<br>`closeOnSelect?` boolean — True closes the panel after the pick. False keeps it open. Empty follows the menu.<br>`visible?` boolean — False hides the row.<br>`command?` function — Called with the item and the event when the row is picked. |
| `systemPrompt` | string | `''` | Sent ahead of the turns. |
| `heading` | string | `'AI CHAT'` | The header title. |
| `placeholder` | string | `'Send a message…'` | The composer placeholder. |
| `emptyHeading` | string | `'Start a conversation'` | Heading of the empty log. |
| `emptyHint` | string | `'Ask anything. Answers stream live.'` | Line under the empty heading. |
| `suggestions` | array | `[]` | Starter labels. Shown only while the log is empty.<br>`id?` string — A chip id. Empty uses the label, then the value.<br>`label?` string — The words on the chip. Empty uses the value, then the id. A string item is the label.<br>`value?` string — The value a press reports. Empty uses the label, then the id. A string item is the value.<br>`icon?` string — A lead glyph. A string item has none. |
| `manual` | boolean | `false` | true emits ai-chat:submit and does not open a stream. The page owns the turn. |
| `items` | array | `[]` | The log. A bare item is a message. Any other kind is a row and is not sent as a turn.<br>`id?` string — The row id. A host that omits it on a call gets one back from appendMessage or appendEntry.<br>`role?` string — Who speaks, for the model. On a bare message this is also the author when author is empty.<br>`author?` string — Who the row shows. A bare message copies role here. An envelope keeps it in data.<br>`content?` string — The message text. An envelope keeps it in data.<br>`reasoning?` string — The thinking text on a bare message.<br>`streaming?` boolean — The message is still arriving.<br>`hidden?` boolean — The row stays out of the log.<br>`kind?` string — The row kind. Empty, message, html, or text is a message and can be sent as a turn. Any other kind is a row and is not.<br>`data?` object — The row's payload. A message envelope keeps the author and the content here.<br>`time?` number\|string — The stamp on the row. |
| `inputValue` | string | `''` | The composer draft. A send clears it. The submit event carries the text. |
| `streaming` | boolean | `false` | A turn is in flight. The field stays open, Stop sits beside send, and the send arrow steers. |
| `waiting` | boolean | `false` | A turn has started and no token has arrived. Shows the typing row. |
| `status` | string | `'offline'` | online, checking, connecting, or offline. The header badge follows it. Empty and any other word are offline.<br>Values: `'online'`, `'checking'`, `'connecting'`, `'offline'` |
| `error` | string | `''` | Banner text. Empty hides the banner. |
| `errorKind` | string | `'error'` | Passed to the banner. error, rate-limit, quota, or offline. Empty and any other word are error.<br>Values: `'error'`, `'rate-limit'`, `'quota'`, `'offline'` |
| `newMessageCount` | number | `0` | The sticky count while the log is scrolled up. A jump clears it. |
| `promptTokens` | number | `0` | Forwarded to the usage meter. 0 hides that field. |
| `completionTokens` | number | `0` | Forwarded to the usage meter. 0 hides that field. |
| `totalTokens` | number | `0` | Forwarded to the usage meter. 0 hides that field. |
| `usageCost` | number | `null` | Forwarded to the usage meter as cost. null hides it. |
| `usageLimit` | number | `0` | Context window in tokens, forwarded as limit. 0 hides that fill. |
| `followUps` | array | `[]` | Suggestion labels. Shown only when the log has items and streaming is false.<br>`id?` string — A chip id. Empty uses the label, then the value.<br>`label?` string — The words on the chip. Empty uses the value, then the id. A string item is the label.<br>`value?` string — The value a press reports. Empty uses the label, then the id. A string item is the value.<br>`icon?` string — A lead glyph. A string item has none. |
| `chrome` | string | `'full'` | full shows the header. compact hides it. The composer stays. Empty and any other word are full.<br>Values: `'full'`, `'compact'` |
| `transcript` | string | `false` | false keeps every row in the DOM. virtual windows the rows with ui-ai-transcript's list options (TRANSCRIPT_LIST): only the rows near the view mount, a message is sized from its words before it is drawn, older rows added above keep the reader in place, and streamed text writes once a frame. Read when the rows render. Any other value is false.<br>Values: `'virtual'` |
| `disabled` | boolean | `false` | Disables the prompt. An undecided approval row disables it too. |

## Events

| Name | Data |
| --- | --- |
| `ai-chat:status` | `status: string` |
| `ai-chat:error` | `message: string, kind: string` |
| `ai-chat:turn-complete` | `id: string, content: string, reasoning: string` |
| `ai-chat:submit` | `text: string` |
| `ai-chat:clear` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `appendMessage(role, content, opts?)` | `string` | Add a message and return its id. Call it for a turn the host writes itself. A message has no kind, so it can be sent to the model.<br>`role` string — Who speaks. It is the model role and the message author.<br>`content` string — The message text.<br>`opts?` object — hidden keeps the turn out of the log. streaming marks it as still arriving. |
| `appendEntry(kind, data, opts?)` | `string` | Add a row that is not a message, and return its id. Call it for a plan, a tool, or any other kind. That row is not sent as a turn.<br>`kind` string — The row kind, such as plan, tool-call, or error.<br>`data` object — The row's payload. A value that is not an object is stored as {}.<br>`opts?` object — id sets the row id. hidden keeps it out of the log. time is the stamp. |
| `patchEntry(id, dataPatch)` | `void` | Change a row's data. Call it as that row's work advances. A missing id does nothing.<br>`id` string — The row id appendEntry returned.<br>`dataPatch` object — Fields merged into the row's data. |
| `patchMessage(id, patch)` | `void` | Change a message. Call it as its text arrives. A missing id does nothing.<br>`id` string — The message id.<br>`patch` object — Fields merged onto the message, such as content, reasoning, or streaming. |
| `beginAssistant()` | `string` | Start an assistant turn and return its id. Call it when the host drives the text. The message starts empty and streaming. |
| `streamThinking(id, delta)` | `void` | Append reasoning to that message. Call it for each piece of thinking. The first piece clears the waiting mark.<br>`id` string — The assistant message id.<br>`delta` string — The next piece of reasoning. |
| `finishAssistant(id)` | `void` | End that assistant turn. Call it when the text is done. An empty message is removed. A hidden message only stops streaming.<br>`id` string — The assistant message id. |

## Prompt lock

An approval item with an empty decided value disables the prompt. approved, rejected, or session enables it again, unless disabled is set. followUps render under the log only after the log has items and streaming is false. chrome compact hides the header.

## Model payload

buildPayload sends the system prompt, then each message turn as { role, content }. Turns are read with the session envelope rules (ai-session-history/envelope.js): a bare item gives its role, or its author when it has no role, and a kind of message gives data.author and data.content. Every other kind is a UI row and is not sent. ui-ai-export writes its markdown with the same rules.

</i0-component-readme>
