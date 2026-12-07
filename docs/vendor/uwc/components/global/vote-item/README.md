<i0-component-readme name="vote-item" tag="ui-vote-item" version="1.1.1">

# vote-item — `ui-vote-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-vote-item` |
| **Class** | `UIVoteItem` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One row of a vote tally: a label, a description, and an upvote. The tally holds this row.

## Installation / Usage

### Basic

```html
<ui-vote-tally
  .state.heading=${'Next'}
  .state.items=${this.state.rows}></ui-vote-tally>
```

```js
// The tally holds each row. An upvote emits vote-tally:toggle with id. The tally writes voted and votes and emits nothing.
static state = {
  rows: [
    {
      id: 'wallet',
      label: 'Wallet',
      description: 'Send and hold.',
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

### Voted

```html
<ui-vote-tally
  .state.items=${this.state.rows}></ui-vote-tally>
```

```js
// voted paints the upvote as pressed. The tally holds this row.
static state = {
  rows: [
    {
      id: 'wallet',
      label: 'Wallet',
      votes: 13,
      voted: true,
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The row id. The upvote event carries it. The tally uses it to find the row. |
| `label` | string | `''` | The row title. |
| `description` | string | `''` | A line under the title. Empty leaves it out. |
| `votes` | number | `0` | The count. The tally writes it. The row rolls shownVotes toward it. |
| `shownVotes` | number | `0` | Written while the count rolls, from votes. A page does not bind it. |
| `voted` | boolean | `false` | The upvote is pressed, and says aria-pressed true or false from it. The tally writes it. The row does not. |

## Events

| Name | Data |
| --- | --- |
| `vote-tally:toggle` | `id: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--vote-border` | `var(--border-light-color)` | Border of the row. |
| `--vote-bg` | `var(--background-panel)` | Fill of the row. |

## Upvote

The upvote is a house ui-button: an outline face, the chevron over the count, muted at rest, and voted takes the primary tone, pressed, the accent's rim and ink over a wash of it.

</i0-component-readme>
