<i0-component-readme name="ai-approval" tag="ui-ai-approval" version="1.3.3">

# ai-approval — `ui-ai-approval`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-approval` |
| **Class** | `UIAiApproval` |
| **Version** | 1.3.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A gate for a pending tool call. The parent supplies the name, the summary, and the arguments. Approve, Reject, and Allow for session write decided and emit ai-approval:decision. The first decision wins. The card takes the width of what holds it: a flex or grid parent may shrink it, the head wraps the tool name under the title, and the arguments toolbar and the choices wrap in a narrow column.

## Installation / Usage

### Basic

```html
<ui-ai-approval
  .state.name=${'sendFunds'}
  .state.summary=${'Send 100 VIAT'}
  .state.callId=${'call-1'}
  .state.args=${this.state.callArgs}
  .state.decided=${this.state.decision}
  @ai-approval:decision=${this.handleDecision}></ui-ai-approval>
```

```js
// ai-approval:decision detail.data is decision, name, callId.
// The gate writes decided. The handler writes the parent's key.
static state = {
  decision: '',
  callArgs: {
    to: 'ada',
  },
};
handleDecision(domEvent) {
  this.state.decision = domEvent.detail.data.decision;
}
```

## Examples

### Settled

```html
<ui-ai-approval
  .state.name=${'sendFunds'}
  .state.summary=${'Send 100 VIAT'}
  .state.decided=${'approved'}></ui-ai-approval>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | `''` | The tool name, shown beside the heading. |
| `callId` | string | `''` | The call id. It rides on ai-approval:decision. |
| `summary` | string | `''` | One line under the heading. Empty hides the line. |
| `args` | Record<string, unknown> | `null` | The call arguments, free JSON. null hides the inspector. An object is passed on unchanged to the ui-json-inspector shown there. |
| `decided` | string | `''` | Empty waits. approved, rejected, and session are the outcomes. The first decision wins. Any other word locks the gate: the line says Rejected and the tone is success, unless the word equals rejectValue, which is danger.<br>Values: `''`, `'approved'`, `'rejected'`, `'session'` |
| `showSession` | boolean | `true` | false hides Allow for session. A decided gate hides it either way. |
| `approveText` | string | `'Approve'` | Label of the approve button. |
| `rejectText` | string | `'Reject'` | Label of the reject button. |
| `sessionText` | string | `'Allow for session'` | Label of the session button. |
| `approveValue` | string | `'approved'` | decided value written by the approve button, and the decision field of the event. |
| `rejectValue` | string | `'rejected'` | decided value written by the reject button, and the decision field of the event. |

## Events

| Name | Data |
| --- | --- |
| `ai-approval:decision` | `decision: string, name: string, callId: string` |

## Notes

On a decision it locks the buttons, paints the outcome, and emits ai-approval:decision { decision, name, callId }. decision is approved, rejected, or session. The first decision wins. Drive with name, callId, summary, and args. The actions are ui-button at size sm: Approve solid success, Allow for session outline success, Reject ghost danger. The gate paints in one tone, through data-tone and the core --tone-fill: warning while it waits, danger once rejected, success once approved or allowed for the session. The edge, the wash, the mark and the outcome line follow it.

## Gate hooks

A subclass overrides gateActions, gateOutcome, gateExtra, emitDecision, and hideActionRow. gateActions is the button row. gateOutcome is the settled line. gateExtra is extra buttons in that row. emitDecision sends the event. hideActionRow hides the row once decided. The template binds those methods bare, so the instance override wins.

</i0-component-readme>
