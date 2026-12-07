<i0-component-readme name="window-title-bar" tag="ui-window-title-bar" version="1.12.0">

# window-title-bar — `ui-window-title-bar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-window-title-bar` |
| **Class** | `UIWindowTitleBar` |
| **Version** | 1.12.0 |
| **Author** | Universal Web |
| **Date** | 2026-11-25 |

The head of a dialog or window: a heading and the window controls on one bar, with start, center and end regions for your own content. The controls sit on one side and keep their width. The heading aligns start, center or end, and the heading slot takes a heading of the owner's own in its place. wrap lets a long heading read whole, and the bar grows from its one-line height. Fullscreen, minimize, maximize and close are built only while their flags are on, and size sm draws them compact, for a panel's band. A minimized bar is the window's chip, with only the heading and the controls. movable makes the bar the window's move handle.

## Installation / Usage

### Basic

```html
<ui-window-title-bar .state.heading=${'Atlas'} .state.showClose=${true}
  @window-title-bar:close=${this.handleClose}></ui-window-title-bar>
```

## Examples

### A wrapping heading

```html
<ui-window-title-bar
  .state.heading=${'Delete the wallet and every key it holds?'}
  .state.wrap=${true}
  .state.showClose=${true}></ui-window-title-bar>
```

### A centred title

```html
<ui-window-title-bar
  .state.heading=${'Atlas'}
  .state.align=${'center'}
  .state.side=${'end'}
  .state.showClose=${true}></ui-window-title-bar>
```

### Regions

```html
<ui-window-title-bar .state.heading=${'Draft'} .state.align=${'start'} .state.showClose=${true}>
  <ui-icon-button slot="start" .state.icon=${'arrow-left'} .state.tooltip=${'Back'}></ui-icon-button>
  <ui-toggle-group slot="center" .state.size=${'sm'}
    .state.value=${this.state.view} .state.items=${this.state.views}
    @toggle-group:change=${this.handleView}></ui-toggle-group>
  <ui-icon-button slot="end" .state.icon=${'share'} .state.tooltip=${'Share'}></ui-icon-button>
</ui-window-title-bar>
```

```js
static state = {
  view: 'edit',
  views: [
    { value: 'edit', label: 'Edit' },
    { value: 'preview', label: 'Preview' },
  ],
};
handleView(domEvent) {
  this.state.view = domEvent.detail.data.value;
}
```

### Start cell

```html
<ui-window-title-bar .state.heading=${'Atlas worker'} .state.align=${'start'}
  .state.showMaximize=${true} .state.showClose=${true}>
  <ui-status-cell slot="cell" .state.value=${'Running'} .state.tone=${'success'}
    .state.variant=${'fill'} .state.icon=${'activity'}></ui-status-cell>
  <ui-icon-button slot="end" .state.icon=${'square-arrow-out-up-right'} .state.tooltip=${'Open session'}></ui-icon-button>
</ui-window-title-bar>
```

### Heading alignment

```html
<ui-window-title-bar .state.heading=${'Start'} .state.align=${'start'} .state.showClose=${true}></ui-window-title-bar>
<ui-window-title-bar .state.heading=${'Center'} .state.align=${'center'} .state.showClose=${true}></ui-window-title-bar>
<ui-window-title-bar .state.heading=${'End'} .state.align=${'end'} .state.side=${'start'}
  .state.showClose=${true}></ui-window-title-bar>
```

### Close at the start

```html
<!-- align is empty, so the heading sits opposite the controls -->
<ui-window-title-bar .state.heading=${'Inspector'} .state.side=${'start'}
  .state.showClose=${true}></ui-window-title-bar>
```

### Window controls

```html
<ui-window-title-bar .state.heading=${'Atlas'}
  .state.showFullscreen=${true} .state.showMinimize=${true}
  .state.showMaximize=${true} .state.showClose=${true}
  .state.fullscreen=${this.state.window.fullscreen}
  .state.minimized=${this.state.window.minimized}
  .state.maximized=${this.state.window.maximized}
  @window-title-bar:fullscreen=${this.handleWindow}
  @window-title-bar:minimize=${this.handleWindow}
  @window-title-bar:maximize=${this.handleWindow}
  @window-title-bar:close=${this.handleClose}></ui-window-title-bar>
```

