<i0-component-readme name="tiles" tag="ui-tiles" version="2.6.5">

# tiles — `ui-tiles`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tiles` |
| **Class** | `UITiles` |
| **Version** | 2.6.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-tiles — a framed grid of tiles with one hairline between them. Each item is a tile: a picture slotted under its id or an icon, an eyebrow, a title that links the whole tile, a line and a snippet. A tile can take a tone or the solid accent. With expandable on, a press on a tile grows its detail out of it in the grid's own place: a title bar with a close button over a body that scrolls. An item with demo names a tag. An eye in that title opens a live example slotted as demo-<id>, growing out of the title; a close puts the title back. variant text makes the tiles words only: a larger title, marks under it from badges-<id>, and with an item's cta a foot row at the tile's foot.

## Installation / Usage

### Basic

```html
<ui-tiles .state.items=${this.state.features} .state.label=${'What it does'}>
  <ui-heart-button slot="media-events" .state.pressed=${this.state.liked}
    @heart-button:toggle=${this.handleLiked}></ui-heart-button>
</ui-tiles>
```

```js
// heart-button:toggle detail.data is pressed.
static state = {
  liked: false,
  features: [
    {
      id: 'state',
      eyebrow: '01',
      heading: 'Reactive state',
      href: '#state',
      description: 'A write patches only the spots that read it.',
      code: 'this.state.count += 1',
      icon: 'zap',
    },
    {
      id: 'events',
      eyebrow: '02',
      heading: 'Events',
      href: '#events',
      description: 'A control asks and its owner answers.',
    },
    {
      id: 'themes',
      eyebrow: '03',
      heading: 'Themes',
      href: '#themes',
      description: 'Every colour is a token.',
      icon: 'palette',
      tone: 'accent',
      fill: 'solid',
    },
  ],
};
handleLiked(domEvent) {
  this.state.liked = domEvent.detail.data.pressed === true;
}
```

## Examples

### Expandable

```html
<ui-tiles .state.items=${this.state.topics} .state.expandable=${true} .state.label=${'Topics'}>
  <ui-button slot="detail-themes" .state.href=${'/forms/UIThemeSelect/'} .state.text=${'Open the theme picker'}
    .state.trailicon=${'arrow-right'}></ui-button>
</ui-tiles>
```

```js
static state = {
  topics: [
    {
      id: 'state',
      heading: 'Reactive state',
      description: 'A write patches only the spots that read it.',
      detail: 'static state is the model. A write to this.state patches every spot that read that key, and nothing else renders.',
      icon: 'zap',
    },
    {
      id: 'themes',
      heading: 'Themes',
      description: 'Every colour is a token, and a theme sets them all.',
      icon: 'palette',
    },
  ],
};
```

### A catalog of links

```html
<ui-tiles .state.items=${this.state.pages} .state.minimumColumnWidth=${'max(15rem, 33%)'}
  .state.label=${'Forms'}></ui-tiles>
```

```js
static state = {
  pages: [
    {
      id: 'input',
      heading: 'Input',
      href: '/forms/UIInput/',
      description: 'A text field with a label, a hint and an error.',
    },
    {
      id: 'select',
      heading: 'Select',
      href: '/forms/UISelect/',
      description: 'One value from a list in a panel.',
    },
    {
      id: 'switch',
      heading: 'Switch',
      href: '/forms/UISwitch/',
      description: 'An on and off setting that applies at once.',
    },
  ],
};
```

### Text tiles

```html
<ui-tiles .state.items=${this.state.solutions} .state.variant=${'text'}
  .state.minimumColumnWidth=${'max(15rem, 33%)'} .state.label=${'Solutions'}>
  <ui-text slot="badges-dashboards" leadicon="hexagon" weight="semibold">Northwind</ui-text>
  <ui-text slot="badges-dashboards" leadicon="triangle" weight="semibold">Atlas</ui-text>
  <ui-text slot="badges-workspaces" leadicon="circle-dot" weight="semibold">Lumen</ui-text>
</ui-tiles>
```

```js
static state = {
  solutions: [
    {
      id: 'dashboards',
      heading: 'Dashboards',
      href: '/charts/',
      description: 'Charts, tables and live rows that repaint only what changed.',
      cta: 'Explore charts',
    },
    {
      id: 'workspaces',
      heading: 'AI workspaces',
      href: '/ai/',
      description: 'Chat, tool calls and plans as components.',
      cta: 'Explore AI',
    },
  ],
};
```

### A footer

```html
<ui-tiles .state.items=${this.state.features}>
  <div slot="footer" data-direction="row" data-align="center" data-gap="sm" data-wrap>
    <ui-text variant="overline" tone="muted">Built on</ui-text>
    <ui-badge .state.label=${'Custom Elements'}></ui-badge>
    <ui-badge .state.label=${'Shadow DOM'}></ui-badge>
  </div>
  <ui-button slot="footer" .state.variant=${'link'} .state.href=${'#docs'} .state.text=${'All documentation'}
    .state.trailicon=${'arrow-right'}></ui-button>
</ui-tiles>
```

