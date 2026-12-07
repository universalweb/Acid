---
name: ui-hero-show
description: Use ui-hero-show to head a series' page: a 2/3 poster beside the title, with Play, Trailer, the heart and the watched toggle over key art. TRIGGER on "series page", "TV show page", "show hero", "show header". SKIP for one episode (ui-hero-episode), a film (ui-hero-movie), or the seasons and episodes themselves (ui-episode-section).
---

# ui-hero-show

ui-hero-show — ui-hero-section preset for a series' page: a 2/3 poster beside the title, and Play, Trailer, the heart and the watched toggle.

A preset of `ui-hero-section`: the same class with state set, so its slots, CSS variables and `hero-section:*` events are the base's. Every option not below reads as in the base skill, `docs/components/global/hero-section/SKILL/SKILL.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'2/3'` | A poster. |
| `trailerLabel` | `'Trailer'` | The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it. |

## Use

```html
<ui-hero-show
  .state.eyebrow=${'Series'}
  .state.heading=${'Coin Runners'}
  .state.art=${this.state.poster}
  .state.backgroundImage=${this.state.keyArt}
  .state.facts=${this.state.facts}
  .state.playLabel=${'Resume S2 E4'}
  .state.watched=${this.state.watched}
  @hero-section:watched=${this.handleWatched}>
  <ui-credit .state.name=${'Ada Lovelace'} .state.secondary=${'Created by'}></ui-credit>
</ui-hero-show>
```

```js
// hero-section:watched detail.data is watched. The parent writes the flag.
static state = {
  poster: '/images/coin-runners.jpg',
  keyArt: '/images/coin-runners-wide.jpg',
  watched: false,
  facts: [
    {
      id: 'seasons',
      label: '2 seasons',
    },
    {
      id: 'episodes',
      label: '16 episodes',
    },
  ],
};
handleWatched(domEvent) {
  this.state.watched = domEvent.detail.data.watched;
}
```

- **Preset.** ui-hero-show is ui-hero-section with static state only. The class has no methods. It sets a 2/3 poster and a Trailer button beside Play, the heart and the watched toggle. playLabel names the next episode (Resume S2 E4), and the seasons, cast and reviews are sections of the page around the hero. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix. ui-hero-movie sets the same keys today and names a film instead; ui-hero-episode heads one episode's page.

## Related

ui-hero-section · ui-hero-episode · ui-hero-movie · ui-media-row · ui-tabs
