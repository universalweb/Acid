<i0-component-readme name="color-picker" tag="ui-color-picker" version="1.1.3">

# color-picker — `ui-color-picker`

| Field | Value |
| --- | --- |
| **Tag** | `ui-color-picker` |
| **Class** | `UIColorPicker` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

ui-color-picker — an inline HSL color picker. The format control is a menu. A copy button left of the value writes that text. showComplements adds a harmony menu. Output is modern CSS Color 4.

## Installation / Usage

### Basic

```html
<ui-color-picker
  .state.color=${this.state.color}
  .state.format=${'hex'}
  @color-picker:change=${this.handleColor}></ui-color-picker>
```

```js
// color-picker:change detail.data is hex, rgb, rgba, hsl, hsla, alpha, format, value.
// color is read once, when the element connects. A later write of color does not move the picker.
// The event does not write state.color. value is the formatted text.
static state = {
  color: '#6366f1',
  picked: '',
};
handleColor(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Examples

### Harmony

```html
<ui-color-picker
  .state.color=${this.state.color}
  .state.showComplements=${true}
  .state.harmony=${'triadic'}
  @color-picker:change=${this.handleColor}></ui-color-picker>
```

```js
// color-picker:change detail.data is hex, rgb, rgba, hsl, hsla, alpha, format, value.
// color is read once, when the element connects. A later write of color does not move the picker.
static state = {
  color: '#6366f1',
  picked: '',
};
handleColor(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | string | `''` | A starting color in any notation. Read once, when the element connects, before the first paint, into hue, saturation, and lightness. An rgba or hsla notation also sets alpha. A later write of this key does not move the picker, and a reconnect keeps the current color. color-picker:change does not write this key. Empty keeps the hue, saturation, and lightness defaults. |
| `hue` | number | `210` | Hue, 0 through 360. The live source of the color, with saturation and lightness. |
| `saturation` | number | `78` | Saturation, 0 through 100. |
| `lightness` | number | `56` | Lightness, 0 through 100. |
| `alpha` | number | `100` | Opacity, 0 through 100. Opaque notations leave a separate alpha in place. |
| `format` | string | `'hex'` | The value text. hex, rgb, rgba, hsl, or hsla. Any other word prints hex.<br>Values: `'hex'`, `'rgb'`, `'rgba'`, `'hsl'`, `'hsla'` |
| `presets` | array | `['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#64748b']` | Swatch colors. A press sets the picker to that color. |
| `showComplements` | boolean | `false` | Off until the host sets it. Shows the harmony menu and the swatches that menu generates. |
| `harmony` | string | `'complement'` | Which set showComplements draws. complement: one color, 180° opposite. analogous: two neighbors, 30° to either side. triadic: two colors, 120° and 240° around the wheel. split: two colors, 150° and 210°, beside the opposite. square: three colors, 90°, 180°, and 270°. Any other word is complement.<br>Values: `'complement'`, `'analogous'`, `'triadic'`, `'split'`, `'square'` |

## Events

| Name | Data |
| --- | --- |
| `color-picker:change` | `hex: string, rgb: string, rgba: string, hsl: string, hsla: string, alpha: number, format: string, value: string` |

## Form

The picker is a form control. name submits the color. required never fails, because a color is always filled. disabled blocks it. The value is the color in the current format, the text the field shows. A write takes hex, rgb, rgba, hsl or hsla, alpha included, and an opaque notation is fully opaque. The format stays, and the write sends no color-picker:change. Text that does not parse is ignored. Reset puts back the exact color, format and alpha from when the element connected. A platform restore reads the text as a write. The color seed is applied once, before the first paint, and moving the picker keeps the current color. disabled, or a disabled fieldset, dims the face and makes it inert. A person's pick still sends color-picker:change.

## Notes

A saturation/lightness square (pointer-drag), a hue slider, an ALPHA slider (its own dial, checkerboard track), a format menu (ui-menu, selection single, labels HEX / RGB / RGBA / HSL / HSLA), and a preset swatch grid all stay in sync on one HSL+alpha source of truth. The value row leads with ui-copy-button, icon only, and that button writes the text the field is showing. Output is modern CSS Color 4: rgb(r g b), rgb(r g b / a), hsl(h s% l%), hsl(h s% l% / a). Typed input accepts the comma form and the space/slash form; an alpha component selects rgba or hsla. Emits `color-picker:change` with { hex, rgb, rgba, hsl, hsla, alpha, format, value }. showComplements adds a second menu. complement returns one color 180° opposite. analogous returns two neighbors 30° to either side. triadic returns two colors at 120° and 240°. split returns two colors at 150° and 210°. square returns three colors at 90°, 180°, and 270°. A harmony swatch click sets the picker to that color. Wrap it in ui-popover for a trigger-driven picker.

</i0-component-readme>
