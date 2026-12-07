<i0-component-readme name="swatch" tag="ui-swatch" version="1.1.3">

# swatch — `ui-swatch`

| Field | Value |
| --- | --- |
| **Tag** | `ui-swatch` |
| **Class** | `UISwatch` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-swatch — one option in a <ui-swatch-group>: a colour, or a picture such as a fabric, a pattern or a banner. Receives its item as-is ({value, label?, color, image?, disabled?, active?}) and owns its render. The fill is the option, not a label. A circle by default; a tile is a wide rounded rectangle. On click it emits `swatch:select` (detail.data.value); the parent owns selection and sets `active`. Inside ui-swatch-group the group sets it, and the shape, from its own state.

## Installation / Usage

### Basic

```html
<ui-swatch
  .state.value=${'oxblood'}
  .state.label=${'Oxblood'}
  .state.color=${'oklch(0.42 0.12 25)'}
  .state.active=${this.state.picked === 'oxblood'}
  @swatch:select=${this.handleSelect}></ui-swatch>
```

```js
// swatch:select detail.data is value.
static state = {
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Examples

### Sold out

```html
<ui-swatch
  .state.value=${'sand'}
  .state.label=${'Sand, sold out'}
  .state.color=${'oklch(0.78 0.04 85)'}
  .state.disabled=${true}></ui-swatch>
```

### A picture

```html
<ui-swatch
  .state.value=${'tweed'}
  .state.label=${'Tweed'}
  .state.image=${'/images/tweed.jpg'}
  .state.color=${'oklch(0.5 0.03 70)'}
  .state.active=${this.state.picked === 'tweed'}
  @swatch:select=${this.handleSelect}></ui-swatch>
```

```js
// The colour shows while the picture loads.
static state = {
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | The option value. swatch:select carries it. |
| `label` | string | `''` | The screen-reader name. Empty uses value. |
| `color` | string | `''` | The fill, any CSS color. Empty falls back to the muted text color. |
| `image` | string | `''` | A picture address. It covers the swatch, centred and cropped to its shape, over color, which shows while it loads and through any transparency. |
| `shape` | string | `'circle'` | circle, or tile: a rounded rectangle as wide as its host, at --swatch-tile-ratio. Anything else is circle. Inside ui-swatch-group the group sets it.<br>Values: `'circle'`, `'tile'` |
| `active` | boolean | `false` | Pressed: aria-pressed is true and a ring is drawn. Inside ui-swatch-group the group sets it from its value. |
| `disabled` | boolean | `false` | Dims the swatch. A press emits nothing. |

## Events

| Name | Data |
| --- | --- |
| `swatch:select` | `value: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--swatch-size` | `1.5rem` | The diameter. ui-swatch-group sets it from its size. |
| `--swatch-color` | `the muted text color` | The fill. color writes it on the button, so a page value applies only while color is empty. |
| `--swatch-image` | `none` | The picture layer over the fill, a url(). image writes it on the button. |
| `--swatch-tile-ratio` | `3 / 1` | Width to height of a tile. A banner is 3 / 1; a cover is 16 / 9. |

</i0-component-readme>
