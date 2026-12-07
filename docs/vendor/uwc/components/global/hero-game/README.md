<i0-component-readme name="hero-game" tag="ui-hero-game" version="1.0.0">

# hero-game — `ui-hero-game`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hero-game` |
| **Class** | `UIHeroGame` |
| **Version** | 1.0.0 |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-game — ui-hero-section preset for a game's page: 3/4 box art, Play led by a gamepad, Trailer, the heart, and a Completed toggle.

## Installation / Usage

### Game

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

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `artRatio` | string | `'3/4'` | Box art. |
| `playIcon` | string | `'gamepad-2'` | The gamepad that leads Play. playLabel stays Play; Install or Resume suit it too. |
| `trailerLabel` | string | `'Trailer'` | The second button, led by a clapperboard. It fires hero-section:trailer. Empty hides it. |
| `watchedLabel` | string | `'Completed'` | The watched toggle reads Completed. It fires hero-section:watched { watched }. |

## Slots

| Name | Description |
| --- | --- |
| `art` | Art in place of the box, at its own size: the game's logo. Inherited from ui-hero-section. |
| `badges` | Marks under the facts: Co-op, the platform, the age rating. Inherited from ui-hero-section. |
| `default` | A detail row under the actions: the studio's ui-credit. Inherited from ui-hero-section. |

## Events

| Name | Data |
| --- | --- |
| `hero-section:play` |  |
| `hero-section:trailer` |  |
| `hero-section:favorite` |  |
| `hero-section:watched` |  |

## Preset

ui-hero-game is ui-hero-section with static state only. The class has no methods. It sets 3/4 box art, Play led by a gamepad, a Trailer button and a watched toggle that reads Completed, beside the heart. backdrops suits a game: screenshots dissolve one into the next behind the hero. Every other key, slot, css variable and event is ui-hero-section's. The events keep the hero-section: prefix.

## Related

- `ui-hero-section`
- `ui-gallery`
- `ui-carousel`

</i0-component-readme>
