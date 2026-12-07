<i0-component-readme name="list-item" tag="ui-list-item" version="1.2.0">

# list-item — `ui-list-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-list-item` |
| **Class** | `UIListItem` |
| **Version** | 1.2.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

Display row for ui-list. Marks via shared empty/positive/negative/partial vocabulary, each painted in what it means: positive success, negative danger, partial warning; empty keeps the row colour. markTone colours the glyph itself, for a custom icon. Slot for authored label; label state for items[].

## Installation / Usage

### Basic

```html
  <ui-list-item checked>Ship the glyph</ui-list-item>
  <ui-list-item mark=${'negative'}>Rejected</ui-list-item>
```

```js
  import { UIListItem } from './index.js';
  const host = new UIListItem({
    label: 'Appended',
    mark: 'positive',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | boolean | `false` | Presence. The attribute and the state key are the same value. With no mark, true paints positive. |
| `mark` | string | `''` | empty, positive, negative or partial. An empty string is empty. mixed and indeterminate are partial; no and reject are negative; yes, on and true are positive. Any other word is empty. The attribute and the state key are the same value. mark wins over checked.<br>Values: `'empty'`, `'positive'`, `'negative'`, `'partial'` |
| `label` | string | `''` | Fallback label for the items[] path. Authored content uses the default slot. |
| `icon` | string | `''` | Optional Lucide name overriding the default mark glyph. |
| `tone` | string | `'default'` | default, success, danger or warning. Empty is default. Any other word keeps the inherited colour.<br>Values: `'default'`, `'success'`, `'danger'`, `'warning'` |
| `markTone` | string | `''` | The glyph's own tone. Empty uses the mark's meaning, so a bare icon keeps the row colour. Any other word is passed to the icon. The words never change.<br>Values: `'default'`, `'muted'`, `'subtle'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | Authored label. Nested ui-list goes here, not as a sibling of the row. |
| `mark` | Custom mark glyph. Hides the default ui-icon when filled. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--list-item-mark-size` | `1.2em` | Mark glyph size. At 1.2em the glyph's ink matches the text's cap height. |

## Marks

Display only. Default glyphs come from core/marks (empty→square, positive→check, negative→x, partial→minus). The mark is aria-hidden. It is one line box tall with the glyph centred, so it sits on the first line of a wrapped label. Nested `<ui-list>` is slotted inside the row body. Nested indent is inherited custom properties on this row host (`--list-nested-margin-block-start`, `--list-nested-indent`). The nested list consumes them on its inner `.list` — same flattened-tree channel as empty-mark visibility. A top-level list has no ui-list-item ancestor and falls back to 0.

## Mark precedence

`resolvedMark()` reads state only: state.mark, then state.checked (true paints positive), then empty. mark and checked are linked, so the attribute and the state key are the same value. Setting state.checked to false removes the checked attribute.

</i0-component-readme>