```js
static state = {
  window: { fullscreen: false, minimized: false, maximized: false },
};
// A press only asks: the owner changes its window and writes back what the controls show.
handleWindow(domEvent) {
  this.state.window = { ...this.state.window, ...domEvent.detail.data };
}
```

### Glass and clear

```html
<!-- glass, the default: a frosted bar that content can scroll under -->
<ui-window-title-bar .state.heading=${'Glass'} .state.showClose=${true}></ui-window-title-bar>
<!-- clear: no fill or frost of its own, so the bar sits on its frame's fill -->
<ui-window-title-bar .state.heading=${'Clear'} .state.style=${'clear'}
  .state.showClose=${true}></ui-window-title-bar>
```

### Move handle

```html
<ui-window-title-bar .state.heading=${'Atlas'} .state.showClose=${true}
  .state.movable=${true}
  .state.moveHint=${'Arrow keys move the window. Hold Shift to move it further.'}
  @window-title-bar:move-key=${this.handleMoveKey}></ui-window-title-bar>
```

```js
static state = {
  lastKey: '',
};
// The bar reports a key. The owner moves its window, and claims the keys it moves by.
handleMoveKey(domEvent) {
  const { key, shiftKey } = domEvent.detail.data;
  if (key.startsWith('Arrow')) {
    domEvent.preventDefault();
  }
  this.state.lastKey = shiftKey ? `Shift+${key}` : key;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The title. Empty hides it. |
| `side` | string | `'end'` | Which edge holds the controls. start or end. Anything else is end.<br>Values: `'end'`, `'start'` |
| `align` | string | `''` | start, center or end place the heading. Empty follows place: center stays center, and otherwise the heading sits opposite the controls. Any other word follows place the same way. Reflects data-align on the host with the resolved value.<br>Values: `''`, `'start'`, `'center'`, `'end'` |
| `place` | string | `'opposite'` | The older word for align, read while align is empty. center puts the heading in the middle. opposite puts it on the other side from the controls. Anything else is opposite.<br>Values: `'opposite'`, `'center'` |
| `cap` | string | `'start'` | start rounds the block-start corners, the top of a window. end rounds the block-end corners. both rounds all four, with the hairline all round. square leaves the corners square. Empty is start. Any other word is square. Reflects data-end-cap on the host, and square sets none.<br>Values: `'start'`, `'end'`, `'both'`, `'square'` |
| `wrap` | boolean | `false` | The heading wraps, balanced, and a long word breaks, and the bar grows from its one-line height. Off, a long heading is cut. Reflects data-heading-wrap on the host, and drops it when wrap is off. data-wrap belongs to the layout vocabulary and is not this flag. |
| `style` | string | `'glass'` | glass frosts the bar, so content can scroll under it: the window bar fill, the frost and a drop. clear paints no fill, frost or drop of its own, so the bar sits on its frame's fill; the hairline under it stays, and the corner still clips a start cell. Anything else is glass. Reflects data-style on the host. Always write .state.style: a bare .style= is the inline style.<br>Values: `'glass'`, `'clear'` |
| `size` | string | `'md'` | md is a dialog's head. sm is the compact controls of a panel's band: fullscreen, minimize and maximize on the xs face and close on its sm disc. md grows each control to a full touch target on a narrow screen; sm keeps its size there, so the band does not grow. Anything else is md. Reflects data-size on the host.<br>Values: `'md'`, `'sm'` |
| `showFullscreen` | boolean | `false` | Draws the fullscreen control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off. |
| `showMinimize` | boolean | `false` | Draws the minimize control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off. |
| `showMaximize` | boolean | `false` | Draws the maximize control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off. |
| `showClose` | boolean | `false` | Draws the close control. Only true shows it. The control is built the first time this turns on, and is out of the bar while it is off. |
| `fullscreen` | boolean | `false` | What the fullscreen control shows. The owner writes it. |
| `minimized` | boolean | `false` | What the minimize control shows, and the bar's look while the window is minimized. The tooltip reads Restore while this is true. A minimized bar is the window's chip: the start, center and end slots step out, the host drops data-has-center, and the heading and the controls stay. The owner writes it. |
| `maximized` | boolean | `false` | What the maximize control shows. The owner writes it. |
| `closeLabel` | string | `'Close'` | The close control's accessible name. |
| `closeIcon` | string | `'x'` | The close control's icon. |
| `movable` | boolean | `false` | The bar is the window's move handle: the move cursor, no page pan under a finger, and a visually hidden handle after the controls whose keys the bar reports as window-title-bar:move-key, and whose press with no pointer count (Space, Enter or an assistive press) as window-title-bar:grab. The handle is built the first time this turns on. The owner moves the window. Reflects data-movable on the host. |
| `moveLabel` | string | `'Move window'` | The move handle's accessible name. |
| `moveHint` | string | `''` | How the handle's keys move the window, read as its description. The owner moves it, so the owner writes it. Empty gives the handle no description. |
| `showNavigation` | boolean | `false` | Draws Back and Forward through the app's history. Both stay drawn, and a button with no step that way is disabled. Only true shows them. |
| `navigationWords` | object | `{}` | The names of the two navigation buttons, over their defaults.<br>`back?` string — The Back button. The default is Back.<br>`forward?` string — The Forward button. The default is Forward. |

## Slots

| Name | Description |
| --- | --- |
| `default` | The owner's own controls, beside the built-in ones. At the end they come before fullscreen, minimize, maximize and close, and after Back and Forward. At the start they follow the built-in window controls (order 5) and come before Back and Forward. Close stays outermost on either side. The group keeps its width when the heading shares the region. |
| `start` | Content in the start region. It leads from the heading's text edge, so the bar's start edge is one line whether the heading or this content leads. The controls lead it when side is start. A heading aligned start follows this content. |
| `center` | Content in the center region. A heading aligned center leads this content. The bar balances its two sides so this content sits in the middle. Reflects data-has-center on the host while the slot has content and the bar is not minimized, and drops it otherwise. A forwarded slot with nothing assigned does not count. |
| `end` | Content in the end region. A heading aligned end leads this content. The controls follow it when side is end. |
| `heading` | A heading of the owner's own, such as an icon, a title and a subtitle, in the place of the heading text. It sits where align puts the heading and gives way like it, and the bar adds no face, inset or clip to it: the owner styles it, and it inherits the host's type. The heading shows while there is heading text or this slot holds content. An owner that names a section by it keeps the heading element in its own tree (ui-panel). |
| `cell` | A cell that fills the bar's height from its start edge, such as a ui-status-cell. It is outermost at the start, ahead of the controls on either side. The host carries data-has-cell while the slot is filled, and drops it when the slot is empty. The cell takes back the bar's start padding, so it sits flush with the start edge in either direction. A status cell's start edge is turned off. |

## Events

| Name | Data |
| --- | --- |
| `window-title-bar:fullscreen` | `fullscreen: boolean` |
| `window-title-bar:minimize` | `minimized: boolean` |
| `window-title-bar:maximize` | `maximized: boolean` |
| `window-title-bar:close` |  |
| `window-title-bar:move-key` | `key: string, shiftKey: boolean` |
| `window-title-bar:grab` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `focusControl(options?)` | `boolean` | Focus the outermost control that shows: close, else maximize, minimize, then fullscreen. False when none shows.<br>`options?` FocusOptions — Passed to the control's focus(). |
| `focusMoveHandle()` | `boolean` | Focus the move handle without a ring, so the keys move the window straight after a press. An owner whose own press claims the pointer, and so focuses nothing, calls it (ui-panel). False while the bar is not movable. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--window-title-bar-radius` | `var(--radius-lg, 0.75rem)` | The rounded cap. |
| `--window-title-bar-padding-inline` | `var(--space-3)` | The bar's inline inset, round its regions. A cell takes it back at the start. An owner sets it to keep its body's text edge: ui-drawer uses its surface padding less the --space-2 a start-aligned heading keeps of its own. |
| `--window-title-bar-gap` | `var(--space-1)` | The gap between the items of each region and between the controls. ui-panel hands its header's --space-3. |
| `--window-title-bar-control-color` | `var(--text-muted)` | The ink of fullscreen, minimize and maximize at rest; a hover takes the main text colour. ui-panel hands currentColor, so its maximize takes the header's ink. |
| `--window-bar-rule` | `color-mix(in oklab, var(--popup-border, var(--teal)) 26%, transparent)` | The hairline. A glass bar's fill and drop part it from the content, so the theme's rule is faint. An owner whose bar sits clear on its fill hands in its own divider (ui-drawer). |
| `--panel-header-font-family` | `var(--font-display, inherit)` | The heading's face, with --panel-header-font-size, --panel-header-letter-spacing, --panel-header-text-transform and --panel-header-color: the panel header family, so an owner's typeface reaches its head (ui-morph-drawer's mono). |

## Regions

The start, center and end slots are the bar's three regions. The controls sit on the side named by side, and they keep their width. The heading sits in the region the resolved align names (data-align on the host): after that region's own content at the start, and ahead of it at the center and the end. Content in the center balances the two sides, so it sits in the middle of the bar wherever the heading is, and the host carries data-has-center while that slot has content. The start region's own content leads from the heading's text edge (the heading's own inset, --space-2 past the bar's padding) while the controls sit at the end, and the host carries data-has-start while that slot has content. A forwarded slot with nothing assigned does not count. Header actions, such as Open, go in the region on the controls' side, where they sit between the heading and the controls. The tree puts the end region's content before the controls and the start region's after them, so on either side the tab order follows the drawn order. While minimized is true the three regions' content steps out, so the minimized chip holds the heading and the controls. The cell slot is a cell that fills the bar's height from its start edge, outermost ahead of the controls, and the host carries data-has-cell while it is filled. The heading slot puts a heading of the owner's own in the heading's place: it gives way like the heading text, and takes none of its face, inset or cut.

## Window controls

Fullscreen, minimize, maximize and close are drawn only while their flags are on. Each is built the first time its flag turns on, so a bar with none builds none, and it is out of the bar while its flag is off. The controls group shows while it holds a control, a flag's or the owner's own; empty, it is hidden, so it adds no gap beside the region's content. The move handle sits beside the group, in its region. size md draws them on the strip's 1.875rem hit and the md close, and grows each to a full touch target on a narrow screen; size sm draws the xs face and the sm close at every width, for a panel's band. Side end orders them 1, 2, 3, 4. Side start orders close 1, minimize 2, maximize 3, fullscreen 4, so close stays outermost. The default slot is the owner's own controls: before the built-ins at the end, and after them at the start, where the sheet gives slotted content order 5. A press emits window-title-bar:fullscreen, window-title-bar:minimize, window-title-bar:maximize or window-title-bar:close, and stops the control's own event. fullscreen, minimized and maximized are what the controls show; the owner writes them. The minimize tooltip reads Restore while minimized is true.

## Move handle

movable makes the bar the window's move handle. The host carries data-movable, which draws the move cursor and stops the page from panning under a finger; a control keeps its own cursor and press. A visually hidden Move window handle follows the controls in the tab order, so a window that opens on its first control never lands on it. Its keys are reported as window-title-bar:move-key, with the key and whether Shift was held. The event is cancelable: the owner moves the window and calls preventDefault on the keys it moves by, which claims the keydown, so a key it leaves, such as Escape, keeps its default. A press on the handle with no pointer count (Space, Enter or an assistive press) is window-title-bar:grab, for an owner that lifts the window before its keys move it (ui-panel in ui-dashboard). An owner whose own press claims the pointer calls focusMoveHandle(), so the keys work straight after a click without a ring. While a key user holds the handle, the bar is outlined, on its own corner.

## Long headings

The controls keep their width wherever the heading sits, including when the two share a region. The heading's region is the one that gives way. Off, a heading too long for the bar is cut with an ellipsis. wrap turns that off: the host becomes a grid (`display: grid`), its block size follows the heading (`block-size: auto`) and it stays at least the bar's one-line height (`min-block-size: var(--modal-bar-height, 2.75rem)`). The heading text takes `padding-block: var(--space-3)`, `white-space: normal`, `text-wrap: balance` and `overflow-wrap: anywhere`; a heading slotted in wraps as its owner lays it out. The host attribute is data-heading-wrap.

## Navigation

showNavigation adds ui-history-buttons to the controls group. It leads the group while side is end and trails it while side is start, away from the edge close holds. Both buttons stay drawn, so the bar does not shift as history grows: a button with nowhere to go is disabled. A press emits router:back or router:forward, a cancelable request that bubbles to the document, where a started router answers it unless something nearer takes it. The bar imports no router.

</i0-component-readme>
