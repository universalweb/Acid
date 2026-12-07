<i0-component-readme name="ai-transcript" tag="ui-ai-transcript" version="1.1.0">

# ai-transcript — `ui-ai-transcript`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-transcript` |
| **Class** | `UIAiTranscript` |
| **Version** | 1.1.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-02 |

A long AI session in a box that follows its end, drawing only the entries near the view so a chat of any length stays fast.

## Installation / Usage

### Session

```html
  <ui-ai-transcript .state.items=${entries} .state.maxHeight=${'28rem'}></ui-ai-transcript>
```

```js
  import { UIAiTranscript } from './index.js';
  const transcript = new UIAiTranscript();
  transcript.state.maxHeight = '28rem';
  transcript.state.items = [{ id: 'm1', author: 'user', content: 'Hello' }];
  document.body.append(transcript);
```

## Examples

### Streaming

```js
  transcript.appendItems([{ id: 'r1', author: 'assistant', content: '', streaming: true }]);
  transcript.appendText('r1', token);
  transcript.updateItem('r1', { streaming: false });
```

### Paged session

```html
  <ui-ai-transcript .state.loader=${this.loadPage} .state.cursorOf=${this.cursorOf} .state.historyHeight=${20000}></ui-ai-transcript>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The session, oldest first: session envelopes ({ kind, id, data }) or bare chat items ({ id, author, content }), the rows of ui-ai-session-history. An entry with hidden set is not drawn. With a loader, the engine writes this array. |
| `stick` | boolean | `true` | Follow a new entry, and a last one that grows, while the reader is at the end. |
| `maxHeight` | string | `''` | A CSS length that bounds the box. Empty fills the box the transcript is given. |
| `loader` | function | `null` | Pages of a longer session: loader({ reset, cursor, signal }) resolves { items, nextCursor, hasMore }, run with the transcript as this. The newest page opens the session, and an older page loads a screen before the reader reaches the top. A new loader is another session and starts at its end. With a loader, prependItems adds nothing. |
| `cursorOf` | function | `null` | The cursor that loads the entries older than one entry, so any entry can be the oldest one kept. With it, a history trim drops every entry past its line, and the loader brings them back. |
| `historyHeight` | number | `0` | Pixels of entries a reader at the end keeps above it. Once they run a quarter past it, the oldest drop back to it. 0 keeps every entry. |
| `newCount` | number | `0` | Entries that arrived below a reader who scrolled up. The chip shows it and jumps to the end. Back at the end, it goes to 0. |
| `aria` | object | `{}` | aria-* for the log of rows. The log is named Conversation unless aria.label names it. |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `appendItems(entries)` |  | Add entries after the last one. While the reader has scrolled up, the shown ones count on the chip. A reader at the end keeps only historyHeight of the entries above.<br>`entries` Array<object> — Session envelopes or bare chat items, oldest first. |
| `prependItems(entries)` |  | Add older entries before the first one, and the reader stays on the row they were reading. With a loader, older entries come only through it, and this adds nothing.<br>`entries` Array<object> — Older entries, oldest first. |
| `updateItem(itemKey, patch)` |  | Write fields onto one entry, one field at a time, so only its row repaints. Streamed text that waits for a frame lands first.<br>`itemKey` string — The entry key or id.<br>`patch` object — Fields to write onto the entry. |
| `appendText(itemKey, chunk)` |  | Add streamed text to one message. The chunks of one frame land as one write, so the row repaints once a frame however fast the tokens come.<br>`itemKey` string — The message entry key or id.<br>`chunk` string — Text to add to the end of its content. |
| `flushText()` |  | Write the streamed text that waits for a frame now. |
| `scrollToKey(itemKey)` |  | Bring the entry into view. Older pages may then load above it, as they do for a reader who scrolls there.<br>`itemKey` string — The entry key or id. |
| `scrollToEnd()` |  | Jump to the latest entry. A transcript that follows takes its end back. |

## Windowed rows

The rows are ui-ai-session-entry, windowed with TRANSCRIPT_LIST (listOptions.js): only the entries in and near the view mount, and padding stands in for the rest. A message is sized from its words before it is drawn (ui-ai-message estimateMessageHeight). Older entries added above, or entries dropped above, keep the reader on the row they were reading. ui-ai-chat with transcript virtual and ui-ai-session-history use the same options.

## Streaming

appendText buffers per entry and writes once a frame. A message paints its words in sealed blocks (core/text/textBlocks.js), so a long reply lays out only its open block on each write. While the reader is at the end the box follows the growing row.

## Paging and history

With a loader, the sentinel above the rows loads the next older page once the reader has worked the box (a wheel, a press or a key), a screen before the top. A bar shows while a page loads. historyHeight trims a reader at the end back to that many pixels of entries, and cursorOf lets that trim drop rows rather than whole pages.

## Related

- `ui-ai-chat`
- `ui-ai-session-history`
- `ui-ai-session-entry`
- `ui-message-scroller`
- `ui-scroll-area`

</i0-component-readme>
