<i0-component-readme name="launcher-tile" tag="ui-launcher-tile" version="1.2.3">

# launcher-tile — `ui-launcher-tile`

| Field | Value |
| --- | --- |
| **Tag** | `ui-launcher-tile` |
| **Class** | `UILauncherTile` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One tile in ui-launcher: a place to go or a thing to make. The control is a metro part (core/metro/metro.css). A navigate tile with a safe link is an anchor. Everything else is a button. A current tile wears data-lit. While the owner's pill fills it, the tile wears data-pill-lit and clears its own fill. A press emits launcher-tile:select.

## Installation / Usage

### Basic

```html
<ui-launcher-tile
  .state.itemId=${'tasks'}
  .state.label=${'Tasks'}
  .state.icon=${'list-checks'}
  .state.description=${'What is open'}
  .state.href=${'/tasks'}
  .state.badge=${'3'}
  @launcher-tile:select=${this.handleSelect}></ui-launcher-tile>
```

```js
// launcher-tile:select detail.data is id, action, href, and item.
static state = {
  lastId: '',
};
handleSelect(domEvent) {
  this.state.lastId = domEvent.detail.data.id;
}
```

## Examples

### Spawn

```html
<ui-launcher-tile
  .state.itemId=${'note'}
  .state.label=${'New note'}
  .state.icon=${'file-plus'}
  @launcher-tile:select=${this.handleSelect}></ui-launcher-tile>
```

```js
// launcher-tile:select detail.data is id, action, href, and item. action is spawn here.
static state = {
  lastMade: '',
};
handleSelect(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}
```

### Compact

```html
<ui-launcher-tile
  .state.itemId=${'files'}
  .state.label=${'Files'}
  .state.icon=${'folder'}
  .state.href=${'/files'}
  .state.compact=${true}
  .state.current=${true}></ui-launcher-tile>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `''` | The id on launcher-tile:select. The panel copies id onto itemId before paint. |
| `label` | string | `''` | The words on the tile. |
| `icon` | string | `''` | The icon name. |
| `description` | string | `''` | A line under the label. Empty leaves it out. The compact face hides it. |
| `href` | string | `''` | Where a navigate tile goes. A safe link draws an anchor. Empty, or a link that is not safe, draws a button. |
| `target` | string | `''` | The anchor's target. _blank sets rel to noopener noreferrer. |
| `action` | string | `''` | navigate or spawn. Empty navigates when href is a safe link and spawns when it is not. spawn always draws a button. |
| `current` | boolean | `false` | The page the reader is on. The tile wears data-lit: a tint of --metro-hue, the hue on the rim, and the icon disc filled in --metro-ink. It sets aria-current page, drops the glyph, and shows a Current badge under the label. The theme accent is not used. |
| `badge` | string | `''` | A short count or word under the label, such as 3 or New. Empty leaves it out. |
| `compact` | boolean | `false` | The icon over the label, centred, and the glyph in the corner. A panel of three or four columns sets it. |
| `disabled` | boolean | `false` | True blocks the press and draws a button, so the link is not followed. |
| `glideHover` | boolean | `false` | The panel sets it while the panel draws the hover, so the tile drops its own. A tile on its own, with this false, fills itself in its hue on hover or keyboard focus. |
| `hue` | string | `''` | A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime, magenta, coral, teal, gold, orchid or green. Empty takes the slot of the tile's place among the thirteen. Inherited from ui-control-center-tile.<br>Values: `'violet'`, `'emerald'`, `'amber'`, `'sky'`, `'rose'`, `'blue'`, `'lime'`, `'magenta'`, `'coral'`, `'teal'`, `'gold'`, `'orchid'`, `'green'` |
| `hueIndex` | number | `0` | The tile's place in its grid. The panel sets it. It picks the hue when the tile names none. |
| `lit` | boolean | `false` | The panel sets it while its pill fills the tile. The tile wears data-pill-lit and clears its fill, border and blur. Its words, disc and glyph take the dark ink. |
| `floor` | boolean | `false` | The panel sets it in its open floor plan: the tile floats on its own fill in a grid of square cells, and the host carries its face, large or small, as data-floor. The panel never sets compact on a floor plan tile. Inherited from ui-control-center-tile. |
| `size` | string | `''` | small is one cell in the open floor plan: the icon alone in a disc at the centre, the label and description out of view as the control's name, and the label as its tooltip. The glyph and the Current badge do not show. Outside the floor plan it changes nothing. Inherited from ui-control-center-tile.<br>Values: `'small'` |

## Events

| Name | Data |
| --- | --- |
| `launcher-tile:select` | `id: string, action: string, href: string, item: object` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--metro-hue` | `var(--metro-violet, oklch(0.645 0.199 290))` | The bold palette colour the tile writes from hue and hueIndex. metro.css reads it. Inherited from ui-control-center-tile. |
| `--metro-ink` | `oklch(0.2 0.02 250)` | The dark ink the tile writes for a filled disc. metro.css reads it. Inherited from ui-control-center-tile. |

## Face

The control is a metro part (core/metro/metro.css). A current tile wears data-lit. A navigate tile with a safe link is an anchor. A spawn tile, a disabled tile, and a navigate tile with no safe link are buttons. The glyph is an arrow that goes or a plus that makes. The panel lays current, compact, lit, glideHover, floor and hueIndex over the item and does not write them onto it. While lit, the tile wears data-pill-lit and clears its fill, border and blur, and its words, disc and glyph take the dark ink. The hue is --metro-hue and the disc ink is --metro-ink. A tile on its own fills itself in its hue on hover or keyboard focus. hueColor(), controlElement() and focus() come from ui-control-center-tile.

## Related

- `ui-launcher`
- `ui-control-center-tile`
- `ui-launcher-row`

</i0-component-readme>
