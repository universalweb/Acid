<i0-component-readme name="metro-tile" tag="ui-metro-tile" version="3.6.1">

# metro-tile — `ui-metro-tile`

| Field | Value |
| --- | --- |
| **Tag** | `ui-metro-tile` |
| **Class** | `UIMetroTile` |
| **Version** | 3.6.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One tile of a Metro hub, in one of four sizes or a box of cells of its own, from a plain fill to frosted glass or a picture. A face that shows a picture lays a scrim under its words and reads them in white. It is a ui-metro part that floats on its own fill, and its variants are the panel fill, its hue in full, a tint of its hue, a picture, or none for content that keeps a frame of its own; the glass style frosts the ground of any of them. Its face shows an icon, a figure and a caption, a picture under the art variant, or content its owner forwards or names, which can scroll or cover the whole tile, with the label at its foot, and a live tile turns between its faces. A trend, or any component, can lie behind the face under a fade. A link tile is an anchor and every other tile a button. A tile whose item names expand opens on its press into a panel, and a tile whose content has controls of its own can leave every press to it. Small actions in its top corner sit beside the press. A flowing border can turn round it all the time, run a busy tail while it works, or flow on the hub's ring while it is lit. Leaving it closes what its content opened and tells its content. The hub lays it out, lights it and customizes it, so a page writes tiles as ui-metro items.

## Installation / Usage

### In a hub

```html
<ui-metro .state.tiles=${this.state.tiles} @metro:select=${this.handleSelect}></ui-metro>
```

```js
// metro:select detail.data is id, pivot, action, href and item. The hub draws one ui-metro-tile per item.
static state = {
  tiles: [
    { id: 'notes', label: 'Notes', icon: 'notebook-pen', size: 'small' },
    { id: 'deploys', label: 'Deploys', icon: 'rocket', variant: 'solid', hue: 'sky', figure: '3', caption: 'this week' },
    { id: 'rune', label: 'Rune', icon: 'waypoints', caption: ':8411', status: { tone: 'warning', label: 'Indexing' }, meter: 0.64 },
    { id: 'cats', label: 'Gallery', size: 'wide', variant: 'art', image: '/images/uwc-cats.jpg', caption: 'The picture covers the tile' },
  ],
};
handleSelect(domEvent) {
  this.openTile(domEvent.detail.data.id);
}
```

## Examples

### Faces

```html
<ui-metro .state.tiles=${this.state.tiles}></ui-metro>
```

```js
// faces are a tile's other faces. The hub turns one tile a beat while live is on.
static state = {
  tiles: [
    { id: 'build', label: 'Build', size: 'wide', icon: 'hammer', figure: '42', unit: 's', caption: 'the last build', description: 'From a clean checkout.', faces: [
      { icon: 'flask-conical', figure: '128', unit: 'tests', caption: 'all passing' },
      { icon: 'git-commit-horizontal', figure: '7', unit: 'commits', caption: 'since the last release' },
    ] },
  ],
};
```

### Actions and a trend

```html
<ui-metro .state.tiles=${this.state.tiles} @metro:action=${this.handleAction}></ui-metro>
```

```js
// metro:action detail.data is id, pivot, item and action, the action's id. A press on the tile itself stays metro:select.
// Hand the hub a new actions array to change an action: a write inside the old one does not reach the tile. A new trend array redraws the chart in place.
static state = {
  tiles: [
    { id: 'gateway', label: 'Gateway', icon: 'radio-tower', figure: '42', unit: 'req/s', status: { tone: 'success', label: 'Up' },
      trend: [31, 36, 33, 41, 38, 47, 42], backdropFade: 'soft', actions: [
        { id: 'restart', icon: 'rotate-ccw', label: 'Restart' },
        { id: 'logs', icon: 'scroll-text', label: 'Open the log' },
      ] },
  ],
};
handleAction(domEvent) {
  const data = domEvent.detail.data;
  this.runServiceAction(data.id, data.action);
}
```

### Content with controls of its own

```html
<ui-metro .state.tiles=${this.state.tiles}></ui-metro>
```

