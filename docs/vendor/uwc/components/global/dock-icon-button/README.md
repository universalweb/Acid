<i0-component-readme name="dock-icon-button" tag="ui-dock-icon-button" version="1.0.3">

# dock-icon-button — `ui-dock-icon-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-dock-icon-button` |
| **Class** | `DockIconButton` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

An icon button for ui-dock. A press emits the event named by emitName. The default name is dock:select.

## Installation / Usage

### Basic

```html
<ui-dock-icon-button
  .state.icon=${'search'}
  .state.tooltip=${'Search'}
  @dock:select=${this.handlePick}></ui-dock-icon-button>
```

```js
// dock:select detail.data is id, icon, active, pressed.
static state = {
  picked: '',
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.icon;
}
```

## Examples

### Active

```html
<ui-dock-icon-button
  .state.icon=${'search'}
  .state.active=${true}
  .state.tooltip=${'Search'}
  @dock:select=${this.handlePick}></ui-dock-icon-button>
```

```js
// dock:select detail.data is id, icon, active, pressed.
static state = {
  picked: '',
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.icon;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | boolean | `false` | Marks the button as the current one. |
| `icon` | string | `''` | Glyph name. |
| `tooltip` | string | `''` | Hover text. Bind tooltip. The native title attribute does not reach this key. |
| `aria` | object | `{}` | Screen-reader attributes. Set label when the tooltip is not a name.<br>`label?` string — The accessible name, when the tooltip is not a name. |
| `tooltipPlacement` | string | `''` | top, bottom, left, or right. Empty keeps automatic placement. Any other word keeps automatic placement.<br>Values: `''`, `'top'`, `'bottom'`, `'left'`, `'right'` |
| `tooltipArrow` | boolean | `false` | Draws the tooltip arrow. |
| `size` | string | `'md'` | Forwarded to ui-button. Empty is md. Any other word is set on the face.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `'neutral'` | Forwarded to ui-button. Empty is neutral. Any other word is set on the face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `hoverTone` | string | `''` | Tone of the glyph on hover only. Empty and any other word are dropped.<br>Values: `''`, `'danger'`, `'warning'`, `'success'`, `'info'` |
| `variant` | string | `'ghost'` | Forwarded to ui-button. Empty and icon are ghost. Any other word is set on the face.<br>Values: `'ghost'`, `'solid'`, `'outline'`, `'link'` |
| `radius` | string | `''` | square is no corner. circle is a disc. Empty and rounded are the slight corner. Any other word is the slight corner.<br>Values: `''`, `'square'`, `'circle'` |
| `circle` | boolean | `false` | Same as radius circle. |
| `iconSize` | string | `''` | xs, sm, md, lg, or xl. Empty lets the glyph follow the button size. Any other word lets the glyph follow the button size.<br>Values: `''`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `iconFilled` | boolean | `false` | Draws the glyph filled. |
| `fill` | string | `''` | inset grows a core to the border on hover. core is the other fill. Empty is a normal fill. Any other word is a normal fill.<br>Values: `''`, `'inset'`, `'core'` |
| `loading` | boolean | `false` | A press is ignored while this is set. |
| `fullwidth` | boolean | `false` | The button stretches to the row. |
| `href` | string | `''` | When set, the face is a link. |
| `target` | string | `''` | Link target, used with href. |
| `animated` | string | `''` | Forwarded to the inner button. |
| `disabled` | boolean | `false` | A press is ignored. |
| `emitName` | string | `'dock:select'` | The event a press emits. |
| `popoverTarget` | string | `''` | Popover invoker id, forwarded to the inner button. |
| `expanded` | string | `''` | Forwarded aria-expanded. Empty omits it. |
| `hasPopup` | string | `''` | Forwarded aria-haspopup. Empty omits it. |
| `pressed` | boolean\|null | `null` | null is a plain button. true or false is a toggle and sets aria-pressed. The button does not flip this itself. |
| `tabIndex` | number | `0` | Forwarded to the inner control. |

## Events

| Name | Data |
| --- | --- |
| `dock:select` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--dock-icon-active-color` | `var(--cyan, var(--teal))` | The glyph colour of the active item. |

## Hover

The glyph eases its colour on `--duration-fast` and `--ease-out`, and grows to scale 1.08 on `--duration-base` and `--ease-stretch-settle`. A press settles to `--press-scale` (0.96). The active item wears `--dock-icon-active-color`.

</i0-component-readme>
