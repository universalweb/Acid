<i0-component-readme name="rating" tag="ui-rating" version="1.1.8">

# rating — `ui-rating`

| Field | Value |
| --- | --- |
| **Tag** | `ui-rating` |
| **Class** | `UIRating` |
| **Version** | 1.1.8 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-rating — a score out of a maximum, drawn as stars or as a number in a medallion, with an optional review count. It is read-only by default. interactive turns the stars into a slider that snaps to whole or half stars and sends rating:change.

## Installation / Usage

### Score and rate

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

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | number | `0` | The score. It is held between 0 and max when drawn. 0 is unrated. A person and el.value both write it. |
| `max` | number | `5` | The number of stars. Below 1 or not a number is 5. |
| `count` | number | `0` | The number of reviews, shown in brackets after the score. 0 hides it. |
| `size` | string | `'md'` | sm, md or lg. Any other value is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `variant` | string | `'stars'` | stars draws the row of stars and the number. medallion draws the number alone in a disc, for a review byline. Any other value is stars.<br>Values: `'stars'`, `'medallion'` |
| `showValue` | boolean | `true` | The number beside the stars. false leaves it out, for a page that shows the score itself in large type. The spoken name keeps it. |
| `interactive` | boolean | `false` | True makes the stars a slider a pointer or the keyboard sets. It applies to the stars variant. |
| `precision` | string | `'half'` | half or full: the step a pointer and the arrow keys snap to. Any other word is half. A value set from code snaps the same way through el.value.<br>Values: `'half'`, `'full'` |
| `label` | string | `'Rating'` | The start of the spoken name, which reads Rating: 4.6 out of 5, 352 reviews. |
| `name` | string | `''` | Form name. A named control publishes the score, and nothing while it is unrated. |
| `required` | boolean | `false` | The form rejects an unrated control. Zero is unrated. |
| `disabled` | boolean | `false` | Blocks the control. A disabled fieldset does the same through formDisabled. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `rating:change` |  |

## Read-only

The stars fill to the fraction of max that value is, so 4.6 of 5 fills most of the fifth star. The number follows the stars and the count follows the number. Assistive tech reads one image named from label, the score, max and the count. In the medallion variant the disc carries that same name.

## Interactive

The stars take focus as a slider. A press sets the score from where it lands, mirrored in a right-to-left line. Right and Up add one step, Left and Down take one off, Home is 0 and End is max. rating:change carries { value } and is sent only when a person changes the score. The component writes value itself.

## Form

Extends FormControl. The model is a number. Zero is unrated, so it is not filled, and required then sets valueMissing. The anchor is the track while interactive.

## Notes

A review is a ui-card with a ui-credit in the header and a medallion rating as the header action. A score breakdown, five stars down to one, is ui-bar-list beside one ui-rating for the average.

## Related

- `ui-bar-list`
- `ui-credit`
- `ui-card`
- `ui-product-card`

</i0-component-readme>
