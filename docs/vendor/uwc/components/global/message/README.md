<i0-component-readme name="message" tag="ui-message" version="1.0.2">

# message — `ui-message`

| Field | Value |
| --- | --- |
| **Tag** | `ui-message` |
| **Class** | `UIMessage` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One row in a conversation: author, name, time, and alignment. text composes a ui-text-message. Slotted content sits with it.

## Installation / Usage

### Basic

```html
<ui-message
  .state.author=${'user'}
  .state.name=${'Ada'}
  .state.showAvatar=${true}
  .state.text=${'Ship it.'}
  .state.time=${this.state.sent}></ui-message>
```

```js
static state = {
  sent: 1750000000000,
};
```

## Examples

### Continued

```html
<ui-message
  .state.author=${'assistant'}
  .state.showAvatar=${true}
  .state.continued=${true}
  .state.text=${'The second line of the same turn.'}></ui-message>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `author` | string | `'user'` | Anything else is read as user. auto alignment hangs user on the end and everyone else on the start.<br>Values: `'user'`, `'assistant'`, `'system'` |
| `text` | string | `''` | When set, the row composes a ui-text-message. Empty leaves the slot alone. |
| `time` | number | `0` | A timestamp in milliseconds. 0 leaves the time out. |
| `tone` | string | `''` | Forwarded to the composed bubble. Empty is default. neutral is a lighter mix of the same ink. Any other word is default.<br>Values: `'default'`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `name` | string | `''` | The display name. Empty falls back to You, Assistant, or System. |
| `avatar` | string | `''` | Image address. Initials come from the name when this is empty. |
| `showAvatar` | boolean | `false` | Draws the avatar. A continued row keeps its room but not its picture, so the column lines up under the first message. false leaves it out. |
| `align` | string | `'auto'` | auto follows the author. start or end forces the edge. Any other word follows the author.<br>Values: `'auto'`, `'start'`, `'end'` |
| `continued` | boolean | `false` | Drops the name and time, and the avatar's picture while keeping its room, so a run from one author reads as one turn in one column. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Content beside the composed bubble. A file, a chart, or another bubble. |

## Notes

text composes a ui-text-message. Slotted content sits with that bubble: another bubble, a file, or a chart. ui-ai-message is the agent transcript.

</i0-component-readme>
