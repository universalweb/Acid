---
name: ui-hero-movie
description: Use ui-hero-movie to head a film's page: a 2/3 poster beside the title, with Play, Trailer, the heart and the watched toggle over key art. TRIGGER on "movie page", "film detail", "film hero", "movie header". SKIP for a series (ui-hero-show), an episode (ui-hero-episode), another kind of work (ui-hero-section and its other presets), or a film card in a row (ui-poster).
---

# ui-hero-movie

ui-hero-movie — ui-hero-section preset for a film's page: a 2/3 poster beside the title, and Play, Trailer, the heart and the watched toggle.

A preset of `ui-hero-section`: the same class with state set, so its slots, CSS variables and `hero-section:*` events are the base's. Every option not below reads as in the base skill, `docs/components/global/hero-section/SKILL/SKILL.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'2/3'` | A poster. |
| `trailerLabel` | `'Trailer'` | The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it. |

## Use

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

- **Preset.** ui-hero-movie is ui-hero-section with static state only. The class has no methods. It sets a 2/3 poster and a Trailer button beside Play, the heart and the watched toggle. Every other key, slot, css variable and event is ui-hero-section's: art is the poster, backgroundImage or backdrops the key art, facts the year, length and rating. The events keep the hero-section: prefix, so one handler serves every hero on a page. ui-hero-show sets the same keys today and names a series instead.

## Related

ui-hero-section · ui-hero-show · ui-poster · ui-media-row
