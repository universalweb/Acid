<i0-component-readme name="control-center" tag="ui-control-center" version="2.1.5">

# control-center — `ui-control-center`

| Field | Value |
| --- | --- |
| **Tag** | `ui-control-center` |
| **Class** | `UIControlCenter` |
| **Version** | 2.1.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A panel of toggle tiles and switch rows. The glide pill and the arrow-key walk live on this shell. It opens under the top bar. Opening moves focus into the panel and keeps Tab there. Closing hands focus back.

## Installation / Usage

### Basic

```html
<ui-control-center
  .state.heading=${'Control Center'}
  .state.tiles=${this.state.tiles}
  .state.items=${this.state.rows}
  @control-center:change=${this.handleChange}></ui-control-center>
```

```js
// control-center:change detail.data is id, checked, kind, and item.
static state = {
  tiles: [
    {
      id: 'wifi',
      label: 'Wi-Fi',
      icon: 'wifi',
      checked: true,
    },
  ],
  rows: [
    {
      id: 'airdrop',
      label: 'AirDrop',
      icon: 'radio',
      checked: false,
    },
  ],
};
handleChange(domEvent) {
  const data = domEvent.detail.data;
  const list = data.kind === 'row' ? this.state.rows : this.state.tiles;
  const row = list.find((item) => item.id === data.id);
  if (row) {
    row.checked = data.checked;
  }
}
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-control-center
  #center
  .state.heading=${'Control Center'}
  .state.tiles=${this.state.tiles}
  @control-center:change=${this.handleChange}></ui-control-center>
```

```js
// control-center:change detail.data is id, checked, kind, and item.
static state = {
  tiles: [
    {
      id: 'wifi',
      label: 'Wi-Fi',
      icon: 'wifi',
      checked: true,
    },
  ],
};
handleOpen() {
  this.refs.center?.open();
}
handleChange(domEvent) {
  const data = domEvent.detail.data;
  const row = this.state.tiles.find((item) => item.id === data.id);
  if (row) {
    row.checked = data.checked;
  }
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | boolean | `false` | Presence attribute. open() sets it and shows the panel. close() clears it. Opening moves focus into the panel and keeps Tab there. Closing hands focus back. The panel emits nothing when it closes, so a parent that binds this stays true after a close and a later write of true does not open it. |
| `heading` | string | `'Control Center'` | The title, and the dialog name. Empty uses Control Center. |
| `tiles` | array | `[]` | Icon toggles. Each is { id, label, icon?, checked?, disabled?, tone?, hue?, size? }. hue is one of the thirteen Metro hue names; empty takes the tile's place. size small is one cell in the floor plan, the icon alone in a disc with the label as its tooltip; the panel variant ignores it. The center holds each tile and lays glideHover, hueIndex and floor over it, never onto the item. Empty leaves the tile grid out, so a center of rows alone keeps no gap above them.<br>`id` string — The tile. The center copies it to itemId for the tile component.<br>`label` string — The words on the tile. Small size uses them as the tooltip.<br>`icon?` string — The glyph.<br>`description?` string — Sent with the toggle. The face does not paint it.<br>`checked?` boolean — The tile is on.<br>`disabled?` boolean — The tile does not answer.<br>`tone?` string — The tone. Empty is neutral.<br>`hue?` string — A Metro hue name. Empty takes the tile place.<br>`size?` string — small is the icon alone in one floor cell. The panel variant ignores it. |
| `items` | array | `[]` | Switch rows. Each is { id, label, icon?, description?, checked?, disabled?, group? }. A row whose group differs from the row before it opens that group under its name. Empty leaves the row list out. The center holds each row.<br>`id` string — The row. The center copies it to itemId for the row component.<br>`label` string — The row words.<br>`icon?` string — A glyph before the words.<br>`description?` string — A second line.<br>`checked?` boolean — The switch is on.<br>`disabled?` boolean — The row does not answer.<br>`group?` string — A row whose group differs from the row before it opens that group. |
| `aria` | object | `{}` | Extra dialog names, merged after the heading.<br>`label?` string — The dialog name. It replaces the heading. |
| `variant` | string | `'floor'` | floor is the open floor plan: no frame and no heading, and each tile floats on its own fill in a grid of square cells, two each way, or one for a small tile. panel is the glass panel with its heading, which moves as one.<br>Values: `'floor'`, `'panel'` |
| `intro` | string | `'expand'` | How the floor plan's tiles arrive: expand, out from the centre as they fade in, or rise, each up into its cell. An unknown kind expands. The panel variant ignores it.<br>Values: `'expand'`, `'rise'` |
| `outro` | string | `'contract'` | How the floor plan's tiles leave: contract, in to the centre as they fade; fall, off the bottom of the screen; or shrink, each into its own centre. An unknown kind contracts. The panel variant ignores it.<br>Values: `'contract'`, `'fall'`, `'shrink'` |
| `placement` | string | `'top-end'` | Where the panel opens. top-end sits under the top bar on the trailing side, and the page behind stays clear; its height stops at the room under its top less --space-4, so a short window never cuts it off. center sits in the middle of the viewport, the page behind dims, and the panel's height stops at the viewport less --space-8. Either way the panel scrolls inside past its cap, keeps the wheel, and follows the window's width and height as it resizes. backdrop overrides either.<br>Values: `'top-end'`, `'center'` |
| `backdrop` | string | `''` | The layer behind the open panel: dim, or clear, which draws nothing so the app stays in view while a press outside still closes the panel. Empty dims behind a panel in the middle and behind the floor plan, whose tiles have no frame to set them apart from the page, and leaves the page clear under the glass panel at the top bar.<br>Values: `'dim'`, `'clear'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | Extra panel content under the rows. |

