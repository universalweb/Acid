<i0-component-readme name="poll-widget" tag="ui-poll-widget" version="1.0.4">

# poll-widget — `ui-poll-widget`

| Field | Value |
| --- | --- |
| **Tag** | `ui-poll-widget` |
| **Class** | `UIPollWidget` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A compact poll for a sidebar or a card. The button reads Submit.

## Installation / Usage

### Basic

```html
<ui-poll-widget
  .state.question=${'Wanted surfaces'}
  .state.items=${this.state.choices}
  @poll:vote=${this.handleVote}></ui-poll-widget>
```

```js
// poll:vote detail.data is totalVotes.
// A pick writes selected. Submit writes votes, percentage, and revealed, then locks.
static state = {
  choices: [
    {
      id: 'mobile',
      label: 'Mobile',
      votes: 12,
    },
    {
      id: 'desktop',
      label: 'Desktop',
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
<ui-poll-widget
  .state.question=${'Wanted surfaces'}
  .state.multiple=${true}
  .state.items=${this.state.choices}
  @poll:vote=${this.handleVote}></ui-poll-widget>
```

```js
// poll:vote detail.data is totalVotes.
static state = {
  choices: [
    {
      id: 'mobile',
      label: 'Mobile',
      votes: 4,
    },
    {
      id: 'desktop',
      label: 'Desktop',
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
| `items` | array | `[]` | Choices. Each is { id, label, description?, votes? }. One row per item. A pick writes selected. Submit writes votes, percentage, and revealed.<br>`id` string — Choice id.<br>`label` string — The choice.<br>`description?` string — A line under the label. Empty hides it.<br>`votes?` number — The tally before a pick. Empty counts as 0.<br>`percentage?` number — The share of the tally. The poll writes it when results show.<br>`selected?` boolean — The choice is on. A pick writes it.<br>`revealed?` boolean — The share is showing. The poll writes it with the tally. |
| `multiple` | boolean | `false` | Off is one choice. On toggles each choice. Submit stays visible. |
| `instant` | boolean | `false` | On hides Submit. A single choice then locks on the pick. Several choices do not lock and do not emit poll:vote. |
| `variant` | string | `'widget'` | The poll variant this preset is. The class sets widget, which uses the tighter gap.<br>Values: `'widget'` |
| `locked` | boolean | `false` | The choices no longer toggle. Submit sets this. |
| `showResults` | boolean | `false` | The total line is showing. Submit sets this. |
| `hasSelection` | boolean | `false` | Written from the picked choices. Submit stays disabled until a choice is on. A page does not bind it. |
| `totalVotes` | number | `0` | The tally after Submit. The event carries the same number. |
| `buttonText` | string | `'Submit'` | The button label before the poll locks. |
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
