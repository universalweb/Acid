<i0-component-readme name="app-layout" tag="ui-app-layout" version="1.2.2">

# app-layout — `ui-app-layout`

| Field | Value |
| --- | --- |
| **Tag** | `ui-app-layout` |
| **Class** | `UIAppLayout` |
| **Version** | 1.2.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

App-tier frame on one canvas. variant is standard, sidebar or floating, and an unknown value is standard. The layout sets each region's edges, so no region covers another. Content is the one scroll root and publishes where the page starts. An aside docks in its own column at the end from asideBelow up. Sidebar, dock and bar attributes are mirrored onto the host.

## Installation / Usage

### Shell

```html
  <ui-app-layout .state.variant=${'sidebar'}>
    <ui-app-bar slot="bar">
      <span slot="center">App</span>
    </ui-app-bar>
    <ui-sidebar slot="sidebar" .state.kind=${'flyout'} .state.hotkey=${''}></ui-sidebar>
    <p>Main</p>
    <ui-dock slot="dock" .state.orientation=${'horizontal'}></ui-dock>
    <ui-status-bar slot="status"></ui-status-bar>
  </ui-app-layout>
```

## Examples

### Aside

```html
<ui-app-layout .state.variant=${'sidebar'} .state.asideBelow=${'xxl'}
  @app-layout:aside-change=${this.handleAsideChange}>
  <ui-app-bar slot="bar">
    <ui-icon-button slot="start" .state.icon=${'menu'} @icon-button:click=${this.toggleSidebar}></ui-icon-button>
    <ui-text slot="center">App layout</ui-text>
  </ui-app-bar>
  <ui-sidebar slot="sidebar" #sidebar
    .state.kind=${'flyout'}
    .state.defaultOpen=${true}
    .state.items=${this.state.items}></ui-sidebar>
  <article>…</article>
  <nav slot="aside" aria-label="On this page">…</nav>
  <ui-status-bar slot="status" .state.items=${this.state.status}></ui-status-bar>
</ui-app-layout>
<!-- From xxl (1920px) up the aside docks in its own column. Below it the aside
     leaves the frame; asideBelow '' docks it at every width. -->
```

```js
// app-layout:aside-change detail.data carries docked.
static state = {
  asideDocked: false,
  items: [
    {
      linkId: 'home',
      label: 'Home',
      icon: 'house',
      href: '#home',
      active: true,
    },
    {
      linkId: 'projects',
      label: 'Projects',
      icon: 'folder',
      href: '#projects',
    },
  ],
  status: [
    {
      label: 'View',
      value: 'home',
    },
  ],
};
toggleSidebar() {
  this.refs.sidebar.toggle();
}
handleAsideChange(domEvent) {
  this.state.asideDocked = domEvent.detail.data.docked;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'standard'` | standard: the bar spans the top and the status bar the bottom, and the rail stands between them. sidebar: the rail runs the full height, and the bar and the status bar span the content beside it. floating: every region, including a docked aside, floats off the walls as a glass panel. Empty is standard. Any other word is standard. Reflects as data-variant.<br>Values: `'standard'`, `'sidebar'`, `'floating'` |
