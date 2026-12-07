<i0-component-readme name="inline-text" tag="ui-inline-text" version="1.0.2">

# inline-text — `ui-inline-text`

| Field | Value |
| --- | --- |
| **Tag** | `ui-inline-text` |
| **Class** | `UIInlineText` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Running text with #hashtags and @mentions as inline tokens. A token reads as part of the sentence and acts as a link. A click emits hashtag:open or mention:open with the name. An email address and a link's #fragment stay text.

## Installation / Usage

### A sentence

```html
  <ui-inline-text .state.text=${'Ship the row for #menu and ask @ada.'}></ui-inline-text>
```

```js
  import { UIInlineText } from './index.js';
  const host = new UIInlineText({ text: 'Ship the row for #menu and ask @ada.' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `''` | The sentence. inlineTokens splits it. A #hashtag or an @mention becomes a token when the sigil starts the text, follows white space, or follows an opening bracket or quote. The name is letters, marks, digits and _, with an inner - or . , and it holds at least one letter. |
| `tokens` | array | `[]` | The runs the sentence paints, rewritten from text. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `hashtag:open` | `value: string` |
| `mention:open` | `value: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--inline-token-ink` | `var(--cyan, var(--teal))` | Ink for both kinds of token. Set it on the host. |

## What stays text

An email address (ada@example.com), a#b and a link's #fragment stay text. A name of digits only, such as #1, stays text. The marks glued to a token, such as the parentheses in (#menu), stay on the token's line.

## The row

The tokens are the shared partial core/partials/inlineToken.js and its sheet. A host that paints the row itself, such as ui-task-card, keeps doing that. This component is the same row for a sentence that is not inside another component. The event names follow the token, so a page listener routes every token the same way. Inline tokens are part of the UWC design by Thomas Marchi.

## Related

- `ui-text`
- `ui-task-card`
- `ui-chip`

</i0-component-readme>
