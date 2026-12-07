<i0-component-readme name="button-group" tag="ui-button-group" version="2.0.5">

# button-group — `ui-button-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-button-group` |
| **Class** | `UIButtonGroup` |
| **Version** | 2.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-button-group — visually attaches buttons into one segmented control (shared edges, squared inner corners, inset hairline seams). items renders the rows and hides the default slot. An entry with icon and no face text is a ui-icon-button. Any other entry is a ui-button, including an icon-only face (leadicon, no text). variant, tone, size, fill, iconSize, and hoverVariant on the group fill a row that omits that key. hoverVariant defaults to empty. radius is square, rounded, or circle and sets the end caps. Empty is rounded. circle: true is circle. A row that sets radius or circle keeps it. Size is xs, sm, md, or lg, the same steps as ui-button. fill inset grows a core on an icon row. iconSize overrides the glyph only. An empty items list shows slotted buttons. Do not mix both. Presentation only — no selection state (that is ui-toggle-group). A row click emits button-group:click { index, value } when that row emits button:click or icon-button:click. Disabled and loading rows stay silent.

## Installation / Usage

### Basic

```html
  <ui-button-group>
    <ui-button>Day</ui-button>
    <ui-button>Week</ui-button>
  </ui-button-group>
  <ui-button-group .state.variant=${'solid'} .state.tone=${'primary'} .state.items=${[
    { text: 'Day', value: 'day' },
    { icon: 'settings', tooltip: 'Settings', value: 'settings' },
  ]}></ui-button-group>
```

```js
  import { UIButtonGroup } from './index.js';
  const host = new UIButtonGroup({
    variant: 'solid',
    tone: 'primary',
    items: [
      { text: 'Day', value: 'day' },
      { icon: 'settings', tooltip: 'Settings', value: 'settings' },
    ],
  });
  document.body.append(host);
```

## Examples

### Edge

```html
<ui-button-group
  .state.edge=${'bottom'}
  .state.variant=${'ghost'}
  .state.items=${this.state.actions}
  @button-group:click=${this.handleAction}></ui-button-group>
```

```js
// button-group:click detail.data is index and value.
static state = {
  picked: '',
  actions: [
    {
      text: 'Report',
      value: 'report',
    },
    {
      text: 'Rerun',
      value: 'rerun',
    },
  ],
};
handleAction(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}
```

### Iris

```html
<div data-direction="row" data-wrap data-gap="sm">
  <ui-button-group .state.variant=${'outline'} .state.hoverVariant=${'iris'} .state.items=${this.state.ranges}></ui-button-group>
  <ui-button-group .state.variant=${'outline'} .state.hoverVariant=${'iris'} .state.items=${this.state.marks}></ui-button-group>
</div>
```

