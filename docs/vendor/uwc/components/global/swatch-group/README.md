<i0-component-readme name="swatch-group" tag="ui-swatch-group" version="1.2.1">

# swatch-group — `ui-swatch-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-swatch-group` |
| **Class** | `UISwatchGroup` |
| **Version** | 1.2.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-swatch-group — exclusive picker of fills: colours, or pictures such as fabrics, patterns or banners. Fills, not labelled segments — that is why this is not ui-toggle-group. Circles in a wrapping row, or wide tiles in an even grid across the group's width. Binds `items` via list(); each <ui-swatch> owns its render from {value, label?, color, image?, disabled?}. The group paints `active` and the shape on each row and does not write the item.

## Installation / Usage

### Basic

```html
<ui-swatch-group
  .state.items=${this.state.colors}
  .state.value=${this.state.color}
  @swatch-group:change=${this.handleColor}></ui-swatch-group>
```

```js
// swatch-group:change detail.data is value.
static state = {
  color: 'sand',
  colors: [
    {
      value: 'oxblood',
      label: 'Oxblood',
      color: 'oklch(0.42 0.12 25)',
    },
    {
      value: 'sand',
      label: 'Sand',
      color: 'oklch(0.78 0.04 85)',
    },
    {
      value: 'ink',
      label: 'Ink',
      color: 'oklch(0.28 0.04 260)',
    },
  ],
};
handleColor(domEvent) {
  this.state.color = domEvent.detail.data.value;
}
```

## Examples

### Sold out

```html
<ui-swatch-group
  .state.items=${this.state.colors}
  .state.value=${this.state.color}
  @swatch-group:change=${this.handleColor}></ui-swatch-group>
```

```js
// swatch-group:change detail.data is value. A disabled swatch emits nothing.
static state = {
  color: 'oxblood',
  colors: [
    {
      value: 'oxblood',
      label: 'Oxblood',
      color: 'oklch(0.42 0.12 25)',
    },
    {
      value: 'sand',
      label: 'Sand, sold out',
      color: 'oklch(0.78 0.04 85)',
      disabled: true,
    },
  ],
};
handleColor(domEvent) {
  this.state.color = domEvent.detail.data.value;
}
```

### Picture tiles

```html
<ui-swatch-group
  .state.shape=${'tile'}
  .state.items=${this.state.banners}
  .state.value=${this.state.banner}
  @swatch-group:change=${this.handleBanner}></ui-swatch-group>
```

```js
// A banner picker: each tile shows the picture it picks.
static state = {
  banner: 'dunes',
  banners: [
    {
      value: 'dunes',
      label: 'Dunes',
      image: '/images/banners/dunes.jpg',
    },
    {
      value: 'harbour',
      label: 'Harbour',
      image: '/images/banners/harbour.jpg',
    },
  ],
};
handleBanner(domEvent) {
  this.state.banner = domEvent.detail.data.value;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The options. Each is { value, label?, color?, image?, disabled? } and renders as a ui-swatch keyed by value.<br>`value` string — The option value. The group keys the swatch by it.<br>`label?` string — The accessible name. Empty keeps the value.<br>`color?` string — The fill colour.<br>`image?` string — A picture over the colour.<br>`disabled?` boolean — True ignores a press. |
| `value` | string | `''` | The selected value. A press writes it and emits swatch-group:change. A press on the selected swatch emits nothing. el.value reads and writes it; a write from code sends no event. |
| `size` | string | `'md'` | sm, md or lg sets the swatch diameter to 1.15rem, 1.5rem or 1.85rem, and the narrowest tile to 6rem, 8rem or 10rem. Anything else is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `shape` | string | `'circle'` | circle: dots in a wrapping row, the group as wide as they are. tile: wide tiles at --swatch-tile-ratio in an even grid that fills the group's width, as many columns as fit at the narrowest tile. Anything else is circle.<br>Values: `'circle'`, `'tile'` |
| `name` | string | `''` | Form name. A named group publishes the selected value, and nothing while it is empty. |
| `required` | boolean | `false` | The form rejects a group with nothing selected. |
| `disabled` | boolean | `false` | Blocks every swatch. An item's own disabled still applies while the group is enabled. A disabled fieldset does the same through formDisabled. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `swatch-group:change` | `value: string` |

## Notes

Single-select; `value` is the selected id. Emits swatch-group:change { value }.

## Tiles

shape tile is for a choice that is a picture worth seeing whole: a profile banner, a cover, a background. The tiles divide the group's width into equal columns, so a short last row keeps the tile size rather than stretching. The selected tile carries the same ring as a circle.

## Form

Extends FormControl. A named group publishes the selected value, and nothing while it is empty; required then sets valueMissing. A reset puts back the value it held when it connected. The validity anchor is the selected swatch's button, else the first swatch's.

## Related

- `ui-swatch`
- `ui-color-picker`
- `ui-toggle-group`

</i0-component-readme>
