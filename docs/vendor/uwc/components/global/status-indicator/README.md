<i0-component-readme name="status-indicator" tag="ui-status-indicator" version="1.0.2">

# status-indicator — `ui-status-indicator`

| Field | Value |
| --- | --- |
| **Tag** | `ui-status-indicator` |
| **Class** | `UIStatusIndicator` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-status-indicator — global connection-status pill. Wraps <ui-badge> and derives the badge label + tone from a single `status` value. Use anywhere a feature needs an online/offline indicator.

## Installation / Usage

### Basic

```html
<ui-status-indicator .state.status=${'online'}></ui-status-indicator>
```

## Examples

### Offline

```html
<ui-status-indicator .state.status=${this.state.link}></ui-status-indicator>
```

```js
static state = {
  link: 'offline',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | string | `'offline'` | online, checking, connecting, or offline. Any other word is offline. The badge label and tone follow this.<br>Values: `'online'`, `'checking'`, `'connecting'`, `'offline'` |
| `view` | object | `{ label: 'DISCONNECTED', tone: 'danger' }` | Recomputed from status: the badge label and tone. A page does not bind it.<br>`label` string — The badge words for the status.<br>`tone` string — The badge tone for the status. |

</i0-component-readme>
