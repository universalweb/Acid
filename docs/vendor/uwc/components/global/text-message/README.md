<i0-component-readme name="text-message" tag="ui-text-message" version="1.0.2">

# text-message — `ui-text-message`

| Field | Value |
| --- | --- |
| **Tag** | `ui-text-message` |
| **Class** | `UITextMessage` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One utterance. Side and tone are visual. ui-message is the row that holds a bubble when the page wants an author and a time.

## Installation / Usage

### Basic

```html
<ui-text-message .state.text=${'Incoming.'}></ui-text-message>
```

## Examples

### Sent

```html
<ui-text-message
  .state.side=${'end'}
  .state.tone=${'accent'}
  .state.text=${'Sent.'}></ui-text-message>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `''` | The words. They are escaped. Slotted content follows them. |
| `side` | string | `'start'` | start puts the tail on the leading edge. end puts it on the trailing edge and tints the bubble. none drops the tail. Any other word is start.<br>Values: `'start'`, `'end'`, `'none'` |
| `tone` | string | `'default'` | default is the muted bubble. neutral is a lighter mix of the same ink. Any other word is default.<br>Values: `'default'`, `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `size` | string | `'md'` | Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tail` | boolean | `true` | Squares the tail-side corner. false is a middle bubble in a run. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Content after the text. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--text-message-radius` | `var(--radius-lg, 0.75rem)` | Corner radius. Tone and size do not assign this. |
| `--text-message-color` | `var(--text-main)` | Text color. |
| `--text-message-tail-radius` | `var(--radius-xs, 0.25rem)` | The squared corner on the tail side. |

## Notes

ui-message is the row: avatar, author, time, and alignment. This is the bubble for the words.

</i0-component-readme>
