<i0-component-readme name="ai-plan" tag="ui-ai-plan" version="2.0.4">

# ai-plan — `ui-ai-plan`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-plan` |
| **Class** | `UIAiPlan` |
| **Version** | 2.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

The steps of a plan, on a timeline. A pending step shows its number, an active step a spinning loader, and a done or failed step a check or an x. The rail is a gradient of the steps' tones, and the step a run is on wears a halo. A head mark sits over the discs, and the count is a ring. Collapse is opt-in.

## Installation / Usage

### Basic

```html
  <ui-ai-plan .state.label=${'Plan'} .state.items=${[{ id: 's1', label: 'Fetch', status: 'done' }, { id: 's2', label: 'Route', status: 'active' }]}></ui-ai-plan>
```

```js
  import { UIAiPlan } from './index.js';
  const host = new UIAiPlan();
  host.state.items = [{ id: 's1', label: 'Fetch', status: 'done' }];
  host.state.progress = true;
  host.state.collapsible = true;
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | string | `'Plan'` | Heading, beside the list-checks mark. On a plain plan an empty label hides the head unless progress is on. A collapsible plan always shows the summary. |
| `items` | array | `[]` | Steps. Each is { id?, label, status, detail?, meta? }. status is pending, active, done or error, and any other token is pending. detail sits under the label. meta sits at the end of the label's line. A missing id is the step's place, as # and the index. The host maps a todo's not-started, in-progress and completed onto pending, active and done. error is the plan's own status.<br>`id?` string — The step id. Empty uses # and the place.<br>`label` string — The words on the step.<br>`status?` string — pending, active, done, or error. Any other token is pending.<br>`detail?` string — The line under the label.<br>`meta?` string — The words at the end of the label's line. |
| `progress` | boolean | `false` | When true, the head shows a ring and a count. The count fills the progress words with the number of steps whose status is done, then the number of steps. The ring's value is that done count and its max is the step count, or 1 when there are none. Its tone is danger when any step has status error, success when every step is done, and accent otherwise. The ring is hidden from readers; the count says what it draws. |
| `collapsible` | boolean | `false` | When true the head is a disclosure: a toggle, a chevron, and a body that is inert while closed. Absent, the same head and the same steps render with no toggle. |
| `expanded` | boolean | `true` | Opens the list when collapsible. A closed body is inert. |
| `words` | object | `{}` | String overrides for the painted words, by key: progress ('{0} of {1}'), pending (Pending), active (Working), done (Done) and error (Failed). A key the defaults do not hold, or a value that is not a string, is ignored. Active and failed steps wear their word as a badge, and every step wears its word as the marker's tooltip.<br>`progress?` string — The count line. {0} is how many are done and {1} is the step count.<br>`pending?` string — The word for a step that has not started. It is the marker's tooltip.<br>`active?` string — The word for the step under way. It is a badge and the marker's tooltip.<br>`done?` string — The word for a finished step. It is the marker's tooltip.<br>`error?` string — The word for a failed step. It is a badge and the marker's tooltip. |
| `events` | Array<object> | `[]` | The timeline rows, written from items. A page does not bind them. |
| `currentId` | string | `''` | The step a run is on: the first active step, else the first that failed. Empty when neither. A page does not bind it. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ai-plan-node-size` | `1.5rem` | The width of the head's mark column and the diameter of each step disc. The steps read it as --timeline-disc-size. |
| `--ai-plan-cell-gap` | `var(--space-3)` | The gap after the head's mark, and between a step disc and its label. The steps read it as --timeline-cell-gap. |

## Head

Both modes share one head: a list-checks mark, the title, and, when progress is on, a ring beside the count. The mark's column is one disc wide and the gap after it is the steps' gap, so the mark sits over the discs and the title starts where the labels do. The ring is inline, draws no value of its own, and is hidden from readers.

## Steps

The steps are one compact timeline. Its rail is a gradient from each step's tone into the next, and its marker is an icon except where a step says otherwise. Pending is a number disc with no glyph. Active is a spinning loader-circle. Done is a check. Error is an x. Tone and spin come from the shared run-status table: pending is neutral and still, active is accent and spinning, done is success and still, error is danger and still. Active and error wear a badge of their word. The step a run is on is the first active step, or the first failed step when none is active, and that step wears the timeline's halo and wash. The timeline is not selectable. The plan emits no event of its own.

## Todo

A todo list is this plan with progress and collapsible, not a second component. The host maps not-started to pending, in-progress to active and completed to done before the items arrive. The plan reads only pending, active, done and error, and any other token is pending. Both modes use the chat-row sheet. A plain plan is data-chat-row, data-chat-summary and data-chat-pad. A collapsible plan adds data-chat-toggle, data-chat-chevron, data-chat-body and data-chat-body-inner, and a closed body is inert. The summary's block size is at least --surface-header-min-block-size.

## Related

- `ui-timeline`
- `ui-progress-ring`

</i0-component-readme>