```js
static state = {
  features: [
    {
      id: 'layout',
      heading: 'Layout vocabulary',
      href: '#layout',
      description: 'Flex and grid are attributes on any element.',
      icon: 'layout-grid',
    },
    {
      id: 'overlays',
      heading: 'Overlays',
      href: '#overlays',
      description: 'Menus and dialogs ride the top layer.',
      icon: 'layers',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The tiles, in reading order. Each is { id, heading, href?, eyebrow?, description?, detail?, code?, icon?, image?, imageAlt?, media?, mediaState?, tone?, fill?, demo?, fullWidth?, variant?, cta? }. id keys the tile and names its slots, media-<id>, badges-<id>, actions-<id>, detail-<id> and demo-<id>. image, imageAlt, media and mediaState reach each tile: image and imageAlt are the card's cover, media is a component class and mediaState is the state it mounts with. variant is the tile's own look, which wins over the grid's. cta is the words of the tile's foot row: a hairline, the words and the title's arrow, at the tile's foot. fullWidth names the sections that run edge to edge, one name or a list of media, header and body: a full stage has no padding or wash and what is slotted there fills it, so a picture covers the tile to its sides and top; a full header or body drops its inline padding. href makes the title a link whose cover fills the tile. eyebrow is the line over the title, description the line under it and code a snippet under that. detail is the words of the tile's detail, which shows description when it has none. icon draws an icon on the tile's stage. tone is the tile's surface tone, transparent by default; tone accent with fill solid paints the tile in the accent, and its copy takes the text the fill names. demo is a tag. An eye in that title opens a live example slotted as demo-<id>, and a close puts the title back.<br>`id?` string — The tile id. It names the slots media-id, badges-id, actions-id, detail-id and demo-id.<br>`heading?` string — The title.<br>`label?` string — The title when heading is empty.<br>`href?` string — Makes the title a link whose cover fills the tile.<br>`eyebrow?` string — The line over the title.<br>`description?` string — The line under the title.<br>`note?` string — A line under the description.<br>`code?` string — A snippet under the words.<br>`icon?` string — An icon on the tile's stage.<br>`image?` string — The cover picture.<br>`imageAlt?` string — The cover's alt text.<br>`media?` function — A component class mounted in the stage.<br>`mediaState?` object — The state the media class mounts with. The tile adds its id.<br>`tone?` string — The surface tone. Empty keeps transparent.<br>`fill?` string — wash or solid.<br>`color?` string — A colour the tone does not name.<br>`fullWidth?` string\|array — The sections that run edge to edge: media, header, body, or a list of them.<br>`demo?` string — A tag. An eye opens the example slotted as demo-id.<br>`cta?` string — The words of the foot row.<br>`variant?` string — The tile's own look. It wins over the grid's.<br>`headingLevel?` number — The title level. Empty keeps the grid's. |
| `minimumColumnWidth` | string | `'max(15rem, 25%)'` | The narrowest a column gets before the tiles reflow, any length. max(15rem, 25%) caps the grid at four columns and max(15rem, 33%) at three; a phone shows one. |
| `frame` | boolean | `true` | A panel frame with a border and a large radius around the grid. false leaves the rules between the tiles alone, for a grid set into a frame the page owns. The detail of an expanded tile takes the frame's fill. |
| `label` | string | `''` | The name assistive technology reads for the list of tiles. |
| `headingLevel` | number | `3` | The level of each tile's title and of the detail's title, so a grid under a page's h1 takes 2. |
| `variant` | string | `''` | Empty is the picture tile. text is words only: no stage, a larger title and more room inside. Any other word is the picture tile. An item's own variant wins.<br>Values: `''`, `'text'` |
| `expandable` | boolean | `false` | A press on a tile opens its detail in the grid's place instead of following an href. The title becomes a button whose cover fills the tile, with an expand arrow. |
| `demoId` | string | `''` | The id of the tile whose title is showing a live demo; '' is every title. A press of the eye writes it and the close clears it. |
| `expandedId` | string | `''` | The id of the tile whose detail is open while expandable is on; '' shows the grid. A press writes it and the close button clears it. A page may write it too, to open or close a tile from outside; that write sends no event. An id no item carries shows the grid, and the detail opens when an item with that id arrives, so a deep link can name a tile before its items load. When the open tile's item leaves the list, the detail closes and expandedId keeps the id, so the detail opens again if the item comes back. |

## Slots

| Name | Description |
| --- | --- |
| `media-<id>` | A picture for the item with that id: one small live component, centred on the tile's stage. A component keeps its own press above the tile's cover; an img, picture, video or svg is part of the tile's press. An item's icon draws on the same stage, and with neither the tile has no stage. With fullWidth media the slotted piece fills the stage exactly (one minmax(0, 1fr) track each way, so a tall picture cannot grow its row), and an img or video covers it. |
| `badges-<id>` | Marks under the title of the item with that id, in a wrapping row: partner logos, or ui-text with a leadicon. The row takes no room while nothing is slotted. |
| `actions-<id>` | The tile's own controls, such as counts and links as ui-icon-buttons, in the card's actions row at its foot: the first piece at the start and the last at the end, inset so their glyphs meet the copy's edges. The row lies over the title's cover, so a press between the pieces still follows the tile's link, and each piece keeps its own press. With nothing slotted the row is not rendered. |
| `detail-<id>` | Rich content for the detail of the item with that id, under its words: controls, links, a chart. Each piece keeps its own width, so a chart that should span the body sets its width. It shows only while that tile's detail is open. |
| `demo-<id>` | The live example for the item with that id. It shows in the title while that tile's demo is open, and the page mounts it only then. |
| `footer` | A strip under the grid, below a rule: a row of badges and a link, spaced apart. With nothing slotted the strip and its rule are gone. An open detail covers the grid only, so the footer stays. |

## Events

| Name | Data |
| --- | --- |
| `tiles:open` | `id: string, item: object` |
| `tiles:close` | `id: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--tiles-stage-size` | `8.5rem` | The height of a tile's picture stage. |
| `--tiles-hover-tint` | `var(--cyan, var(--teal))` | The colour a tile's hover shifts to: the wash that sweeps in over the tile and its title. A tile on the solid accent or the ink sweeps in its own ink instead. |
| `--tiles-active` | `0` | Set to 1 on what is slotted on a stage while its tile is under the pointer or its title has the keys, so a slotted piece can answer its tile: ui-project-banner drifts its picture closer and lifts its logo. |

## Tiles

Each item is a ui-card with no radius, border or shadow, so the grid's rules are the only lines between the tiles, and a tile stretches to the tallest in its row. The rules come from ui-grid rules: one hairline between tiles and none around them, so the frame draws the outside. Every region takes the surface padding, the footer's too, so all the copy starts on one edge. Give every item of a grid a picture, or none, and an eyebrow, or none, so the titles of a row line up.

## Pressing a tile

With an href the title is the tile's link and its cover fills the tile: a press anywhere on it follows the link, and a modified or a middle click opens a new tab. A live picture and the snippet sit above the cover and keep their own press, so the snippet can be selected; an icon or a plain picture is part of the tile's press. Under the pointer, and while the title has the keyboard focus, the hover is a colour shift that moves: a wash in the hover tint sweeps across the tile from its start edge as it fades up, the title shifts to the tint, its underline rises into place and the arrow steps forward. A tile on the solid accent or the ink sweeps in its own ink. Under reduced motion it changes at once. The arrow after the title points right for a link on this site and up and to the right for one that leaves it.

## Expanding a tile

With expandable on, the title is a button and a press opens the tile's detail; href is not followed, so a link the detail needs goes in its detail-<id> slot. The detail grows out of the tile at one scale on both axes and fades in, in the grid's own box: the grid keeps its place under it, so nothing on the page moves, and the footer stays where it was. The title bar is the window's own (ui-window-title-bar), compact and clear: the eyebrow and the title are its heading, its close button closes the detail, and its rule is the line over the body. A long title wraps beside the close. The body scrolls when the words and the slotted content are taller than the grid. The grid is inert while the detail is open. A press moves the focus to the detail, which is a region named by its title; the close button or Escape shrinks the detail back into its tile and returns the focus to that tile's title. Under reduced motion the detail fades. tiles:open carries the id and the item; tiles:close carries the id.

## Text tiles

variant text is a grid of words: each tile is its title and arrow, an optional row of marks slotted as badges-<id>, the line under them, and with an item's cta a hairline and a foot row of the words and the arrow. The foot row sits on the tile's foot, so the hairlines of a row line up whatever the copy above them. It is not a second link: a press anywhere on the tile follows the title, and the title's hover or keyboard focus tints the row and steps its arrow with the title. One item can take its own variant in a grid of the other look. The grid keys every tile reads (variant, headingLevel, expandable and the open demo) reach the tiles already on screen when they change, patched in place.

## Tone

tone is the tile's surface tone. accent with fill solid, and ink, are full-strength fills that name the text that reads on them, so the tile's eyebrow, title and lines take that ink. A wash tone (info, success, warning, danger, accent) tints the tile and keeps the text as it is, so a live control on its stage reads as it does anywhere else.

## Related

- `ui-tile-cell`
- `ui-grid`
- `ui-card`
- `ui-surface`
- `ui-expandable-card`
- `ui-feature-carousel`
- `ui-window-title-bar`

</i0-component-readme>
