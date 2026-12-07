<i0-component-readme name="hero-album" tag="ui-hero-album" version="1.0.2">

# hero-album — `ui-hero-album`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hero-album` |
| **Class** | `UIHeroAlbum` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-hero-album — ui-hero-section preset for an album's page: a square cover, Play and the heart, and no watched toggle. The cover is 1/1 at the lg step.

## Installation / Usage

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

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `artRatio` | string | `'1/1'` | A square cover. |
| `artSize` | string | `'lg'` | The lg step, so the cover gets the room a poster gets from its height. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `watchedLabel` | string | `''` | No watched toggle: an album is played and kept. A label turns it on and it fires hero-section:watched. |

## Slots

| Name | Description |
| --- | --- |
| `art` | Art in place of the cover, at its own size. Inherited from ui-hero-section. |
| `badges` | Marks under the facts: Lossless, Explicit. Inherited from ui-hero-section. |
| `default` | A detail row under the actions: the label or the producer. Inherited from ui-hero-section. |

## Events

| Name | Data |
| --- | --- |
| `hero-section:play` |  |
| `hero-section:trailer` |  |
| `hero-section:favorite` |  |
| `hero-section:watched` |  |

## Preset

ui-hero-album is ui-hero-section with static state only. The class has no methods. It sets a square cover at the lg step and leaves the watched toggle out, so Play and the heart are the actions. On a page with a ui-audio-player the player is the play control: set playLabel to '' and hide the player's artwork, so the cover is shown once. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.

## Related

- `ui-hero-section`
- `ui-audio-player`
- `ui-media-row`

</i0-component-readme>
