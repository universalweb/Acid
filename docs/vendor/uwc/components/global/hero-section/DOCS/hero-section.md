# ui-hero-section

| Meta         | Value                                                                                                                               |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Tag**      | `ui-hero-section`                                                                                                                   |
| **Class**    | `UIHeroSection`                                                                                                                     |
| **Version**  | 2.2.2                                                                                                                               |
| **Category** | base > media > titles                                                                                                               |
| **Tags**     | hero, title, header, poster, backdrop, key-art, media, detail-page, profile                                                         |
| **Composes** | `ui-poster`, `ui-gallery`, `ui-carousel`, `ui-avatar`, `ui-text`, `ui-meta-list`, `ui-button`, `ui-heart-button`, `ui-check-button` |
| **Presets**  | `ui-hero-movie`, `ui-hero-show`, `ui-hero-episode`, `ui-hero-album`, `ui-hero-profile`, `ui-hero-book`, `ui-hero-game`              |
| **Related**  | `ui-poster`, `ui-gallery`, `ui-carousel`, `ui-avatar`, `ui-media-row`, `ui-product-detail`                        |
| **Files**    | `index.js`, `index.css`, `manifest.js`, `README.md`                                                                                 |
| **Author**   | Universal Web                                                                                                                       |
| **Date**     | 2026-10-30                                                                                                                          |

The head of a work's page: a film, a series, an episode, an album, a book, a
game, a person. The art sits beside one display title, with facts, badges, a
synopsis and the actions, over key art under a scrim. The component draws
the head only; seasons, tracks, cast and reviews are sections of the page.

## Anatomy

```text
┌ key art: a still, a loop, or a set of stills dissolving under the scrim ┐
│                                                                          │
│  ┌────────┐  FILM                                    eyebrow             │
│  │        │  Orbit Nine                              heading (display)   │
│  │  art   │  2026 · 1h 48m · PG                      facts               │
│  │ 2/3 md │  [4K] [HDR]                              badges slot         │
│  │        │  A house cat in a borrowed cape…         text                │
│  │        │  (▶ Play) (🎬 Trailer) (♥) (✓)           actions             │
│  └────────┘  ── default slot: a detail row ──                            │
└──────────────────────────────────────────────────────────────────────────┘
```

## Options

| State key            | Type    | Default          | Notes                                                                                                                                  |
| -------------------- | ------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `heading`            | string  | `''`             | The one title.                                                                                                                         |
| `eyebrow`            | string  | `''`             | Overline above the title. Empty hides it.                                                                                              |
| `text`               | string  | `''`             | Synopsis or bio, muted, at a reading measure. Empty hides it.                                                                          |
| `art`                | string  | `''`             | The picture beside the title. Empty leaves the copy full width.                                                                        |
| `artRatio`           | string  | `'2/3'`          | ui-poster ratio: `2/3` poster, `1/1` cover or square portrait, `4/5` portrait, `3/4` box, `16/9` still. Empty keeps the image's shape. |
| `artSize`            | string  | `'md'`           | `sm`, `md`, `lg`, `xl`.                                                                                                                |
| `artGallery`         | array   | `[]`             | `{ src, alt, caption? }`. Two or more make a gallery in the art's place.                                                               |
| `artFallback`        | string  | `'none'`         | `initials` frames the heading's initials when there is no picture.                                                                     |
| `backgroundImage`    | string  | `''`             | The key art still.                                                                                                                     |
| `backgroundVideo`    | string  | `''`             | A muted loop over the still.                                                                                                           |
| `backdrops`          | array   | `[]`             | Strings or `{ src }`. Two or more give way one to the next by `backdropTransition`.                                                    |
| `backdropInterval`   | number  | `8000`           | Milliseconds each backdrop holds before the next takes its place. `0` keeps the first.                                                 |
| `backdropTransition` | string  | `'fade'`         | How one backdrop gives way to the next: any ui-carousel transition. `fade`, the default, cross-fades them.                             |
| `facts`              | array   | `[]`             | `{ id, label }` for ui-meta-list.                                                                                                      |
| `playLabel`          | string  | `'Play'`         | Primary button. Empty hides it.                                                                                                        |
| `playIcon`           | string  | `'play'`         | Icon leading the primary button.                                                                                                       |
| `trailerLabel`       | string  | `''`             | Second button. Empty hides it.                                                                                                         |
| `trailerIcon`        | string  | `'clapperboard'` | Icon leading the second button.                                                                                                        |
| `favoriteLabel`      | string  | `'Favorite'`     | Heart tooltip. Empty leaves the heart out.                                                                                             |
| `watchedLabel`       | string  | `'Watched'`      | Watched toggle tooltip. Empty leaves it out.                                                                                           |
| `favorite`           | boolean | `false`          | Fills the heart.                                                                                                                       |
| `watched`            | boolean | `false`          | Presses the watched toggle.                                                                                                            |

Written by the component, never bound: `artSlotted` (the art slot holds
content), `backdropSlides` (the set built from `backdrops`), `pointerInside`
and `focusInside` (what holds a set still).

