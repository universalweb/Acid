<i0-component-readme name="toolbar-tile" tag="ui-toolbar-tile" version="1.1.4">

# toolbar-tile — `ui-toolbar-tile`

| Field | Value |
| --- | --- |
| **Tag** | `ui-toolbar-tile` |
| **Class** | `UIToolbarTile` |
| **Version** | 1.1.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-toolbar-tile — One action in a tiled toolbar: a square with its icon bare on the face, that fills with a bold colour when pressed. It floats on its own fill, with the action's name in its tooltip. It is the icon button's contract drawn as a Metro part: icon, tooltip, pressed, active, disabled, and icon-button:click. A pressed or active tile fills with its bold palette hue and the glyph takes the palette's dark ink.

## Installation / Usage

### Pressed

```html
<ui-toolbar-tile
  .state.icon=${'pin'}
  .state.tooltip=${'Pin'}
  .state.hue=${'amber'}
  .state.pressed=${this.state.pinned}
  @icon-button:click=${this.handlePin}></ui-toolbar-tile>
```

```js
// icon-button:click detail.data is id, icon, active, pressed.
static state = {
  pinned: true,
};
handlePin(domEvent) {
  this.state.pinned = domEvent.detail.data.pressed !== true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `hue` | string | `''` | A Metro hue by name. Empty and any other word take the tile's place among the thirteen.<br>Values: `''`, `'violet'`, `'emerald'`, `'amber'`, `'sky'`, `'rose'`, `'blue'`, `'lime'`, `'magenta'`, `'coral'`, `'teal'`, `'gold'`, `'orchid'`, `'green'` |
| `hueIndex` | number | `0` | The tile's place, which picks the hue when the tile names none. The toolbar sets it to the item's index. |
| `glideHover` | boolean | `false` | The owner draws the hover, so the tile keeps its rest rim under the pointer. The toolbar sets it. |
| `icon` | string | `''` | The glyph ui-icon draws on the face. Inherited from IconButtonBase. |
| `tooltip` | string | `''` | The tooltip. A text tooltip names the button. A rich tooltip is a card, so the icon name stands in for the accessible name. Inherited from IconButtonBase. |
| `tooltipPlacement` | string | `''` | Forced tooltip side. Empty and any other word keep the automatic placement. Inherited from IconButtonBase.<br>Values: `''`, `'top'`, `'bottom'`, `'left'`, `'right'` |
| `tooltipArrow` | boolean | `false` | The tooltip's follow arrow. Inherited from IconButtonBase. |
| `pressed` | boolean\|null | `null` | Toggle state. true sets aria-pressed and lights the tile. null is not a toggle. Inherited from IconButtonBase. |
| `active` | boolean | `false` | Lights the tile the same way a press does. Inherited from IconButtonBase. |
| `disabled` | boolean | `false` | Disables the button. A click does not emit. Inherited from IconButtonBase. |
| `loading` | boolean | `false` | A click does not emit while loading. Inherited from IconButtonBase. This face does not paint a spinner. |
| `iconFilled` | boolean | `false` | Draws the glyph filled. Inherited from IconButtonBase. |
| `iconSize` | string | `''` | Glyph step. Empty is md. Any other word is md. The toolbar's sheet also scales the glyph from the tile's width. Inherited from IconButtonBase.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `aria` | object | `{}` | Author aria merged onto the button. Inherited from IconButtonBase.<br>`label?` string — The button name. It replaces a text tooltip, and it is the name when the tooltip is rich content. |
| `tabIndex` | number | `0` | The button's tabindex. Inherited from IconButtonBase. |
| `emitName` | string | `icon-button:click` | The event a click emits. Inherited from IconButtonBase. |

## Events

| Name | Data |
| --- | --- |
| `icon-button:click` | `id: string, icon: string, active: boolean, pressed: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--toolbar-tile-size` | `3rem` | The tile's inline size. The tile is square. A Metro toolbar sets this from the bar's width. |
| `--metro-hue` | `var(--metro-violet, oklch(0.645 0.199 290))` | The bold palette colour the tile writes on its button from hue and hueIndex. metro.css reads it. Change the colour with hue or hueIndex. |
| `--metro-ink` | `oklch(0.2 0.02 250)` | The dark ink the tile writes on its button. A lit glyph and its words take it. metro.css reads it. |

## Face

The button is a native button with class toolbar-tile metro-part, not a ui-button. A pressed or active tile sets data-lit="solid": the whole tile fills with its hue and the glyph takes the ink. An unlit tile has no data-lit. Under the pointer or the keys the glyph scales to 1.1. While a pointer holds the host the tile scales to --press-scale (0.96). A disabled tile is at opacity 0.45. The class extends IconButtonBase, so the rest of that state is present (text, classes, size, tone, variant, radius, circle, fill, hover, hoverTone, fullwidth, href, target, animated, swap, popoverTarget, expanded, hasPopup). This face does not paint those keys.

## Related

- `ui-toolbar`
- `ui-icon-button`

</i0-component-readme>
