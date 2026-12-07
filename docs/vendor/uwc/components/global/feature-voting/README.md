<i0-component-readme name="feature-voting" tag="ui-feature-voting" version="1.0.3">

# feature-voting — `ui-feature-voting`

| Field | Value |
| --- | --- |
| **Tag** | `ui-feature-voting` |
| **Class** | `UIFeatureVoting` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A feature vote list. Each row shows a description and an upvote, and the list ranks the rows by their counts.

## Installation / Usage

### Basic

```html
<ui-feature-voting
  .state.heading=${'Next'}
  .state.items=${this.state.rows}></ui-feature-voting>
```

```js
// An upvote toggles voted and votes on that row. The tally handles it and emits nothing.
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
<ui-feature-voting
  .state.heading=${'Next'}
  .state.sortBy=${'asc'}
  .state.items=${this.state.rows}></ui-feature-voting>
```

```js
// Changing sortBy after connect does not reorder. The first items bind uses it. none keeps the given order.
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
| `items` | array | `[]` | Rows. Each is { id, label, description?, votes?, voted? }. An upvote writes voted and votes on that object. The row writes shownVotes while the count rolls.<br>`id` string — The row. A vote matches on it.<br>`label` string — The row words.<br>`description?` string — A second line.<br>`votes?` number — The count. A vote adds or removes one.<br>`voted?` boolean — True when the reader has voted on this row. A vote writes it.<br>`shownVotes?` number — The count on screen while it rolls toward votes. The row writes it. |
| `sortBy` | string | `'desc'` | desc orders high votes first, asc the other way. none keeps the given order and hides the sort control. Any other word orders high votes first. A press writes asc or desc, never none.<br>Values: `'desc'`, `'asc'`, `'none'` |
| `heading` | string | `''` | Title above the rows. Empty hides it, and the sort control with it. |
| `variant` | string | `'feature'` | feature is the roomier layout. default is the tighter list. Any other word is default.<br>Values: `'default'`, `'feature'` |

</i0-component-readme>
