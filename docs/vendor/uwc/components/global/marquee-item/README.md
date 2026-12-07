<i0-component-readme name="marquee-item" tag="ui-marquee-item" version="1.0.3">

# marquee-item — `ui-marquee-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-marquee-item` |
| **Class** | `UIMarqueeItem` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One item of a marquee strip: a logo, a glyph, a label, words, a figure and its change, or a link. Each part is in the DOM only when its field is set, and a number shows as written. A change is drawn by ui-metric-delta in its text form, and a time by ui-time-ago in its short form. A clone is aria-hidden and its link's tabindex is -1, and it is inert only when it holds component content. The marquee writes item, id, clone and component.

## Installation / Usage

### Fields

```html
<ui-marquee-item .state.item=${{ label: 'NVDA', value: '138.92', delta: 3.81 }}></ui-marquee-item>
<ui-marquee-item .state.item=${{ label: 'Latency', value: '84 ms', delta: -12, invert: true }}></ui-marquee-item>
<ui-marquee-item .state.item=${{ badge: 'Live', tone: 'danger', text: 'Release 4.2 ships today', time: Date.now(), href: '/news' }}></ui-marquee-item>
```

```js
// The marquee writes item, id, clone and component on each of its rows.
// A row shows only the parts whose fields are set:
// src + alt (a picture), icon, label, badge + tone, text,
// value, delta + suffix + invert, time, and href (a link).
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | object | `{}` | The row. src and alt are a picture, icon a glyph, label a name, badge and tone a flag, text the words, value a figure (a number shows as written), delta, suffix and invert its change, time a moment, and href a link. Each part shows only when its field is set.<br>`src?` string — A picture address.<br>`alt?` string — The picture text.<br>`icon?` string — A glyph.<br>`label?` string — A name.<br>`badge?` string — A flag.<br>`tone?` string — The flag tone. Unset is neutral.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`<br>`text?` string — The words.<br>`value?` string\|number — A figure. A number is shown as written.<br>`delta?` number — A signed change. Empty, or not a number, draws none.<br>`suffix?` string — Words after the change.<br>`invert?` boolean — The change reads the other way.<br>`time?` string\|number — A moment.<br>`href?` string — A link. |
| `id` | string | `''` | The item's id. The marquee keys every copy of the row by it. |
| `clone` | boolean | `false` | A copy that only fills the loop. It is aria-hidden, its link's tabindex is -1, and it is inert only when it holds component content. |
| `component` | Function | `null` | An app's element class, drawn in place of the face with the item as its state. The marquee writes it from itemComponent. |
| `contentRows` | array | `[]` | The app content drawn in place of the face. The item writes it from component and the row. |

## Related

- `ui-marquee`

</i0-component-readme>
