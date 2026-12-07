# ui-review-section

| Meta | Value |
| --- | --- |
| **Tag** | `ui-review-section` |
| **Class** | `UIReviewSection` |
| **Version** | 1.0.0 |
| **Category** | library > sections |
| **Tags** | reviews, ratings, stars, critics, score, library, media |
| **Composes** | `ui-bar-list`, `ui-card`, `ui-credit`, `ui-rating`, `ui-section-header`, `ui-text` |
| **Related** | `ui-rating`, `ui-bar-list`, `ui-card`, `ui-credit`, `ui-section-header`, `ui-episode-section`, `ui-track-section`, `ui-comment-section` |
| **Files** | `index.js`, `index.css`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-review-section — what readers thought of a work: the average score and how the stars fall, beside the written reviews.

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `heading` | `'Reviews'` | The section's title. With no heading, caption or action the head takes no room. |
| `caption` | `''` | A muted line beside the heading: a source, a date range. |
| `reviews` | `[]` | { id, name, date?, rating, text, src? }. rating is a score from 0 to max, halves allowed; 0 or none leaves the review's medallion out. date is shown as given. src is the reviewer's photo; without one the face is their initials. |
| `distribution` | `[]` | How many readers gave each score, from max stars down to one. Empty counts the reviews, each score rounded to whole stars. Pass it when the score covers more readers than the reviews shown. |
| `max` | `5` | The top of the scale, 1 to 10. It sets the stars, the medallions and the number of bars. |
| `limit` | `0` | How many reviews show, the first ones in reviews. 0 shows every one. |
| `showDistribution` | `true` | The bars beside the score. false keeps the score alone. |
| `actionLabel` | `''` | A link button at the end of the head: See all, Write a review. Empty hides it. A press fires review-section:more. |
| `actionHref` | `''` | Where the head's link goes. Empty keeps it a button for the page to handle. |
| `emptyMessage` | `'No reviews yet.'` | Shown while there is neither a score nor a review. |
| `average` | `0` | The mean score to one decimal, written by the section. A page reads it and does not bind it. |
| `count` | `0` | How many readers the score covers, written by the section. |
| `bars` | `[]` | The distribution as ui-bar-list items, written by the section. |
| `rows` | `[]` | The shown reviews as plain rows, written by the section. |

## Events

| Event | `detail.data` |
| --- | --- |
| `review-section:more` | `href` string |

## Slots

| Slot | Takes |
| --- | --- |
| `actions` | Controls at the end of the head, before the link: a sort menu, a Write a review button. |

## Behaviour

### The score

The summary is the average in large type, its stars and how many ratings it covers, beside ui-bar-list bars of how the stars fall, five down to one. Every figure comes from distribution when it is given, so a work rated by hundreds shows that score over the few reviews on the page; otherwise from the reviews themselves. The summary sits beside the bars when the column has room and over them when it does not, so the same section reads in a page's main column and in an aside.

### The reviews

Each review is a ui-card: a ui-credit byline with the date, the score in a ui-rating medallion and the words under them. The cards fill a grid whose columns are at least 18rem, one column in an aside and more in a wide column. limit keeps the first reviews; the head's action leads to the rest.

## Examples

### Reviews

```html
<ui-review-section .state.reviews=${this.state.reviews}></ui-review-section>
```

```js
static state = {
  reviews: [
    {
      id: 'grace',
      name: 'Grace Hopper',
      date: '12 Mar 2026',
      rating: 5,
      text: 'Two seasons in and the toll still stings.',
      src: '/images/grace.jpg',
    },
    {
      id: 'alan',
      name: 'Alan Turing',
      date: '2 Feb 2026',
      rating: 3.5,
      text: 'A slow first season. It earns its ending.',
    },
  ],
};
```

### A score over every reader

```html
<ui-review-section
  .state.distribution=${this.state.scores}
  .state.reviews=${this.state.reviews}
  .state.limit=${2}
  .state.actionLabel=${'See all'}
  @review-section:more=${this.handleMore}></ui-review-section>
```

```js
// review-section:more detail.data is href, '' when actionHref is empty.
static state = {
  // Readers per score, 5 stars down to 1.
  scores: [
    212,
    96,
    31,
    9,
    4,
  ],
  reviews: [
    {
      id: 'grace',
      name: 'Grace Hopper',
      date: '12 Mar 2026',
      rating: 5,
      text: 'Two seasons in and the toll still stings.',
    },
  ],
  allReviews: false,
};
handleMore() {
  this.state.allReviews = true;
}
```

## Related

ui-rating · ui-bar-list · ui-card · ui-credit · ui-section-header · ui-episode-section · ui-track-section · ui-comment-section
