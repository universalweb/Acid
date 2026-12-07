# ui-hero-book

| Meta | Value |
| --- | --- |
| **Tag** | `ui-hero-book` |
| **Class** | `UIHeroBook` |
| **Version** | 1.0.0 |
| **Category** | base > media > titles |
| **Tags** | hero, book, cover, reading, author, library, detail-page |
| **Extends** | `ui-hero-section` |
| **Related** | `ui-hero-section`, `ui-poster`, `ui-rating` |
| **Files** | `index.js`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-book — ui-hero-section preset for a book's page: a 2/3 cover, Read led by an open book, the heart, and a Finished toggle.

A preset of `ui-hero-section`. Slots, CSS variables and events are the base's: `docs/components/global/hero-section/DOCS/hero-section.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'2/3'` | A book cover. |
| `playLabel` | `'Read'` | The primary button. It fires hero-section:play. Listen for an audiobook. |
| `playIcon` | `'book-open'` | The open book that leads Read. headphones for an audiobook. |
| `watchedLabel` | `'Finished'` | The watched toggle reads Finished. It fires hero-section:watched { watched }. |

## Behaviour

### Preset

ui-hero-book is ui-hero-section with static state only. The class has no methods. It sets a 2/3 cover, Read led by an open book, and a watched toggle that reads Finished, beside the heart. Read fires hero-section:play and Finished fires hero-section:watched { watched }, so a page that also lists films handles a book with the same handlers. Every other key, slot, css variable and event is ui-hero-section's.

## Examples

### Book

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

### An audiobook

```html
<ui-hero-book
  .state.eyebrow=${'Audiobook'}
  .state.heading=${'The Long Orbit'}
  .state.art=${this.state.cover}
  .state.playLabel=${'Listen'}
  .state.playIcon=${'headphones'}></ui-hero-book>
```

```js
static state = {
  cover: '/images/long-orbit.jpg',
};
```

## Related

ui-hero-section · ui-poster · ui-rating
