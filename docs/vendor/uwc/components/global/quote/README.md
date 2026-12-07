<i0-component-readme name="quote" tag="ui-quote" version="1.2.0">

# quote — `ui-quote`

| Field | Value |
| --- | --- |
| **Tag** | `ui-quote` |
| **Class** | `UIQuote` |
| **Version** | 1.2.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

ui-quote — an article quotation. variant is blockquote, pull, or epigraph. The body is the default slot or the XSS-safe state.text. attribution and source render in a cite under the body. ornament hangs one opening mark, and copy adds a copy button.

## Installation / Usage

### Blockquote

```html
  <ui-quote .state.text=${'The long way around is the short way home.'} .state.attribution=${'Field notes'}></ui-quote>
```

```js
  import { UIQuote } from './index.js';
  const host = new UIQuote({
    text: 'The long way around is the short way home.',
    attribution: 'Field notes',
  });
  document.body.append(host);
```

## Examples

### Pull quote with the mark

```html
  <ui-quote .state.variant=${'pull'} .state.ornament=${true} .state.text=${'Measure twice. Ship once.'}
    .state.attribution=${'Shop proverb'}></ui-quote>
```

### Source and copy

```html
  <ui-quote .state.text=${'The long way around is the short way home.'}
    .state.attribution=${'Field notes, chapter 4'} .state.source=${'/field-notes'} .state.copy=${true}></ui-quote>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'blockquote'` | The attribute and the state key are the same value. Any other word is the article quotation.<br>Values: `'blockquote'`, `'pull'`, `'epigraph'` |
| `tone` | string | `'default'` | The attribute and the state key are the same value. default and any other word are the plain quotation. Accent text uses --cyan with a --teal fallback.<br>Values: `'muted'`, `'accent'` |
| `text` | string | `''` | State only. Rendered as textContent, so an untrusted string stays inert. |
| `attribution` | string | `''` | Visible credit. Rendered as text inside cite. With source, it is the link text. |
| `source` | string | `''` | URL. Sets the blockquote cite attribute and the credit link href. A URL with an unsafe scheme is no link, and the attribution stays plain text. |
| `ornament` | boolean | `false` | State only. Hangs one decorative opening mark: in the start gutter, or above the body of a pull quote. It replaces the rule and the pull bar. |
| `copy` | boolean \| string | `false` | State only. true adds a copy button that takes state.text. A string adds one that takes that string, for a slotted body. |

## Slots

| Name | Description |
| --- | --- |
| `(default)` | Trusted composed body. A slotted paragraph stays inside the quotation, with one gap between paragraphs. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--quote-accent` | `var(--cyan, var(--teal))` | The colour of the rule, the pull bar and the mark. Set it on ui-quote or an ancestor. The muted and accent tones use the colour of the words. |

## Variants

blockquote is the article default: a reading-size body, a 65ch measure, and a rule on the start edge. pull is display type, stacked and centred on one axis, opened by a short bar. epigraph is a narrow italic measure set at the inline end with no rule, and its credit closes it on the same edge.

## Credit

The credit row renders when attribution, a safe source, or copy is set. The dash is drawn on the name, so a credit that holds only the copy button shows no dash. With a source the name is the link, and a source with no attribution prints the URL. A pull quote sets the name as a small uppercase line with no dash. Where a pointer can hover, the copy button waits at reduced strength and comes forward on hover or focus. On touch it stays at full strength.

## Ornament

The mark is ui-icon, hidden from the accessibility tree: the blockquote element is the quotation. It is one device with the rule, never both. The sheet sets no quote characters, so a q inside the body takes the marks of the page language.

## Notes

The mark and the copy button are not in the DOM until asked for. The slotted paragraph gap is important, because a page paragraph rule outranks a slotted rule. REJECTED: paired inline open and close marks on a block quotation; a font glyph for the mark; an avatar in the credit (a person byline is ui-credit).

## Related

- `ui-text`
- `ui-credit`
- `ui-copy-button`
- `ui-icon`

</i0-component-readme>
