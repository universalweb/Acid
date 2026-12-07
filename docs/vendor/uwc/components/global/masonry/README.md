<i0-component-readme name="masonry" tag="ui-masonry" version="1.1.2">

# masonry — `ui-masonry`

| Field | Value |
| --- | --- |
| **Tag** | `ui-masonry` |
| **Class** | `UIMasonry` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-masonry — Items of uneven height packed into columns, like a pinboard. It packs its slotted children. engine columns (the default) is native CSS multicolumn: items run down a column, then the next, and a child with data-span all breaks across. engine packed is the reading-order packer ui-collection uses: each child goes to the shortest column. A long list still belongs on ui-collection, which mounts only the cards near the view.

## Installation / Usage

### Basic

```html
<ui-masonry .state.columns=${this.state.columns} .state.gap=${'md'}>
  <p>One</p>
  <p>Two</p>
  <p>Three</p>
</ui-masonry>
```

```js
static state = {
  columns: 3,
};
```

## Examples

### A minimum column width

```html
<ui-masonry .state.minimumColumnWidth=${'10rem'} .state.gap=${'md'}>
  <p>One</p>
  <p>Two</p>
</ui-masonry>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | number | `3` | Column count when minimumColumnWidth is empty. |
| `minimumColumnWidth` | string | `''` | A CSS length. Columns no narrower than this; wins over columns (--masonry-column-width). |
| `gap` | string | `1rem` | A gap token (none, 2xs, xs, sm, md, base, lg, xl) or any CSS length. Empty is 1rem. Lands on the host as --masonry-gap. |
| `engine` | string | `columns` | columns is native CSS multicolumn. packed places each child on the shortest column, the same packer ui-collection uses. Any other word is columns.<br>Values: `'columns'`, `'packed'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | The children packed down the columns. A child with data-span="all" spans every column. |

## Notes

engine columns is the zero-JS path. Multicol fills COLUMN-MAJOR (top-of-col-1 → bottom-of-col-1 → top-of-col-2). Visual order is not left-to-right reading order. Correct for galleries / pin boards / mixed-height dashboards. Strict row-major 2-D placement is `ui-grid`. `grid-auto-flow: dense` is NOT this: dense backfills holes inside grid tracks, it does not pull items up past a row band. Native `grid-template-rows: masonry` is not shipped; this primitive does not depend on it and must not auto-flip when it lands (that would invert reading order). Full-width breakout: child `data-span="all"` → `column-span: all`. Gap accepts the ui-stack token scale (`md`) or a CSS length (`1rem`).

## Reading order

engine packed uses the same packer as ui-collection layout masonry (`packMasonry` in core/layout/masonry.js). Each slotted child goes to the shortest column, and a tie goes to the column at the inline start, so the children read across. The component measures them and writes position, inline-size and the insets. data-span all stays on the columns engine. A long list still belongs on ui-collection, which keeps only the cards near the view mounted.

</i0-component-readme>
