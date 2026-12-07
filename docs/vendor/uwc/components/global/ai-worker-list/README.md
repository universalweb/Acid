<i0-component-readme name="ai-worker-list" tag="ui-ai-worker-list" version="2.1.2">

# ai-worker-list — `ui-ai-worker-list`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-worker-list` |
| **Class** | `UIAiWorkerList` |
| **Version** | 2.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

An even grid of ui-ai-worker cards. Columns are at least 18rem and auto-fill, so one or two workers keep their card width. Every row is as tall as its tallest card. There is no heading, empty state, or spawn control: the host mounts the list only while it has workers.

## Installation / Usage

### Workers

```html
<ui-ai-worker-list .state.items=${this.state.workers}></ui-ai-worker-list>
```

```js
static state = {
  workers: [
    {
      id: 'nx-1',
      agent: 'coder',
      phase: 'working',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Worker objects. Each one becomes the state of one ui-ai-worker, keyed by id.<br>`id?` string — Keys the card. Empty uses the position. Other keys are the worker state and pass through.<br>`disabled?` boolean — Disables this card. A disabled list disables every card.<br>`show?` object — Parts this worker hides. A key set to false hides that part. The list's show wins on the same key. |
| `disabled` | boolean | `false` | Disables every card. A worker's own disabled still disables its card when the list is not disabled. |
| `show` | object | `{}` | The parts every card hides, as a ui-ai-worker show map: { cost: false } drops the cost icon from each card. It joins each worker's own show, and the list's keys win. It reaches the cards through rowState, so a change applies at once.<br>`status?` boolean — False hides the status part. Anything else shows it.<br>`open?` boolean — False hides the open part. Anything else shows it.<br>`pin?` boolean — False hides the pin part. Anything else shows it.<br>`lock?` boolean — False hides the lock part. Anything else shows it.<br>`hash?` boolean — False hides the hash part. Anything else shows it.<br>`tags?` boolean — False hides the tags part. Anything else shows it.<br>`provider?` boolean — False hides the provider part. Anything else shows it.<br>`model?` boolean — False hides the model part. Anything else shows it.<br>`effort?` boolean — False hides the effort part. Anything else shows it.<br>`cost?` boolean — False hides the cost part. Anything else shows it.<br>`context?` boolean — False hides the context part. Anything else shows it.<br>`stats?` boolean — False hides the stats part. Anything else shows it.<br>`subagents?` boolean — False hides the subagents part. Anything else shows it.<br>`project?` boolean — False hides the project part. Anything else shows it.<br>`branch?` boolean — False hides the branch part. Anything else shows it.<br>`stamp?` boolean — False hides the stamp part. Anything else shows it.<br>`halt?` boolean — False hides the halt part. Anything else shows it.<br>`delete?` boolean — False hides the delete part. Anything else shows it. |

## Cards

ai-worker:open, ai-worker:pin, ai-worker:lock, ai-worker:cancel, and ai-worker:dispose bubble from the cards. The host owns pinned and locked: on ai-worker:pin or ai-worker:lock it writes the event's pinned or locked onto that item. Spawn is the host's own control: a list that only mounts with workers cannot offer it at zero.

## Related

- `ui-ai-worker`
- `ui-agent-icon`

</i0-component-readme>
