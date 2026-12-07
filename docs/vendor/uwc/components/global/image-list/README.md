<i0-component-readme name="image-list" tag="ui-image-list" version="2.2.0">

# image-list — `ui-image-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-image-list` |
| **Class** | `UIImageList` |
| **Version** | 2.2.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

A set of pictures laid as a grid, an edge-to-edge mosaic, or a masonry of each picture's own shape. A picture zooms in a frame that stays put, its caption is a glass band, and it fades in over a skeleton. A press picks a picture, opens it, or follows its link. The list joins a form only while selection is single or multiple, submitting value or one entry per values item, and selection none submits nothing.

## Installation / Usage

### Basic

```html
<ui-image-list
  .state.items=${this.state.pictures}></ui-image-list>
```

```js
static state = {
  pictures: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
      caption: 'Robot friend',
    },
    {
      id: 'coin',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
      caption: 'Mino holds a coin',
    },
  ],
};
```

## Examples

### Picking

```html
<ui-image-list
  .state.selection=${'multiple'}
  .state.items=${this.state.pictures}
  @image-list:change=${this.handlePick}></ui-image-list>
```

```js
// image-list:change detail.data is values: the picked ids, in the order they were picked.
// image-list:select detail.data is index and item, on every press that is not a link.
static state = {
  pictures: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
      caption: 'Robot friend',
    },
    {
      id: 'coin',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
      caption: 'Mino holds a coin',
    },
  ],
  picked: [],
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}
```

### Lightbox

```html
<ui-image-list
  .state.lightbox=${true}
  .state.items=${this.state.pictures}
  @image-list:open=${this.handleOpen}></ui-image-list>
```

```js
// image-list:open detail.data is index and item.
// image-list:close detail.data is index.
static state = {
  pictures: [
    {
      id: 'robot',
      src: '/images/robot-frien.jpg',
      alt: 'A small white robot in a blue UWC cape',
      caption: 'Robot friend',
    },
  ],
  index: 0,
};
handleOpen(domEvent) {
  this.state.index = domEvent.detail.data.index;
}
```

### A link

```html
<ui-image-list
  .state.items=${this.state.pictures}></ui-image-list>
```

```js
static state = {
  pictures: [
    {
      id: 'image',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour',
      caption: 'UIImage',
      href: '/media/UIImage/',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The pictures, in order. The list draws one ui-image-cell per item.<br>`id?` string — The pick's id. Without one the list uses src.<br>`src` string — The picture's address.<br>`alt?` string — Text for the picture when it does not load.<br>`caption?` string — Words on the glass band. Empty draws no band.<br>`href?` string — Set, the cell is a link and a press emits nothing.<br>`width?` number — The picture's width in pixels. Masonry sizes the cell from it before the picture loads.<br>`height?` number — The picture's height in pixels. Masonry sizes the cell from it before the picture loads. |
| `layout` | string | `'grid'` | grid, mosaic or masonry. Anything else is grid. grid keeps a gap and rounds every cell. mosaic lays the pictures edge to edge with no gap, and rounds only the set's outer corners. masonry runs on ui-collection's virtual masonry, so each picture keeps its own shape, mounts near the view and scrolls. It reads minimumColumnWidth only. The fixed columns count does not apply.<br>Values: `'grid'`, `'mosaic'`, `'masonry'` |
| `minimumColumnWidth` | string | `'10rem'` | The narrowest a column may be when columns is 0. The list fits as many as the width holds. |
| `columns` | number | `0` | A count above 0 fixes the columns and wins over minimumColumnWidth, on grid and mosaic. 0 leaves the count to the width. Masonry reads minimumColumnWidth only. The fixed columns count does not apply. |
| `maxHeight` | string | `null` | A CSS length that bounds a masonry list, so the pictures scroll inside it. null grows with them, and the page scrolls. |
| `gap` | string | `'sm'` | A gap token between cells: none, 2xs, xs, sm, md, base, lg or xl. mosaic passes none. Other words are forwarded as written.<br>Values: `'none'`, `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'base'`, `'lg'`, `'xl'` |
| `aspect` | string | `'1 / 1'` | The ratio of every cell. The list writes it as --image-cell-aspect on the grid. |
| `fit` | string | `'cover'` | How the picture fills the cell: cover or contain. Anything else is cover. Written as --image-cell-fit.<br>Values: `'cover'`, `'contain'` |
| `radius` | string | `'md'` | The corner: none, sm, md or lg. Anything else is md. Written as --image-cell-radius.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'` |
| `selection` | string | `'none'` | none, single or multiple. A press then picks the cell instead of opening it. Anything else is none. The list joins a form only while this is single or multiple.<br>Values: `'none'`, `'single'`, `'multiple'` |
| `value` | string | `''` | The picked id under single selection. A second press on that picture clears it. |
| `values` | array | `[]` | The picked ids under multiple selection, in the order they were picked. |
| `lightbox` | boolean | `false` | A press that is not a pick opens the pictures in ui-media-lightbox, at the one pressed. |
| `opensDialog` | boolean | `false` | A host that opens its own dialog on image-list:select sets this, so each cell announces the dialog. The list opens nothing of its own. |
| `open` | boolean | `false` | True while the lightbox is open. The list writes it. |
| `activeIndex` | number | `0` | The picture the lightbox is on. |
| `aria` | object | `{}` | The names passed through to the grid or the collection. |
| `name` | string | `''` | Form name. A named list submits the pick while selection is single or multiple, and nothing while selection is none or the pick is empty. |
| `required` | boolean | `false` | The form rejects a list with nothing picked. An empty value, or an empty values list, counts as empty. |
| `disabled` | boolean | `false` | Blocks the control. A disabled fieldset does the same through formDisabled. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Extra cells beside the items. |

