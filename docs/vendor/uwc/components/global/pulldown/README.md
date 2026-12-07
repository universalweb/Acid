<i0-component-readme name="pulldown" tag="ui-pulldown" version="2.0.5">

# pulldown — `ui-pulldown`

| Field | Value |
| --- | --- |
| **Tag** | `ui-pulldown` |
| **Class** | `UIPullDown` |
| **Version** | 2.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A full-screen sheet that drops from the top edge and is pulled back up to close. It is ui-drawer's top-sheet preset: open is the overlay boolean, and Escape, a press on the frost and a drag up close it through pulldown:toggle, the page-wide message every pulldown answers.

## Installation / Usage

### Basic

```html
<button type="button" @click=${this.handleOpen}>Menu</button>
<ui-pulldown
  .state.open=${this.state.open}
  @pulldown:toggle=${this.handleToggle}>
  <nav>
    <a href="/">Home</a>
    <a href="/notes">Notes</a>
  </nav>
</ui-pulldown>
```

```js
// pulldown:toggle detail.data is open. Escape, the backdrop and a drag up all send open false.
static state = {
  open: false,
};
handleOpen() {
  this.state.open = true;
}
handleToggle(domEvent) {
  this.state.open = domEvent.detail.data.open;
}
```

## Examples

### From another component

```html
<button type="button" @click=${this.handleMenu}>Menu</button>
<ui-pulldown>
  <nav>
    <a href="/">Home</a>
    <a href="/notes">Notes</a>
  </nav>
</ui-pulldown>
```

```js
// pulldown:toggle is a page-wide message. Every mounted pulldown writes its own open from it.
handleMenu() {
  this.emit('pulldown:toggle', {
    open: true,
  });
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | boolean | `false` | Whether the sheet is down. A parent may write it. Escape, a press on the backdrop and a drag up close the sheet and emit pulldown:toggle with open false. |
| `handlePosition` | string | `'bottom'` | Where the grab handle sits: bottom, top, or none (hidden). The bottom handle gives the whole viewport height of travel. It sets the drawer's handle: bottom is inner, top is outer, none is none.<br>Values: `'bottom'`, `'top'`, `'none'` |
| `dragToClose` | boolean | `true` | Dragging the handle, or the frost, up closes the sheet. The slotted content never starts a drag. false turns the gesture off. |
| `sharedDrag` | boolean | `true` | The sheet's drag goes on the bus as pulldown:dragstart, pulldown:drag and pulldown:dragend, and a bar's drag on the same messages moves the sheet. false keeps the drag to itself. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The sheet's content. |

## Events

| Name | Data |
| --- | --- |
| `pulldown:toggle` | `open: boolean` |
| `pulldown:dragstart` | `open: boolean` |
| `pulldown:drag` | `progress: number, barTop: number, delta: number` |
| `pulldown:dragend` | `open: boolean` |
| `drawer:open` | `open: boolean` |
| `drawer:close` | `open: boolean` |
| `drawer:after-close` | `open: boolean` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open()` |  | Open the pulldown and emit drawer:open. It shows the sheet before it returns, so the caller can move focus inside. An open pulldown stays as it is. |
| `close(reason?)` |  | Close the pulldown and emit drawer:close. A closed pulldown stays as it is.<br>`reason?` string — Why it closes. escape is refused while dismissable is false, and the call then returns false. |
| `toggle()` |  | Close the pulldown when it is open, else open it. |
| `openFrom(element)` | `boolean` | Open the pulldown growing out of an element's box, whatever its entrance. True when this call opened it; false when it was already open.<br>`element` Element — The element to grow from. The close shrinks back into the last box it drew. |
| `dismiss(reason?)` |  | Emit pulldown:toggle with open false, so every mounted pulldown and a bar close together.<br>`reason?` string — Why it closes. escape while dismissable is false returns false and emits nothing. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--pulldown-shadow` | `0 12px 32px rgb(0 0 0 / 0.45)` | Shadow under the sheet. |
| `--pulldown-handle-size` | `1.75rem` | Height of the handle strip, and the room the sheet keeps clear for it on that edge. |
| `--pulldown-handle-width` | `2.5rem` | Width of the grab bar. |
| `--pulldown-handle-thickness` | `0.25rem` | Thickness of the grab bar. |
| `--pulldown-handle-color` | `color-mix(in oklab, var(--text-main) 32%, transparent)` | Color of the grab bar. |

## Built on ui-drawer

`UIPullDown extends UIDrawer`. The drawer draws the sheet, runs the drag on its one dragSnap engine, settles it, traps focus, takes Escape and lays the scrim. This class sets the drawer's defaults and keeps the pulldown's contract. The defaults: side `block-start` at `size: '100%'`, variant `plain`, a `clear` backdrop, `sharedDrag` on, no close button and no head. Every other ui-drawer option applies too, and the sheet also emits the drawer's own events.

The sheet fills the view with no margin. Its frost lets a press through to the clear scrim behind it, so a press on the frost closes the sheet and a drag on it pulls the sheet up. The handle and the slotted content take their own presses, and the content never starts a drag. The content pads itself: the drawer's body adds no padding. Opens and closes run on the snap clock, `--duration-snap` on `--ease-spring`, the clock a bar snaps on.

## The bus

`pulldown:toggle { open }` is the page-wide message: every mounted pulldown answers it, whatever it names. A message without `open` toggles. The pulldown settles its own closes on it: Escape, a press on the frost and a press outside emit `pulldown:toggle` with `open: false`, and the message closes every pulldown. A drag of the sheet emits it when it settles, `open` true on a spring back too, so a bar that rode the sheet's edge snaps home. Writing `open` emits nothing.

A drag of the sheet publishes `pulldown:dragstart { open }`, `pulldown:drag { progress, barTop, delta }` and `pulldown:dragend { open }`. `barTop` is the viewport y of the sheet's bottom edge, which a bar pins itself under. `progress` is how open the sheet is, 1 at rest open. A bar that publishes the same messages moves the sheet: on `pulldown:drag` the sheet's bottom edge sits on `barTop`, and the bar's `pulldown:toggle` or `pulldown:dragend` settles it.

## Top layer

The drawer's sheet is the popover. It is shown before `data-open` paints, and hidden once the panel's leave settles. The host is `display: contents`. Escape closes an open pulldown through the layer stack, one layer per press, so a menu open inside it closes first.

## Related

- `ui-drawer`
- `ui-page-slide`
- `ui-backdrop`

</i0-component-readme>
