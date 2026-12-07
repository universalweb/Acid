<i0-component-readme name="toolbar" tag="ui-toolbar" version="1.5.3">

# toolbar — `ui-toolbar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-toolbar` |
| **Class** | `UIToolbar` |
| **Version** | 1.5.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-toolbar — an in-place action bar, dropped inside page content. Composes `<ui-region-bar>` and renders its `items` config as `renderItem` rows in the centre region. The default row is `<ui-icon-button>`. `variant` `metro` floats each action as a `ui-toolbar-tile`. Maps to ARIA role="toolbar". Pure chrome — no app content baked in. Per-action `hidden` drops an action reactively.

## Installation / Usage

### Basic

```html
<ui-toolbar
  .state.items=${this.state.tools}
  @icon-button:click=${this.handleTool}></ui-toolbar>
```

```js
// icon-button:click detail.data is id, icon, active, pressed.
static state = {
  tools: [
    {
      id: 'bold',
      icon: 'bold',
      tooltip: 'Bold',
    },
    {
      id: 'italic',
      icon: 'italic',
      tooltip: 'Italic',
    },
  ],
  tool: '',
};
handleTool(domEvent) {
  this.state.tool = domEvent.detail.data.id;
}
```

## Examples

### Metro

```html
<ui-toolbar
  .state.variant=${'metro'}
  .state.items=${this.state.tools}
  @icon-button:click=${this.handleTool}></ui-toolbar>
```

```js
// icon-button:click detail.data is id, icon, active, pressed.
// A tile's hue names a palette slot. Empty takes the item's place.
static state = {
  tools: [
    {
      id: 'pin',
      icon: 'pin',
      tooltip: 'Pin',
      hue: 'amber',
      pressed: true,
    },
    {
      id: 'lock',
      icon: 'lock',
      tooltip: 'Lock',
    },
  ],
};
handleTool(domEvent) {
  this.state.tool = domEvent.detail.data.id;
}
```

### Size

```html
<ui-toolbar
  .state.size=${'sm'}
  .state.items=${this.state.tools}></ui-toolbar>
<ui-toolbar
  .state.items=${this.state.tools}></ui-toolbar>
<ui-toolbar
  .state.size=${'lg'}
  .state.items=${this.state.tools}></ui-toolbar>
```

```js
// An action that names its own size, '' included, keeps it.
// With no size the bar is md.
static state = {
  tools: [
    {
      id: 'bold',
      icon: 'bold',
      tooltip: 'Bold',
    },
    {
      id: 'italic',
      icon: 'italic',
      tooltip: 'Italic',
      size: 'lg',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Actions. Each becomes one control. A hidden flag drops that action. The default control is an icon button: { id, icon, tooltip, pressed, hue? }. An item with pressed true fills its own segment. On the metro variant that fill is the tile's palette hue.<br>`id?` string — The action id.<br>`icon?` string — The ui-icon name.<br>`tooltip?` string — The hover words.<br>`pressed?` boolean — True fills the action's own segment.<br>`hue?` string — The metro tile's palette hue. Empty keeps the tile's place.<br>`hidden?` boolean — True drops the action.<br>`size?` string — The control size. Empty keeps the bar's. |
| `renderItem` | function\|null | `null` | The app's own element class for each item. null uses the icon button, or the toolbar tile when variant is metro. |
| `variant` | string | `''` | Empty is a bar of icon buttons. metro floats each shown action as its own tile, and the host carries data-metro. Any other word is the bar.<br>Values: `''`, `'metro'` |
| `size` | string | `''` | sm, md or lg. The step sizes every action whose size is unset. An item that names a size, empty included, keeps it. Empty leaves data-size off and the bar on md. Any other word is empty. See Size.<br>Values: `''`, `'sm'`, `'md'`, `'lg'` |
| `tabIndex` | number | `0` | Every action's tab index, laid over each action as it renders and reaching a shown action in place when it changes. -1 takes the bar out of the Tab order and leaves it to the pointer. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Extra controls beside the generated actions. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--toolbar-padding` | `var(--space-3) var(--space-5)` | The bar's padding, block then inline. The step sets it: sm is --space-2 --space-3, md is --space-3 --space-5, lg is --space-4 --space-7. A caller wins over the step. A metro bar uses the step's block size and no inline padding. |
| `--toolbar-gap` | `var(--space-2)` | The gap between the actions. The step sets it: sm is --space-1, md is --space-2, lg is --space-3. A metro bar uses --space-3 at every step. A caller wins over the step. |
| `--bar-center-justify` | `center` | Where the actions sit in the bar. flex-end puts them at the end. ui-region-bar reads it. |
| `--toolbar-pressed-fill` | `color-mix(in oklab, var(--text-main) 12%, transparent)` | The fill of a pressed action's segment on the icon-button bar. The framework button has no pressed look of its own, and a global one would light native toggles too, so the toolbar paints it. A metro tile paints its own pressed fill. |
| `--toolbar-tile-count` | `1` | How many actions are showing. The toolbar writes it on the action row, and never below 1. The metro sheet sizes the tiles from it. |
| `--toolbar-tile-min` | `2.25rem` | The smallest a metro tile shrinks to when the bar runs short. The step sets it: sm 2rem, md 2.25rem, lg 2.75rem. A caller wins over the step. |
| `--toolbar-tile-max` | `3rem` | The size a metro tile keeps while the bar has room. The step sets it: sm 2.5rem, md 3rem, lg 3.5rem. A caller wins over the step. |

