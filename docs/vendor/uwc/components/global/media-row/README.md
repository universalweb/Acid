<i0-component-readme name="media-row" tag="ui-media-row" version="1.0.4">

# media-row — `ui-media-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-media-row` |
| **Class** | `UIMediaRow` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-media-row — one episode or one track. It renders ui-item, so the hover, the selected fill and the link are the house row. A track leads with its number, which gives way to play under a pointer. An episode leads with a 16/9 still that carries the watch progress. The badge and the duration trail.

## Installation / Usage

### Tracks and an episode

```html
<ui-media-row
  .state.index=${'01'}
  .state.heading=${'Launch Window'}
  .state.subheading=${'The Helmets'}
  .state.duration=${'3:12'}
  @media-row:select=${this.handleSelect}></ui-media-row>
<ui-media-row
  .state.src=${this.state.still}
  .state.heading=${'The Borrowed Cape'}
  .state.subheading=${'Season 2 · Episode 4'}
  .state.duration=${'42m'}
  .state.badge=${'4K'}
  .state.progress=${60}
  .state.active=${true}></ui-media-row>
```

```js
// media-row:select detail.data is index.
static state = {
  still: '/images/cape.jpg',
  picked: '',
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.index;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The title of the episode or track. |
| `subheading` | string | `''` | The muted second line: the artist, or the season and episode. |
| `duration` | string | `''` | The length, as the caller words it: 3:12, 42m. It trails the row. |
| `index` | string | `''` | The number that leads a track. A row with a src shows the still instead. |
| `src` | string | `''` | A still, shown at 16/9 in place of the number. |
| `progress` | number | `0` | 0 to 100. On an episode it runs along the foot of the still, and on a track under the copy. 0 leaves it out. |
| `active` | boolean | `false` | The row that is playing. It is the selected row of its list, and a track shows that in place of its number. |
| `badge` | string | `''` | A small mark before the duration: 4K, E. |
| `href` | string | `''` | Makes the row a real link. A row with an href does not emit media-row:select. Only a safe href is used. |

## Events

| Name | Data |
| --- | --- |
| `media-row:select` |  |

## The row

ui-item is the row: the lead is its media slot, the title and the second line are its heading and description, and the badge and the duration are its actions. active is the item's current, so the playing row takes the house selected fill. media-row:select carries { index } when a row with no href is pressed, by pointer or by Enter and Space. The owner writes active.

## Lists

Rows stack in a column with the 2xs gap. Seasons and discs are ui-tabs above the rows. The host is the size container, so the still scales with the row and a narrow list keeps its copy.

## Notes

Under a pointer a still shows a play mark and eases up by 5%, and the number swaps for the play glyph. Neither moves the row. REJECTED: a hand-rolled button or anchor as the row (ui-item is the one default row); folding this into ui-list-item, which is a mark and a label; ui-aspect-ratio around the still.

## Related

- `ui-item`
- `ui-image`
- `ui-progress-bar`
- `ui-badge`
- `ui-hero-section`
- `ui-tabs`
- `ui-audio-player`

</i0-component-readme>
