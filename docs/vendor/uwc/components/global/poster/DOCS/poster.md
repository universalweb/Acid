# ui-poster

| Meta | Value |
| --- | --- |
| **Tag** | `ui-poster` |
| **Class** | `UIPoster` |
| **Version** | 1.4.2 |
| **Composes** | `ui-aspect-ratio`, `ui-card`, `ui-heart-button`, `ui-image`, `ui-progress-bar`, `ui-text` |
| **Related** | `ui-media-shelf`, `ui-card`, `ui-image`, `ui-aspect-ratio`, `ui-heart-button`, `ui-progress-bar`, `ui-badge`, `ui-hero-section` |
| **Files** | `index.js`, `index.css`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-30 |

ui-poster — one captioned poster for a library shelf or a gallery. It renders ui-card. A src is the art, a still that crops itself to ratio. With no src the preview slot is the stage. The caption is a heading, a subheading and a ui-heart-button: in the card, or with layout detached, on the page under the art. Watch progress is a thin rail on the foot of the stage. selected draws the accent ring.

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `heading` | `''` | The caption. Empty is art only: no caption and no heart, which is how a hero uses the poster. |
| `subheading` | `''` | A second, muted caption line: a year, an artist, a kind. |
| `src` | `''` | The still. Empty leaves the preview slot as the stage. |
| `ratio` | `''` | Width / height of the stage. 2/3 is a film poster and 1/1 an album. Empty keeps the natural shape of a still, and holds a preview at 4/3. |
| `layout` | `'card'` | card keeps the caption in the card, under the stage. detached takes it out: the card is the art alone and the caption is plain copy on the page under it. Any other value is card. |
| `progress` | `0` | 0 to 100, the rail on the foot of the stage. 0 hides it. Above 100 is 100. |
| `favorite` | `false` | Fills the heart. The owner writes it back from poster:favorite. |
| `heart` | `true` | False leaves the heart out of the caption, in either layout. |
| `selected` | `false` | Draws the accent ring on this poster. The ring is a shadow, so the grid does not shift. |
| `framed` | `false` | Draws the poster edge and the drop around the preview slot, as for a still, and takes the card border away: a gallery of stills, a portrait's initials. A hero's art gallery is a framed poster. |
| `href` | `''` | The poster's link. The heading becomes the anchor and its cover fills the poster, so a press anywhere on it follows the link; the heart keeps its own press. Keyboard focus rings the art. A blank or unsafe value, or no heading, leaves no link. |

## Events

| Event | `detail.data` |
| --- | --- |
| `poster:favorite` | `{}` |

## Slots

| Slot | Takes |
| --- | --- |
| `preview` | The stage when src is empty: a mock, an illustration, any authored preview. It fills the stage. |
| `badges` | Marks on the top edge of the stage, such as a ui-badge for 4K or a kind. Over a still they are art marks (data-art-marks, effects.css): light ink on a dark ground that frosts the still under it, in every theme. |

## CSS variables

| Variable | Default | What it does |
| --- | --- | --- |
| `--poster-shadow` | `a deep drop that follows the theme` | The drop under a poster with art. Set it on ui-poster or an ancestor. none removes the drop and keeps the two edge lines. |

## Behaviour

### One chrome

The poster fills ui-card and draws no chrome of its own. The stage is the card media, the caption the header, and the heart the header action. A still is ui-image with aspect set, so the picture crops to the ratio. A preview is held by ui-aspect-ratio. poster:favorite carries { favorite } and the owner writes it back.

### Detached caption

layout detached is the library shelf look. The card holds the art and nothing else, so the edge, the drop and the selected ring frame the picture alone. The caption is the same two lines as plain copy on the page, flush with the art's edge, and the heart ends that row. heading, subheading, heart, favorite and poster:favorite work as they do in the card. With no heading there is no row under the art, so an art-only poster is the same in both layouts.

### The edge

A poster with a src draws an edge two hairlines wide, both inset and both over the art: a black line on the rim, and a white line inside it. Each is one solid line that lets the art through, and the black one lets less through. The black line cuts the poster out of the page and the white line catches the picture, so the edge reads on any art and any ground. They are fixed colours, because art does not follow the theme. The edge is an overlay on the card, since an inset shadow would paint under the picture: the rim is the overlay's border and the white line a shadow inset from it, so the two never overlap. The card border is off so the art runs to the rim beneath them. The white line brightens under a pointer. A deep drop outside lifts the poster, and --poster-shadow replaces it. A selected poster keeps the edge and the drop, and adds the accent ring outside. In the card layout the edge frames the whole card, caption included; detached frames the art alone. A poster with a preview slot has no art and draws none of this.

### Laying posters out

A poster takes the width its container gives it. A gallery is ui-grid. A shelf is ui-media-shelf: a titled row of detached posters in a horizontal ui-scroll-area whose arrows step it, with room kept for the drop and the ring. On a hero the poster is art only: leave heading empty, so the page has one title and one heart.

### Notes

Under a pointer the still eases up by 4%, and not under reduced motion. REJECTED: a second card chrome; ui-aspect-ratio around ui-image (the image kept its own shape and left a strip); a heart drawn by the poster (ui-heart-button is the one favourite toggle); selected as a ui-card feature; a detached caption kept inside the card with the frame moved to the stage (the card clips its content, so a drop or a ring on the stage is cut off).

## Examples

### Poster

```html
<ui-poster
  .state.heading=${'Orbit Nine'}
  .state.subheading=${'2026'}
  .state.src=${this.state.art}
  .state.ratio=${'2/3'}
  .state.progress=${this.state.progress}
  .state.favorite=${this.state.favorite}
  @poster:favorite=${this.handleFavorite}>
  <ui-badge slot="badges" .state.label=${'4K'}></ui-badge>
</ui-poster>
```

```js
// poster:favorite detail.data is favorite. The poster asks; the parent writes the flag.
static state = {
  art: '/images/orbit-nine.jpg',
  progress: 40,
  favorite: false,
};
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}
```

## Related

ui-media-shelf · ui-card · ui-image · ui-aspect-ratio · ui-heart-button · ui-progress-bar · ui-badge · ui-hero-section
