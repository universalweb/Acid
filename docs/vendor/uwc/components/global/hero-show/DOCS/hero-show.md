# ui-hero-show

| Meta | Value |
| --- | --- |
| **Tag** | `ui-hero-show` |
| **Class** | `UIHeroShow` |
| **Version** | 1.0.0 |
| **Category** | base > media > titles |
| **Tags** | hero, show, series, tv, poster, trailer, key-art, detail-page |
| **Extends** | `ui-hero-section` |
| **Related** | `ui-hero-section`, `ui-hero-episode`, `ui-hero-movie`, `ui-media-row`, `ui-tabs` |
| **Files** | `index.js`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-show — ui-hero-section preset for a series' page: a 2/3 poster beside the title, and Play, Trailer, the heart and the watched toggle.

A preset of `ui-hero-section`. Slots, CSS variables and events are the base's: `docs/components/global/hero-section/DOCS/hero-section.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'2/3'` | A poster. |
| `trailerLabel` | `'Trailer'` | The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it. |

## Behaviour

### Preset

ui-hero-show is ui-hero-section with static state only. The class has no methods. It sets a 2/3 poster and a Trailer button beside Play, the heart and the watched toggle. playLabel names the next episode (Resume S2 E4), and the seasons, cast and reviews are sections of the page around the hero. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix. ui-hero-movie sets the same keys today and names a film instead; ui-hero-episode heads one episode's page.

## Examples

### Series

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

## Related

ui-hero-section · ui-hero-episode · ui-hero-movie · ui-media-row · ui-tabs
