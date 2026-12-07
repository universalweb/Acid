<i0-component-readme name="poll" tag="ui-poll" version="1.0.5">

# poll — `ui-poll`

| Field | Value |
| --- | --- |
| **Tag** | `ui-poll` |
| **Class** | `UIPoll` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A question and its choices. One pick, or several. Vote locks the tally and shows each share.

## Installation / Usage

### Basic

```html
<ui-poll
  .state.question=${'Which should we build first?'}
  .state.items=${this.state.choices}
  @poll:vote=${this.handleVote}></ui-poll>
```

```js
// poll:vote detail.data is totalVotes.
// Each item is one ui-poll-option. The poll draws the rows.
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

### Several

```html
<ui-poll
  .state.question=${'What should the next release include?'}
  .state.multiple=${true}
  .state.items=${this.state.choices}
  @poll:vote=${this.handleVote}></ui-poll>
```

```js
// poll:vote detail.data is totalVotes.
static state = {
  choices: [
    {
      id: 'studio',
      label: 'Theme studio',
      votes: 4,
    },
    {
      id: 'vault',
      label: 'Multisig vaults',
      votes: 7,
    },
  ],
  total: 0,
};
handleVote(domEvent) {
  this.state.total = domEvent.detail.data.totalVotes;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | string | `''` | The line above the choices. Empty leaves it out. |
| `items` | array | `[]` | Choices. Each is { id, label, description?, votes? }. The poll draws one ui-poll-option per item and writes selected, votes, percentage, and revealed onto those objects.<br>`id` string — Choice id.<br>`label` string — The choice.<br>`description?` string — A line under the label. Empty leaves it out.<br>`votes?` number — The tally before a pick. Empty counts as 0.<br>`percentage?` number — The share of the tally. The poll writes it when results show.<br>`selected?` boolean — The choice is on. A pick writes it.<br>`revealed?` boolean — The share is showing. The poll writes it with the tally. |
| `multiple` | boolean | `false` | Off is one choice. On toggles each choice. |
| `instant` | boolean | `false` | A single-choice poll locks on the pick and leaves the Vote button out. |
| `variant` | string | `'default'` | default uses the tighter gap. feature uses a looser gap. Any other word, including widget, uses the tighter gap.<br>Values: `'default'`, `'feature'` |
| `locked` | boolean | `false` | The choices no longer toggle. Vote sets this. |
| `showResults` | boolean | `false` | The total line is showing. Vote sets this. |
| `hasSelection` | boolean | `false` | Written from the picked choices. The Vote button stays disabled until a choice is on. A page does not bind it. |
| `totalVotes` | number | `0` | The tally after Vote. The event carries the same number. |
| `buttonText` | string | `'Vote'` | The button label before the poll locks. |
| `votedLabel` | string | `'Voted ✓'` | The button label after the poll locks. |

## Events

| Name | Data |
| --- | --- |
| `poll:vote` | `totalVotes: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--poll-indicator-radius` | `50%` | Corner of the choice mark. Several choices use a small radius instead. |

## Notes

The canonical base for ui-choice-poll / ui-feature-poll / ui-poll-widget (thin preset subclasses).

</i0-component-readme>