## Events

| Name | Data |
| --- | --- |
| `image-list:select` | `index: number, item: object` |
| `image-list:change` | `value: string, values: string[]` |
| `image-list:open` | `index: number, item: object` |
| `image-list:close` | `index: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `show(index)` |  | Opens the lightbox at that picture. Does nothing while lightbox is off, or when that place has no picture.<br>`index` number — The picture's place in items. |
| `hide()` |  | Closes the lightbox. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--image-cell-aspect` | `1 / 1` | Every cell's ratio, written on the grid from aspect. |
| `--image-cell-fit` | `cover` | How the picture fills the cell, written on the grid from fit. |
| `--image-cell-check-rest` | `0` | 1 while any picture is picked, so every check disc shows. 0 while none are. |
| `--image-cell-radius` | `var(--radius-md)` | The cell's corner, from radius: none, sm, md or lg. |

## Layout

layout grid keeps a gap and rounds every cell, on ui-grid. mosaic lays the pictures edge to edge with no gap, and rounds only the set's outer corners, named by outerCorners from core gridPack, so a short last row steps down on soft corners. masonry runs on ui-collection's virtual masonry: each item's width and height size the cell before it loads, the pictures scroll in the page or inside maxHeight, and it reads minimumColumnWidth only. The fixed columns count does not apply.

## Columns

columns above 0 fixes the count and wins over minimumColumnWidth, on grid and mosaic. At 0 the list fits as many columns as the width holds, none narrower than minimumColumnWidth, which starts at 10rem. Masonry reads minimumColumnWidth only.

## Picking

selection single writes value to the picked id, and a second press on that picture clears it. image-list:change then carries value. selection multiple writes values, the picked ids in the order they were picked, and a second press takes that one out. image-list:change then carries values. Either way the press also emits image-list:select with index and item. A picture with an href is a link and emits nothing.

## Lightbox

With lightbox on, a press that is not a pick opens ui-media-lightbox at that picture. show(index) opens it and emits image-list:open with index and item. hide() closes it. image-list:close carries index. opensDialog tells each cell that a press opens a dialog the list itself does not own, which is how ui-gallery uses the grid. While any picture is picked the grid's --image-cell-check-rest is 1, so every check disc shows.

## Related

- `ui-image-cell`
- `ui-grid`
- `ui-collection`
- `ui-media-lightbox`

</i0-component-readme>
