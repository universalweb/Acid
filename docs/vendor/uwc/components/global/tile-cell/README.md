<i0-component-readme name="tile-cell" tag="ui-tile-cell" version="1.3.1">

# tile-cell — `ui-tile-cell`

| Field | Value |
| --- | --- |
| **Tag** | `ui-tile-cell` |
| **Class** | `UITileCell` |
| **Version** | 1.3.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One tile of a grid: a picture or an icon over a title that can link, and a line under it. The picture is what reaches the media slot, and an eyebrow and a snippet can join the title and the line. The text look drops the picture for a larger title, marks under it and room inside, and cta adds a foot row. A tile draws no frame and no list of its own: the grid it sits in draws them. ui-tiles forwards media-<id>, demo-<id>, badges-<id> and actions-<id> into it. ui-collection layout tiles uses it as the default row.

## Installation / Usage

### Basic

```html
<ui-grid role="list" aria-label="Features" .state.rules=${true}>
  <ui-tile-cell .state.heading=${this.state.heading} .state.description=${this.state.description}></ui-tile-cell>
</ui-grid>
```

```js
static state = {
  heading: 'Reactive state',
  description: 'A write patches only the spots that read it.',
};
```

## Examples

### Text tile

```html
<ui-grid role="list" aria-label="Solutions" .state.rules=${true}>
  <ui-tile-cell .state.variant=${'text'} .state.heading=${this.state.heading}
    .state.description=${this.state.description} .state.href=${'/charts/'} .state.cta=${'Explore charts'}>
    <ui-text slot="badges" leadicon="hexagon" weight="semibold">Northwind</ui-text>
  </ui-tile-cell>
</ui-grid>
```

```js
static state = {
  heading: 'Dashboards',
  description: 'Charts, tables and live rows that repaint only what changed.',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The tile's id. tile-cell:open and the demo events carry it, and demoShown is matched against it. |
| `heading` | string | `''` | The title. When it is empty, label is the title. |
| `label` | string | `''` | The title when heading is empty. |
| `eyebrow` | string | `''` | A short overline over the title, in the accent tone. On a solid accent or ink tile it takes the ink. Empty draws none. |
| `description` | string | `''` | The line under the title. When it is empty, note is that line. |
| `note` | string | `''` | The line under the title when description is empty. |
| `code` | string | `''` | A snippet under the line, in mono type. Empty draws none. |
| `href` | string | `''` | The title links here, and the link covers the cell. Empty leaves the title as text. |
| `icon` | string | `''` | An icon on the stage when the cell has neither a component nor a picture. A picture or a component takes its place. |
| `image` | string | `''` | A picture passed to the card as its cover. It fills the stage at its own shape and crops from the centre. A component takes the stage instead. |
| `imageAlt` | string | `''` | Passed to the card as the cover's name. Empty marks the picture decorative. |
| `media` | Function\|null | `null` | A component class for the stage. It mounts with mediaState, and the tile adds its own id. It wins over image, and image wins over icon. variant text shows none of them. |
| `mediaState` | Record<string, unknown>\|null | `null` | The state the media class mounts with, passed on to it unchanged. The tile adds its id. |
| `tone` | string | `''` | The tile's surface tone. Empty is transparent, so the frame behind shows through. accent with fill solid, and ink, are full-strength fills, and the tile's words take the ink that reads on them.<br>Values: `'transparent'`, `'neutral'`, `'subtle'`, `'panel'`, `'popup'`, `'inverse'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`, `'ink'` |
| `fill` | string | `''` | How the tone paints the tile. Empty is wash, and solid is the tone at full strength.<br>Values: `'wash'`, `'solid'` |
| `color` | string | `''` | The tile's own accent, a #rrggbb. It becomes --cyan on this tile alone, which a solid accent fill and the hover tint read, and it paints the title while the tile is not a full-strength fill. Any other value is ignored. |
| `fullWidth` | string\|Array<string>\|null | `null` | The sections that run edge to edge: media, header, body, or an array of them. A full stage has no padding and no wash, and what reaches the media slot fills it. A full header or body keeps its block padding and drops its inline padding. |
| `headingLevel` | number | `3` | The title's heading level, written as its aria-level. |
| `expandable` | boolean | `false` | The title is a button and emits tile-cell:open. The link stays hidden. |
| `variant` | string | `''` | '' is the picture tile. text shows none of the stage: no component, no picture and no icon. It takes a larger title (h3) with a larger arrow, the line under it, and more room inside (--tiles-text-room). Any other value is the picture tile.<br>Values: `'text'` |
| `cta` | string | `''` | The words of the foot row: a hairline, the words and an arrow, pinned to the tile's foot so the rows of one grid row line up. The arrow is the title's, maximize-2 when expandable. The row is not a second link: a press anywhere follows the title, and the title's hover or keyboard focus tints the row and steps its arrow. '' draws no row. |
| `demo` | string | `''` | A component tag for a live example. The title row then shows an eye button that emits tile-cell:demo. ui-tiles sets it. |
| `demoShown` | string | `''` | The id of the tile whose example is showing. While it is this tile's id, the demo slot replaces the title. ui-tiles sets it. |

## Slots

| Name | Description |
| --- | --- |
| `media` | A slotted node fills the stage too. An img or video covers the stage at its own shape. ui-tiles forwards the page slot media-<id> here. |
| `demo` | A live example that replaces the title while demoShown is this cell's id. |
| `badges` | Marks under the title, in a wrapping row: partner logos, or ui-text with a leadicon. The row takes no room while nothing is slotted. ui-tiles forwards the page slot badges-<id> here. |
| `actions` | Controls at the foot. Each keeps its own press. |

## Events

| Name | Data |
| --- | --- |
| `tile-cell:open` | `id: string, trigger: Element` |
| `tile-cell:demo` | `id: string, tag: string, titleRect: DOMRect|null` |
| `tile-cell:demo-close` | `id: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `demoStageElement()` | `Element\|null` | The stage a demo grows out of. Null before the cell has drawn it. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--tiles-stage-size` | `8.5rem` | The block size of the media stage. |
| `--tiles-hover-tint` | `var(--cyan, var(--teal))` | The wash, the title colour and the foot row's colour while the pointer or the keys are on the title. On a solid accent or ink tile the surface's ink is the tint. |
| `--tiles-text-room` | `var(--space-6)` | The room inside a text tile: its inline padding, the space over the title and the body's block padding. |

## The stage

media, a component class, mounts one instance in the stage with mediaState, and the tile adds its id. image and imageAlt are the card's cover when no component takes the stage. icon shows when neither is set. A slotted node fills the stage too, and a slotted img or video covers it at its own shape. variant text shows none of them.

## The text tile

variant text is a tile of words: the title and its arrow, an optional row of marks, the line under them, and with cta a hairline and the foot row. With no picture the title leads, so it takes h3 and the room inside grows to --tiles-text-room. The foot row sits on the tile's foot, so in a grid row the hairlines and the words line up whatever the copy above them. On a solid accent or ink tile the hairline mixes from the ink that reads on the fill. Design: Thomas Marchi.

## Related

- `ui-tiles`
- `ui-collection`
- `ui-card`

</i0-component-readme>
