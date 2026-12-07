<i0-component-readme name="poll-option" tag="ui-poll-option" version="1.0.5">

# poll-option — `ui-poll-option`

| Field | Value |
| --- | --- |
| **Tag** | `ui-poll-option` |
| **Class** | `UIPollOption` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-poll-option — one choice in a poll: a label, description and vote count, with its share shown once revealed. Selecting it emits poll:select.

## Installation / Usage

### Basic

```html
<ui-poll
  .state.question=${'Which should we build first?'}
  .state.items=${this.state.choices}></ui-poll>
```

```js
// ui-poll draws one ui-poll-option per item. A page does not place the row.
// poll:select detail.data is id. ui-poll handles that event.
static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      description: 'Send and hold',
      votes: 12,
    },
    {
      id: 'stake',
      label: 'Staking',
      votes: 9,
    },
  ],
};
```

## Examples

### Revealed

```html
<ui-poll
  .state.question=${'Which should we build first?'}
  .state.locked=${true}
  .state.items=${this.state.choices}></ui-poll>
```

```js
// A locked poll shows each row's share. percentage and revealed are the row's.
static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 12,
      percentage: 57,
      selected: true,
      revealed: true,
    },
    {
      id: 'stake',
      label: 'Staking',
      votes: 9,
      percentage: 43,
      revealed: true,
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The choice key. poll:select carries it. ui-poll matches the row by this. |
| `label` | string | `''` | The choice words. |
| `description` | string | `''` | A second line. Empty leaves it out. |
| `votes` | number | `0` | The count before the share is computed. ui-poll adds one when the choice is picked and the poll locks. |
| `percentage` | number | `0` | The bar's share of the option, 0 through 100. The bar scales out from the start edge to it, so ui-poll's write when the poll locks springs it open. |
| `selected` | boolean | `false` | The choice is on. ui-poll writes it. The option button says aria-pressed true or false from it. |
| `revealed` | boolean | `false` | The share is showing. ui-poll writes it when the poll locks. |

## Events

| Name | Data |
| --- | --- |
| `poll:select` | `id: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--poll-indicator-radius` | `50%` | Corner of the choice mark. Inherited from ui-poll. |

</i0-component-readme>
