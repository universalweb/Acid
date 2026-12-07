<i0-component-readme name="app-bar" tag="ui-app-bar" version="1.4.5">

# app-bar — `ui-app-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-app-bar` |
| **Class** | `UIAppBar` |
| **Version** | 1.4.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

The top bar. A fixed header with start, center, and end slots. The brand sits at the start or in the center, and folds away while it shows elsewhere. items draw icon buttons in the end, and the trailing slot comes after them. float 'items' draws no bar: each region floats as its own pill.

## Installation / Usage

### Basic

```html
<ui-app-bar .state.items=${this.state.actions}>
  <span slot="center">Atlas</span>
</ui-app-bar>
```

```js
static state = {
  actions: [
    {
      icon: 'search',
      tooltip: 'Search',
    },
  ],
};
```

## Examples

### Flush

```html
<ui-app-bar .state.float=${false} .state.glass=${false}>
  <span slot="start">Atlas</span>
</ui-app-bar>
```

### Floating items

```html
<ui-app-bar .state.float=${'items'} .state.items=${this.state.actions}>
  <span slot="start">Atlas</span>
</ui-app-bar>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | End actions. Each is an icon button: { icon, tooltip?, active?, disabled? }. An item with hidden is omitted. renderItem replaces the row component.<br>`icon` string — A ui-icon name for the button.<br>`tooltip?` string — Hover content. It names an icon-only button.<br>`active?` boolean — Paints the button as on.<br>`disabled?` boolean — Disables the button.<br>`hidden?` boolean — Omits the button. |
| `renderItem` | function\|null | `null` | A custom element constructor for items. null draws an icon button. |
| `float` | boolean\|'items' | `true` | true: inset from the edges at rest, and scrolling sets data-scrolled, which docks it flush. false: docked flush. 'items': no bar; the start, center and end regions each float as their own pill at the resting inset and never dock. An empty region shows no pill. merge molds the pills into one bar while the page is scrolled. ScrollDock's threshold is 8px, the same as scroll-report.<br>Values: `true`, `false`, `'items'` |
| `merge` | boolean | `true` | float 'items' only. While the page is scrolled the pills mold into one compact bar, centred at the top, and scrolling back parts them. false keeps them apart. |
| `contentWidth` | string | `'full'` | full runs the regions the bar's width. measure holds them to the page's measured column, centred, as a ui-section does: the bar still spans the page, floating or docked, and floating items still merge. Empty is full. Any other word is full. The host mirrors it as data-content-width, and the bar publishes the measure as --app-bar-measure.<br>Values: `'full'`, `'measure'` |
| `glass` | boolean | `true` | A translucent, blurred fill on the surface that floats: the bar, or each pill under float 'items'. false paints --topbar-bg. |
| `brandPosition` | string | `'start'` | start or center. The brand slot sits in that region. In start it follows whatever the start slot holds, so a menu leads the brand. In center it leads the center slot, and the bar centres that region on the whole bar. Empty is start. Any other word is start. The host mirrors it as data-brand-position.<br>Values: `'start'`, `'center'` |
| `data-brand-away` | boolean | `false` | Presence. Set while the brand shows elsewhere, such as on a docked rail beside the bar. The bar folds its own brand away. Clearing it brings the brand back. |

## Slots

| Name | Description |
| --- | --- |
| `start` | Leading content. |
| `center` | The middle. |
| `end` | Trailing content, before the items. |
| `trailing` | The bar's last content, after the items: an account menu or an avatar. |
| `brand` | The wordmark. It lands in the start region or the center region, whichever brandPosition names. The other fold stays empty and hidden. An empty slot hides both folds. |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `setScrollRoot(scrollRoot)` | `void` | Point the bar at the scroller it docks to. An element is that scroller. nearest finds one. global uses the page.<br>`scrollRoot` Element\|string — The scroller, or nearest, or global. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--top-bar-edge-inline-start` | `0px` | Where another region's reach ends on the inline start. At rest the bar sits --top-bar-gap past it. Docked, the bar sits on it. Standalone chrome keeps 0. |
| `--top-bar-edge-inline-end` | `0px` | Where another region's reach ends on the inline end. At rest the bar sits --top-bar-gap past it. Docked, the bar sits on it. Standalone chrome keeps 0. |
| `--top-bar-gap` |  | :root. Floating inset. Docked chrome sets the inset to 0. |
| `--top-bar-radius` |  | :root. Resting corner radius. Docked chrome forces a square bar. |
| `--top-bar-padding-block` |  | :root. Block padding. It grows --top-bar-block-size; it is not added again on top of the border box. |
| `--top-bar-border-width` |  | :root. Border on each edge, counted inside --top-bar-block-size. The bar's border declaration reads this same token. |
| `--top-bar-offset` |  | :root. Resting offset: gap plus block size. Does not change when the bar docks. |
| `--top-bar-offset-live` |  | :root defaults to the resting offset. A docked scroll root sets it to --top-bar-block-size. Sticky chrome reads this name. |
| `--top-bar-clearance` |  | :root. Resting offset plus --space-4. Shell padding (sidebar, app-layout, stage) uses this so content keeps its breathing room. |
| `--topbar-bg` |  | The bar fill. The theme supplies it. |
| `--topbar-border` | `var(--dark-divider)` | The bar's border color. |
| `--top-bar-block-size` |  | Minimum block size of the bar. The theme supplies it. |
| `--top-bar-shadow` | `0 0.75rem 2.5rem rgb(0 0 0 / 0.18), inset 0 1px 0 rgb(255 255 255 / 0.06)` | The lift under the floating surface: the bar at rest, or each pill. |
| `--top-bar-item-radius` | `calc(var(--top-bar-block-size) / 2)` | Corner radius of each pill under float 'items'. The default rounds the ends fully. |
| `--top-bar-item-padding-inline` | `var(--space-5)` | Inline padding of the start and center pills. |
| `--top-bar-end-padding-inline` | `var(--space-2)` | Inline padding of the end pill. Its icon buttons already pad each glyph. |
| `--app-bar-padding-inline` | `var(--space-6)` | The bar's inline padding, where its regions start inside its border. |
| `--app-bar-inset-inline-start` | `calc(var(--top-bar-edge-inline-start, 0px) + var(--top-bar-gap))` | Published. The bar's inset from its containing block's start edge: --top-bar-gap past the edge at rest, the edge itself docked. The bar sits on it. |
| `--app-bar-inset-inline-end` | `calc(var(--top-bar-edge-inline-end, 0px) + var(--top-bar-gap))` | Published. The bar's inset from its containing block's end edge, as the start inset is. |
| `--app-bar-content-inset` | `calc(var(--top-bar-border-width) + var(--app-bar-padding-inline))` | Published. From the bar's outer edge to where its regions start. Under float 'items' each pill pads its own region, so it is --top-bar-item-padding-inline. |
| `--app-bar-measure` | `100%` | Published. The measure the regions keep to: 100% while they run the bar's width, --section-measure (72rem) under contentWidth measure. |

