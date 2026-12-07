<i0-component-readme name="review-section" tag="ui-review-section" version="1.1.4">

# review-section — `ui-review-section`

| Field | Value |
| --- | --- |
| **Tag** | `ui-review-section` |
| **Class** | `UIReviewSection` |
| **Version** | 1.1.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-review-section — what readers thought of a work: the average score and how the stars fall, beside the written reviews. An empty review text hides that block.

## Installation / Usage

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

## Examples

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

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `'Reviews'` | The section's title. With no heading, caption or action the head takes no room. |
| `caption` | string | `''` | A muted line beside the heading: a source, a date range. |
| `reviews` | Array<object> | `[]` | { id, name, date?, rating, text, src? }. rating is a score from 0 to max, halves allowed; 0 or none leaves the review's medallion out. date is shown as given. src is the reviewer's photo; without one the face is their initials.<br>`id?` string — Review id. Empty keeps its place.<br>`name` string — The reviewer.<br>`date?` string — Shown as given.<br>`rating` number — Score from 0 to max. 0 leaves the medallion out.<br>`text` string — The review.<br>`src?` string — Reviewer picture. Empty keeps initials. |
| `distribution` | Array<number> | `[]` | How many readers gave each score, from max stars down to one. Empty counts the reviews, each score rounded to whole stars. Pass it when the score covers more readers than the reviews shown. |
| `max` | number | `5` | The top of the scale, 1 to 10. It sets the stars, the medallions and the number of bars. |
| `limit` | number | `0` | How many reviews show, the first ones in reviews. 0 shows every one. |
| `showDistribution` | boolean | `true` | The bars beside the score. false keeps the score alone. |
| `actionLabel` | string | `''` | A link button at the end of the head: See all, Write a review. Empty leaves it out. A press fires review-section:more. |
| `actionHref` | string | `''` | Where the head's link goes. Empty keeps it a button for the page to handle. |
| `emptyMessage` | string | `'No reviews yet.'` | Shown while there is neither a score nor a review. |
| `hoverBorder` | boolean | `false` | Each review card's border takes the theme's hover colour while the pointer is over it or focus is inside it (ui-card hoverBorder). |
| `average` | number | `0` | The mean score to one decimal, written by the section. A page reads it and does not bind it. |
| `count` | number | `0` | How many readers the score covers, written by the section. |
| `bars` | Array<object> | `[]` | The distribution as ui-bar-list items, written by the section.<br>`id` string — Bar id, stars-N.<br>`label` string — The star count as words.<br>`value` number — How many readers gave that score. |
| `rows` | Array<object> | `[]` | The shown reviews as plain rows, written by the section.<br>`key` string\|number — Row key. The review id, or its place.<br>`id` string — Review id.<br>`name` string — The reviewer.<br>`date` string — Shown as given.<br>`src` string — Reviewer picture.<br>`text` string — The review.<br>`rating` number — Score, clamped to max.<br>`max` number — The top of the scale.<br>`unrated` boolean — True when the score is 0.<br>`hoverBorder` boolean — The card rings on hover. |

## Slots

| Name | Description |
| --- | --- |
| `actions` | Controls at the end of the head, before the link: a sort menu, a Write a review button. |

## Events

| Name | Data |
| --- | --- |
| `review-section:more` | `href: string` |

## The score

The summary is the average in large type, its stars and how many ratings it covers, beside ui-bar-list bars of how the stars fall, five down to one. Every figure comes from distribution when it is given, so a work rated by hundreds shows that score over the few reviews on the page; otherwise from the reviews themselves. The summary sits beside the bars when the column has room and over them when it does not, so the same section reads in a page's main column and in an aside.

## The reviews

Each review is a ui-card: a ui-credit byline with the date, the score in a ui-rating medallion and the words under them. The cards fill a grid whose columns are at least 18rem, one column in an aside and more in a wide column. limit keeps the first reviews; the head's action leads to the rest.

## Related

- `ui-rating`
- `ui-bar-list`
- `ui-card`
- `ui-credit`
- `ui-section-header`
- `ui-episode-section`
- `ui-track-section`
- `ui-comment-section`

</i0-component-readme>
