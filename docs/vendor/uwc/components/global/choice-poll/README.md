<i0-component-readme name="choice-poll" tag="ui-choice-poll" version="1.0.4">

# choice-poll — `ui-choice-poll`

| Field | Value |
| --- | --- |
| **Tag** | `ui-choice-poll` |
| **Class** | `UIChoicePoll` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A single-choice poll that locks on the pick and shows the tally. There is no Vote button.

## Installation / Usage

### Basic

```html
<ui-choice-poll
  .state.question=${'Which should we build first?'}
  .state.items=${this.state.choices}
  @poll:vote=${this.handleVote}></ui-choice-poll>
```

```js
// poll:vote detail.data is totalVotes.
// A pick writes selected, votes, percentage, and revealed on the choice objects, then locks.
static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 12,
    },
    {
      id: 'stake',
      label: 'Staking',
      votes: 9,
    },
  ],
  total: 0,
};
handleVote(domEvent) {
  this.state.total = domEvent.detail.data.totalVotes;
}
```

## Examples

### Results

```html
<ui-choice-poll
  .state.question=${'Which shipped?'}
  .state.locked=${true}
  .state.showResults=${true}
  .state.totalVotes=${10}
  .state.items=${this.state.choices}></ui-choice-poll>
```

```js
static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 6,
      percentage: 60,
      revealed: true,
    },
    {
      id: 'stake',
      label: 'Staking',
      votes: 4,
      percentage: 40,
      revealed: true,
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | string | `''` | The line above the choices. Empty hides it. |
| `items` | array | `[]` | Choices. Each is { id, label, description?, votes? }. A pick writes selected, votes, percentage, and revealed onto those objects.<br>`id` string — The choice. A pick matches on it.<br>`label` string — The words on the choice.<br>`description?` string — A second line under the label.<br>`votes?` number — The tally before a pick. A pick adds one to the choice that is selected.<br>`selected?` boolean — A pick writes it. True is the choice that was picked.<br>`percentage?` number — A pick writes it. The choice share of the total, from 0 to 100.<br>`revealed?` boolean — A pick writes it. True shows the tally. |
| `multiple` | boolean | `false` | On toggles each choice. This preset is instant, so the Vote button stays hidden and a multi-choice pick does not lock or emit poll:vote. |
| `instant` | boolean | `true` | A single choice locks on the pick and hides the Vote button. |
| `variant` | string | `'default'` | default uses the tighter gap. feature uses a looser gap. Any other word, including widget, uses the tighter gap.<br>Values: `'default'`, `'feature'` |
| `locked` | boolean | `false` | The choices no longer toggle. A single-choice pick sets this. |
| `showResults` | boolean | `false` | The tally is showing. A single-choice pick sets this. |
| `hasSelection` | boolean | `false` | Written from the picked choices. A page does not bind it. |
| `totalVotes` | number | `0` | The tally after a pick. The event carries the same number. |
| `buttonText` | string | `'Vote'` | The button label before the poll locks. Hidden while instant is on. |
| `votedLabel` | string | `'Voted ✓'` | The button label after the poll locks. Hidden while instant is on. |

## Events

| Name | Data |
| --- | --- |
| `poll:vote` | `totalVotes: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--poll-indicator-radius` | `50%` | Corner of the choice mark. |

</i0-component-readme>
