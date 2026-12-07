<i0-component-readme name="hero-episode" tag="ui-hero-episode" version="1.0.2">

# hero-episode — `ui-hero-episode`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hero-episode` |
| **Class** | `UIHeroEpisode` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-hero-episode — ui-hero-section preset for an episode's page: a wide 16/9 still, Play and the watched toggle, and no heart (the series keeps the favorite). The still is at the xl step.

## Installation / Usage

### Episode

```html
<ui-hero-episode
  .state.eyebrow=${'Coin Runners · S2 E4'}
  .state.heading=${'The Borrowed Cape'}
  .state.art=${this.state.still}
  .state.playLabel=${'Resume'}
  .state.watched=${this.state.watched}
  @hero-section:play=${this.handlePlay}
  @hero-section:watched=${this.handleWatched}></ui-hero-episode>
```

```js
// hero-section:play carries no fields. The parent starts playback.
// hero-section:watched detail.data is watched. The parent writes the flag.
static state = {
  still: '/images/borrowed-cape.jpg',
  watched: false,
  playing: false,
};
handlePlay() {
  this.state.playing = true;
}
handleWatched(domEvent) {
  this.state.watched = domEvent.detail.data.watched;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `artRatio` | string | `'16/9'` | A wide still from the episode. |
| `artSize` | string | `'xl'` | The xl step: the width a poster gets from its height. Stacked on a narrow screen the still spans the column. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `favoriteLabel` | string | `''` | No heart: the series keeps the favorite. A label turns it on and it fires hero-section:favorite. |

## Slots

| Name | Description |
| --- | --- |
| `art` | Art in place of the still, at its own size. Inherited from ui-hero-section. |
| `badges` | Marks under the facts: 4K, New. Inherited from ui-hero-section. |
| `default` | A detail row under the actions: the director's ui-credit. Inherited from ui-hero-section. |

## Events

| Name | Data |
| --- | --- |
| `hero-section:play` |  |
| `hero-section:trailer` |  |
| `hero-section:favorite` |  |
| `hero-section:watched` |  |

## Preset

ui-hero-episode is ui-hero-section with static state only. The class has no methods. It sets a 16/9 still at the xl step and leaves the heart out, so Play and the watched toggle are the actions. The eyebrow names the show and the episode. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.

## Related

- `ui-hero-section`
- `ui-hero-show`
- `ui-media-row`

</i0-component-readme>