## The art

The art is a ui-poster drawn as art only: no caption, no heart, the poster
edge and a drop sized from the room around it, so the drop ends inside the
hero's clip. `artRatio` is its shape and `artSize` its width step. The steps
are fluid with the hero's own width (the host is the size container):

| Step | Wide hero                       | Under 34rem                   |
| ---- | ------------------------------- | ----------------------------- |
| `sm` | `clamp(7rem, 16cqi, 10rem)`     | `clamp(6rem, 30cqi, 8rem)`    |
| `md` | `clamp(8.5rem, 20cqi, 12.5rem)` | `clamp(7rem, 38cqi, 10rem)`   |
| `lg` | `clamp(9.5rem, 24cqi, 14rem)`   | `clamp(8.5rem, 46cqi, 12rem)` |
| `xl` | `clamp(13rem, 34cqi, 22rem)`    | `min(100%, 24rem)`            |

`--hero-section-art-size` on the host sets an exact width at every container
width. The `art` slot takes anything else (a logo, a bespoke cover) at its
own size, in the same column.

## Galleries

- **`artGallery`**: a ui-gallery viewer in the poster's preview stage. The
  poster is framed, so its edge and drop surround the gallery as they would a
  still. The stage takes `artRatio`; dots, arrows and a drag step it; a press
  opens the lightbox with every photo. With a gallery, `art` only colours the ground.
- **`artFallback: 'initials'`**: with no `art` and no gallery, a ui-avatar
  fills the framed stage with the heading's initials.
- **`backdrops`**: a fill ui-carousel inside the key-art layer, playing
  `backdropTransition`. In fade, the default, each still dissolves into the
  next over twice `--duration-slower` on `--ease-in-out`, at a scale held at 1
  so no edge shows. The layer is
  `aria-hidden` and takes no pointer, so the set has no dots, arrows, drag or
  keys. It holds still under the pointer, while focus is in the hero, at an
  interval of 0, and under reduced motion. The pause and the pace reach the
  carousel through method spots, so pausing never restarts the change.

## The ground

Key art is painted by `core/media/keyArt.js` and `core/media/key-art.css`,
the painter ui-product-detail shares. The order is: a backdrop set, then
`backgroundImage` (or the first backdrop) with `backgroundVideo` over it,
then, with none of those, the art itself, blurred. Over any ground the text
tokens are light in every theme, and Play is the light pill.

## Actions and events

| Button                  | Shown when             | Event                   | `detail.data`  |
| ----------------------- | ---------------------- | ----------------------- | -------------- |
| Play (`playIcon`)       | `playLabel` is set     | `hero-section:play`     | `{}`           |
| Trailer (`trailerIcon`) | `trailerLabel` is set  | `hero-section:trailer`  | `{}`           |
| ui-heart-button         | `favoriteLabel` is set | `hero-section:favorite` | `{ favorite }` |
| ui-check-button         | `watchedLabel` is set  | `hero-section:watched`  | `{ watched }`  |

The hero never plays or navigates; the owner does, and writes `favorite` and
`watched` back from the events. Every preset fires the same events.

## Slots

| Slot     | Content                                                     |
| -------- | ----------------------------------------------------------- |
| `art`    | Art in place of the picture, at its own size.               |
| `badges` | Marks under the facts. An empty slot takes no gap.          |
| default  | A detail row under the actions. An empty slot takes no gap. |

## CSS variables

| Variable                  | Default                              | Notes                       |
| ------------------------- | ------------------------------------ | --------------------------- |
| `--key-art-scrim`         | a dark gradient, densest at the foot | The scrim over the key art. |
| `--hero-section-art-size` | the `artSize` step                   | An exact art width.         |

## Presets

| Tag               | artRatio | artSize | Buttons                                       |
| ----------------- | -------- | ------- | --------------------------------------------- |
| `ui-hero-movie`   | 2/3      | md      | Play, Trailer, heart, Watched                 |
| `ui-hero-show`    | 2/3      | md      | Play, Trailer, heart, Watched                 |
| `ui-hero-episode` | 16/9     | xl      | Play, Watched                                 |
| `ui-hero-album`   | 1/1      | lg      | Play, heart                                   |
| `ui-hero-profile` | 4/5      | lg      | none (initials when there is no photo)        |
| `ui-hero-book`    | 2/3      | md      | Read (`book-open`), heart, Finished           |
| `ui-hero-game`    | 3/4      | md      | Play (`gamepad-2`), Trailer, heart, Completed |

A preset adds no method; any key it sets can be set back by the page.

## Layout

The art and the copy rest on the foot of the hero. Under 34rem the art stacks
above the copy and the room shrinks one step; an `xl` still spans the column.

## Accessibility

- One display heading per hero; the eyebrow is an overline, not a heading.
- The heart and the watched toggle are pressed buttons with their label as the
  tooltip and accessible name.
- Key art and the backdrop set are `aria-hidden` decoration; the video never
  loads under reduced motion and the set never moves under it.
