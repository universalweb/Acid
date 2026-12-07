<i0-component-readme name="price-plan" tag="ui-price-plan" version="1.1.2">

# price-plan — `ui-price-plan`

| Field | Value |
| --- | --- |
| **Tag** | `ui-price-plan` |
| **Class** | `UIPricePlan` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-price-plan — one pricing tier. A ui-surface holding an index and an eyebrow, a title, a display price with its cadence, a rule, plus-marked features, an optional seat stepper with its total, and one full-width action on the foot. The accent at full strength and ink each bring a button that reads on them.

## Installation / Usage

### A pair in one frame

```html
<ui-surface data-direction="column" data-gap="none" .state.padding=${'none'} .state.radius=${'lg'} .state.border=${true}>
  <ui-grid .state.columns=${0} .state.minimumColumnWidth=${'18rem'} .state.gap=${'none'}>
    <ui-price-plan
      .state.index=${'01'}
      .state.eyebrow=${'Recommended'}
      .state.heading=${'Solo'}
      .state.tone=${'accent'}
      .state.fill=${'solid'}
      .state.radius=${'none'}
      .state.amount=${399}
      .state.cadence=${'Once'}
      .state.features=${this.state.soloFeatures}
      .state.actionLabel=${'Get instant access'}
      @price-plan:action=${this.handleSolo}></ui-price-plan>
    <ui-price-plan
      .state.index=${'02'}
      .state.eyebrow=${'For teams'}
      .state.heading=${'Team'}
      .state.tone=${'ink'}
      .state.radius=${'none'}
      .state.amount=${249}
      .state.cadence=${'Per seat / year'}
      .state.quantity=${this.state.seats}
      .state.features=${this.state.teamFeatures}
      .state.actionLabel=${'Get team access'}
      @price-plan:quantity=${this.handleSeats}
      @price-plan:action=${this.handleTeam}></ui-price-plan>
  </ui-grid>
</ui-surface>
```

```js
// price-plan:quantity detail.data is value. The parent writes the seat count.
// price-plan:action carries no fields.
static state = {
  seats: 5,
  picked: '',
  soloFeatures: [
    'One seat',
    'The archive',
  ],
  teamFeatures: [
    'Shared seats',
    'The archive',
  ],
};
handleSeats(domEvent) {
  this.state.seats = domEvent.detail.data.value;
}
handleSolo() {
  this.state.picked = 'solo';
}
handleTeam() {
  this.state.picked = 'team';
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `index` | string | `''` | A small number at the start of the top row: 01. Empty leaves it out. |
| `eyebrow` | string | `''` | A small label in the top row: Recommended. With no index it sits at the start. |
| `heading` | string | `''` | The tier name. |
| `text` | string | `''` | One muted line under the name. |
| `amount` | number | `0` | The price, drawn by ui-price at its display size. A whole amount has no fraction. |
| `currency` | string | `'USD'` | ISO 4217 code for the price and the seat total.<br>Values: `'USD'`, `'EUR'`, `'GBP'`, `'JPY'` |
| `cadence` | string | `''` | On the price baseline. |
| `features` | Array<string> | `[]` | Rows of a plain ui-list, each marked with a plus. |
| `quantity` | number | `0` | Seats. Above 0 shows the stepper and the total, quantity times amount. The owner writes it back from price-plan:quantity. |
| `seatsLabel` | string | `'Seats'` | The label beside the stepper. |
| `note` | string | `''` | Muted words after the seat total: billed annually, plus tax. |
| `actionLabel` | string | `''` | The button words. Empty leaves the button out. |
| `href` | string | `''` | Makes the button a link. |
| `tone` | string | `'panel'` | The ui-surface tone. accent with fill solid is the recommended panel. ink is the near-black panel. In a theme whose accent is its text colour, as in the light theme, the two are one fill. Any other word paints no fill.<br>Values: `'transparent'`, `'neutral'`, `'subtle'`, `'panel'`, `'popup'`, `'inverse'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`, `'ink'` |
| `fill` | string | `'wash'` | The ui-surface fill. solid paints accent at full strength. Any other word is wash.<br>Values: `'wash'`, `'solid'` |
| `radius` | string | `'lg'` | The ui-surface radius. none is for plans that share one outer frame, and that plan draws no border: the frame draws the one. full is a pill. Any other word sets no step.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'` |
| `hoverBorder` | boolean | `false` | The border takes the theme's hover colour while the pointer is over the plan or focus is inside it (ui-surface hoverBorder). Only a bordered plan lights: ink, the solid accent and a flush plan draw no border. |

## Events

| Name | Data |
| --- | --- |
| `price-plan:quantity` |  |
| `price-plan:action` |  |

## Fills and the action

The panel is ui-surface. On ink and on a solid accent the surface names the text that reads on its fill, and the copy takes that pair. The stepper is not copy: it paints its own field, so it keeps the theme pair and reads on either fill in a light theme and a dark one. The action is the primary ui-button. On the theme panel it is the theme's primary pill. On a full-strength fill it is the inverse of the panel, the on-fill text colour as its fill and the panel fill as its words, set through the --button-primary-bg and --button-primary-color hooks.

## Seats

The seat line is display math, quantity times amount, formatted by ui-price. There is no tax engine. The stepper emits price-plan:quantity { value } and the plan does not write quantity. The button emits price-plan:action with no data.

## A row of plans

A set of tiers is ui-grid, not a tag. Plans in one row share a height and each action sits on the foot. A flush pair is two plans with radius none inside one bordered ui-surface with no padding. Pair the solid accent with the theme panel, not with ink: the theme panel differs from it in every theme, and ink does not in a theme whose accent is its text colour. REJECTED: ui-pricing-table; a ui-card variant (the card action row is a cluster, not one full-width button); a compound tone named accent-solid; a hand-drawn rule (ui-divider).

## Related

- `ui-surface`
- `ui-price`
- `ui-list`
- `ui-number-stepper`
- `ui-button`
- `ui-divider`
- `ui-grid`

</i0-component-readme>
