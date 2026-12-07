<i0-component-readme name="message-scroller" tag="ui-message-scroller" version="1.1.3">

# message-scroller — `ui-message-scroller`

| Field | Value |
| --- | --- |
| **Tag** | `ui-message-scroller` |
| **Class** | `UIMessageScroller` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-message-scroller — a thread of ui-message rows in a bounded box that follows its end. A new message, or a last one that grows, stays in view while the reader is at the end; scrolling up to read back lets go.

## Installation / Usage

### Basic

```html
<ui-message-scroller
  .state.items=${this.state.items}
  .state.maxHeight=${'12rem'}></ui-message-scroller>
```

```js
// A new items array is a new message. The thread follows the end.
// scrollToEnd() is the scroller's own method.
static state = {
  items: [
    {
      id: 'm1',
      author: 'user',
      text: 'Ship it.',
    },
    {
      id: 'm2',
      author: 'assistant',
      text: 'Done.',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The messages, oldest first. Each is the state of one ui-message (author, text, time, name, showAvatar and the rest) and is keyed by id, or by key.<br>`id?` string — The row key. key is used when this is absent.<br>`key?` string — The row key when id is absent.<br>`author?` string — user, assistant, or system. Anything else is user.<br>Values: `'user'`, `'assistant'`, `'system'`<br>`text?` string — The bubble words. Empty leaves the slot alone.<br>`time?` number — A timestamp in milliseconds. 0 hides the time.<br>`tone?` string — Forwarded to the bubble. Empty is default.<br>`name?` string — The display name. Empty falls back to You, Assistant, or System.<br>`avatar?` string — An image address. Empty uses initials.<br>`showAvatar?` boolean — Draws the avatar.<br>`align?` string — auto follows the author. start or end forces the edge.<br>`continued?` boolean — Drops the name, time, and avatar. |
| `stick` | boolean | `true` | Follow the end while the reader is there: a new message, or a last message that grows as a reply streams in, stays in view. Scrolling up lets go, and coming back within 48px of the end takes it again. false starts at the latest message and then never moves on its own. |
| `maxHeight` | string\|number | `'18rem'` | Bound on the thread. A number is pixels. A thread shorter than the bound is as tall as its messages. |

## Following the end

The thread is a ui-scroll-area with stickEnd around a list of ui-message rows. The scroll area owns the scrolling and the follow; this component owns the list. Nothing has to say that a message arrived: the scroll area watches the size of the list, so an appended message, a streamed reply that grows in place and a narrower box that wraps its lines are all followed.

Only the reader's scrolling lets go of the end. scrollToEnd() jumps to the latest message and follows from there, for a control of your own.

A thread shorter than its bound passes the wheel on to the page, and a thread that overflows keeps it.

## Related

- `ui-scroll-area`
- `ui-message`
- `ui-text-message`

</i0-component-readme>
