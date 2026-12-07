<i0-component-readme name="ai-message" tag="ui-ai-message" version="1.6.2">

# ai-message — `ui-ai-message`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-message` |
| **Class** | `UIAiMessage` |
| **Version** | 1.6.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One chat message. A head strip a shade apart names the author and the time, the words sit in their own padded region on the strip's text edge, and the actions, feedback and branch ride a foot toolbar. Content is text unless kind is html. The foot is opt-in and stays out while streaming.

## Installation / Usage

### Basic

```html
<ui-ai-message
  .state.author=${'user'}
  .state.content=${'Quote a swap'}
  .state.time=${1750000000000}></ui-ai-message>
```

## Examples

### A branch

```html
<ui-ai-message
  .state.id=${'m1'}
  .state.author=${'assistant'}
  .state.content=${'The quote is ready.'}
  .state.branchIndex=${0}
  .state.branchCount=${3}
  .state.actions=${this.state.tools}></ui-ai-message>
```

```js
static state = {
  tools: [
    {
      id: 'copy',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | Passed to the toolbar, the feedback, and the branch. |
| `author` | string | `'user'` | The head marks a known author with a glyph: user a person, assistant sparkles, system a terminal, tool a wrench, named for a screen reader by authorLabel from ui-ai-identity. Empty shows nothing. Any other word is named in capitals and draws no glyph. Every author uses the same body.<br>Values: `''`, `'user'`, `'assistant'`, `'system'`, `'tool'` |
| `kind` | string | `''` | Empty or text shows content as text. html shows content as markup. The host owns that string. It is not sanitized.<br>Values: `'text'`, `'html'` |
| `content` | string | `''` | The message. Shown as text unless kind is html, which shows this string as markup. |
| `streaming` | boolean | `false` | true hides the chrome. The text is the same either way. |
| `reasoning` | string | `''` | The thinking block above the answer. Empty hides it. |
| `reasoningDisplay` | string | `''` | Forwarded to the thinking block when set. Empty leaves that block's own display. |
| `reasoningDurationMs` | number | `0` | Forwarded to the thinking block as durationMs. |
| `time` | number | `0` | Epoch milliseconds. 0 hides the time. |
| `actions` | Array<{ id, icon, label }> | `[]` | Non-empty shows ui-ai-message-actions and hides the standalone copy button.<br>`id` string — The action. copy, regenerate, edit, delete, remember, and restore supply a glyph and words.<br>`icon?` string — The glyph. Empty uses the known face for the id.<br>`label?` string — The name. Empty uses the known face for the id. |
| `rateable` | boolean | `false` | When true, shows ui-ai-feedback. |
| `feedback` | string | `''` | Passed to ui-ai-feedback. Empty is no pick. up and down are the two picks. Any other word locks both without pressing either. |
| `branchIndex` | number | `0` | Current branch, passed to ui-ai-branch. |
| `branchCount` | number | `0` | ui-ai-branch renders only when this is greater than 1. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ai-message-padding-inline` | `var(--surface-padding-inline)` | The one text edge of the head strip, the words and the foot toolbar. |
| `--ai-message-strip-fill` | `var(--strip-fill)` | The head strip's and the foot toolbar's fill. |
| `--ai-message-strip-rule` | `var(--strip-rule)` | The hairline between a strip and the words. |
| `--ai-message-head-min-block-size` | `var(--control-size-sm)` | The head strip's floor. |
| `--ai-message-content-padding-block` | `var(--surface-padding-block)` | The room above and below the words. |
| `--ai-message-radius` | `var(--radius-md)` | The frame's corners. The strips take the inner corners from it. |

## Author

The head marks a known author with a glyph: user a person, assistant sparkles, system a terminal, tool a wrench, named for a screen reader by authorLabel from ui-ai-identity. Any other author is named in capitals. No author shows nothing. The body is the content string. kind html paints it as markup, and the host owns that markup.

## Related

- `ui-icon`

</i0-component-readme>
