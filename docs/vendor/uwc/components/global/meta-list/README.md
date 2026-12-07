<i0-component-readme name="meta-list" tag="ui-meta-list" version="1.1.2">

# meta-list — `ui-meta-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-meta-list` |
| **Class** | `UIMetaList` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Inline labelled meta row. Separator is presence-selected: separatorHtml (trusted markup) wins over separatorIcon (sprite name) wins over separator (any character). Empty string = no separator.

## Installation / Usage

### Basic

```html
  <ui-meta-list .state.items=${[
    { id: 'os', label: 'macOS' },
    { id: 'cpu', label: '10 cores' },
  ]}></ui-meta-list>
```

```js
  import { UIMetaList } from './index.js';
  const host = new UIMetaList({
    items: [
      { id: 'os', label: 'macOS' },
      { id: 'cpu', label: '10 cores' },
    ],
    separatorIcon: 'chevron-right',
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Meta entries of { id?, label, time? }. time is the instant: epoch milliseconds, a Date, or a date string. A row with time shows its label, then how long ago, kept current, with the exact time as its tooltip. Each timed row has its own. A row without time shows its label.<br>`id?` string — The row key.<br>`label` string — The words.<br>`time?` number\|string\|Date — The instant. A row with time shows how long ago. |
| `separator` | string | `'·'` | Any character or string painted between items. '' = no character separator. Ignored when separatorIcon or separatorHtml is set. |
| `separatorIcon` | string | `''` | Lucide sprite name. Non-empty wins over separator. Empty skips icon mode (never emits an unnamed ui-icon). |
| `separatorHtml` | string | `''` | Trusted markup (innerHTML via ^html). Non-empty wins over separatorIcon and separator. NEVER pass user input — the string is not escaped. UWC .state sigils in the string are inert; slotted content on the mounted tag is the way to feed visible text. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--meta-list-separator-size` | `1ch for a character, the icon size for an icon, 1em for markup` | The separator's box. The gap between two items is this box with --space-3 on each side, so a wider separator (a word, two characters) sets it to keep that room. |

## Time

item.time is the instant for that row: epoch milliseconds, a Date, or a date string. A row with time shows its label, then how long ago, kept current, with the exact time as its tooltip. Each timed row has its own. A row without time shows its label.

## Wrapping

A separator belongs to the gap before its item, never to a line start. It sits in the column gap, out of the item's flow, and the list clips its own start edge, so an item that wraps starts its line with its label (the right edge under dir="rtl"). Every separator is aria-hidden: the list's items already read as separate.

## Separator precedence

There is no mode enum. Presence selects the path: separatorHtml (non-empty) → html, else separatorIcon (non-empty) → icon, else separator (non-empty) → char, else none. data-separator on the list reflects the resolved mode (html | icon | char | none). The first row always hides its separator; the row function MUST use the itemIndex argument, never items.indexOf(item).

## Trusted markup

separatorHtml is inserted with the ^html sigil inside the single light-row root. Do not nest a ComponentHTMLTemplate object in the row — that renders as JSON text. The key is an XSS surface: only developer-authored markup, never user input.

</i0-component-readme>