## Events

| Name | Data |
| --- | --- |
| `control-center:change` | `id: string, checked: boolean, kind: string, item: object` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open()` |  | Show the panel and play its entrance. |
| `close()` | `Promise` | Hide the panel. An already closed center, or one with no panel, returns nothing. A panel that is leaving returns the promise that finishes the close. |
| `toggle()` |  | Close the center when it is open, else open it. |
| `itemFromEvent(domEvent)` | `HTMLElement\|null` | The tile or row the event came from: the node on its path whose parent is this panel's tile grid or row list. Null when the path has none.<br>`domEvent` Event — The pointer or key event. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--top-bar-clearance` | `5rem` | Space the panel keeps under the top bar. |
| `--control-center-width` | `22.5rem` | The panel's inline size, capped so the view keeps the panel's inset, --space-4, on both sides of it. A subclass widens the shell by setting it. |

## Shell

panelBody() is what sits between the heading and the default slot. A subclass replaces it and keeps the glass, the motion, the focus and the dismissal. panelLabel() is the dialog name: the heading, or the class's panelName while the heading is empty. hideTiles() and hideRows() say a list is empty, and its box then leaves the DOM. hideBody() hides the body when both lists are empty. tileFlags(item, index) and rowFlags(item, index) lay panel settings over each item, the item's id as itemId among them, for every list the page sets. The list merges them into the component and never writes them onto the item. tileHoverVariant() answers ring. columnCount() answers 2. tileTag and rowTag name the tags the key walk focuses. tileClass and rowClass name the classes tilesPart() and rowsPart() build, so a subclass's panelBody() places pillPart(), tilesPart() and rowsPart() and gets its own tiles and rows. hidePill() drops the pill. The panel leaves on --ease-in.

## Keyboard

In the floor plan the arrow keys walk by where the items sit: each arrow moves to the nearest item on its side (core/dom/spatialStep.js, docs/library/dom/spatial-step.md), and with nothing on that side the focus stays. In the panel variant they walk the tiles by column and the rows one by one: down from the last tile row enters the rows, up from the top tile row stops, and left and right step one item and wrap. In both, Home and End go to the first and last item a press can reach, a disabled item is skipped, and a row's focus is its switch.

## Pill

One glide pill marks the item under the pointer or the keys. hoverVariant is internal: ring over a tile, wash behind a row, or fill under a tile that clears its own fill. The ring over a tile is .metro-ring from core/metro/metro.css, and it hands the ring --control-center-pill-hue as --metro-lit-hue, so on paper the rim takes the hue the owner gives the pill. This sheet draws the wash and the fill. The shell answers ring from tileHoverVariant(), and wash when the item is a row. The panel sets glideHover on each item, so the item drops its own hover.

</i0-component-readme>
