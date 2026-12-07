<i0-component-readme name="hero-movie" tag="ui-hero-movie" version="1.0.0">

# hero-movie — `ui-hero-movie`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hero-movie` |
| **Class** | `UIHeroMovie` |
| **Version** | 1.0.0 |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-movie — ui-hero-section preset for a film's page: a 2/3 poster beside the title, and Play, Trailer, the heart and the watched toggle.

## Installation / Usage

### Film

```html
<ui-hero-movie
  .state.eyebrow=${'Film'}
  .state.heading=${'Orbit Nine'}
  .state.text=${'A house cat in a borrowed cape crosses nine orbits.'}
  .state.art=${this.state.poster}
  .state.facts=${this.state.facts}
  .state.favorite=${this.state.favorite}
  @hero-section:play=${this.handlePlay}
  @hero-section:trailer=${this.handleTrailer}
  @hero-section:favorite=${this.handleFavorite}>
  <ui-badge slot="badges" .state.label=${'4K'}></ui-badge>
</ui-hero-movie>
```

```js
// hero-section:play and hero-section:trailer carry no fields. The parent starts playback.
// hero-section:favorite detail.data is favorite. The parent writes the flag.
static state = {
  poster: '/images/orbit-nine.jpg',
  favorite: false,
  playing: '',
  facts: [
    {
      id: 'year',
      label: '2026',
    },
    {
      id: 'time',
      label: '1h 48m',
    },
  ],
};
handlePlay() {
  this.state.playing = 'film';
}
handleTrailer() {
  this.state.playing = 'trailer';
}
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}
```

## Examples

### A backdrop set

```html
<ui-hero-movie
  .state.heading=${'Orbit Nine'}
  .state.art=${this.state.poster}
  .state.backdrops=${this.state.stills}></ui-hero-movie>
```

```js
static state = {
  poster: '/images/orbit-nine.jpg',
  stills: [
    '/images/orbit-nine-launch.jpg',
    '/images/orbit-nine-landing.jpg',
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `artRatio` | string | `'2/3'` | A poster. |
| `trailerLabel` | string | `'Trailer'` | The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it. |

## Slots

| Name | Description |
| --- | --- |
| `art` | Art in place of the poster, at its own size: a logo. Inherited from ui-hero-section. |
| `badges` | Format marks under the facts: 4K, HDR, 5.1. Inherited from ui-hero-section. |
| `default` | A detail row under the actions: the director's ui-credit. Inherited from ui-hero-section. |

## Events

| Name | Data |
| --- | --- |
| `hero-section:play` |  |
| `hero-section:trailer` |  |
| `hero-section:favorite` |  |
| `hero-section:watched` |  |

## Preset

ui-hero-movie is ui-hero-section with static state only. The class has no methods. It sets a 2/3 poster and a Trailer button beside Play, the heart and the watched toggle. Every other key, slot, css variable and event is ui-hero-section's: art is the poster, backgroundImage or backdrops the key art, facts the year, length and rating. The events keep the hero-section: prefix, so one handler serves every hero on a page. ui-hero-show sets the same keys today and names a series instead.

## Related

- `ui-hero-section`
- `ui-hero-show`
- `ui-poster`
- `ui-media-row`

</i0-component-readme>
