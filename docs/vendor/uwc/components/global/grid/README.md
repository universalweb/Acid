<i0-component-readme name="grid" tag="ui-grid" version="1.1.4">

# grid — `ui-grid`

| Field | Value |
| --- | --- |
| **Tag** | `ui-grid` |
| **Class** | `UIGrid` |
| **Version** | 1.1.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-grid — 2-D CSS Grid layout primitive. WHY GRID, NOT FLEXBOX: ui-stack already covers 1-D (row / column) via flex. Flexbox has no 2-D placement and no hole-filling. Grid is the 2-D / app-shell engine (explicit tracks, named `grid-template-areas`, item spans). `flow: dense` is `grid-auto-flow: row dense`.

## Installation / Usage

### Basic

```html
  <ui-grid .state.columns=${3} .state.gap=${'md'}>
    <section>A</section>
    <section data-span="2">wide</section>
    <section>C</section>
  </ui-grid>
```

```js
  import { UIGrid } from './index.js';
  const grid = new UIGrid({ minimumColumnWidth: '15rem', rules: true });
  document.body.append(grid);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | number | `0` | 1–12 ride the generated data-columns rule. 0 is auto-fit at the 14rem floor (or at minimumColumnWidth); above 12 is freeform on --grid-columns. |
| `minimumColumnWidth` | string | `''` | A CSS length. Auto-fit columns no narrower than this; wins over columns. |
| `rows` | string | `''` | Freeform grid-template-rows, written to --grid-rows. |
| `areas` | string | `''` | Freeform grid-template-areas, written to --grid-areas. |
| `gap` | string | `md` | The space between cells. rules forces none whatever this says. Any other word sets no gap.<br>Values: `'none'`, `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'base'`, `'lg'`, `'xl'` |
| `flow` | string | `row` | How the cells fill the tracks. dense and row-dense both pack along the row and backfill holes; that is not masonry packing. Any other word stays on row.<br>Values: `'row'`, `'column'`, `'dense'`, `'row-dense'`, `'column-dense'` |
| `align` | string | `stretch` | align-items. Any other word stretches the items.<br>Values: `'start'`, `'center'`, `'end'`, `'stretch'`, `'baseline'` |
| `justifyItems` | string | `stretch` | justify-items. Any other word sets no alignment, so the items stretch. data-justify on a grid is justify-content.<br>Values: `'start'`, `'center'`, `'end'`, `'stretch'`, `'normal'` |
| `autoRows` | string | `''` | Freeform grid-auto-rows, written to --grid-auto-rows. |
| `rules` | boolean | `false` | One hairline between cells and none around the grid. The cells meet, so the gap is none whatever gap says. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The cells. Each slotted element is one grid item; data-span and data-row-span on it widen it. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--grid-rule-color` | `the surface border colour` | The colour of the hairlines that rules draws. Set it on ui-grid or an ancestor. |

## Rules

rules draws one hairline between cells and none around the grid. Each cell draws its two end edges as borders, so a line is one layer of the colour and two lines never stack where they cross. The grid is one hairline larger than its host on those two sides and the host clips it, so the last column and the last row draw no outer line. A cell that is missing from a short last row draws nothing. Put the grid in a frame that draws the outside, such as a ui-surface with border, padding none and the radius you want: its border and the rules are the same colour. A cell that is a ui-card takes radius none, border false and elevation 0, and fills the height of its row. The host clips while rules is on, so a cell's shadow does not leave the grid.

## Notes

That backfills HOLES inside the grid's own row/column tracks. It does NOT pull items up past a row band, so a short card beside a tall one still leaves vertical dead space. Dense is not Pinterest / masonry packing. Native CSS masonry (`grid-template-rows: masonry`) is not shipped — do not write against it. Packing without JS is `ui-masonry` (CSS multicolumn; column-major on purpose). Full-width breakout: child `data-span="all"` → `grid-column: 1 / -1`. Item spans 2–6 via `data-span` / `data-row-span` (cap 6 — no unbounded rules). Every enumerated dim rides as a `data-*` ATTRIBUTE. `.grid` / `.gap-*` / `.col-span-*` already exist in `uwc.util` and would beat a class token. Gap tokens are the ui-stack scale (`none|xs|sm|md|lg|xl`), owned by util-layout.css — not re-declared here.

</i0-component-readme>
