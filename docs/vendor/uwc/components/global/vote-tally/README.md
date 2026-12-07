<i0-component-readme name="vote-tally" tag="ui-vote-tally" version="1.1.3">

# vote-tally — `ui-vote-tally`

| Field | Value |
| --- | --- |
| **Tag** | `ui-vote-tally` |
| **Class** | `UIVoteTally` |
| **Version** | 1.1.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

An upvote list. Each row shows a count, and the list ranks the rows.

## Installation / Usage

### Basic

```html
<ui-vote-tally
  .state.heading=${'Next'}
  .state.items=${this.state.rows}></ui-vote-tally>
```

```js
// An upvote toggles voted and votes on that row. The tally emits nothing.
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
      description: 'Lock a balance.',
      votes: 9,
    },
  ],
};
```

## Examples

### Ascending

```html
<ui-vote-tally
  .state.heading=${'Next'}
  .state.sortBy=${'asc'}
  .state.items=${this.state.rows}></ui-vote-tally>
```

```js
// The list opens ranked lowest first.
static state = {
  rows: [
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
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Rows. Each is { id, label, description?, votes?, voted? }. An upvote writes voted and votes on that object. A ranking change replaces the array. The parent's own array keeps its old order.<br>`id` string — The row id. The upvote event carries it.<br>`label` string — The row title.<br>`description?` string — A line under the title.<br>`votes?` number — The count. The tally writes it.<br>`voted?` boolean — The upvote is pressed. The tally writes it. |
| `sortBy` | string | `'desc'` | desc orders high votes first, asc the other way. none keeps the given order and hides the sort control. Any other word orders high votes first. A press writes asc or desc, never none.<br>Values: `'desc'`, `'asc'`, `'none'` |
| `heading` | string | `''` | Title above the rows. Empty leaves it out, and the sort control with it. |
| `variant` | string | `'default'` | default is the tighter list. feature is the roomier layout. Any other word is default.<br>Values: `'default'`, `'feature'` |

## Notes

Each row carries an independent upvote toggle and a live count; voting re-ranks the list. Two motions: • count-up — the row number rolls to its new value (rAF tween, eased). • FLIP reorder — when a vote changes the ranking, rows slide to their new seats (measure → keyed moveBefore relocates the nodes → invert → play).

</i0-component-readme>