```js
// app owns WorkerCard. Any WebComponent class; ui-ai-worker declares a tile like this one itself, as static metroTile.
// pressable false: the face is a labelled group. Enter or Space selects the tile, F2 or Tab steps into the card, and Escape steps back. variant none leaves the card's own frame the only one.
static state = {
  tiles: [
    { id: 'nx-coder', label: 'Coder', size: 'large', content: WorkerCard, contentState: { phase: 'working' }, pressable: false, bleed: true, variant: 'none' },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `''` | The tile's id. ui-metro writes the item's id here, and a tile with no hue takes a stable palette slot from it. |
| `label` | string | `''` | The name at the foot, and the press's name. A small tile shows its icon alone, and the label is its tooltip. |
| `size` | string | `'medium'` | small 1×1, medium 2×2, wide 4×2 or large 4×4 cells. Anything else is medium. ui-metro passes the size the tile's box has room for, so a tile that fill grew to four columns draws a wide face.<br>Values: `'small'`, `'medium'`, `'wide'`, `'large'` |
| `variant` | string | `''` | part floats on the panel fill. solid fills the tile with its hue and inks it dark. tint wears a tint of its hue and a rim in it at rest. art covers the face inside the tile's 1px rim, which the art edge colours as its dark line so the picture stops inside it, under a scrim, in light ink in every theme, and its status tones take their picture steps (data-picture-ground). none draws no fill, rim or drop, for content that keeps a frame of its own. A part takes the tint while the owner's ring is on it. Empty takes the variant the content or the tile class declares, else part, and anything else is part. Reflected on the host as data-variant.<br>Values: `'part'`, `'solid'`, `'tint'`, `'art'`, `'none'` |
| `style` | string | `''` | A treatment over the variant. glass turns the ground a thin veil of the panel that frosts whatever lies behind the hub, such as its wallpaper, under a light hairline; a tint mixes into that veil, and a solid tile's hue turns see-through over the frost. art and none have no ground, so glass leaves them as they are. Empty takes the style the content or the tile class declares, else none. Reflected on the host as data-style. A state key: write .state.style, never a bare .style=, which sets the inline style.<br>Values: `'glass'` |
| `hue` | string | `''` | A Metro hue by name: violet, emerald, amber, sky, rose, blue, lime, magenta, coral, teal, gold, orchid or green. Empty takes one of the thirteen from the id, so a tile keeps its colour wherever it moves.<br>Values: `'violet'`, `'emerald'`, `'amber'`, `'sky'`, `'rose'`, `'blue'`, `'lime'`, `'magenta'`, `'coral'`, `'teal'`, `'gold'`, `'orchid'`, `'green'` |
| `labelColor` | string | `''` | A #rrggbb for the label alone. The face and its other words keep their ink, and a solid face keeps the ink that reads on its hue. Anything else is ignored. |
| `icon` | string | `''` | A ui-icon name. Beside a figure it is the tile's mark in the corner. |
| `image` | string | `''` | The picture of the art variant, or of any face that names one. |
| `scrim` | string | `'gradient'` | What lies under the words of a face, so light words read on a picture, a wallpaper or a fill. gradient, the default: dark under the words, fading to clear on an eased curve over a reach above them that grows with the tile, and softer on a face with no picture. blur: a dark band with a slight glass blur, from the top of those words to the foot. none: no shade. Anything else is gradient. Words in dark ink on a light ground take no shade, and a picture keeps a dark ground in every theme. A small tile shows no words and content that bleeds no foot, so neither takes one, nor does a solid or a none face with no picture. Content on the face takes a short shade under the label's row. The label, caption, description, number and unit take --text-shadow-legible. The hub's scrim is the default, and a tile's own wins.<br>Values: `'gradient'`, `'blur'`, `'none'` |
| `figure` | string | `''` | A big figure on the face. unit sits on its baseline, and drops under it when the line has no room. |
| `unit` | string | `''` | The figure's unit. |
| `caption` | string | `''` | The line under the figure or the icon. |
| `description` | string | `''` | A longer line that only a wide or a large tile shows. It keeps the lines the face's height has room for: a short wide tile shows one line and a shorter one none, and a large tile on a narrow page steps down from five. |
| `badge` | string | `''` | A short count or word at the foot's end, or in the top corner of a small tile. |
| `status` | object | `null` | { tone, label }: a dot, a word and its colour at the foot's end. Its tone also colours the meter.<br>`tone?` string — The dot colour. It also colours the meter.<br>`label?` string — The word beside the dot. |
| `meter` | number | `-1` | 0 to 1 draws a hairline meter on the tile's bottom edge. Below 0 draws none. |
| `faces` | array | `[]` | More faces to turn to, each { icon, figure, unit, caption, description, image }. turn() steps to the next one.<br>`icon?` string — A glyph.<br>`figure?` string — A big figure.<br>`unit?` string — The unit beside the figure.<br>`caption?` string — The line under the figure.<br>`description?` string — A line of words.<br>`image?` string — A picture address. |
| `turnTransition` | string | `'slide'` | The swap a turn plays: a ui-tabs transition name (slide, flip, push, zoom, dissolve, glide, stack, wipe, reel, blur, fade or none). ui-metro passes the item's own, else its own turnTransition.<br>Values: `'slide'`, `'flip'`, `'push'`, `'zoom'`, `'dissolve'`, `'glide'`, `'stack'`, `'wipe'`, `'reel'`, `'blur'`, `'fade'`, `'none'` |
| `scroll` | boolean | `null` | True: content the owner forwards that is taller than the face scrolls down the face's room, in a ui-scroll-area whose top and bottom edges fade while there is more that way. A wheel or a finger scrolls it, and at its end the wheel goes on to the page. The scroll area is no Tab stop of its own, so the hub keeps one. Null takes what the content declares, else false. |
| `scrollShadow` | boolean | `false` | True: scrolling content shades its top and bottom while there is more that way, in place of the fade (ui-scroll-area shadow). The shade is a layer, not a mask, so nothing in the content stops frosting. ui-metro passes the item's own, else its own scrollShadow. |
| `bleed` | boolean | `null` | True: the content covers the whole tile, edge to edge, for a component with bars of its own, and the foot leaves the face; the label stays the tile's name. A bleeding tile has no room for actions. Null takes what the content declares, else false. |
| `href` | string | `''` | Makes the tile a link. target goes with it. |
| `target` | string | `''` | The link's target. |
| `action` | string | `''` | navigate or spawn, passed on in metro-tile:select. Empty navigates with a safe href and spawns without one. |
| `disabled` | boolean | `false` | Dims the tile and takes no press; the hub's keys pass over it. Its actions keep their own disabled. |
| `busy` | boolean | `false` | The tile is at work: its own press waits and aria-disabled says so, while the face keeps its focus. Unlike disabled it is not dimmed, the hub's keys, ring and Tab stop still reach it, and its actions stay in reach, such as a View output beside an update. No press sinks it and the pointer shows the wait. A busy tail runs round it whatever its flowBorder; when the work is done the tile takes its flowBorder back, so off fades the tail out. A face with no press keeps its content live. disabled wins over it. |
| `pressable` | boolean | `null` | False: the tile draws no button or link, for content with controls of its own. Its face is a labelled group that holds its owner's Tab stop, and the content takes every pointer press. Enter or Space on the face emits metro-tile:select as a press on any tile does; the face is no link, so href and action only ride the report. F2 or Tab steps into the content and Escape steps back. Null takes what the content declares, else true. |
| `actions` | array | `[]` | Small buttons in the top corner at the end, beside the press and never in it, each { id, icon, label, disabled, hidden }: the label is its tooltip and its name, and any other ui-icon-button state rides along. A press emits metro-tile:action, and a press that begins on one leaves the face still. They follow the tile in the Tab order and give their corner to the tools while the owner customizes. A small tile, or content that bleeds, has no room for them. A new array reaches the tile; a write inside the old one does not.<br>`id` string — The action id. The press event carries it.<br>`icon?` string — The glyph.<br>`label?` string — The tooltip and the accessible name.<br>`disabled?` boolean — The button does not press.<br>`hidden?` boolean — The button is not drawn. |
| `flowBorder` | string | `''` | A flowing border round the tile. lit: the ring that marks the tile under the pointer or the keys flows while it sits on this tile; a tile with no owner's ring (glideHover false) shows its own while the pointer is over it or focus is in it. always: it turns all the time. busy: one bright tail runs round the tile while it works. off: drawn but hidden, so a tile that trades busy or always for off fades out the ring it showed, a busy tail as a tail. Empty draws none. The tile's own ring turns in its hue just inside its rim, in the ink on a solid tile, and an art tile's ring takes the place of that rim's art edge. Under a ui-metro the hub's flowBorder is the default.<br>Values: `'lit'`, `'always'`, `'busy'`, `'off'` |
| `words` | object | `{}` | The owner's words over the tile's own: resize, pin, unpin and remove, the tools' names.<br>`resize?` string — The resize tool name.<br>`pin?` string — The pin tool name.<br>`unpin?` string — The unpin tool name.<br>`remove?` string — The remove tool name. |
| `lit` | boolean | `false` | Set by the owner: its ring sits on the tile, so the tile lifts. |
| `tabStop` | boolean | `false` | Set by the owner: the tile is its hub's one Tab stop. |
| `editing` | boolean | `false` | Set by the owner: a press does nothing, the tools show, and a press that travels emits metro-tile:grab. |
| `grabbed` | boolean | `false` | Set by the owner: the pointer or the keys hold the tile, so it rises and its rim takes its hue. |
| `pinned` | boolean | `false` | Set by the owner: the tile holds its place while the others move, so a press never lifts it, a drag from it pans the owner's stage, and Pin reads Unpin with its glyph filled. |
| `resizable` | boolean | `true` | Set by the owner: false leaves Resize out, for a tile with one size to take. |
| `dragResize` | boolean | `true` | Set by the owner: a drag on Resize or on a grip along an edge asks to size the tile by the point it reaches. metro-tile:resize-start carries the edge (corner, inline or block), where the press went down and the point it reached; move and end carry the point, and a cancelled end asks for nothing. While the edge is in hand the host's data-resizing holds that edge. The arrow keys on Resize ask for a cell more or less (metro-tile:resize-step). Its press still asks for the next size. False keeps Resize to its press and draws no grips. The arrow toward the inline end asks for a column, and under a right-to-left direction it asks toward the start. |
| `resizeAxes` | string | `'both'` | Set by the owner: both, inline, block or none. A grip shows for each axis a drag can change, so a tile whose sizes share one axis shows one grip, and a tile with one size shows none. Resize, at the corner, still sizes both ways.<br>Values: `'both'`, `'inline'`, `'block'`, `'none'` |
| `stretch` | object | `null` | Set by the owner while a drag sizes the tile: { inline, block } in pixels, null on an axis the drag leaves and null when the drag lets go. The host lays out at that box over its neighbours, and null keeps the host to its cells.<br>`inline?` number — The width in px. Null leaves that axis to the cells.<br>`block?` number — The height in px. Null leaves that axis to the cells. |
| `glideHover` | boolean | `false` | Set by the owner: its ring draws the hover, so the tile's rim stays at rest under the pointer. |
| `content` | function | `null` | A WebComponent class the tile mounts in its face, with contentState and the tile's id as its state. It takes the face's place as forwarded content does, and wins over it. A class that declares static metroTile gives its tile a size or span, sizes, pressable, variant, style, scroll, bleed and contentState (Declared tiles). |
| `contentState` | Record<string, unknown> | `null` | The state the content class mounts with, passed on to it unchanged. The tile's id joins it as id, and a new object reaches a mounted content. |
| `contentRows` | array | `[]` | Read only: the one row the content zone lists. The tile writes it.<br>`id` string — The tile's id. The rest of the row is the state the content mounts with.<br>`key` string — The row key: the id and the tag of the content class. |
| `expand` | object | `null` | A press that opens the tile as a panel, for a form or a component too big for a face: { span, content, contentState, bar }. content is a WebComponent class the panel mounts with contentState and the tile's id while the tile is open, and span the box the open tile takes, { columns, rows }. bar is the title bar over the content, { heading, place, side, fullscreen, close }: the heading defaults to the tile's label, place is opposite or center, side is end or start, and fullscreen and close default to showing. false leaves the bar out. The owner opens it on the press, which draws a button whatever the href. panelContent(expand) is that class, or null when expand names none.<br>`span?` object — The open box, { columns, rows }.<br>`content?` Function — The component class the panel mounts.<br>`contentState?` object — The state that class mounts with. The tile adds id.<br>`bar?` object\|boolean — The title bar, { heading, place, side, fullscreen, close }. False leaves it out. |
| `expanded` | boolean | `false` | Set by the owner: the tile is open. Its face steps aside for the panel, the title bar over the content, which scrolls under the bar. |
| `panelRows` | array | `[]` | Read only: the one row the panel lists while the tile is open. The tile writes it from the content class, contentState and the tile's id, and clears it when the tile closes.<br>`id` string — The tile's id. The rest of the row is the state the panel content mounts with.<br>`key` string — The row key: the id and the tag of the panel content class. |
| `panelScreen` | boolean | `false` | Read only: the open panel is on the whole screen. The tile writes it as the screen changes. |
| `backdrop` | function | `null` | A WebComponent class drawn behind the face, such as a chart of what the tile reports over time. It mounts with backdropState and the tile's id, lies under the words in a fade, takes no pointer and no focus, and is hidden from readers: the face says what matters. A small tile draws none. It wins over trend. |
| `backdropState` | Record<string, unknown> | `null` | The state the backdrop class mounts with, passed on to it unchanged. The tile's id joins it as id, and a new object reaches the mounted backdrop. |
| `trend` | Array<number> | `null` | Numbers drawn behind the face as an area in the tile's hue, the newest at the end: a ui-sparkline backdrop. A new array redraws the same chart in place, with no replay. |
| `backdropFade` | string | `'soft'` | How much the fade takes from the backdrop under the words: none, soft or strong. Anything else is soft.<br>Values: `'none'`, `'soft'`, `'strong'` |
| `backdropRows` | array | `[]` | Read only: the one row the backdrop lists. The tile writes it.<br>`id` string — The tile's id. The rest of the row is the state the backdrop mounts with.<br>`key` string — The row key: the id and the tag of the backdrop class. |
| `spanColumns` | number | `0` | Set by the owner: the columns the tile spans, written on the host as --metro-span-columns. 0 leaves the grid its own span. |
| `spanRows` | number | `0` | Set by the owner: the rows the tile spans, written on the host as --metro-span-rows. 0 leaves the grid its own span. |
| `outerCorners` | string | `''` | Set by the owner while it rounds its edges: the tile's corners that are outer corners of its set, space-separated: start-start, start-end, end-start and end-end. Each takes --metro-edge-radius, never less than the tile's own corner. Empty keeps every corner the tile's own. |

## Slots

| Name | Description |
| --- | --- |
| `content` | The owner's content for the face. It takes the face's place above the foot. ui-metro forwards its tile-<id> slot here. |

## Events

| Name | Data |
| --- | --- |
| `metro-tile:select` | `id: string, action: string, href: string` |
| `metro-tile:grab` | `id: string, clientX: number, clientY: number, pointerId: number` |
| `metro-tile:resize` | `id: string` |
| `metro-tile:resize-start` | `id: string, edge: string, originX: number, originY: number, clientX: number, clientY: number` |
| `metro-tile:resize-move` | `id: string, clientX: number, clientY: number` |
| `metro-tile:resize-end` | `id: string, clientX: number, clientY: number, cancel: boolean` |
| `metro-tile:resize-step` | `id: string, columns: number, rows: number` |
| `metro-tile:pin` | `id: string, pinned: boolean` |
| `metro-tile:remove` | `id: string` |
| `metro-tile:action` | `id: string, action: string` |
| `metro-tile:enter` | `id: string` |
| `metro-tile:leave` | `id: string` |
| `metro-tile:close` | `id: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `faceCount()` | `number` | How many faces the tile turns through: its own, then each of its faces. A small tile returns 1. |
| `hueColor()` | `string` | The tile bold colour: its named hue, or the palette slot its id hashes to. |
| `enterPanel()` | `Promise` | Move focus into the open panel once its content has mounted. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--metro-glass-opacity` | `80%` | How much of the hub's panel a glass tile's veil keeps, so the wallpaper behind it frosts instead of showing through the words. A page or the dashboard sets it on the hub or above it. |
| `--metro-tile-rest` | `1` | The owner's rest scale for its tiles. ui-metro steps it to 0.95 while it customizes. The frame carries it, so the tools keep to the face's corners. |
| `--metro-lift-scale` | `1.035` | The lift of a lit tile. The owner's ring takes the same scale, so the two keep one edge. |
| `--metro-tile-padding` | `clamp(var(--space-3), 7cqmin, var(--space-5))` | The room inside the face, from the tile's own box. |
| `--metro-tile-foot` | `clamp(1.25rem, 13cqmin, 1.625rem)` | The block size of the foot that holds the label. |
| `--metro-tile-radius` | `var(--radius-lg)` | The corners of the frame and the face. ui-metro's shape square sets 0, and its ring reads the same value. |
| `--metro-press-tilt` | `none` | The transform a pressed face leans by as it sinks. ui-metro's press tilt sets it from the point the press went down on, and its ring takes the same transform. |

## Sizes and faces

The host is a size container, so every part of the face scales from the tile's own box: a small tile and a large one keep the same proportions. The owner's grid sizes the host to its cells. The module exports METRO_TILE_CELLS, each size's columns and rows, and sizeForCells(columns, rows), the largest size a box of cells has room for: five by two is wide, two by four medium, four by one small. turn() slides the copy and the picture out of a lane that ends above the foot, takes the next face's fields, and slides them in; the label stays. A tile with one face, or one already turning, does not turn.

## Customizing

While editing, the frame steps back to the owner's rest scale and three tools pop in, each on a frosted disc: Pin and Remove at the top corner at the end, Remove outermost, and Resize at the foot. Each tool's button is round with no rim, so its hover lights the whole disc. A small tile centres its icon, so Pin takes its top start corner. The corner mark beside a figure and the marks at the foot fade out of their way, and a small tile's icon steps back to clear them. Pin names what a press does: Pin, or Unpin while the tile is pinned, with its glyph filled. A name that changes with the state carries no pressed state beside it, or a screen reader would hear Unpin, pressed. It emits metro-tile:pin with the state a press turns it to. Remove and a press on Resize emit metro-tile:remove and metro-tile:resize. With dragResize on, grips lie along the edge at the end and the foot, and a drag on a grip or on Resize emits metro-tile:resize-start with the edge, where the press went down and the point it reached, then metro-tile:resize-move and metro-tile:resize-end with the point. data-resizing on the host holds the edge while it is in hand: inline, block or corner. A cancelled end asks for nothing. resizeAxes leaves out the grip of an axis the tile's sizes never change. The arrow keys on Resize emit metro-tile:resize-step, a column toward the inline end or a row toward the foot. The owner decides what each does.

## Press

A pointer press sinks the face to the house --press-scale on the host's :active, and a lit face sinks from its lift. Under ui-metro's press tilt the face also leans by --metro-press-tilt toward the point the press went down on. The lean eases on the press clock and springs back on release. A disabled face and a face while the owner customizes do not press. :active reaches the host from any control inside it, so a press that begins on an action or a tool marks the host data-press-aside, and the face and the owner's ring hold still.

## Content that takes the press

With pressable false the tile draws no button or link. The face is a group named by the label, and it is the owner's Tab stop when the tile holds it. Enter or Space on the face selects the tile as a press on any tile does: metro-tile:select, once per press, never on a repeat, while the owner customizes or on a disabled tile. F2 on the face steps into the content: to its focus() method when it has one, else to the first control Tab reaches inside it (collectFocusables, core/dom/tabbable.js), and Tab reaches it too. Escape inside the content returns to the face, unless the content handled it first or a layer opened inside the tile is open: the layer stack closes the newest of those first, so a popover whose trigger holds focus closes on the first Escape and the next one steps back to the face. The content's controls join the Tab order only on the tile that holds the Tab stop, as the tools do, so Tab walks the face, its content and its tools, then leaves the hub. While the owner customizes the content is inert, so a drag or Space takes the tile as on any other, and a disabled tile's content is inert too. Inside a press nothing takes a stop of its own.

## Panel

expand names a panel a press opens: { span, content, contentState, bar }. The module exports panelContent(expand), the WebComponent class content names, or null when expand names none or names a class that is not a component. While expanded is true the panel lists one row, that class mounted with contentState and the tile's id, and closing the tile clears the row. The press says whether the tile is open, and a tile that opens draws a button whatever its href. The panel wears ui-window-title-bar across its top, which draws fullscreen and close by flag, with close outermost. bar is { heading, place, side, fullscreen, close }. The heading is its own, or the tile's label, and it names the panel. It sits opposite the controls, or in the centre when place is center. The controls sit at the end, or at the start when side is start. fullscreen and close show unless that flag is false, and bar false leaves the bar out, so the content starts at the panel's top. The body fills the panel and scrolls. Under a bar the first line clears it, and the lines after pass under its slight glass, a 3px blur. Fullscreen puts the panel on the whole screen. Escape leaves that screen first and does not close the panel; once the screen is left, Escape emits metro-tile:close { id }, unless the content already handled that Escape. Another key asks nothing. Closing while the panel is on the whole screen leaves the screen, and when the panel held focus the face takes it a frame after the screen is left. The owner writes expanded.

## Declared tiles

A tile class or a content class can declare the tile it wants as static metroTile: size or span, sizes, pressable, variant, style, scroll, bleed, and contentState, the state the content takes on a tile under the item's own. The content's declaration wins over the tile class's, and the item's own fields win over both, so a page that names a component on a tile gets the box, the press and the frame that component asks for and can still change any of them. The module exports declaredTile(TileClass, Content), the merged declaration. ui-ai-worker declares large, sizes wide and large, pressable false, bleed and a frameless card.

## Backdrop

A backdrop lies on the picture layer, under the face's words, behind a mask that fades it toward the foot and toward the side the words sit on: soft keeps about a third of it under the words, strong also dims the whole chart and keeps about a fifth under them, and none leaves it whole. It is aria-hidden and inert, so it takes no pointer, no focus and no reader. trend mounts a ui-sparkline area with no crosshair, coloured by the tile's hue through --spark-color, so the chart takes the tile's colour on every look. The tile keeps the backdrop mounted while its state changes: a new trend array or a new backdropState object updates the same element, so a live chart never replays its intro.

## Actions

actions draws a row of extra-small ui-icon-button discs in the top corner at the end, on the same frosted disc as the tools, and the corner mark beside a figure steps aside for them. Each button is round with no rim, so its hover lights the whole disc. Each press emits metro-tile:action { id, action } and stops there, so it is never also a select. The buttons take the tile's Tab stop rule: they are a stop only on the tile that holds its owner's Tab stop. They pop in and shrink away as they come and go. The row reads its words and its Tab stop from the tile, never written onto the page's items, so a page changes an action by handing its owner a new actions array.

## Entering and leaving

The owner calls enter() when its keys reach the tile and leave() when they go, before the next tile takes focus, as it calls turn(). leave() closes every overlay the tile's content opened that sits on the layer stack (closeLayersWithin in core/layers/layerStack.js, with the reason leave): a ui-popover, a floating panel, a card's opened surface. It then calls the content's onTileLeave() when the content defines one, and emits metro-tile:leave { id }. enter() calls the content's onTileEnter() and emits metro-tile:enter { id }. A component on a tile plugs in through any of the three: an overlay on the stack closes by itself, a hook reacts, and ui-metro re-emits both events as metro:enter and metro:leave for the page.

## Flowing border

flowBorder writes the flowing border's words (data-flow-border, core/styles/modules/effects.css) on the face: always, always beam for busy, or off. off keeps the look the ring last showed (off beam after busy): the look is the ring's background, which never transitions, so dropping beam would flash the two-tone ring through the fade. The ring is the face's ::after, a band 1.5px wide in the tile's hue. It spans the press's border box with a clear border of the rim's width, so the band shows inside the rim under corners the press itself rounds (core/metro/metro.css), and it fades in and out over --duration-base. A box draws the art edge or a flowing border, so an art tile with a ring of its own drops its art edge. A lit tile whose owner's ring draws its hover writes no words: the owner's ring flows over it.

## Extending the tile

A class that extends UIMetroTile and is registered with customElements.define is a tile of an app's own, which a ui-metro item names as its tile. It overrides faceView() to draw its face, or footView() for its foot. render, controlElement(), focus(), enter(), leave(), the itemId, the owner's flags (lit, tabStop, editing, grabbed, pinned) and the metro-tile:* events stay the tile's, so the ring, the keys and the customize tools work as they do on any tile. An onConnect override calls super.onConnect() first. Its static state names only its own keys, and the tile's fold in under them. A face of its own can reuse the tile's classes (metro-tile-face, metro-tile-lane, metro-tile-copy, metro-tile-figure, metro-tile-number, metro-tile-unit, metro-tile-caption, metro-tile-description) and keeps #copy, and #art when it shows a picture, so a live turn moves them. controlName() is the press's name, and an override can add what the face shows. UIMetroTile.is(value) is true for a tile of either class, and UIMetroTile.extensionTag(Class) is the tag a registered subclass took, or ''.

## Related

- `ui-metro`
- `ui-tile-cell`
- `ui-control-center`
- `ui-launcher`

</i0-component-readme>
