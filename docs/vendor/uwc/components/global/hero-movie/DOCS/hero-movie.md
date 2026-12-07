# ui-hero-movie

| Meta | Value |
| --- | --- |
| **Tag** | `ui-hero-movie` |
| **Class** | `UIHeroMovie` |
| **Version** | 1.0.0 |
| **Category** | base > media > titles |
| **Tags** | hero, movie, film, poster, trailer, key-art, detail-page |
| **Extends** | `ui-hero-section` |
| **Related** | `ui-hero-section`, `ui-hero-show`, `ui-poster`, `ui-media-row` |
| **Files** | `index.js`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-movie — ui-hero-section preset for a film's page: a 2/3 poster beside the title, and Play, Trailer, the heart and the watched toggle.

A preset of `ui-hero-section`. Slots, CSS variables and events are the base's: `docs/components/global/hero-section/DOCS/hero-section.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'2/3'` | A poster. |
| `trailerLabel` | `'Trailer'` | The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it. |

## Behaviour

### Preset

ui-hero-movie is ui-hero-section with static state only. The class has no methods. It sets a 2/3 poster and a Trailer button beside Play, the heart and the watched toggle. Every other key, slot, css variable and event is ui-hero-section's: art is the poster, backgroundImage or backdrops the key art, facts the year, length and rating. The events keep the hero-section: prefix, so one handler serves every hero on a page. ui-hero-show sets the same keys today and names a series instead.

## Examples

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

## Related

ui-hero-section · ui-hero-show · ui-poster · ui-media-row
