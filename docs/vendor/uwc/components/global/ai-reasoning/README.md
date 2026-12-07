<i0-component-readme name="ai-reasoning" tag="ui-ai-reasoning" version="1.5.2">

# ai-reasoning — `ui-ai-reasoning`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-reasoning` |
| **Class** | `UIAiReasoning` |
| **Version** | 1.5.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-02 |

Collapsible thinking disclosure. The brain names the block in its tooltip, and a hairline parts it from the thought. A closed block shows one line of its thought after the hairline: the first line once it settles, the newest while it streams. While streaming, an empty label rotates a working line there, and about 1 in 50 picks is one of the nine working lines. Opening fades the whole thought in and settles it inward. Body text stays escaped.

## Installation / Usage

### Basic

```html
  <ui-ai-reasoning .state.text=${'Checking the route.'} .state.streaming=${true}></ui-ai-reasoning>
```

```js
  import { UIAiReasoning } from './index.js';
  const host = new UIAiReasoning({ text: 'Checking the route.', streaming: true });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `''` | Reasoning body. Escaped plain text. An empty body cannot stay open. |
| `label` | string | `''` | Host title. It is the brain's tooltip and name, and while streaming it shows after the hairline. Empty lets the working line rotate there, and the settled title falls back to Reasoning. |
| `expanded` | boolean | `false` | Open state. A true value against the display’s automatic policy is kept. A reader toggle is kept across later streaming writes. |
| `streaming` | boolean | `false` | While true the brain pulses and the working line shimmers after the hairline; the line folds away sideways when the stream ends. collapsedPreview and fixedScrolling open until the stream ends, unless the reader toggled. |
| `display` | string | `'collapsedPreview'` | collapsed stays shut. collapsedPreview opens while streaming. fixedScrolling is the same open policy with a 12.5rem body scroller whose title stays Thinking. Any other word, including empty, opens while streaming and does not pin the body. The attribute is data-display.<br>Values: `'collapsed'`, `'collapsedPreview'`, `'fixedScrolling'` |
| `category` | string | `'thinking'` | Working pool. thinking, terminal, or tool. Any other word, including empty, uses the thinking pool.<br>Values: `'thinking'`, `'terminal'`, `'tool'` |
| `phrases` | Array<string> | `[]` | Extra working lines. phraseMode replace uses only these and drops the nine. |
| `phraseMode` | string | `'append'` | append adds phrases to the category pool. replace uses phrases alone when the list is non-empty, and drops the nine. Any other word, including empty, appends.<br>Values: `'append'`, `'replace'` |
| `phrase` | string | `''` | The working line the timer writes from the category pool while streaming. A page does not bind it. |
| `durationMs` | number | `0` | When display is collapsed, streaming is false, and the body is non-empty, the title becomes "{title} - {n}s" with n = ceil(durationMs / 1000). |

## Events

| Name | Data |
| --- | --- |
| `ai-reasoning:toggle` | `open: boolean` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `syncDisplay(value)` | `void` | Set how the block opens. Call it when the host chooses the display. An empty value does nothing.<br>`value` string — collapsed stays shut. collapsedPreview opens while streaming. fixedScrolling opens the same way and pins the body. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ai-reasoning-rule-color` | `var(--surface-border, var(--dark-divider))` | The hairline between the brain and the thought. |
| `--ai-reasoning-reveal-shift` | `-0.75rem` | How far toward the start edge an opening thought begins before it settles. 0 only fades it in. |

## Notes

The body is escaped plain text. The nine working lines are Bribing the hamster, Reticulating splines, Untangling the spaghetti, Communing with the codebase, Letting it cook, Thanking all the fish, Stabilizing the wormhole, Baking the ideas, and Consulting the oracle. They are drawn about 1 in 50 while the category pool rotates. fixedScrolling pins the body with StickToBottom. ui-ai-message does not bind expanded, so this component owns the open policy.

</i0-component-readme>