| `asideBelow` | string | `'xxl'` | The viewport bucket below which a filled aside leaves the frame. From that bucket up it docks in its own column at the end. Empty docks it at every width. xs is the first bucket, so nothing is below it and it docks at every width, the same as empty. Any word that is not a bucket does the same. The host writes data-viewport-width, and the aside follows that bucket.<br>Values: `''`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'xxl'` |

## Slots

| Name | Description |
| --- | --- |
| `bar` | Optional top bar. Presence sets host data-has-bar. A slotted bar with setScrollRoot is wired to this.scrollRoot. The bar's data-scrolled is mirrored as host data-bar-scrolled. |
| `sidebar` | Optional sidebar. Presence sets host data-has-sidebar. open, data-kind, data-fit, data-density, data-side, data-variant, data-brand and data-docked-size are mirrored onto the host as data-sidebar-open, data-sidebar-kind, data-sidebar-fit, data-sidebar-density, data-sidebar-side, data-sidebar-variant and data-sidebar-brand. data-docked-size becomes --app-layout-docked-size, the docked rail's room. |
| `aside` | Optional end column, part="aside". Presence sets host data-has-aside. From asideBelow up it docks in its own grid column (data-aside-docked) and the content ends at it. Below that bucket it leaves the frame. The content, the bar, the status bar and a control pinned to a corner keep clear of it. |
| `dock` | Optional dock. Presence sets host data-has-dock. The track is part="dock", padded for a pill. data-stretch mirrors as data-dock-stretch, and a stretched dock meets the edges. data-orientation selects the track. |
| `default` | Main content. Projected into the host `<main>`, which is the one scroll container (scrollRoot). |
| `status` | Optional status bar. Presence sets host data-has-status and pads the content with --bottom-bar-clearance. |

## Events

| Name | Data |
| --- | --- |
| `app-layout:aside-change` | `docked: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--app-layout-block-size` | `100svh` | Host block size. Preview frames set this so the layout does not consume the viewport. |
| `--app-layout-gutter` | `clamp(1.25rem, 3vw, 2.5rem)` | The page gutter. The content insets start here. A docked rail pushes its side out to a step past its reach. A drawer or the screen menu leaves the content full width. |
| `--app-layout-aside-width` | `clamp(14rem, 14vw, 18rem)` | The aside column's width. The sheet reads it as --app-layout-aside-size. Set it on the layout to change the column. |
| `--app-layout-aside` | `0px` | How far a docked aside reaches past an end rail. 0 while the aside is out of the frame. Docked, it is the aside size plus the layout's float gap. The bar, the status bar and the floating seats add it on the end side. |
| `--app-layout-inset-block-start` | `var(--app-layout-gutter-size)` | Where the page starts from the top of the scroll root. With a bar it is --top-bar-clearance. Set it on the layout to change the content's block-start padding. |
| `--app-layout-inset-block-end` | `var(--app-layout-gutter-size)` | Where the page starts from the bottom of the scroll root. With a status bar it is --bottom-bar-clearance, and a floating status bar adds the float gap. |
| `--app-layout-inset-inline-start` | `max(var(--app-layout-gutter-size), calc(var(--app-layout-rail-start) + var(--space-4)))` | Where the page starts from the inline start. A docked rail on that side pushes it a step past the rail. |
| `--app-layout-inset-inline-end` | `max(var(--app-layout-gutter-size), calc(var(--app-layout-rail-end) + var(--space-4)))` | Where the page starts from the inline end. A docked rail pushes it a step past the rail. A docked aside sets it to --space-4, because the scroll root already ends at the aside. |
| `--top-bar-offset-live` | `var(--top-bar-offset)` | Declared on the content, so a nested layout never reads an outer one's. The bar's resting offset, or --top-bar-block-size while host data-bar-scrolled is set. Sticky chrome in the page reads it. |
| `--floating-inset-block-start` | `calc(var(--floating-inset, var(--space-7)) + env(safe-area-inset-top, 0px))` | Declared on the content. Where a control pinned to the top corner sits. With a bar it is --top-bar-clearance. |
| `--floating-inset-block-end` | `max(calc(var(--floating-inset, var(--space-7)) + env(safe-area-inset-bottom, 0px)), calc(var(--app-layout-status) + var(--floating-inset, var(--space-7))))` | Declared on the content. Where a control pinned to the bottom corner sits, past the status bar. |
| `--floating-inset-inline-start` | `max(calc(var(--floating-inset, var(--space-7)) + env(safe-area-inset-left, 0px)), calc(var(--app-layout-rail-start) + var(--floating-inset, var(--space-7))))` | Declared on the content. Where a control pinned to the start corner sits, past a docked rail. |
| `--floating-inset-inline-end` | `max(calc(var(--floating-inset, var(--space-7)) + env(safe-area-inset-right, 0px)), calc(var(--app-layout-rail-end) + var(--app-layout-aside) + var(--floating-inset, var(--space-7))))` | Declared on the content. Where a control pinned to the end corner sits, past a docked rail and a docked aside. |
| `--top-bar-edge-inline-start` |  | Set on the slotted bar. Where the rail's reach ends on the inline start. The bar's own sheet reads it and falls back to 0. |
| `--top-bar-edge-inline-end` |  | Set on the slotted bar. Where the rail and a docked aside end on the inline end. The bar's own sheet reads it and falls back to 0. |
| `--sidebar-edge-block-start` |  | Set on the slotted sidebar. Where the rail's top ends. Standalone fallback 0. An attached rail in the standard variant with a bar parks this under the bar. |
| `--sidebar-edge-block-end` |  | Set on the slotted sidebar. Where the rail's bottom ends. Standalone fallback 0. The standard variant gives the status bar this edge. The sidebar variant gives the rail the corner. |
| `--sidebar-clearance` |  | Set on the slotted sidebar. The room the rail's rows keep at the top. Falls back to --top-bar-clearance. Only a docked rail reads the layout's value. |
| `--sidebar-rail-bg` |  | Set on the slotted sidebar in the floating variant: the bar's fill. Standalone fallback is transparent on the flyout shell. |
| `--sidebar-rail-backdrop` |  | Set on the slotted sidebar in the floating variant: the bar's blur. Standalone fallback none. |
| `--sidebar-shell-radius` |  | Set on the slotted sidebar in the floating variant: the bar's radius. Standalone fallback 0. |
| `--sidebar-shell-shadow` |  | Set on the slotted sidebar in the floating variant: the bar's lift. Standalone fallback none. |
| `--status-bar-edge-inline-start` |  | Set on the slotted status bar. Where the rail's reach ends on the inline start. Standalone fallback 0. |
| `--status-bar-edge-inline-end` |  | Set on the slotted status bar. Where the rail and a docked aside end on the inline end. Standalone fallback 0. |
| `--status-bar-edge-block-end` |  | Set on the slotted status bar. The gap it keeps from the bottom wall. Standalone fallback 0. The floating variant uses the layout's float gap. |
| `--status-bar-radius` |  | Set on the slotted status bar in the floating variant: the bar's radius. Standalone fallback 0. |
| `--status-bar-shadow` |  | Set on the slotted status bar in the floating variant: the bar's lift. Standalone fallback none. |
| `--nav-rail-padding-block-start` | `0px` | Set on the slotted sidebar while it sits beside a bar in the sidebar variant and the rail is docked. The rail's own top padding falls back to 1.25rem, so the layout's head room is the only room above the brand. |

## Presence

Named slots bind `@slotchange` and `onRendered` also syncs. `isSlotFilled` sets host `data-has-bar`, `data-has-sidebar`, `data-has-dock`, `data-has-status` and `data-has-aside`. CSS keys off those flags. Do not use `:host(:has())` — Chromium rejects `:has()` inside `:host()`.

## Chrome mirror

MutationWatch, re-armed on slotchange, watches the assigned sidebar (`open`, `data-kind`, `data-fit`, `data-density`, `data-side`, `data-variant`, `data-brand`, `data-docked-size`), the dock (`data-orientation`, `data-stretch`) and the bar (`data-scrolled`) and copies them onto the host. The sidebar's tokens become `data-sidebar-open`, `data-sidebar-kind`, `data-sidebar-fit`, `data-sidebar-density`, `data-sidebar-side`, `data-sidebar-variant` and `data-sidebar-brand`. `data-stretch` becomes `data-dock-stretch`. The bar's `data-scrolled` becomes host `data-bar-scrolled`, and removing the bar clears it. A docked rail that publishes its size, as a docked ui-drawer does in `data-docked-size`, sets the host's `--app-layout-docked-size` in px, and the rail takes that room, a resized rail too. Without it the rail reads `--sidebar-rail-width`, or `--sidebar-rail-slim` at slim density. `variant` reflects as `data-variant`. The layout writes its own `data-viewport-width` via `reflectViewport`, and the aside reads that bucket. Disconnect stops the observer; the next sync re-arms the same instance.

## Scroll root

`scrollRoot` is the content `<main>`. On bar slotchange, each assigned element with `setScrollRoot` is given that node when its current `scrollRoot` differs. The bar, sidebar and status float inside a `contain: layout` stage (the content grid area), so a dock track is never covered. The canvas is `--background-body` and the host uses `overflow: clip`, so a closed rail's shadow stays inside the frame.

## Variants

`variant` is `standard`, `sidebar` or `floating`. An unknown value is `standard`. It reflects as `data-variant`. standard: the bar spans the top and the status bar the bottom, and the rail stands between them. sidebar: the rail runs the full height of its edge, and the bar and the status bar span the content beside it. floating: every region floats off the walls as a glass panel, the bar, the rail and the status pill.

## Region contract

The layout sets edge hooks on each slotted region through `::slotted`. Each region's sheet reads the hook and falls back to its standalone value, so chrome outside a layout is unchanged.

`ui-app-bar` reads `--top-bar-edge-inline-start` and `--top-bar-edge-inline-end` (standalone `0px`). At rest the bar sits `--top-bar-gap` past that edge. Docked, it sits on the edge.

`ui-sidebar` reads `--sidebar-edge-block-start` and `--sidebar-edge-block-end` (standalone `0px`), `--sidebar-clearance` (falls back to `--top-bar-clearance`), `--sidebar-rail-bg` (transparent on the flyout shell, the page colour when the rail shows), `--sidebar-rail-backdrop` (none), `--sidebar-shell-radius` (`0px`) and `--sidebar-shell-shadow` (none).

`ui-status-bar` reads `--status-bar-edge-inline-start`, `--status-bar-edge-inline-end` and `--status-bar-edge-block-end` (standalone `0px`), `--status-bar-radius` (`0px`) and `--status-bar-shadow` (none).

standard sets the rail's block end to the status bar. sidebar gives the rail both corners and hands the bar and the status bar the rail's inline edges, plus a docked aside on the end side. floating floats every region off the walls and dresses the rail, the status bar and a docked aside in the bar's glass.

## Attached rail

The slotted sidebar's `data-variant` is mirrored as host `data-sidebar-variant`. `attached` meets the wall: the layout sets `--sidebar-float` to 0. In the standard variant with a bar, the rail's top edge is `--top-bar-offset`, so the rounded top shows under the bar, and a docked attached rail keeps `--space-4` above its rows. In the floating variant the frame already keeps the gap, so `--sidebar-attached-gap` is 0.

## Rail head

In the sidebar variant with a bar, a docked rail's head row, a medium control high, centres on the bar's centre line. At rest `--sidebar-clearance` is `--top-bar-gap` plus half the difference between `--top-bar-block-size` and `--control-size-md`. While the bar is docked (`data-bar-scrolled`) the gap drops out of that sum. The layout also sets `--nav-rail-padding-block-start` to 0, so the rail adds no room of its own. The sidebar eases its body's top padding on `--duration-slow` and `--ease-out`, the bar's dock clock.

## Content insets

The host publishes `--app-layout-inset-block-start`, `--app-layout-inset-block-end`, `--app-layout-inset-inline-start` and `--app-layout-inset-inline-end`, and the content pads by them. A band that bleeds to the scroll root's edges takes an inset back as a negative margin, and a page sets one on the layout to change it. The content also declares `--floating-inset-block-start`, `--floating-inset-block-end`, `--floating-inset-inline-start`, `--floating-inset-inline-end` and `--top-bar-offset-live`, each with no attribute guard, so a layout inside another never reads the outer one's. A bar seats the top floating inset at `--top-bar-clearance`. `data-bar-scrolled` sets `--top-bar-offset-live` to `--top-bar-block-size`.

## Aside

The aside slot is the layout's own column at the end, `part="aside"`. A filled slot sets `data-has-aside`. From `asideBelow` up (xxl by default) it docks: the host sets `data-aside-docked`, `--app-layout-aside` becomes the column plus the float gap, the stage grows a second column, and the content's scroll root ends at the aside. The page keeps `--space-4` past that edge. Below the bucket the aside leaves the frame and `--app-layout-aside` is 0. `asideBelow` `''` docks it at every width. An empty slot never docks. `app-layout:aside-change` fires once each time the docked flag changes, and `detail.data` is `{ docked }`. The bar's and the status bar's inline-end edges add the aside, and so does the end floating seat. In the floating variant the docked aside is a glass panel in the bar's fill, under the bar and above the status bar.

## Brand handoff

In the sidebar variant, while a docked, open rail that shows its brand sits beside the bar and the rail is not slim, the layout sets `data-brand-away` on every slotted bar. The bar folds its brand. When the rail closes, drops its brand, leaves the dock, folds to icons, or the variant is no longer sidebar, the attribute clears and the bar's brand comes back.

## Motion

One `--duration-slow` / `--ease-out` clock moves the rail, the content inset, and the bar and status edges. The content inset is a padding transition, not a transform, because a transform would re-anchor fixed controls inside the content.

## Dock track

The dock sits in `part="dock"`, a padded track for a pill dock. A stretched dock (`data-dock-stretch`) meets the edges. A floating layout uses its wall gap as that pad.

</i0-component-readme>