```js
static state = {
  ranges: [
    {
      text: 'Day',
      value: 'day',
    },
    {
      text: 'Week',
      value: 'week',
    },
    {
      text: 'Month',
      value: 'month',
    },
  ],
  marks: [
    {
      icon: 'bold',
      tooltip: 'Bold',
      value: 'bold',
    },
    {
      icon: 'italic',
      tooltip: 'Italic',
      value: 'italic',
    },
    {
      icon: 'underline',
      tooltip: 'Underline',
      value: 'underline',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Row state objects, plus an optional value and key. key names the row when values can repeat; otherwise the value does, then the position. An entry with icon and no face text renders ui-icon-button. Any other entry renders ui-button, including leadicon with no text. A non-empty list hides the default slot. Do not mix items and slotted buttons.<br>`key?` string — Names the row when values can repeat. Empty lets the value name it, then the position.<br>`value?` string — The row value on button-group:click. It names the row when key is absent.<br>`text?` string — Face words. A row with an icon and no face words is a ui-icon-button.<br>`icon?` string — A ui-icon name. With no text, leadicon, or trailicon, the row is a ui-icon-button.<br>`leadicon?` string — A glyph before the words. It keeps the row a ui-button.<br>`trailicon?` string — A glyph after the words. It keeps the row a ui-button.<br>`tooltip?` string — Hover content. An icon row with no words is named by it.<br>`variant?` string — The row variant. A set key wins over the group.<br>`tone?` string — The row tone. A set key wins over the group.<br>`size?` string — xs, sm, md, or lg. A set key wins over the group.<br>`fill?` string — The row fill. inset grows a core on an icon row. A set key wins over the group.<br>`iconSize?` string — The glyph size. A set key wins over the group.<br>`hoverVariant?` string — The hover face. A set key wins over the group.<br>`radius?` string — square, rounded, or circle. A row that sets it keeps it.<br>`circle?` boolean — Circle caps. A row that sets it keeps it. |
| `variant` | string | `''` | Paint forwarded to a row that does not set variant. Empty leaves each row on its component default. Any other word is set on the row.<br>Values: `''`, `'solid'`, `'outline'`, `'ghost'`, `'link'`, `'icon'` |
| `tone` | string | `''` | Paint forwarded to a row that does not set tone. Empty leaves each row on its component default. Any other word is set on the row.<br>Values: `''`, `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `size` | string | `''` | Paint forwarded to a row that does not set size. The face changes. Empty leaves each row on its component default. Any other word is set on the row.<br>Values: `''`, `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `radius` | string | `''` | End-cap radius. square is no corner. circle is a pill. Empty and rounded are the slight corner. data-radius on the cluster. A row that sets radius or circle keeps its own. Any other word is the slight corner.<br>Values: `''`, `'square'`, `'circle'` |
| `circle` | boolean | `false` | True is data-radius circle. |
| `fill` | string | `''` | Forwarded to a row that does not set fill. inset paints a core that uses the row radius and grows to the border on hover. core is that core with no ring. An inset cluster keeps each row's border, the ring the core sits in, and each row overlaps the one before by that border, so a join is one line. Empty and any other word are a normal fill.<br>Values: `''`, `'inset'`, `'core'` |
| `iconSize` | string | `''` | Forwarded to a row that does not set iconSize. Empty lets the glyph follow the button size. Any other word does the same.<br>Values: `''`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `hoverVariant` | string | `''` | A group paint key. Empty leaves each row on its own hoverVariant. A set value fills each row that does not set its own. Any other word is wash on the row.<br>Values: `''`, `'wash'`, `'iris'`, `'spotlight'` |
| `orientation` | string | `'horizontal'` | vertical stacks the buttons and rounds the block edges. Any other word is horizontal.<br>Values: `'horizontal'`, `'vertical'` |
| `edge` | string | `''` | Built into an edge of the container, which clips the cluster to its own radius. bottom spans the bottom edge: the rows share its width on a strip, with a hairline toward the body and a seam the full height between rows. bottom-end and bottom-start keep each row as wide as its words, padded like a body, in that corner. The corners on the container's walls are square; a corner cluster rounds only the corner that faces the body, with radius. No cluster ring. Horizontal only. Empty, any other word, and every edge on a vertical group is a free-standing cluster. Mirrored to host data-edge.<br>Values: `''`, `'bottom'`, `'bottom-start'`, `'bottom-end'` |
| `aria` | object | `{}` | Screen-reader attributes on the group. An empty object leaves it unnamed. aria.label names it.<br>`label?` string — Names the group. Empty leaves it unnamed. |
| `outlineCluster` | boolean | `false` | Read from the rows, not set by a host. True when a row is outline. Renders data-outline, which draws one cluster ring. |
| `linkCluster` | boolean | `false` | Read from the rows, not set by a host. True when every row is link. Renders data-links and data-gap base, so the links sit apart with a separator between them. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Slotted ui-buttons. Shown when items is empty. A non-empty items list replaces this slot. |

## Events

| Name | Data |
| --- | --- |
| `button-group:click` | `index: number, value: any` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--button-group-edge-size` | `--surface-header-min-block-size (bottom) or --control-size-md (a corner)` | Block size of a cluster built into an edge. The rows stretch to it. |

## Notes

Works across the shadow boundary by setting the inherited `--ui-button-radius` custom property on each row, which its inner <button> honours, including through a ui-icon-button host. `--ui-button-group-radius` follows the same caps, so a circle row is the end segment rather than a second disc. data-radius on the cluster picks the cap: square is 0, rounded is `--radius-md`, circle is a pill. Inner joins stay square. Joins use an inset hairline (`--button-group-seam`) instead of an overlapping border. Every cluster drops the per-button border (`--ui-button-border-width: 0`), and an outline cluster draws one ring. An inset cluster is the exception: an inset face is its border ring with a core inside, so each row keeps its border, overlaps the row before by 1px, and draws no seam over the join. A link has no padding, so a cluster of links takes data-gap base and moves each seam into the middle of that gap as a muted separator (`--button-seam-color`). Circle rows set `--ui-button-circle-ratio: auto`, so a circle cluster keeps pill caps instead of a row of discs. Generated rows use the same rules as slotted rows. The slot stays the last sibling, so caps use :not(slot) rather than :first-of-type, and a mixed ui-button / ui-icon-button cluster still joins. Do not mix items and slotted buttons. Group paint (variant, tone, size, fill, iconSize, radius) written after the rows exist reaches them; a row that sets the key keeps its own. Clearing a group value back to empty leaves the rows with the paint they have.

## Corners

The cluster's four outer corners are logical: `--_cap-start-start`, `--_cap-start-end`, `--_cap-end-end` and `--_cap-end-start`, each the cap by default. The radius shorthand is physical, so they map to the top-left, top-right, bottom-right and bottom-left corners per direction, and in a right-to-left page the first row rounds its right side. The end caps and the lone row read them, never the cap itself.

## Edge

`edge` builds the cluster into its container's edge, as ui-tracker's detail panel does with its actions. The container clips its children to its radius (`overflow: clip`), puts the cluster last, and pads its body instead of the cluster. The host becomes a block as wide as the container. `bottom` drops `data-inline` and the rows share the width (`flex: 1 1 0`) on `--strip-fill`, under a `--strip-rule` hairline; ghost rows show the strip, and a solid row paints its own face. A corner squares every corner on a wall and rounds the one that faces the body, and each row's words keep a body's inline padding (`--surface-padding-inline`, through the row's button part; generated ui-button rows only, since a slotted row's part cannot be reached). `--button-group-edge-size` sets the height. The rows have no border in an edge, so an outline row reads as its words alone: use ghost or solid.

</i0-component-readme>
