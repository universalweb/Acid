<i0-component-readme name="image-cell" tag="ui-image-cell" version="2.1.2">

# image-cell — `ui-image-cell`

| Field | Value |
| --- | --- |
| **Tag** | `ui-image-cell` |
| **Class** | `UIImageCell` |
| **Version** | 2.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

One picture in a grid, with a glass caption, that fades in over a skeleton and zooms in a frame that stays put. Under the pointer the picture grows to 1.08 and the art edge's light line brightens. With an address it is a link. Without one, a press selects it.

## Installation / Usage

### Basic

```html
<ui-image-cell
  .state.src=${this.state.src}
  .state.alt=${'A small white robot in a blue UWC cape'}
  .state.caption=${'Robot friend'}
  @image-cell:select=${this.handleSelect}></ui-image-cell>
```

```js
// image-cell:select detail.data is index, selected and item. item carries src, alt, caption and href.
static state = {
  src: '/images/robot-frien.jpg',
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.item.src;
}
```

## Examples

### A link

```html
<ui-image-cell
  .state.src=${'/images/mino-viat-gundum.jpg'}
  .state.alt=${'Mino the cat in mech armour'}
  .state.caption=${'A link to UIImage'}
  .state.href=${'/media/UIImage/'}></ui-image-cell>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | string | `''` | The picture's address. A new one shows the skeleton again until that picture loads or fails. |
| `alt` | string | `''` | Text for the picture when it does not load. |
| `caption` | string | `''` | Words on the glass band at the foot. Empty draws no band. |
| `href` | string | `''` | Set, the cell is a link. Empty, it is a button and a press emits image-cell:select. |
| `index` | number | `0` | The picture's place. ui-image-list writes it. |
| `selectable` | boolean | `false` | A press picks the cell, and a press on a picked cell lets it go. A check disc shows. The list sets it while selection is single or multiple. |
| `selected` | boolean | `false` | This picture is picked. The frame steps in to 0.88 and the check disc fills. A press flips it while selectable. Inside a list, the list writes it from its own picks. |
| `opensDialog` | boolean | `false` | A press opens a dialog. The button announces it, unless the cell is selectable. The list writes it from lightbox or opensDialog. |
| `outerCorners` | string | `''` | The cell's corners that are corners of the set, space separated: start-start, start-end, end-start, end-end. Each takes --image-cell-edge-radius. Empty keeps every corner the cell's own. |
| `artEdge` | boolean | `true` | The dark rim and the light line round the picture. False drops both, so cells that meet edge to edge show no seams. |
| `naturalAspect` | boolean | `false` | The cell takes its picture's own shape instead of the list's ratio. width and height size it before the load, else the loaded size, and a square until then. |
| `width` | number | `0` | The picture's width in pixels, when the item knows it. It sizes the cell before the picture loads. |
| `height` | number | `0` | The picture's height in pixels, when the item knows it. It sizes the cell before the picture loads. |
| `loadedWidth` | number | `0` | The loaded picture's width in pixels, read at its load. A new src clears it. |
| `loadedHeight` | number | `0` | The loaded picture's height in pixels, read at its load. A new src clears it. |
| `loaded` | boolean | `false` | The picture has loaded or failed. The image's load and error events write it, and a new src clears it. |

## Events

| Name | Data |
| --- | --- |
| `image-cell:select` | `index: number, selected: boolean, item: object` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--image-cell-aspect` | `1 / 1` | The cell's ratio. The list writes it on the grid from aspect. |
| `--image-cell-fit` | `cover` | How the picture fills the cell. The list writes it on the grid from fit. |
| `--image-cell-radius` | `var(--radius-md)` | The corner. The list writes it on the grid from radius. |
| `--image-cell-edge-radius` | `var(--radius-md)` | The radius of a corner the list names in outerCorners. Other corners keep --image-cell-radius. |
| `--image-cell-check-rest` | `0` | 1 while the list holds a pick, so the check disc shows on every selectable cell. The list writes it on the grid. |
| `--image-cell-caption-filter` | `blur(0.75rem) saturate(1.2)` | The glass of the caption band. |

## Look

Under the pointer, and under the keys, the picture grows to 1.08 inside a frame that stays put, and the art edge's light line brightens. A focused cell draws its ring on ::after. The caption is a glass band. A check disc waits at the start corner of a cell that can be picked, and a picked picture's frame steps in to 0.88.

## Loading

A ui-skeleton covers the picture until its load or error event. A new src shows the skeleton again.

## Related

- `ui-image-list`
- `ui-skeleton`

</i0-component-readme>
