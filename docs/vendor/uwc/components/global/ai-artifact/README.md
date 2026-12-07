<i0-component-readme name="ai-artifact" tag="ui-ai-artifact" version="2.0.4">

# ai-artifact — `ui-ai-artifact`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-artifact` |
| **Class** | `UIAiArtifact` |
| **Version** | 2.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A side panel that holds one generated artifact. document, the default, and preview show the slot; code shows the text in a highlighted code block.

## Installation / Usage

### Basic

```html
  <ui-ai-artifact .state.heading=${'Route'} .state.variant=${'code'} .state.language=${'js'} .state.text=${'router.get(path, handler);'}>
  </ui-ai-artifact>
```

```js
  import { UIAiArtifact } from './index.js';
  const host = new UIAiArtifact({ heading: 'Route', variant: 'code', language: 'js', text: 'router.get(path, handler);' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | Panel heading. |
| `variant` | string | `'document'` | document and preview show the slot. code renders one ui-code-block in the slot's place, with the text, the language and the filename, and highlight on. It hides the slot and the head's Copy. The code block's own Copy emits ai-artifact:copy. Empty and any other word are document. Reflected on the host as data-variant.<br>Values: `'code'`, `'document'`, `'preview'` |
| `language` | string | `''` | The code variant's glyph and highlighting. |
| `text` | string | `''` | The artifact text. Download saves it as given. In the code variant, Copy copies the code block's dedented text. |
| `filename` | string | `''` | Download filename. Empty falls back to artifact. The code variant also shows it on the code block's bar. |
| `items` | array | `[]` | An optional remote ui-tabs over the body. Empty hides the strip. The parent owns what each tab shows, for example the variant.<br>`id` string — The option's id. The strip stores it as the selection, and the panel slot uses that name.<br>`label` string — The words on the tab. An icon-only tab keeps them as its accessible name.<br>`icon?` string — Glyph name. With a label the tab shows both.<br>`badge?` number\|boolean\|string — A count above zero, true for a dot, or a word. 0, false and empty show none.<br>`badgeTone?` string — The badge tone. Empty is accent.<br>`badgeLabel?` string — What the tab's name says for the badge. Empty says the badge's own words. |
| `activeIndex` | string | `''` | Active tab id when items are set. A tab press writes it. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Artifact body. |

## Events

| Name | Data |
| --- | --- |
| `ai-artifact:copy` | `text: string` |
| `ai-artifact:download` | `filename: string` |
| `ai-artifact:close` |  |

## Related

- `ui-code-block`
- `ui-tabs`

</i0-component-readme>
