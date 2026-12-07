<i0-component-readme name="toast-item" tag="ui-toast-item" version="1.2.3">

# toast-item — `ui-toast-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-toast-item` |
| **Class** | `UIToastItem` |
| **Version** | 1.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

ui-toast-item — One toast: a short message that shows for a moment, then leaves. It is one toast card in a row of them. Emits toast-item:dismiss | toast-item:action. copy adds the copy icon immediately before close, and it copies the title and the description. Host stack owns the list.

## Installation / Usage

### Basic

```html
<ui-toast-item
  .state.toastId=${'note-1'}
  .state.title=${'Quote'}
  .state.description=${'The yard is open.'}
  .state.timeout=${0}
  @toast-item:dismiss=${this.handleDismiss}></ui-toast-item>
```

```js
// toast-item:dismiss detail.data is id.
// The stack holds each card.
static state = {
  gone: '',
};
handleDismiss(domEvent) {
  this.state.gone = domEvent.detail.data.id;
}
```

## Examples

### An action

```html
<ui-toast-item
  .state.toastId=${'note-1'}
  .state.title=${'Quote'}
  .state.itemType=${'success'}
  .state.actionLabel=${'Undo'}
  .state.timeout=${0}
  @toast-item:action=${this.handleAction}></ui-toast-item>
```

```js
// toast-item:action detail.data is id.
// The stack holds each card.
static state = {
  acted: '',
};
handleAction(domEvent) {
  this.state.acted = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `toastId` | string | `null` | The id dismiss and action report. |
| `title` | string | `''` | The card title. Empty hides it. |
| `description` | string | `''` | The line under the title. Empty hides it. |
| `copy` | boolean | `false` | Shows the copy icon immediately before close. It copies the title and the description. |
| `itemType` | string | `'default'` | default, success, info, warning, error, or loading. loading does not time out. |
| `timeout` | number | `4000` | Milliseconds before the card leaves. 0 waits. |
| `createdAt` | number | `0` | When the stack showed the toast, in ms since the epoch. The timeout runs from it, so a toast painted again elsewhere keeps the time it had left, and one whose time ran out leaves at once. 0 starts the timeout at connect. |
| `actionLabel` | string | `''` | The action words. Empty hides the action. A press emits toast-item:action and the card leaves. |
| `exiting` | boolean | `false` | Written when the card leaves. A page does not bind it. The dismiss event follows the leave animation. |

## Events

| Name | Data |
| --- | --- |
| `toast-item:dismiss` | `id: string` |
| `toast-item:action` | `id: string` |

</i0-component-readme>