## Chrome offset

--top-bar-height stays the row floor. --top-bar-block-size is that floor plus padding and the border on both sides, and it is the bar's min-block-size — content may grow the box past it. --top-bar-offset is the resting gap plus that box, so the resting painted bottom is the offset. --top-bar-clearance adds --space-4 for shell padding. --top-bar-offset-live is the offset while the bar floats and the block size while data-scrolled is set, so sticky heads sit on the bar's bottom edge in either state. Docked chrome still zeroes the inset and the radius. --top-bar-edge-inline-start and --top-bar-edge-inline-end are where another region's reach ends. At rest the bar sits --top-bar-gap past that edge. Docked, it sits on the edge. The inset moves on --duration-slow and --ease-out.

## ScrollDock

Float / dock via ScrollDock (`state.float` / `state.glass` / `setScrollRoot`).

## Floating items

float 'items' keeps the bar's box and paints none of it. The start, center and end regions each become a pill --top-bar-block-size tall at --top-bar-gap, so the pills' painted bottom is --top-bar-offset and stage padding and sticky heads need no change. The pills never dock, so data-scrolled is never set and --top-bar-offset-live stays the resting offset. attachDock clears data-scrolled. With merge it still attaches a ScrollDock, and that dock writes data-merged, never data-scrolled. Without merge it attaches no dock. A stale data-scrolled would pull the pills to the edges and drop a scroll root's live offset under them, so the live offset stays the resting one. The pointer passes through the empty bar between the pills. glass frosts each pill instead of the bar. Icon buttons inside a pill stay flat: the app bar's no-wash rules still apply.

## Merge

With float 'items' and merge, scrolling the page sets data-merged (ScrollDock, which never sets data-scrolled here). Each pill slides on translate to its measured place in one compact bar centred at the top, on --duration-slow and --ease-spring-subtle. A bridge that spans the pills unseen at rest fades in and closes with them, so the page between the pills fills as they meet, and then each pill's face dissolves into it. The merged bar takes every press between its parts. Parting, the faces return at once and the bridge thins as the pills leave. The places are measured from the pills at rest and re-measured when they resize (mergeGeometry, never set by hand). glass false fills the merged bar with --topbar-bg like the pills.

## Contained contents

contentWidth measure puts the start, center and end regions in a ui-section with no padding of its own, so they keep to --section-measure and line up with a page whose content sits in the same column. The bar's fill, float and dock are unchanged.

## Brand

The brand slot sits in the start or the center, and the host mirrors that as data-brand-position. In start the fold follows the start slot, so the gap to the menu sits inside the fold. In center the fold leads the center slot and the start and end regions share the rest of the bar. data-brand-away folds the brand away: it shrinks, blurs and fades toward the start, then its room folds on --duration-slow. Coming back, the room opens and the brand resolves into it on --ease-spring-subtle. A folded brand takes no focus, and a folded brand leaves no gap behind it.

## Published lengths

The bar publishes where its regions start (--app-bar-content-inset) and the measure they keep to (--app-bar-measure), with its own insets (--app-bar-inset-inline-start, --app-bar-inset-inline-end). Custom properties inherit through a slot, so what is slotted into the bar reads them: a ui-nav-section wide panel opened from the bar starts its columns on the bar's content edge, at its measure, at every width. The bar's own inset and padding read the same lengths, so the two never drift apart.

</i0-component-readme>
