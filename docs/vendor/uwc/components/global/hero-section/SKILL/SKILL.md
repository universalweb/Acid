---
name: ui-hero-section
description: Use ui-hero-section to head the page of one work or one person — a film, a series, an episode, an album, a book, a game, a profile — with its art beside one display title, facts, badges, a synopsis and the actions, over key art. Prefer a preset when the page is one of those kinds (ui-hero-movie, ui-hero-show, ui-hero-episode, ui-hero-album, ui-hero-profile, ui-hero-book, ui-hero-game). TRIGGER on "hero", "detail page header", "title page", "poster and backdrop", "profile header", "key art", "album header", "game page". SKIP for a card in a grid (ui-poster), a row in a list (ui-media-row), a product with a buy box (ui-product-detail), or a marketing banner with no work behind it.
---

# ui-hero-section

`ui-hero-section` is the head of a work's page. The caller hands it the
picture and the words; it lays the art beside one display title, puts key
art behind both under a scrim, and fires an event for each action. The rest
of the page is the caller's.

## Minimal use

```html
<ui-hero-section
  .state.eyebrow=${'Film'}
  .state.heading=${'Orbit Nine'}
  .state.text=${'A house cat in a borrowed cape crosses nine orbits.'}
  .state.art=${this.state.poster}
  .state.facts=${this.state.facts}
  .state.favorite=${this.state.favorite}
  @hero-section:favorite=${this.handleFavorite}></ui-hero-section>
```

```js
static state = {
  poster: '/images/orbit-nine.jpg',
  favorite: false,
  facts: [
    { id: 'year', label: '2026' },
    { id: 'time', label: '1h 48m' },
  ],
};
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}
```

## Presets

Each preset is this class with state only. Same slots, same css variables,
same `hero-section:*` events.

| Tag | Sets |
| --- | --- |
| `ui-hero-movie` | 2/3 poster, Trailer |
| `ui-hero-show` | 2/3 poster, Trailer (a series; same keys as the movie today) |
| `ui-hero-episode` | 16/9 still at xl, no heart |
| `ui-hero-album` | 1/1 cover at lg, no watched toggle |
| `ui-hero-profile` | 4/5 portrait at lg, initials with no photo, no buttons |
| `ui-hero-book` | 2/3 cover, Read with `book-open`, toggle reads Finished |
| `ui-hero-game` | 3/4 box art, Play with `gamepad-2`, Trailer, toggle reads Completed |

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `heading` | `''` | The one title, in the display type. |
| `eyebrow` | `''` | Small line over the title: Film, S2 · E4, @handle. Empty hides it. |
| `text` | `''` | Synopsis or bio, held to a reading measure. Empty hides it. |
| `art` | `''` | The picture beside the title (poster, cover, still, portrait), drawn by ui-poster as art only. |
| `artRatio` | `'2/3'` | Width/height of the art: 2/3, 1/1, 4/5, 3/4, 16/9. Empty keeps the image's own shape. |
| `artSize` | `'md'` | Width step: sm, md, lg, xl. Any other value is md. |
| `artGallery` | `[]` | `{ src, alt, caption? }`. Two or more: a ui-gallery in the art's place (dots, arrows and a drag step it; a press opens the lightbox). One: it is the art. |
| `artFallback` | `'none'` | `initials`: with no picture, the heading's initials fill the art place. |
| `backgroundImage` | `''` | Key art still behind the hero. |
| `backgroundVideo` | `''` | Muted loop over the still. Never loads under reduced motion. |
| `backdrops` | `[]` | Strings or `{ src }`. Two or more give way one to the next by `backdropTransition`; one is the still when `backgroundImage` is empty. |
| `backdropInterval` | `8000` | Milliseconds per backdrop. 0 keeps the first. |
| `backdropTransition` | `'fade'` | How one backdrop gives way to the next: any ui-carousel transition. `fade`, the default, cross-fades them. |
| `facts` | `[]` | `{ id, label }` for ui-meta-list under the title. |
| `playLabel` | `'Play'` | Primary button. Empty hides it. |
| `playIcon` | `'play'` | ui-icon name leading the primary button. |
| `trailerLabel` | `''` | Second button. Empty hides it. |
| `trailerIcon` | `'clapperboard'` | ui-icon name leading the second button. |
| `favoriteLabel` | `'Favorite'` | Heart tooltip. Empty leaves the heart out. |
| `watchedLabel` | `'Watched'` | Watched toggle tooltip. Empty leaves it out. |
| `favorite` | `false` | Fills the heart. The owner writes it back. |
| `watched` | `false` | Presses the watched toggle. The owner writes it back. |

`artSlotted`, `backdropSlides`, `pointerInside` and `focusInside` are written
by the component. Never bind them.

## Rules that matter

- **No key art, still a ground.** With no `backgroundImage`, `backgroundVideo`
  or `backdrops`, the art itself is blurred into the ground.
- **Light text over art in every theme.** The scrim is dark in every theme, so
  the hero flips its text tokens to light while it has a backdrop.
- **The owner writes the flags back.** `favorite` and `watched` are inputs; the
  hero only reports a press.
- **Every button off, no actions row.** Empty `playLabel`, `trailerLabel`,
  `favoriteLabel` and `watchedLabel` remove the row and its gap.
- **A backdrop set never steals focus.** It has no dots, arrows, drag or keys,
  holds still under the pointer, with focus inside and under reduced motion.
- **A function or array literal is never written inline in a template.** Pass
  arrays from state, as above.

## Events

| Event | `detail.data` |
| --- | --- |
| `hero-section:play` | `{}` |
| `hero-section:trailer` | `{}` |
| `hero-section:favorite` | `{ favorite }` |
| `hero-section:watched` | `{ watched }` |

## Slots

| Slot | Takes |
| --- | --- |
| `art` | Art in place of the picture at its own size: a logo, a bespoke cover. |
| `badges` | ui-badge marks under the facts: 4K, HDR, New episode. |
| default | A detail row under the actions: a ui-credit, the page's own buttons. |

## Recipes

- **Film or series page**: the hero heads a ui-section; seasons
  as ui-tabs over ui-media-row, cast as ui-credit, more titles as ui-poster.
- **Album page**: `playLabel: ''` and ui-audio-player with `artwork: 'hidden'`
  under the hero, so the player is the one play control and the cover shows once.
- **Profile**: ui-hero-profile, `artGallery` for several photos, `backdrops`
  for a rotating banner, the page's own Edit and Share in the default slot.
- **Exact art width**: `--hero-section-art-size` on the host wins over `artSize`.

## Related

ui-poster, ui-gallery, ui-carousel, ui-avatar, ui-media-row, ui-heart-button,
ui-check-button, ui-meta-list, ui-product-detail.
