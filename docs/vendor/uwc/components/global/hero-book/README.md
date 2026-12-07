<i0-component-readme name="hero-book" tag="ui-hero-book" version="1.0.0">

# hero-book — `ui-hero-book`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hero-book` |
| **Class** | `UIHeroBook` |
| **Version** | 1.0.0 |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-book — ui-hero-section preset for a book's page: a 2/3 cover, Read led by an open book, the heart, and a Finished toggle.

## Installation / Usage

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

## Examples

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

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `artRatio` | string | `'2/3'` | A book cover. |
| `playLabel` | string | `'Read'` | The primary button. It fires hero-section:play. Listen for an audiobook. |
| `playIcon` | string | `'book-open'` | The open book that leads Read. headphones for an audiobook. |
| `watchedLabel` | string | `'Finished'` | The watched toggle reads Finished. It fires hero-section:watched { watched }. |

## Slots

| Name | Description |
| --- | --- |
| `art` | Art in place of the cover, at its own size. Inherited from ui-hero-section. |
| `badges` | Marks under the facts: a format, an edition. Inherited from ui-hero-section. |
| `default` | A detail row under the actions: the author's ui-credit. Inherited from ui-hero-section. |

## Events

| Name | Data |
| --- | --- |
| `hero-section:play` |  |
| `hero-section:trailer` |  |
| `hero-section:favorite` |  |
| `hero-section:watched` |  |

## Preset

ui-hero-book is ui-hero-section with static state only. The class has no methods. It sets a 2/3 cover, Read led by an open book, and a watched toggle that reads Finished, beside the heart. Read fires hero-section:play and Finished fires hero-section:watched { watched }, so a page that also lists films handles a book with the same handlers. Every other key, slot, css variable and event is ui-hero-section's.

## Related

- `ui-hero-section`
- `ui-poster`
- `ui-rating`

</i0-component-readme>
