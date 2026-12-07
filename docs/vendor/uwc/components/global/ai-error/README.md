<i0-component-readme name="ai-error" tag="ui-ai-error" version="2.0.5">

# ai-error — `ui-ai-error`

| Field | Value |
| --- | --- |
| **Tag** | `ui-ai-error` |
| **Class** | `UIAiError` |
| **Version** | 2.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

A banner for a failed AI reply: a stream error, a rate limit, a quota or a lost connection, with a Retry action. It is drawn as a ui-alert: the kind sets its tone, glyph and heading, the message is its body and Retry sits in its actions. A message folds it in and an empty one folds it away, and in a column the rows around it close up with the fold. Retry emits ai-error:retry. Dismiss clears the message and emits ai-error:dismiss.

## Installation / Usage

### Basic

```html
<ui-ai-error
  .state.message=${this.state.notice}
  .state.kind=${'rate-limit'}
  @ai-error:retry=${this.handleRetry}
  @ai-error:dismiss=${this.handleDismiss}></ui-ai-error>
```

```js
// ai-error:retry detail.data is kind, message.
// ai-error:dismiss detail.data is kind. The banner clears its own message. The handler clears the parent's key.
static state = {
  notice: 'Rate limit',
  tried: false,
};
handleRetry(domEvent) {
  this.state.tried = true;
}
handleDismiss(domEvent) {
  this.state.notice = '';
}
```

## Examples

### Offline

```html
<ui-ai-error
  .state.message=${'The link is down'}
  .state.kind=${'offline'}
  .state.retryable=${false}></ui-ai-error>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `message` | string | `''` | The line under the heading, the alert's body. A message folds the banner in; empty folds it away. |
| `kind` | string | `'error'` | error (danger, circle-alert, Error), rate-limit (warning, timer, Rate limited), quota (warning, gauge, Quota exceeded) or offline (neutral, wifi-off, Offline). Empty and any other word are error. The tone also sets the announcement: error, rate-limit and quota are role alert; offline is role status.<br>Values: `'error'`, `'rate-limit'`, `'quota'`, `'offline'` |
| `retryable` | boolean | `true` | Shows Retry, an outline button in the kind's tone. false leaves it out. |
| `dismissible` | boolean | `true` | Adds the alert's close as the last control. A press folds the banner away, clears message and emits ai-error:dismiss. |

## Events

| Name | Data |
| --- | --- |
| `ai-error:retry` | `kind: string, message: string` |
| `ai-error:dismiss` | `kind: string` |

## Built on ui-alert

The banner renders one ui-alert, so its frame, tone edge, glyph pod, fold motion and close are the alert's. The kind picks the alert's tone, icon and heading; the message is a span in the alert's body, and Retry is a ui-button in its actions slot. The alert's own alert:dismiss and Retry's button:click stop at the banner, which speaks for them with ai-error:dismiss and ai-error:retry.

## In a column

The banner is the box in the page's column, not the alert inside it, so the banner reads its column's gap (applyFoldGap from ui-alert) and hands it down to the alert's fold, taking the same off its own end. A cleared banner then closes up with the rows around it, gap and all, the way a dismissed ui-alert does.

## Related

- `ui-alert`
- `ui-ai-chat`
- `ui-button`

</i0-component-readme>
