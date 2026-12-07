<i0-component-readme name="launcher" tag="ui-launcher" version="2.0.5">

# launcher — `ui-launcher`

| Field | Value |
| --- | --- |
| **Tag** | `ui-launcher` |
| **Class** | `UILauncher` |
| **Version** | 2.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A panel of places to go and things to make. It opens in the middle of the viewport and keeps the control center's shell: the glass, the motion, the glide pill, the arrow-key walk, focus that moves in on open and back on close, and the dismissal. A pick emits launcher:select.

## Installation / Usage

### Basic

```html
<ui-button .state.text=${'Open launcher'} @button:click=${this.handleOpen}></ui-button>
<ui-launcher #launcher
  .state.heading=${'Workspace'}
  .state.tiles=${this.state.places}
  .state.items=${this.state.links}
  .state.current=${'tasks'}
  @launcher:select=${this.handlePick}></ui-launcher>
```

```js
// launcher:select detail.data is id, action, href, and item.
static state = {
  places: [
    { id: 'overview', label: 'Overview', icon: 'layout-dashboard', href: '/overview' },
    { id: 'tasks', label: 'Tasks', icon: 'list-checks', href: '/tasks', badge: '3' },
    { id: 'agents', label: 'Agents', icon: 'bot', description: '2 running', href: '/agents' },
  ],
  links: [
    { id: 'settings', label: 'Settings', icon: 'settings', description: 'Theme, keys and accounts', href: '/settings' },
  ],
  lastPick: '',
};
handleOpen() {
  this.refs.launcher.open();
}
handlePick(domEvent) {
  this.state.lastPick = domEvent.detail.data.id;
}
```

## Examples

### Spawn

```html
<ui-button .state.text=${'New'} @button:click=${this.handleOpen}></ui-button>
<ui-launcher #launcher
  .state.heading=${'Create'}
  .state.tiles=${this.state.makers}
  .state.items=${this.state.makerRows}
  @launcher:select=${this.handleMake}></ui-launcher>
```

```js
// launcher:select detail.data is id, action, href, and item. action is spawn here.
static state = {
  makers: [
    { id: 'agent', label: 'New agent', icon: 'bot' },
    { id: 'note', label: 'New note', icon: 'file-plus' },
    { id: 'window', label: 'New window', icon: 'app-window', disabled: true },
  ],
  makerRows: [
    { id: 'terminal', label: 'New terminal', icon: 'square-terminal', shortcut: ['ctrl', 't'] },
  ],
  lastMade: '',
};
handleOpen() {
  this.refs.launcher.open();
}
handleMake(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}
```

### Launcher

```html
<ui-launcher #launcher
  .state.heading=${'Apps'}
  .state.columns=${3}
  .state.tiles=${this.state.apps}
  .state.current=${'files'}
  @launcher:select=${this.handlePick}></ui-launcher>
```

```js
// launcher:select detail.data is id, action, href, and item.
static state = {
  apps: [
    { id: 'mail', label: 'Mail', icon: 'mail', href: '/mail', badge: '12' },
    { id: 'files', label: 'Files', icon: 'folder', href: '/files' },
    { id: 'compose', label: 'Compose', icon: 'pen-line' },
  ],
  lastPick: '',
};
handlePick(domEvent) {
  this.state.lastPick = domEvent.detail.data.id;
}
```

### Stays open

```html
<ui-launcher #launcher
  .state.heading=${'Create'}
  .state.tiles=${this.state.makers}
  .state.closeOnSelect=${false}
  @launcher:select=${this.handleMake}></ui-launcher>
```

