# ui-episode-section

| Meta | Value |
| --- | --- |
| **Tag** | `ui-episode-section` |
| **Class** | `UIEpisodeSection` |
| **Version** | 1.0.0 |
| **Category** | library > sections |
| **Tags** | episodes, seasons, series, tv, library, media, plex |
| **Composes** | `ui-media-row`, `ui-section-header`, `ui-tabs`, `ui-text` |
| **Related** | `ui-media-row`, `ui-tabs`, `ui-section-header`, `ui-hero-show`, `ui-hero-episode`, `ui-media-shelf`, `ui-track-section`, `ui-review-section` |
| **Files** | `index.js`, `index.css`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-episode-section — the episodes of a series, a season at a time: season tabs over rows that lead with a still and carry the watch progress.

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `heading` | `'Episodes'` | The section's title. With no heading and no caption the head takes no room. |
| `caption` | `''` | A muted line beside the heading: a count, the next air date. |
| `seasons` | `[]` | { id, label }. ids are strings. Two or more show as tabs over the rows. With none, every episode shows in one list. |
| `season` | `''` | The id of the season shown. Empty, or an id no season has, shows the first. A tab press writes it and fires episode-section:season. |
| `episodes` | `[]` | { id, season, number?, heading, subheading?, src?, duration?, progress?, badge?, href? }. season is the id of the season it belongs to. src is the still. number is the episode's number in its season; without one it is the row's place. A blank subheading reads Episode and the number. |
| `current` | `''` | The id of the episode in progress or up next. Its row is marked. |
| `emptyMessage` | `'No episodes yet.'` | Shown in place of the rows while the season has no episodes. |
| `rows` | `[]` | The shown season's episodes as plain rows, written by the section. A page does not bind it. |

## Events

| Event | `detail.data` |
| --- | --- |
| `episode-section:season` | `id` string; `previousId` string |
| `episode-section:select` | `id` string or number; `index` number; `item` object |

## Slots

| Slot | Takes |
| --- | --- |
| `actions` | Controls at the end of the head: a Mark watched button, a sort menu. |

## Behaviour

### A season at a time

seasons become ui-tabs over the list, and season picks the one shown; an episode belongs to the season whose id its season names. The section writes season when a tab is pressed and fires episode-section:season, so it works on its own, and a page that keeps the season binds it and writes it back. Under two seasons there are no tabs, and with no seasons at all every episode shows in one list, which suits a miniseries or a set of extras.

### Rows

Each episode is a ui-media-row: the 16/9 still leads with the watch progress along its foot, the badge and the duration trail, and the row marked current takes the selected fill. An episode with no still leads with its number. A row with an href is a link. A row without one fires episode-section:select with the source item, for a page that plays in place. The section folds the season, the current mark and the fallback subheading into plain rows, so a change to any of them repaints the list.

### Head

The head is ui-section-header. The actions slot puts the page's own controls at its end.

## Examples

### Seasons

```html
<ui-episode-section
  .state.seasons=${this.state.seasons}
  .state.season=${this.state.season}
  .state.episodes=${this.state.episodes}
  .state.current=${'cape'}
  @episode-section:season=${this.handleSeason}></ui-episode-section>
```

```js
// episode-section:season detail.data is id, the season pressed, and previousId.
static state = {
  season: 's2',
  seasons: [
    {
      id: 's1',
      label: 'Season 1',
    },
    {
      id: 's2',
      label: 'Season 2',
    },
  ],
  episodes: [
    {
      id: 'ferryman',
      season: 's1',
      heading: 'A Coin for the Ferryman',
      src: '/images/ferryman.jpg',
      duration: '44m',
      progress: 100,
      href: '/coin-runners/s1/e1',
    },
    {
      id: 'cape',
      season: 's2',
      number: 4,
      heading: 'The Borrowed Cape',
      src: '/images/borrowed-cape.jpg',
      duration: '42m',
      progress: 60,
      badge: '4K',
      href: '/coin-runners/s2/e4',
    },
  ],
};
handleSeason(domEvent) {
  this.state.season = domEvent.detail.data.id;
}
```

### Played in place

```html
<ui-episode-section
  .state.heading=${'Extras'}
  .state.episodes=${this.state.extras}
  .state.current=${this.state.playing}
  @episode-section:select=${this.handlePlay}></ui-episode-section>
```

```js
// episode-section:select detail.data is id, index and item, the episode as it was given.
static state = {
  playing: '',
  extras: [
    {
      id: 'making',
      heading: 'Making the Cape',
      subheading: 'Behind the scenes',
      src: '/images/making-of.jpg',
      duration: '12m',
    },
  ],
};
handlePlay(domEvent) {
  this.state.playing = domEvent.detail.data.id;
}
```

## Related

ui-media-row · ui-tabs · ui-section-header · ui-hero-show · ui-hero-episode · ui-media-shelf · ui-track-section · ui-review-section
