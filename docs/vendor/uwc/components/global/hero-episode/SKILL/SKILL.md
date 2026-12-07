---
name: ui-hero-episode
description: Use ui-hero-episode to head one episode's page: a 16/9 still at the xl step, Play and the watched toggle, and no heart, since the series keeps the favorite. TRIGGER on "episode page", "episode detail", "episode hero". SKIP for the series (ui-hero-show), the list of episodes (ui-episode-section), or an episode row (ui-media-row).
---

# ui-hero-episode

ui-hero-episode — ui-hero-section preset for an episode's page: a 16/9 still at the xl step, Play and the watched toggle, and no heart (the series keeps the favorite).

A preset of `ui-hero-section`: the same class with state set, so its slots, CSS variables and `hero-section:*` events are the base's. Every option not below reads as in the base skill, `docs/components/global/hero-section/SKILL/SKILL.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'16/9'` | A wide still from the episode. |
| `artSize` | `'xl'` | The xl step: the width a poster gets from its height. Stacked on a narrow screen the still spans the column. |
| `favoriteLabel` | `''` | No heart: the series keeps the favorite. A label turns it on and it fires hero-section:favorite. |

## Use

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

- **Preset.** ui-hero-episode is ui-hero-section with static state only. The class has no methods. It sets a 16/9 still at the xl step and leaves the heart out, so Play and the watched toggle are the actions. The eyebrow names the show and the episode. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.

## Related

ui-hero-section · ui-hero-show · ui-media-row
