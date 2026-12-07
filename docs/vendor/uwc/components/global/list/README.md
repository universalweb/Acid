<i0-component-readme name="list" tag="ui-list" version="1.2.0">

# list — `ui-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-list` |
| **Class** | `UIList` |
| **Version** | 1.2.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

Static display list. Authored rows slot first; items[] rows append. Variants: check, bullet, ordered, plain.

## Installation / Usage

### Authored checklist

```html
  <ui-list variant=${'check'}>
    <ui-list-item checked>Ship the glyph</ui-list-item>
    <ui-list-item mark=${'negative'}>Rejected</ui-list-item>
    <ui-list-item mark=${'partial'}>In review</ui-list-item>
    <ui-list-item>Empty</ui-list-item>
  </ui-list>
```

```js
  import { UIList } from './index.js';
  const host = new UIList({
    items: [{ label: 'Appended', mark: 'positive' }],
  });
  host.setAttribute('variant', 'check');
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'bullet'` | check, bullet, ordered or plain. The attribute and the state key are the same value. Any other word is bullet.<br>Values: `'check'`, `'bullet'`, `'ordered'`, `'plain'` |
| `items` | array | `[]` | Rows of { label, icon?, tone?, markTone?, mark?, checked? }. Appended AFTER slotted authored rows.<br>`label` string — The row words.<br>`icon?` string — A glyph in place of the mark.<br>`tone?` string — The row tone. Empty is default.<br>`markTone?` string — The tone of the glyph. Empty uses what the mark means.<br>`mark?` string — empty, positive, negative, or partial.<br>`checked?` boolean — The check mark. |
| `size` | string | `'md'` | sm, md and lg. Empty is md. Any other word leaves the type at the host's own size.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'default'` | default, success, danger or warning. Empty is default. Any other word keeps the inherited colour.<br>Values: `'default'`, `'success'`, `'danger'`, `'warning'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | Authored ui-list-item rows. Always painted before items[] rows. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--list-row-gap` | `0.5em` | Room between rows, in the row's own type: size sm sets 0.35em, md 0.5em and lg 0.6em. Set it on the host for a denser or airier list. |

## Slot then items

The shadow list is `<slot></slot>${this.list('items', UIListItem)}`. Author-written rows are always-on defaults; `items[]` appends after them. This is a DISPLAY list — no events, marks are aria-hidden, role=list / role=listitem. Do not fake checkbox roles.

## Variant channel

Empty-mark visibility is one inherited custom property on the ui-list host: `--list-mark-empty-display` is `none` by default and `inline-flex` when `data-variant=check`. Custom properties inherit through the flattened tree, so slotted rows and list() rows see the same value in every browser — Firefox never implemented `:host-context()`. Rows do not inject variant and do not set data-variant on themselves.

## Nested indent

A wrapping ui-list-item sets `--list-nested-margin-block-start` and `--list-nested-indent`. This list consumes them on inner `.list` (own shadow tree — no cross-tree cascade fight). Top-level lists fall back to 0. Bullet/ordered compose that indent on top of the 1.25em marker inset via calc(); check/plain use the nested indent alone.

</i0-component-readme>