```js
// launcher:select detail.data is id, action, href, and item.
static state = {
  makers: [
    { id: 'agent', label: 'New agent', icon: 'bot' },
    { id: 'note', label: 'New note', icon: 'file-plus' },
  ],
  lastMade: '',
};
handleMake(domEvent) {
  this.state.lastMade = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | boolean | `false` | Presence attribute. open() sets it and shows the panel. close() clears it. Opening moves focus into the panel and keeps Tab there. Closing hands focus back. The panel emits nothing when it closes. |
| `heading` | string | `'Navigate'` | The title, and the dialog name. Empty uses Navigation, the class's panelName. |
| `tiles` | array | `[]` | Places and makers in the grid. Each is { id, label, icon?, description?, href?, target?, action?, badge?, disabled?, hue?, size? }. hue is one of the thirteen Metro hue names; empty takes the tile's place. size small is one cell in the floor plan, the icon alone in a disc with the label as its tooltip; the panel variant ignores it. The panel holds each tile. Empty leaves the grid out.<br>`id` string — The tile. The panel copies it to itemId for the tile component.<br>`label` string — The words on the tile. Small size uses them as the tooltip.<br>`icon?` string — The glyph.<br>`description?` string — A second line under the label.<br>`href?` string — The place a navigate tile opens.<br>`target?` string — The link target.<br>`action?` string — navigate or spawn. Empty navigates when href is a safe link and spawns when it is not.<br>`badge?` string — A short count or word, such as 3 or New.<br>`disabled?` boolean — The tile does not answer.<br>`hue?` string — A Metro hue name. Empty takes the tile place.<br>`size?` string — small is the icon alone in one floor cell. The panel variant ignores it. |
| `items` | array | `[]` | Places and makers in the rows. Each is a tile plus shortcut?, ui-keyboard values. Empty leaves the rows out.<br>`id` string — The tile. The panel copies it to itemId for the tile component.<br>`label` string — The words on the tile. Small size uses them as the tooltip.<br>`icon?` string — The glyph.<br>`description?` string — A second line under the label.<br>`href?` string — The place a navigate tile opens.<br>`target?` string — The link target.<br>`action?` string — navigate or spawn. Empty navigates when href is a safe link and spawns when it is not.<br>`badge?` string — A short count or word, such as 3 or New.<br>`disabled?` boolean — The tile does not answer.<br>`hue?` string — A Metro hue name. Empty takes the tile place.<br>`size?` string — small is the icon alone in one floor cell. The panel variant ignores it.<br>`shortcut?` array — Key tokens for ui-keyboard, such as ctrl and t. Empty leaves the hint out. |
| `current` | string | `''` | The id of the tile or row the reader is on. That tile wears the lit metro face (data-lit: a tint of its hue and the hue on its rim), and a Current badge. That row wears the selected fill and a Current badge. Empty marks none. |
| `columns` | number | `2` | Tile columns, from 1 to 4. A value outside that range clamps. 3 and 4 draw the compact face and widen the panel. The host carries the count as data-columns. |
| `closeOnSelect` | boolean | `true` | A pick closes the panel. False keeps it open, for making several in a row. |
| `aria` | object | `{}` | Extra dialog names, merged after the heading.<br>`label?` string — The dialog name. It replaces the heading. |
| `variant` | string | `'floor'` | From ui-control-center. floor is the open floor plan: no frame and no heading, each tile floating on its own fill. panel is the glass panel with its heading, which moves as one.<br>Values: `'floor'`, `'panel'` |
| `intro` | string | `'expand'` | From ui-control-center. How the floor plan's tiles arrive: expand or rise.<br>Values: `'expand'`, `'rise'` |
| `outro` | string | `'contract'` | From ui-control-center. How the floor plan's tiles leave: contract, fall or shrink.<br>Values: `'contract'`, `'fall'`, `'shrink'` |
| `placement` | string | `'center'` | Where the panel opens. center, the default, sits in the middle of the viewport, the page behind dims, and the panel's height stops at the viewport less --space-8 and scrolls. top-end sits under the top bar on the trailing side.<br>Values: `'center'`, `'top-end'` |
| `backdrop` | string | `''` | The layer behind the open panel: dim, or clear, which draws nothing so the app stays in view while a press outside still closes the panel. Empty dims the page, since the tiles have no frame to set them apart from it.<br>Values: `'dim'`, `'clear'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | Extra panel content under the body. |

## Events

| Name | Data |
| --- | --- |
| `launcher:select` | `id: string, action: string, href: string, item: object` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--control-center-width` | `22.5rem` | The shell's inline size. Columns 3 sets 25rem and columns 4 sets 28rem. |

## Items

A tile or a row is a destination or a spawner. action navigate or spawn wins. Empty navigates when href is a safe link and spawns when it is not. A navigate item with a safe link is an anchor the browser or the app router follows. A spawn item, a disabled item, and a navigate item with no safe link are buttons. The corner glyph is an arrow that goes or a plus that makes.

## Keyboard

The arrow-key walk comes from ui-control-center. In the floor plan each arrow moves to the nearest item on its side, and with nothing on that side the focus stays. In the panel variant the arrows walk the tiles by column, down from the last tile row enters the rows, up from the top row stops, and left and right step and wrap. In both, Home and End go to the first and last item a press can reach, a disabled item is skipped, and a row's focus is its link or button.

## Pill

One glide pill marks the hovered or keyboard-focused item. The shell owns the pill. This panel's tiles clear their own fill while lit, so the pill is a fill in that tile's hue and the colour glides from tile to tile. The hue rides --control-center-pill-hue on the body. Never bind style on the pill: the glide indicator writes its inline edges, and a style binding erases them. Behind a row the pill is a wash. The ring over a tile, when the shell's hoverVariant is ring, is .metro-ring from core/metro/metro.css, and on paper its rim takes that same hue. The wash and the fill stay in the control-center sheet. The panel sets glideHover on each item, so the item drops its own hover.

## Related

- `ui-control-center`
- `ui-launcher-tile`
- `ui-launcher-row`

</i0-component-readme>
