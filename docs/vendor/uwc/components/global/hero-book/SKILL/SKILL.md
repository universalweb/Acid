---
name: ui-hero-book
description: Use ui-hero-book to head a book's page: a 2/3 cover, Read led by an open book, the heart and a Finished toggle. TRIGGER on "book page", "book detail", "book header". SKIP for a film or a series (ui-hero-movie, ui-hero-show), a book card on a shelf (ui-poster in ui-media-shelf), or what readers thought (ui-review-section).
---

# ui-hero-book

ui-hero-book — ui-hero-section preset for a book's page: a 2/3 cover, Read led by an open book, the heart, and a Finished toggle.

A preset of `ui-hero-section`: the same class with state set, so its slots, CSS variables and `hero-section:*` events are the base's. Every option not below reads as in the base skill, `docs/components/global/hero-section/SKILL/SKILL.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'2/3'` | A book cover. |
| `playLabel` | `'Read'` | The primary button. It fires hero-section:play. Listen for an audiobook. |
| `playIcon` | `'book-open'` | The open book that leads Read. headphones for an audiobook. |
| `watchedLabel` | `'Finished'` | The watched toggle reads Finished. It fires hero-section:watched { watched }. |

## Use

```html
<ui-hero-book
  .state.eyebrow=${'Novel'}
  .state.heading=${'The Long Orbit'}
  .state.text=${'A navigator counts the stars she has left.'}
  .state.art=${this.state.cover}
  .state.facts=${this.state.facts}
  .state.watched=${this.state.finished}
  @hero-section:play=${this.handleRead}
  @hero-section:watched=${this.handleFinished}></ui-hero-book>
```

```js
// hero-section:play carries no fields. The parent opens the reader.
// hero-section:watched detail.data is watched, here finished. The parent writes the flag.
static state = {
  cover: '/images/long-orbit.jpg',
  finished: false,
  reading: false,
  facts: [
    {
      id: 'author',
      label: 'Katherine Johnson',
    },
    {
      id: 'pages',
      label: '312 pages',
    },
  ],
};
handleRead() {
  this.state.reading = true;
}
handleFinished(domEvent) {
  this.state.finished = domEvent.detail.data.watched;
}
```

- **Preset.** ui-hero-book is ui-hero-section with static state only. The class has no methods. It sets a 2/3 cover, Read led by an open book, and a watched toggle that reads Finished, beside the heart. Read fires hero-section:play and Finished fires hero-section:watched { watched }, so a page that also lists films handles a book with the same handlers. Every other key, slot, css variable and event is ui-hero-section's.

## Related

ui-hero-section · ui-poster · ui-rating
