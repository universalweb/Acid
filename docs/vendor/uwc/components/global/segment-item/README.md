<i0-component-readme name="segment-item" tag="ui-segment-item" version="1.2.5">

# segment-item — `ui-segment-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-segment-item` |
| **Class** | `UISegmentItem` |
| **Version** | 1.2.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

ui-segment-item — one cell of a ui-segment-strip. One grid with named areas holds the icon, the label and value, and the description, and a layout only swaps those areas. The strip writes layout, iconFrame, align, selectable and selected through row state. The tag is rarely written by hand.

## Installation / Usage

### One cell

```html
  <ui-segment-item .state.icon=${'activity'} .state.label=${'TPS'} .state.value=${'9,410'}
    .state.hint=${'peak'} .state.description=${'24h high watermark.'}></ui-segment-item>
```

```js
  import { UISegmentItem } from './index.js';
  const cell = new UISegmentItem({ label: 'Uptime', value: '99.98%', tone: 'success' });
  document.body.append(cell);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The cell's id, carried by segment-item:select. |
| `label` | string | `''` | The uppercase label. |
| `value` | string | `''` | The figure, in tabular mono and the tone colour, on one line. A value wider than its cell is cut with an ellipsis, and only then does its tooltip say all of it. Empty leaves it out. |
| `description` | string | `''` | A muted line of detail. Empty leaves it out. |
| `hint` | string | `''` | A small note across from the label. Empty leaves it out. |
| `icon` | string | `''` | A ui-icon name for the tile. Empty leaves the tile out. |
| `tone` | string | `'accent'` | The tone of the icon tile and the value. Empty is accent. Any other word is kept as the tone token.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'` |
| `href` | string | `''` | When set, the list item contains a link to this URL. A link emits no select event. |
| `interactive` | boolean | `false` | When set and href is empty, the list item contains a button with the hover wash. The strip sets it on its rows, and a selectable strip sets it too. |
| `layout` | string | `'inline'` | inline keeps the words beside the icon. split puts the icon, the label and the value on one row and the description across the whole cell under them. stacked puts the icon above the words. Any other word is drawn as inline. The strip writes it.<br>Values: `'inline'`, `'split'`, `'stacked'` |
| `iconFrame` | string | `'tile'` | tile is the matte tile. circle is round, with no rim. none is the glyph alone, at 0.6 of the tile, with a tighter gap. Any other word is drawn as the tile. The strip writes it.<br>Values: `'tile'`, `'circle'`, `'none'` |
| `align` | string | `'start'` | start or center. center centres a stacked cell. Any other word stays at the start. The strip writes it.<br>Values: `'start'`, `'center'` |
| `selectable` | boolean | `false` | A selectable cell is a toggle: aria-pressed is its selected flag. Any other cell says nothing about pressed. The strip writes it. |
| `selected` | boolean | `false` | Whether this cell is the pick. The strip sets it for the item id that matches selectedId, and never when selectedId is empty. A selected cell paints no hover wash. |
| `disabled` | boolean | `false` | Blocks the cell's button. The strip writes it while the strip or a parent fieldset is disabled. |
| `muted` | boolean | `false` | The strip's keep-test: a muted item is left out of the strip. |

## Events

| Name | Data |
| --- | --- |
| `segment-item:select` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--segment-label-color` | `var(--text-main)` | The colour of the label. The strip's rule variant sets the accent. |
| `--segment-padding` | `var(--space-6) var(--space-5)` | The padding of the cell. The strip's size sets it. |
| `--segment-item-radius` | `var(--radius-lg)` | The radius of the cell and its hover wash. |

## Grid

One grid holds every layout. The icon, the main column (the label and the value) and the description sit in named areas, and a layout only swaps the areas. inline puts the description under the label and value, beside the icon, and the icon spans both rows. split is the icon, the label and the value on one row, and the description across the whole cell under them. stacked is the icon, then the words, then the description. With no icon, a cell that is not stacked gives the words the whole cell. align center centres a stacked cell.

## Pick

The strip writes layout, iconFrame, align, selectable and selected through row state. iconFrame tile is the matte tile, circle is round with no rim, and none is the glyph alone at 0.6 of the tile with a tighter gap. A selectable cell is a toggle: aria-pressed is true or false, and any other cell carries no aria-pressed. A selected cell paints no hover wash, because the strip's glide pill sits under it.

## A long value

The value never wraps and never leaves its cell. When it is wider than the cell it is cut at the cell's edge with an ellipsis. While it is cut, the value carries the whole value as its tooltip, shown as written, so the cut text can still be read. A value that fits has no tooltip, since it would only repeat what shows. Prefer a short figure: a date reads better without its year than cut in half.

## Behaviour

The cell is a list item. A cell with `href` contains a link. An interactive cell with no href contains a button, and pressing that button emits segment-item:select with { id, value, label }. A cell that is neither stays a plain list item. The static cell, the link and the button share one face: letter-spacing, line-height, text-transform and word-spacing are inherited, so the button keeps the cell's type. The host reflects data-interactive for the hover language. The divider after a cell is drawn by the cell from the strip's --segment-divider properties, so the strip can turn it when it stacks.

## Related

- `ui-segment-strip`

</i0-component-readme>
