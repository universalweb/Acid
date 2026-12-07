<i0-component-readme name="icon-tag" tag="ui-icon-tag" version="1.2.4">

# icon-tag — `ui-icon-tag`

| Field | Value |
| --- | --- |
| **Tag** | `ui-icon-tag` |
| **Class** | `UIIconTag` |
| **Version** | 1.2.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A tag: an icon in a cap filled with the tone and cut on a diagonal at its end, then words on no fill, with a hairline border in the tone around both. The words cut to one line with an ellipsis at either end, and their tooltip shows all of them; the cap's tooltip says what the icon stands for. With hold, the cap is a press-and-hold button and the tone sweeps across the words until it fills the tag.

## Installation / Usage

### Basic

```html
  <ui-icon-tag .state.icon=${'pencil'} .state.iconLabel=${'Editing'} .state.text=${'docs/components/global/menu/index.js'} .state.cut=${'start'} .state.tone=${'success'}></ui-icon-tag>
  <ui-icon-tag .state.icon=${'search'} .state.iconLabel=${'Searching'} .state.text=${'Searching for anchor'} .state.size=${'sm'}></ui-icon-tag>
```

## Examples

### Press and hold

```html
<ui-icon-tag
  .state.icon=${'pencil'}
  .state.iconLabel=${'Editing'}
  .state.text=${this.state.path}
  .state.cut=${'start'}
  .state.hold=${true}
  .state.holdLabel=${'Open the file'}
  @icon-tag:action=${this.handleOpen}></ui-icon-tag>
```

```js
// icon-tag:action detail.data is instant. true is a click with no press.
// openFile is the app's own method.
static state = {
  path: 'docs/components/global/menu/index.js',
  opened: '',
  instant: false,
};
handleOpen(domEvent) {
  this.state.opened = this.state.path;
  this.state.instant = domEvent.detail.data.instant === true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | string | `''` | A Lucide name for the cap, painted in --background-body on the tone fill. Empty drops the cap. |
| `iconLabel` | string | `''` | What the icon stands for (Editing). It is the cap's tooltip and is read before the words; the words then need not repeat it. Empty: the cap shows the words' tooltip. |
| `text` | string | `''` | The words beside the cap. Empty leaves the cap alone, and the cap then fills the frame with no diagonal. |
| `tone` | string | `'neutral'` | The cap fill and the border. neutral uses --text-muted. accent is info. Any other word is neutral.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'` |
| `color` | string | `''` | Any CSS colour for the cap, the border and the hold fill, written to --icon-tag-color on the frame. It wins over tone. Empty keeps the tone's theme token. |
| `size` | string | `'md'` | md sets the words at --text-sm with a small glyph. sm sets them at --text-xs with an extra-small glyph. Any other word is md.<br>Values: `'md'`, `'sm'` |
| `wrap` | boolean | `false` | The words wrap instead of cutting to one line. They then show in full, so the words are not a tooltip. |
| `cut` | string | `'end'` | The end a cut line loses. end puts the ellipsis at the end. start drops the beginning, so a path keeps its last folders and the file name in view. Any other word is end. Ignored with wrap.<br>Values: `'end'`, `'start'` |
| `tooltip` | string\|ComponentPartialTemplate\|ComponentHTMLTemplate\|Element | `''` | The words' hover text, or a rich card. Empty shows the words while they cut to one line. |
| `hold` | number \| boolean | `0` | Press and hold on the cap: the milliseconds the press must last, or true for the default second. 0 keeps the tag passive. Needs an icon. |
| `holdLabel` | string | `''` | What holding the cap does (Open the file): the press cap's accessible name. Empty uses iconLabel, then the words. |
| `holdHint` | string | `'Press and hold'` | How to use the press cap, read after its name (aria-description). |
| `tabIndex` | number | `0` | The press cap's tab index. -1 takes it out of the Tab order and leaves it to the pointer. |

## Events

| Name | Data |
| --- | --- |
| `icon-tag:action` | `instant: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--icon-tag-slant` | `0.55em` | How far the diagonal leans: the cap's end is this much shorter along the bottom than along the top. |
| `--icon-tag-radius` | `var(--radius-sm)` | The frame's corner radius. The cap's start corners follow it. |
| `--icon-tag-color` | `the tone's token` | The tone colour. Set it on the host from a sheet, or through the color key; either wins over tone. |
| `--icon-tag-ink` | `var(--background-body)` | The colour on the tone: the cap's glyph and the words while the hold fill covers them. |

## Shape

The frame is one row: the cap, then the words. A 1px border in the tone at 60% runs around it. The cap's fill is the full tone and covers that border on its top, bottom and start, so the fill reaches the outer edge. Its end is cut on a diagonal with clip-path, leaning like a forward slash. The end padding adds half the slant, so at the glyph's middle the gap to the diagonal equals the start padding. Right to left mirrors the cut. The words stand on no fill in --text-main.

The host is inline and never wider than its container. In a column flex parent, set data-align-self="start" on the host, or it stretches to the full width like any flex item.

## Tooltip

The tag is a composed control, so hover hints go in its keys, not a tooltip attribute on the host. The cap and the words each have their own. The cap's is iconLabel, what the icon stands for. The words' is tooltip, or the words themselves, so a cut line can always be read in full; with wrap the words already show in full and there is no default. A cap with no iconLabel shows the words' tooltip.

## Colour

Every tone reads a theme token, so a theme recolours them all. color, or --icon-tag-color on the host, sets one tag's colour and wins over tone. The glyph, and the words under the hold fill, take --icon-tag-ink, the page ground by default.

## Hold

With hold and an icon, the cap is a ui-button (ghost, drawn through its part to look like the passive cap) with the hold= gesture on its host, and icon-tag:action is the only answer: the gesture takes every click, so no button:click escapes. Holding the cap sweeps the tone across the words from the diagonal, linear over the hold, until it fills the whole tag; then the tag sends icon-tag:action while the press is still down. Releasing early, sliding off or losing focus drains it back and sends nothing. Space and Enter hold too. A click with no press, as a screen reader's activate sends, answers at once with instant true. A change to hold, icon or text stops a running press, and so does the tag leaving the page: the press belongs to what the tag showed when it began. The words get a second copy in the ink under the fill only while hold is on. An icon-only tag has nothing to fill, so its press shows no sweep. The gesture is core/gestures/holdPress.js (docs/library/gestures/hold-press.md).

## Related

- `ui-badge`
- `ui-status-cell`

</i0-component-readme>
