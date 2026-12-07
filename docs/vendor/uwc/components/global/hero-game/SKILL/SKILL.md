---
name: ui-hero-game
description: Use ui-hero-game to head a game's page: 3/4 box art, Play led by a gamepad, Trailer, the heart and a Completed toggle. TRIGGER on "game page", "game detail", "game header". SKIP for a store item with a buy box (ui-product-detail), a film (ui-hero-movie), or a game card in a row (ui-poster in ui-media-shelf).
---

# ui-hero-game

ui-hero-game — ui-hero-section preset for a game's page: 3/4 box art, Play led by a gamepad, Trailer, the heart, and a Completed toggle.

A preset of `ui-hero-section`: the same class with state set, so its slots, CSS variables and `hero-section:*` events are the base's. Every option not below reads as in the base skill, `docs/components/global/hero-section/SKILL/SKILL.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'3/4'` | Box art. |
| `playIcon` | `'gamepad-2'` | The gamepad that leads Play. playLabel stays Play; Install or Resume suit it too. |
| `trailerLabel` | `'Trailer'` | The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it. |
| `watchedLabel` | `'Completed'` | The watched toggle reads Completed. It fires hero-section:watched { watched }. |

## Use

```html
<ui-hero-game
  .state.eyebrow=${'Game'}
  .state.heading=${'Toll Road'}
  .state.art=${this.state.box}
  .state.backdrops=${this.state.screens}
  .state.facts=${this.state.facts}
  .state.watched=${this.state.completed}
  @hero-section:play=${this.handlePlay}
  @hero-section:watched=${this.handleCompleted}>
  <ui-badge slot="badges" .state.label=${'Co-op'}></ui-badge>
</ui-hero-game>
```

```js
// hero-section:play carries no fields. The parent starts the game.
// hero-section:watched detail.data is watched, here completed. The parent writes the flag.
static state = {
  box: '/images/toll-road.jpg',
  screens: [
    '/images/toll-road-1.jpg',
    '/images/toll-road-2.jpg',
  ],
  completed: false,
  playing: false,
  facts: [
    {
      id: 'year',
      label: '2025',
    },
    {
      id: 'players',
      label: '1–4 players',
    },
  ],
};
handlePlay() {
  this.state.playing = true;
}
handleCompleted(domEvent) {
  this.state.completed = domEvent.detail.data.watched;
}
```

- **Preset.** ui-hero-game is ui-hero-section with static state only. The class has no methods. It sets 3/4 box art, Play led by a gamepad, a Trailer button and a watched toggle that reads Completed, beside the heart. backdrops suits a game: screenshots dissolve one into the next behind the hero. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.

## Related

ui-hero-section · ui-gallery · ui-carousel
