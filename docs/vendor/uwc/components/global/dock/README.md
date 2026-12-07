<i0-component-readme name="dock" tag="ui-dock" version="2.0.5">

# dock — `ui-dock`

| Field | Value |
| --- | --- |
| **Tag** | `ui-dock` |
| **Class** | `UIDock` |
| **Version** | 2.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

Icon rail. Content-sized and centred on its edge by default; stretch spans the layout track with the items still together in the centre, and fill shares the stretched rail among them. A mark tracks the active item: dot (the default), a short bar, or none. It floats over the rail's edge and takes no room. stretch moves the mark's two edges apart; slide moves it as one box. surface frosted (the default) is a see-through fill with a blur, and solid paints an opaque bar. An item with hidden set is left out of the rail.

## Installation / Usage

### Basic

```html
<ui-dock
  .state.items=${this.state.items}
  .state.activeIndex=${this.state.active}
  @dock:select=${this.handleDockSelect}></ui-dock>
```

```js
// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}
```

## Examples

### Indicator

```html
<ui-dock
  .state.items=${this.state.items}
  .state.activeIndex=${this.state.active}
  .state.indicator=${'bar'}
  .state.orientation=${'horizontal'}
  @dock:select=${this.handleDockSelect}></ui-dock>
```

```js
// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}
```

### Solid

```html
<ui-dock
  .state.items=${this.state.items}
  .state.activeIndex=${this.state.active}
  .state.surface=${'solid'}
  .state.orientation=${'horizontal'}
  @dock:select=${this.handleDockSelect}></ui-dock>
```

```js
// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}
```

### Stretch + fill

```html
<ui-dock
  .state.items=${this.state.items}
  .state.activeIndex=${this.state.active}
  .state.stretch=${true}
  .state.fill=${true}
  .state.orientation=${'horizontal'}
  @dock:select=${this.handleDockSelect}></ui-dock>
```

```js
// dock:select detail.data is id.
static state = {
  active: 'wallet',
  items: [
    {
      id: 'wallet',
      icon: 'wallet',
      tooltip: 'Wallet',
    },
    {
      id: 'explore',
      icon: 'compass',
      tooltip: 'Explore',
    },
  ],
};
handleDockSelect(domEvent) {
  this.state.active = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Rail buttons. Each is a ui-dock-icon-button: { id, icon, tooltip?, href? }. An item with hidden set is omitted. Rows are keyed by id, so hiding one does not hand its button to the next item. active is painted by the dock, not stored on the item.<br>`id` string — The button. The rail is keyed by it, and it is the active index.<br>`icon` string — The glyph.<br>`tooltip?` string — The hover text.<br>`href?` string — The button is a link.<br>`hidden?` boolean — True leaves the item out of the rail. |
| `activeIndex` | string | `''` | Id of the active item. A dock:select writes it. A consumer can set it. The mark follows it, and that row receives active. |
| `indicator` | string | `'dot'` | dot is a circle, bar is a short rule, none draws no mark. Reflects as data-indicator. Empty is dot. Any other word is dot.<br>Values: `'dot'`, `'bar'`, `'none'` |
| `indicatorMotion` | string | `'stretch'` | stretch moves the mark's two edges on separate clocks. slide moves it as one box. Reflects as data-indicator-motion. Empty is stretch. Any other word is stretch.<br>Values: `'stretch'`, `'slide'` |
| `stretch` | boolean | `false` | When true, the host spans the layout edge (full width on a horizontal rail, full height on a vertical rail), with the items together in the centre, and its corners are square on either surface, since it meets the layout edge to edge. Default is content-sized, centred and rounded. Reflects as data-stretch. |
| `fill` | boolean | `false` | On a stretched rail, true shares the rail's whole length evenly among the items, like a mobile tab bar; false keeps them together in the centre, like the macOS dock. Reflects as data-fill. |
| `surface` | string | `'frosted'` | frosted is a see-through fill with a blur. solid paints an opaque bar. Empty is frosted. Any other word is frosted. Reflects as data-surface.<br>Values: `'frosted'`, `'solid'` |
| `orientation` | string | `'vertical'` | Large-viewport axis. horizontal or vertical. Empty is vertical. Any other word is vertical. Mobile width buckets collapse any rail to horizontal.<br>Values: `'vertical'`, `'horizontal'` |

## Events

| Name | Data |
| --- | --- |
| `dock:select` | `id: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--dock-indicator-size` | `0.3125rem` | Dot diameter. Bar mode does not read it. |
| `--dock-indicator-length` | `1.25rem` | Bar length along the rail. Dot mode does not read it. |
| `--dock-indicator-thickness` | `0.1875rem` | Bar thickness across the rail. The light theme sets 2px. |
| `--dock-background` | `var(--topbar-bg)` | The frosted fill. A theme or a design sets it. |
| `--dock-backdrop-filter` | `var(--popup-glass-blur)` | The frosted blur. solid and reduced transparency turn it off. |
| `--dock-solid-background` | `var(--background-panel)` | The opaque fill for surface solid, and for reduced transparency. |
| `--dock-indicator-inset` | `var(--space-1)` | How far the mark floats in from the rail's screen-edge side. The mark takes no band. A horizontal rail sets --space-3: the mark rides over the active item, inside its face under the glyph. |

## Sizing

Default: `fit-content` on both axes, `justify-self`/`align-self: center` so the rail sits on the icon cluster and centres along its app-layout track. Opt-in `state.stretch` reflects `data-stretch` and stretches the host along that edge with square corners, frosted or solid; the items stay together in the centre of it, and `state.fill` shares the edge among them instead. Both apply in either orientation, including the horizontal bar a mobile-width viewport collapses the rail to. No consumer wrapper is required.

## Indicator

The mark floats at `--dock-indicator-inset` on the screen-edge side of the rail and is centred on the active item. It takes no band, so the rail's padding does not grow for it. A horizontal rail floats it over the active item, inside the item's face under the glyph, so the rail stands as thin as a vertical one. `indicator` is `dot` (the default), `bar`, or `none`. `indicatorMotion` is `stretch` (the default) or `slide`. stretch places the mark by both edges, and the edge it travels toward leads. slide moves a mark of fixed length on translate, centred on the item. none draws no mark. Both reflect on the host.

## Related

- `ui-dock-icon-button`
- `ui-app-layout`
- `ui-region-bar`

</i0-component-readme>
