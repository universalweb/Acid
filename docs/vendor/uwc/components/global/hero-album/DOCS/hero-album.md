# ui-hero-album

| Meta | Value |
| --- | --- |
| **Tag** | `ui-hero-album` |
| **Class** | `UIHeroAlbum` |
| **Version** | 1.0.0 |
| **Category** | base > media > titles |
| **Tags** | hero, album, music, cover, artist, tracks, detail-page |
| **Extends** | `ui-hero-section` |
| **Related** | `ui-hero-section`, `ui-audio-player`, `ui-media-row` |
| **Files** | `index.js`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-album — ui-hero-section preset for an album's page: a square 1/1 cover at the lg step, Play and the heart, and no watched toggle.

A preset of `ui-hero-section`. Slots, CSS variables and events are the base's: `docs/components/global/hero-section/DOCS/hero-section.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'1/1'` | A square cover. |
| `artSize` | `'lg'` | The lg step, so the cover gets the room a poster gets from its height. |
| `watchedLabel` | `''` | No watched toggle: an album is played and kept. A label turns it on and it fires hero-section:watched. |

## Behaviour

### Preset

ui-hero-album is ui-hero-section with static state only. The class has no methods. It sets a square cover at the lg step and leaves the watched toggle out, so Play and the heart are the actions. On a page with a ui-audio-player the player is the play control: set playLabel to '' and hide the player's artwork, so the cover is shown once. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.

## Examples

### Album

```html
<ui-hero-album
  .state.eyebrow=${'Album'}
  .state.heading=${'Low Gravity'}
  .state.art=${this.state.cover}
  .state.facts=${this.state.facts}
  .state.favorite=${this.state.favorite}
  @hero-section:play=${this.handlePlay}
  @hero-section:favorite=${this.handleFavorite}>
  <ui-badge slot="badges" .state.label=${'Lossless'}></ui-badge>
</ui-hero-album>
```

```js
// hero-section:play carries no fields. The parent starts the first track.
// hero-section:favorite detail.data is favorite. The parent writes the flag.
static state = {
  cover: '/images/low-gravity.jpg',
  favorite: false,
  playing: false,
  facts: [
    {
      id: 'artist',
      label: 'The Helmets',
    },
    {
      id: 'tracks',
      label: '11 tracks',
    },
  ],
};
handlePlay() {
  this.state.playing = true;
}
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}
```

## Related

ui-hero-section · ui-audio-player · ui-media-row
