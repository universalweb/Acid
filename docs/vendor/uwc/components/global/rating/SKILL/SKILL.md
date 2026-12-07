---
name: ui-rating
description: Use ui-rating for a score out of a maximum, drawn as stars or as a number in a medallion, with an optional review count and value; interactive turns the stars into a slider that snaps to whole or half stars. TRIGGER on "stars", "star rating", "score", "rate this", "review stars". SKIP for the spread of many scores (ui-review-section, ui-bar-list), a progress value (ui-progress-bar), or a meter (ui-meter-group).
---

# ui-rating

ui-rating — a score out of a maximum, drawn as stars or as a number in a medallion, with an optional review count. It is read-only by default. interactive turns the stars into a slider that snaps to whole or half stars and sends rating:change.

## Minimal use

```html
  <ui-rating .state.value=${4.6} .state.count=${352}></ui-rating>
  <ui-rating .state.value=${5} .state.variant=${'medallion'} .state.size=${'sm'}></ui-rating>
  <ui-rating .state.value=${this.state.score} .state.interactive=${true} .state.precision=${'full'}
    @rating:change=${this.handleScore}></ui-rating>
```

```js
  import { UIRating } from './index.js';
  const rating = new UIRating({ value: 3.5, interactive: true });
  rating.addEventListener('rating:change', (domEvent) => {
    console.log(domEvent.detail.data.value);
  });
  document.body.append(rating);
```

## Options

| State key | Default | What it does |
| --- | --- | --- |
| `value` | `0` | The score. It is held between 0 and max when drawn. 0 is unrated. |
| `max` | `5` | The number of stars. Below 1 or not a number is 5. |
| `count` | `0` | The number of reviews, shown in brackets after the score. 0 hides it. |
| `size` | `'md'` | sm, md or lg. Any other value is md. |
| `variant` | `'stars'` | stars draws the row of stars and the number. medallion draws the number alone in a disc, for a review byline. Any other value is stars. |
| `showValue` | `true` | The number beside the stars. false leaves it out, for a page that shows the score itself in large type. The spoken name keeps it. |
| `interactive` | `false` | True makes the stars a slider a pointer or the keyboard sets. It applies to the stars variant. |
| `precision` | `'half'` | half or full: the step a pointer and the arrow keys snap to. A value set from code snaps the same way through el.value. |
| `label` | `'Rating'` | The start of the spoken name, which reads Rating: 4.6 out of 5, 352 reviews. |

## Rules that matter

- **Read-only.** The stars fill to the fraction of max that value is, so 4.6 of 5 fills most of the fifth star. The number follows the stars and the count follows the number. Assistive tech reads one image named from label, the score, max and the count. In the medallion variant the disc carries that same name.
- **Interactive.** The stars take focus as a slider. A press sets the score from where it lands, mirrored in a right-to-left line. Right and Up add one step, Left and Down take one off, Home is 0 and End is max. rating:change carries { value } and is sent only when a person changes the score. The component writes value itself.
- **Form.** Extends FormControl. The model is a number. Zero is unrated, so it is not filled, and required then sets valueMissing. The anchor is the track while interactive.
- **Notes.** A review is a ui-card with a ui-credit in the header and a medallion rating as the header action. A score breakdown, five stars down to one, is ui-bar-list beside one ui-rating for the average.

## Events

| Event | `detail.data` |
| --- | --- |
| `rating:change` | `{}` |

## Related

ui-bar-list · ui-credit · ui-card · ui-product-card
