<i0-component-readme name="product-card" tag="ui-product-card" version="1.1.2">

# product-card — `ui-product-card`

| Field | Value |
| --- | --- |
| **Tag** | `ui-product-card` |
| **Class** | `UIProductCard` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-product-card — product tile: media, heading, price, qty, add. Composes ui-price, ui-number-stepper, ui-button, ui-badge, ui-rating, ui-toggle-group (size chips), ui-swatch-group (colour).

## Installation / Usage

### Basic

```html
  <ui-product-card>
    <img slot="media" src="/cover.jpg" alt="Atlas Tee">
  </ui-product-card>
```

```js
  import { UIProductCard } from './index.js';
  const host = new UIProductCard();
  document.body.append(host);
```

## Examples

### Hover pictures

```html
<ui-product-card
  .state.heading=${'Mino mech figure'}
  .state.amount=${32}
  .state.media=${this.state.shots}
  .state.mediaMode=${'hover'}></ui-product-card>
```

```js
static state = {
  shots: [
    {
      id: 'armour',
      src: '/images/mino-viat-gundum.jpg',
      alt: 'Mino the cat in mech armour, holding up a coin',
    },
    {
      id: 'cape',
      src: '/images/mino-bot.png',
      alt: 'Mino in a white mech suit and a blue UWC cape, thumbs up',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The product id on product-card:add, product-card:favourite and product-card:action. |
| `heading` | string | `''` | The product name. |
| `subheading` | string | `''` | The line under the name. Empty leaves it out. |
| `amount` | number | `0` | The price ui-price paints. |
| `original` | number | `null` | A compare price. Null hides the strike and the percent on ui-price. |
| `currency` | string | `'USD'` | The currency code. Empty uses USD.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `quantity` | number | `1` | How many one Add commits, on a variant that shows the stepper. A variant with no stepper always commits one. |
| `maximumQuantity` | number | `99` | The stepper's upper bound. |
| `addLabel` | string | `'Add to cart'` | The Add button's words. |
| `badge` | string | `''` | A corner flag, such as New or a percent off. Empty leaves it out. |
| `badgeTone` | string | `'accent'` | Passed to the badge. Any other word sets no tone on it.<br>Values: `'accent'`, `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'` |
| `meta` | string | `''` | A short meta line. Only the game variant shows it. Empty leaves it out. |
| `rating` | string | `''` | The rating ui-rating paints. A number works. Empty leaves it out. The compact variant never shows it. |
| `ratingCount` | number | `0` | The count beside the rating. |
| `sizes` | array | `[]` | Size chips, ui-toggle-group items. Empty leaves the row out. The compact variant never shows it.<br>`value` string — The size written to sizeValue.<br>`label` string — The words on the chip. |
| `sizeValue` | string | `''` | The picked size. A press writes it and emits product-card:option. |
| `swatches` | array | `[]` | Colour swatches, ui-swatch-group items. Empty leaves the row out. The compact variant never shows it.<br>`value` string — The colour written to swatchValue.<br>`label` string — The swatch name.<br>`color` string — The swatch colour. |
| `swatchValue` | string | `''` | The picked colour. A press writes it and emits product-card:option. |
| `media` | array | `[]` | The shots. Empty keeps the slotted image. Two or more show the dots and the nav, except on compact and in hover mode.<br>`id` string — The shot id.<br>`src` string — The picture address.<br>`alt` string — The picture text. |
| `mediaIndex` | number | `0` | The shot on show. A gallery pick writes it. |
| `showFavourite` | boolean | `false` | A heart on the artwork. The compact variant never shows it. |
| `favourite` | boolean | `false` | The heart's pressed state. A press flips it and emits product-card:favourite. |
| `actionIcon` | string | `''` | A corner action's ui-icon name. Empty leaves the action out. |
| `actionTooltip` | string | `''` | The corner action's tooltip. |
| `variant` | string | `'tile'` | tile is the stacked card with a stepper. compact is a list row and commits one unit. overlay lays the words on the picture. game is the cover card, with meta and tags, and commits one unit. split is the wide card with a stepper. Any other word is tile.<br>Values: `'tile'`, `'compact'`, `'overlay'`, `'game'`, `'split'` |
| `tags` | array | `[]` | Genre or feature chips. Plain strings. Only the game variant shows them. |
| `showThumbs` | boolean | `false` | Thumbs under the stage when there are two or more shots. Compact, overlay and hover mode never show them. |
| `mediaMode` | string | `'stage'` | stage shows the shots on the stage, with its dots, nav and thumbs. hover shows them in a hover gallery in place of the stage, and the dots, nav and thumbs stay off. Any other word is the stage.<br>Values: `'stage'`, `'hover'` |

## Layout

Flex rows and stacks use the global util-layout contract: data-direction (row|column, value-gated), data-gap (none|2xs|xs|sm|md|base|lg|xl), data-align, data-justify, data-wrap. Split keeps display:grid and its track definitions — those cannot be expressed as one flex token. Padding, flex item grow/shrink, overlay absolute media, and container queries stay authored.

## Notes

A media array adopts ui-product-gallery (stage, thumbs, cover, dots). mediaMode hover puts that same array in a ui-hover-gallery instead, and the stage, dots, nav and thumbs stay off. The named media slot remains the single-image fallback.

## Shared buy box

ui-product-card and ui-product-detail extend ProductBase (productBase.js). It holds the state both carry, the size, colour, quantity, gallery, favourite and action handlers, and the checks that leave each region out. Events are named by eventPrefix(): product-card:add here, product-detail:add on the detail page. Each element keeps its own template and layout.

## Favourite

showFavourite puts a ui-heart-button on the artwork; favourite is its pressed state and a press emits product-card:favourite. The heart is a white outline around a --backdrop-color fill in every theme, so it reads on light and dark images. Under a pointer the outline turns red, and pressed it fills red with one beat: that is ui-heart-button, and its own toggle event stops at the card.

</i0-component-readme>
