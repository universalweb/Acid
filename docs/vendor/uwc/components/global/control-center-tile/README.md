<i0-component-readme name="control-center-tile" tag="ui-control-center-tile" version="1.2.2">

# control-center-tile — `ui-control-center-tile`

| Field | Value |
| --- | --- |
| **Tag** | `ui-control-center-tile` |
| **Class** | `ControlCenterTile` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One toggle tile in ui-control-center. The control is a metro part (core/metro/metro.css): the fill, the rim, the drop and the disc come from that sheet. A press flips checked and emits control-center-tile:toggle. A checked tile wears data-lit. A disabled tile fades to its dim.

## Installation / Usage

### Basic

```html
<ui-control-center-tile
  .state.itemId=${'wifi'}
  .state.label=${'Wi-Fi'}
  .state.icon=${'wifi'}
  .state.checked=${this.state.on}
  @control-center-tile:toggle=${this.handleToggle}></ui-control-center-tile>
```

```js
// control-center-tile:toggle detail.data is id, item, and checked.
// The center holds each tile.
static state = {
  on: false,
};
handleToggle(domEvent) {
  this.state.on = domEvent.detail.data.checked;
}
```

## Examples

### On

```html
<button type="button" @click=${this.handleOn}>On</button>
<ui-control-center-tile
  .state.itemId=${'wifi'}
  .state.label=${'Wi-Fi'}
  .state.icon=${'wifi'}
  .state.checked=${this.state.on}
  @control-center-tile:toggle=${this.handleToggle}></ui-control-center-tile>
```

```js
// control-center-tile:toggle detail.data is id, item, and checked.
// The center holds each tile.
static state = {
  on: false,
};
handleOn() {
  this.state.on = true;
}
handleToggle(domEvent) {
  this.state.on = domEvent.detail.data.checked;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `''` | The id on control-center-tile:toggle. The center copies id onto itemId before paint. |
| `label` | string | `''` | The words on the tile, in the chrome's case: --text-header-transform (uppercase by default). |
| `icon` | string | `''` | The icon name. |
| `checked` | boolean | `false` | True wears data-lit. The face takes a tint of --metro-hue, the rim takes the hue, and the icon disc fills. The disc ink is --metro-ink. The theme accent is not used. A press flips it and emits the new value. |
| `disabled` | boolean | `false` | True blocks the press. The face fades to its dim. |
| `tone` | string | `'neutral'` | Paints the tile tone. Empty uses neutral. |
| `hue` | string | `''` | A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime, magenta, coral, teal, gold, orchid or green. Empty takes the slot of the tile's place among the thirteen.<br>Values: `'violet'`, `'emerald'`, `'amber'`, `'sky'`, `'rose'`, `'blue'`, `'lime'`, `'magenta'`, `'coral'`, `'teal'`, `'gold'`, `'orchid'`, `'green'` |
| `hueIndex` | number | `0` | The tile's place in its grid. The panel sets it. It picks the hue when the tile names none. |
| `glideHover` | boolean | `false` | The owner draws the hover. The tile keeps its rest border under the pointer. |
| `floor` | boolean | `false` | The panel sets it in its open floor plan. The tile floats on its own fill and a deeper drop in a grid of square cells, and its sizes follow its own width. The host carries its face, large or small, as data-floor, so the panel's grid spans its cells. |
| `size` | string | `''` | small is one cell in the open floor plan: the icon alone in a disc at the centre, and the label out of view as the control's name and shown as its tooltip. Anything else is a large tile, two cells each way. Outside the floor plan it changes nothing.<br>Values: `'small'` |

## Events

| Name | Data |
| --- | --- |
| `control-center-tile:toggle` | `id: string, item: object, checked: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--metro-hue` | `var(--metro-violet, oklch(0.645 0.199 290))` | The bold palette colour the tile writes from hue and hueIndex. metro.css reads it. Change the colour with hue or hueIndex. |
| `--metro-ink` | `oklch(0.2 0.02 250)` | The dark ink the tile writes for a filled disc. metro.css reads it. |

## Colour

The control is a metro part. hueColor() is the tile's bold colour, written as --metro-hue, and --metro-ink is the palette's dark ink. controlElement() is the press an owner lights. focus() focuses that press.

</i0-component-readme>
