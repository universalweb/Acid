<i0-component-readme name="expandable-card" tag="ui-expandable-card" version="1.7.4">

# expandable-card — `ui-expandable-card`

| Field | Value |
| --- | --- |
| **Tag** | `ui-expandable-card` |
| **Class** | `UIExpandableCard` |
| **Version** | 1.7.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-18 |

ui-expandable-card — A card that opens in place: the expanded view grows out of the card itself and shrinks back into it on close. The collapsed card is the trigger, and the expanded surface morphs out of the card's own rect (not a separate anchor), covering it. The card never moves, so there's no layout shift. The head is the window's own bar (ui-window-title-bar): glass by default, floating over the content, which scrolls in a ui-scroll-area under it; glassHeader false keeps it above the content, clear. maximizable shows the bar's maximize, just inside its close, which lays the open surface over the viewport and back. movable lets the user move the open surface by its head and resizable resize it from its edges and corners, by pointer or keys; a close puts it back over the card.

## Installation / Usage

### Basic

```html
<ui-expandable-card .state.heading=${'Validator node'} .state.summary=${'3 peers · 12ms'}>
  <p>Uptime 99.98%.</p>
</ui-expandable-card>
```

## Examples

### Maximize

```html
<ui-expandable-card
  .state.heading=${'Validator node'}
  .state.summary=${'3 peers · 12ms'}
  .state.maximizable=${true}
  @expandable-card:maximize=${this.handleMaximize}>
  <p>Uptime 99.98%.</p>
</ui-expandable-card>
```

```js
// expandable-card:maximize detail.data is maximized.
static state = {
  wide: false,
};
handleMaximize(domEvent) {
  this.state.wide = domEvent.detail.data.maximized;
}
```

### Window

