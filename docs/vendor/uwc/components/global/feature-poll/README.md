<i0-component-readme name="feature-poll" tag="ui-feature-poll" version="1.0.4">

# feature-poll — `ui-feature-poll`

| Field | Value |
| --- | --- |
| **Tag** | `ui-feature-poll` |
| **Class** | `UIFeaturePoll` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A feature poll with a description on each choice and a Cast vote button. A vote locks the choices and shows the tally.

## Installation / Usage

### Basic

```html
<ui-feature-poll
  .state.question=${'Which should we build first?'}
  .state.items=${this.state.choices}
  @poll:vote=${this.handleVote}></ui-feature-poll>
```

```js
// poll:vote detail.data is totalVotes.
static state = {
  choices: [
    {
      id: 'wallet',
      label: 'Wallet',
      description: 'Send and hold.',
      votes: 12,
    },
    {
      id: 'stake',
      label: 'Staking',
      description: 'Lock a balance.',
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
<ui-feature-poll
  .state.question=${'What should the next release include?'}
  .state.multiple=${true}
  .state.items=${this.state.choices}
  @poll:vote=${this.handleVote}></ui-feature-poll>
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
      label: 'Shared vault',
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
| `question` | string | `''` | The line above the choices. Empty hides it. |
| `items` | array | `[]` | Choices. Each is { id, label, description?, votes? }. Vote writes selected, votes, percentage, and revealed onto those objects.<br>`id` string — The choice. A pick matches on it.<br>`label` string — The words on the choice.<br>`description?` string — A second line under the label.<br>`votes?` number — The tally before a pick. A pick adds one to the choice that is selected.<br>`selected?` boolean — A pick writes it. True is the choice that was picked.<br>`percentage?` number — A pick writes it. The choice share of the total, from 0 to 100.<br>`revealed?` boolean — A pick writes it. True shows the tally. |
| `multiple` | boolean | `false` | Off is one choice. On toggles each choice, and Vote tallies every choice that is on. |
| `instant` | boolean | `false` | A single choice locks on the pick and hides the Vote button. Off, this preset shows Cast vote. |
| `variant` | string | `'feature'` | The poll variant this preset is. The class sets feature, which uses the looser gap.<br>Values: `'feature'` |
| `locked` | boolean | `false` | The choices no longer toggle. Vote sets this. |
| `showResults` | boolean | `false` | The tally is showing. Vote sets this. |
| `hasSelection` | boolean | `false` | Written from the picked choices. The button stays disabled until a choice is on. A page does not bind it. |
| `totalVotes` | number | `0` | The tally after Vote. The event carries the same number. |
| `buttonText` | string | `'Cast vote'` | The button label before the poll locks. |
| `votedLabel` | string | `'Voted ✓'` | The button label after the poll locks. |

## Events

| Name | Data |
| --- | --- |
| `poll:vote` | `totalVotes: number` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--poll-indicator-radius` | `50%` | Corner of the choice mark. Several choices use a small radius instead. |

</i0-component-readme>