## Size

size is sm, md or lg. With none, the bar is md and each action keeps its own size. The step sizes every action that names no size, and an item that names one, '' included, keeps it. Padding is sm --space-2 --space-3, md --space-3 --space-5, lg --space-4 --space-7. The gap between actions is sm --space-1, md --space-2, lg --space-3. A metro tile's range is sm 2rem to 2.5rem, md 2.25rem to 3rem, lg 2.75rem to 3.5rem, and a metro bar keeps --space-3 between tiles at every step. A caller's --toolbar-padding, --toolbar-gap, --toolbar-tile-min and --toolbar-tile-max win over the step.

## Metro

variant metro sets data-metro on the host. The host takes inline-size 100% and container-type inline-size, so the tiles size from the width the bar is given. The action row sets --toolbar-tile-room to 100cqi minus one action gap for each action after the first, and --toolbar-tile-size to clamp(--toolbar-tile-min, that room divided by --toolbar-tile-count, --toolbar-tile-max). A tile keeps its step's largest size while there is room, md 3rem, and shrinks toward its smallest, md 2.25rem: sm is 2rem to 2.5rem and lg is 2.75rem to 3.5rem. The row stays inside the bar. Tiles sit one --space-3 apart at every step, unless a caller sets --toolbar-gap. The tiles float with no bar fill behind them, so a metro bar keeps no inline padding and no gap between its regions: --bar-padding is the step's block size and 0, and --bar-gap is 0. The toolbar lays hueIndex and glideHover over every tile. It does not write them onto the item. renderItem still replaces the tile.

## Ring

A metro bar draws one .metro-ring (core/metro/metro.css) on a glide pill in the action box. The pill follows the pointer and the keys. The item under the pointer wins. When the pointer leaves, the item the keys placed focus on stays lit, and with none the pill hides. A disabled action is never lit. The ring takes the tile's layout box, which a transform does not move, so a tile still expanding or pressed in keeps the ring on its mark. While a pointer holds a tile the ring scales to --press-scale with it. The pill runs at data-pace fast. It is left out unless variant is metro.

## Motion

When a metro toolbar first shows, its actions play the expand intro: they grow out from the centre of the action row and fade in. After that, the action list moves only while variant is metro. An action that arrives plays pop-in. An action that leaves plays zoom-out, shrinking where it stood. The actions that stay glide to their new places. The default bar patches at once.

</i0-component-readme>