```html
<ui-expandable-card
  .state.heading=${'Validator node'}
  .state.summary=${'3 peers · 12ms'}
  .state.movable=${true}
  .state.resizable=${true}>
  <p>Uptime 99.98%.</p>
</ui-expandable-card>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The card title, and the dialog name. Empty leaves the dialog unnamed. |
| `summary` | string | `''` | The line under the title on the collapsed card. |
| `open` | boolean | `false` | The card writes it when the surface opens or closes. The trigger calls runOpen(). Writing it does not open the card. |
| `aria` | object | `{}` | Screen-reader attributes. The dialog name is the painted heading. An empty heading leaves it unnamed. aria.label overrides it. The head's close is the bar's ui-close-button, named Close. |
| `scrollFade` | object | `{ fade: 'both', adaptiveFade: true }` | The ui-scroll-area state for the content. A write to a key (scrollFade.fade = 'end') reaches the scroll area. The default fades the edges adaptively: no fade at an edge you sit on, fading in as you scroll away. Under the glass head the top edge never fades, because the glass is that edge: both fades only the end and start fades nothing. The surface bounds the height, so maxHeight is empty. |
| `glassHeader` | boolean | `true` | The head is the bar in glass (style glass: the header glass fill, no drop) and floats over the content. The content starts one head below the top, so nothing is under the glass at first; scrolled, it passes under the glass. The scroll area keeps a focused row clear of the head. The host carries data-glass-header. false keeps the head above the content as a clear bar, and the content starts as close under it as under the glass one: the scroll area's top edge fades, and keeps no padding of its own there. |
| `maximizable` | boolean | `false` | Shows the head's maximize (the bar's showMaximize), just inside its close, which stays last. |
| `maximized` | boolean | `false` | Two-way. True lays the open surface over the viewport (host data-maximized). The head's maximize writes it and emits expandable-card:maximize; a caller's write does not emit. Written while the card is closed, only the attribute moves and the next open grows straight into the maximized box. The card sets it back to false when a close has landed, so each open starts from the card, and that reset emits expandable-card:maximize with maximized false. |
| `movable` | boolean | `false` | The user drags the open surface by its head, and moves it with the arrow keys from the head's Move window handle: 16px a press, 64px with Shift. A maximized surface does not move. |
| `resizable` | boolean | `false` | The user drags any edge or corner of the open surface to resize it, and resizes it with the arrow keys from its bottom-right grip. A maximized surface does not resize. |
| `frameLeft` | number \| null | `null` | Where the user put the open surface across, in px from the viewport's left edge. A move or a resize writes it, and a caller may too. null keeps the surface over the card. Every landed close resets it to null. |
| `frameTop` | number \| null | `null` | Where the user put the open surface down, in px from the viewport's top edge. Written with frameLeft, and reset with it. |
| `frameWidth` | number \| null | `null` | The width the user gave the open surface, in px. A resize writes frameWidth and frameHeight together, and a move writes neither. null is the width the surface takes over the card. Every landed close resets it to null. |
| `frameHeight` | number \| null | `null` | The height the user gave the open surface, in px, written with frameWidth. null is the height of its content up to the height cap. |
| `scrollState` | object | `{}` | Written from scrollFade and glassHeader for the scroll area. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The expanded detail, inside the scroll area. |

## Events

| Name | Data |
| --- | --- |
| `expandable-card:open` | `open: boolean` |
| `expandable-card:close` | `open: boolean` |
| `expandable-card:maximize` | `maximized: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--expandable-card-head-size` | `calc(var(--control-size-sm) + 2 * var(--space-3))` | The head's height: a compact control with room above and below it. Under a glass head the content starts this far down. Set on .expandable-card-surface. |
| `--expandable-card-maximized-inset` | `var(--space-5)` | Gap between a maximized surface and the viewport edges. |

## Lazy subclasses

A plain ui-expandable-card is not lazy: its content is its light DOM children, which exist whether or not the card is open. A subclass that builds its own surface content may make it lazy (ui-morph-surface, Lazy surface); ai-record-card does. .morph-surface-built is the root such a subclass wraps that content in. It is display: contents (the morph-surface sheet), so the head and the scroll area lay out as the direct children of the surface.

## Head

The head is ui-window-title-bar: the heading, maximize while maximizable is on, and close, always last. It wears the morph face from the morph-surface sheet (class morph-surface-head: the mono face on the small text, sentence case, the popup's hairline, a corner concentric inside the surface's border) at --expandable-card-head-size, and its glass is the header glass with no drop. Its close (window-title-bar:close) closes the card, and the bar's events stay inside it.

## Notes

Inherits morph/dismiss from MorphSurface; overrides positioning to open the expanded surface over the card and carry its width as the expanded floor. ai-record-card subclasses it for ui-ai-memory and ui-ai-worker: their templates reuse the overlay, surface, scroll and body classes and the head spot, and an expanded trigger turns an expandable-card-card-chevron inside it or in an element after it. ${this.surfaceHead} renders the head; a subclass names it through headHeading() and fills it through headCell() (the bar's start cell), headStart() and headEnd(), each returning '' or one this.htmlElement root that carries its slot (cell, start or end). A subclass template that wraps its body in ui-scroll-area class expandable-card-scroll scrolls there; a bare expandable-card-body still scrolls itself. A subclass binds .state=${this.state.scrollState} on its scroll area, so glassHeader reaches the head and the scroll area alike.

## Placement

The surface opens at the card's top-left and stays inside the viewport: on any edge it would cross, it shifts back inside an 8px margin, so a card near the bottom opens upward and one near the right edge opens leftward. A card scrolled partly out of view opens over the visible area. The surface is at least 24rem wide, never narrower than the card, and never wider than the viewport less a --space-3 margin on each side. The shift is MorphSurface.placeOverCard through computeInPlace (core/dom/anchor.js).

## Escape

An open card registers on the layer stack through its OverlayController, the one layer and focus controller (MorphSurface). layerOpen is false from the start of runClose, so a key during the leave reaches the layer beneath, and the close button leaves no layer behind. A maximized card closes on Escape as well; it does not restore first.

## Maximize

maximizable shows the head's maximize (the bar's showMaximize), just inside its close, which stays the head's last control; its glyph turns from maximize into minimize as the card writes maximized back to the bar. A press writes maximized and emits <prefix>:maximize { maximized }, and the bar's window-title-bar:maximize stops at the card. The prefix is eventPrefix(): expandable-card here, ai-worker and ai-memory on those subclasses, whose heads are the same spot. Maximized, the surface fills the viewport inside --expandable-card-maximized-inset; the anchor offsets, the card's width floor and the height cap stand down. While the card is open the core box morph (morphBetweenBoxes) moves the surface between the two boxes, as ui-panel's and ui-modal's maximize do, on the same handle open and close use, and a toggle mid-morph turns it around where it is. A close from the maximized box shrinks from that box into the card, and maximized resets once the close has landed, emitting expandable-card:maximize with maximized false. A close that was never maximized emits no maximize.

## Window

movable and resizable make the open surface a window the user arranges, on the core window frame (core/gestures/windowFrame.js) that ui-modal moves and resizes on. One pointer drag on the surface serves both: a press on the head moves it, a press on one of the eight grips (four edges, four corners) resizes it, and a press on a head control stays the control's. The grips are the shared fragment core/partials/windowGrips.js, drawn by its sheet window-grips.css, which reads --window-grip-edge and --window-grip-corner.

A move keeps the head inside the viewport top to bottom and at least 48px of it across. A resize moves only the edges its grip names, keeps at least 18rem by 10rem, and stops a dragged edge 16px inside the viewport. The place is frameLeft and frameTop and the size frameWidth and frameHeight, px in the overlay, which is the viewport. While they are set the sheet prefers them to the card's own place, and a sized surface drops the card's width floor and the height cap. A viewport change brings a placed surface back on screen through the frame instead of putting it over the card again.

While a drag runs the host carries data-dragging (move, or the grip's name), the drag's cursor holds, and an open's morph still in flight is cut to its end. Escape during a drag puts the surface back where the drag began, and the card stays open. Maximized, the surface neither moves nor resizes, and a restore comes back to the place and size the user gave it. A landed close resets all four, so each open grows out of the card again. ui-ai-worker turns both on; ui-ai-memory leaves them off.

## Related

- `ui-window-title-bar`
- `ui-modal`

</i0-component-readme>
