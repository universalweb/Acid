<i0-component-readme name="ai-record-card" tag="ui-ai-record-card" version="1.5.7">

# ai-record-card — `ui-ai-record-card`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-record-card` |
| **Class** | `AiRecordCard` |
| **Kind** | Base class: extend it. The tag is never registered. |
| **Version** | 1.5.7 |
| **Author** | Universal Web |
| **Date** | 2026-12-04 |

The base for record cards that open in place: ui-ai-memory and ui-ai-worker build on it. It is a ui-expandable-card, so the overlay, the surface, its head (the window's own bar, with the close) and the scrolling body are that card's. It adds the face a record draws (a button inside #card beside the record's own action icons), the disabled flag, and tags as chips. The module also exports pushDetail, recordChipRow, recordChipKey and syncRecordFrame, and its sheet styles record text and the frame; ui-ai-task, which opens as an accordion or a modal instead, reads those. Not a custom element: each record registers its own tag.

## Installation / Usage

### Subclass

```html
<ui-ai-memory .state.id=${this.state.id} .state.heading=${this.state.heading}></ui-ai-memory>
```

```js
// AiRecordCard is not a tag. ui-ai-memory extends it and registers its own element.
static state = {
  id: 'p2xq7vbm',
  heading: 'Ship the row',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The record id, carried by the subclass events. |
| `heading` | string | `''` | From ui-expandable-card: the record title on the face and the surface head. A record's title arrives here, because title is an HTMLElement property. |
| `body` | string | `''` | The record body, shown in the surface with its own line breaks (the ai-record-text class). |
| `tags` | string[] | `[]` | Shown as small ui-chip rows through chipRow and chipKey. |
| `disabled` | boolean | `false` | The face does not open the card, and faceDisabled tells the subclass to disable its action icons. |
| `frame` | boolean | `true` | False: the card draws no frame of its own (the .ai-record-frame fill, border and corners), for a host that frames it, such as a Metro tile. The host carries data-frameless, which the shared sheet reads. |

## Lazy surface

A record card keeps its detail out of the DOM while it is closed: lazySurface() returns true (ui-morph-surface, Lazy surface). A record renders everything inside .expandable-card-surface from surfaceContent(): an empty string unless state.surfaceBuilt, otherwise one this.htmlElement root, div.morph-surface-built. That root has no box (display: contents in the morph-surface sheet), so the head and the scroll area are still the flex items of the surface. A caller or a test that reads the detail opens the card first: await card.runOpen(). The surface reports no open state: emitOpenState() is empty, because ai-memory:open and ai-worker:open are the open-record press, not the card opening.

## Template contract

A subclass renders #card (the card frame) holding the face button, which is #trigger and calls handleFaceClick, with aria-expanded from expandedFlag. Beside the face go the record's own action icons. The surface uses the expandable-card classes: expandable-card-overlay on #overlay, expandable-card-surface on #surface, and expandable-card-body inside a ui-scroll-area of class expandable-card-scroll that takes .state=${this.state.scrollState}. The head is the card's ${this.surfaceHead} spot, first in the surface: ui-window-title-bar with the heading, maximize and close, glass while glassHeader is on. A record names it through headHeading() and fills it through headCell() (the bar's start cell, such as a status cell), headStart() and headEnd(), each returning '' or one this.htmlElement root that carries its slot. A caret is the row's last item, after the action icons and outside the face button: an element of class ai-record-caret holds the glyph and binds its click to handleFaceClick, and the face takes ai-record-face. A glyph of class expandable-card-card-chevron also turns while the card is open. The morph starts from #card, not the face button.

## Shared pieces

The sheet has .ai-record-frame, the card frame (the popup fill, a hairline border, the large radius, and a cyan border on hover and focus-within; each record keeps its own padding), and .ai-record-text, record text that keeps its line breaks. A section title in the expanded surface is the house eyebrow, a ui-text overline in the accent tone (class ai-record-label), so it stands apart from the muted detail-list labels under it. The module exports pushDetail(rows, label, value, mono, copy), which adds one ui-detail-list row only when the value has text; copy true gives the value a copy button. ui-ai-memory and ui-ai-worker use all of them. The sheet also has the caret pair: .ai-record-caret is a box the size of a small icon button (--button-hit, else 1.75rem) with its glyph centred and a pointer, so it is as easy to hit as the icons beside it, and a disabled .ai-record-face dims itself and the caret after it. ui-ai-memory and ui-ai-task use the pair.

## Related

- `ui-expandable-card`
- `ui-ai-memory`
- `ui-ai-task`
- `ui-ai-worker`
- `ui-chip`

</i0-component-readme>
