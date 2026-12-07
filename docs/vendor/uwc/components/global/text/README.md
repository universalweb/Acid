<i0-component-readme name="text" tag="ui-text" version="1.3.0">

# text — `ui-text`

| Field | Value |
| --- | --- |
| **Tag** | `ui-text` |
| **Class** | `UIText` |
| **Version** | 1.3.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

Typographic text primitive. variant, tone, align, weight, truncate, element, leadicon and endicon are each one value, set as the attribute or the state key. leadicon and endicon draw a glyph before and after the words. Content is the slot or the XSS-safe state.text. element q renders an inline quotation.

## Installation / Usage

### Basic

```html
  <ui-text variant="h3" tone="accent">Heading</ui-text>
  <ui-text .state.variant=${'h3'} .state.tone=${'accent'} .state.text=${'Heading'}></ui-text>
```

```js
  import { UIText } from './index.js';
  const host = new UIText();
  document.body.append(host);
```

## Examples

### Icons

```html
  <ui-text variant="h3" leadicon="sparkles">Heading</ui-text>
  <ui-text leadicon="check" endicon="arrow-right">Done</ui-text>
```

### Inline quotation

```html
  <p>The note says <ui-text element="q" .state.cite=${'/field-notes'}>the long way around is the short way home</ui-text>, and the route changed.</p>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'body'` | The attribute and the state key are the same value. Any other word leaves the line without a named size. display, h1 to h5 and overline cannot be selected by default (--title-user-select).<br>Values: `'display'`, `'h1'`, `'h2'`, `'h3'`, `'h4'`, `'h5'`, `'body'`, `'caption'`, `'overline'`, `'mono'` |
| `tone` | string | `'default'` | The attribute and the state key are the same value. Any other word leaves the line without a named tone.<br>Values: `'default'`, `'muted'`, `'subtle'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`, `'inverse'` |
| `align` | string | `'start'` | The attribute and the state key are the same value. Any other word lines up at the start.<br>Values: `'start'`, `'center'`, `'end'` |
| `weight` | string | `''` | The attribute and the state key are the same value. Empty keeps the variant's weight. Any other word keeps the variant's weight.<br>Values: `'regular'`, `'medium'`, `'semibold'`, `'bold'` |
| `truncate` | boolean | `false` | One line with an ellipsis. The attribute and the state key are the same value. |
| `element` | string | `''` | q renders a q element. Any other value keeps the span. The attribute and the state key are the same value. |
| `leadicon` | string | `''` | Glyph before the words. A ui-icon name. Empty draws none. The attribute and the state key are the same value. |
| `endicon` | string | `''` | Glyph after the words. A ui-icon name. Empty draws none. The attribute and the state key are the same value. |
| `cite` | string | `''` | State only. The source URL of a q, set as its cite attribute. |
| `text` | string | `''` | State only. Rendered as textContent, so untrusted strings stay inert. Formerly state.value. |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | Trusted, composed content; styled like state.text. |

## Selection

display, h1 to h5 and overline cannot be selected by default. They read --title-user-select, which falls back to none. Set --title-user-select: text on the host or an ancestor to turn selection back on for those variants. body, caption and mono stay selectable.

## Icons

leadicon draws a ui-icon before the words and endicon draws one after. Empty draws none. The glyph takes the text colour and the text's own size, except under overline: its capitals are short, so the glyph keeps the 1rem sm icon box. Each name is the attribute and the state key. A glyph toned apart from its words, or one that stays when the label is empty, keeps its own ui-icon.

## Attributes and state

variant, tone, align, weight, truncate, element, leadicon and endicon are linked. The attribute and the state key of the same name stay in step, and an absent attribute is the static default. <ui-text variant="h3" tone="accent"> and .state.variant=${'h3'} write that same value. Content is the slot or `.state.text` (set as text, never parsed).

## Keeping line breaks

Copy whose line breaks matter (a post, a bio) sets white-space on the host: ui-text { white-space: pre-line; }. The property inherits into the element, and the template holds nothing but that element, so only the words' own breaks show.

## Inline quotation

element q swaps the span for a q. A q is phrasing, so the host and the element both turn inline and a long quotation wraps inside its sentence, where the span is an inline block. The marks come from the browser and follow the page language; the sheet sets no quote characters. Left at the default variant, a q takes the size, weight and leading of its sentence. Any other variant, a tone or a weight still applies. align and truncate belong to a box, so they do not apply to a q. A block quotation is ui-quote.

</i0-component-readme>
