<i0-component-readme name="notification-item" tag="ui-notification-item" version="1.1.5">

# notification-item — `ui-notification-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-notification-item` |
| **Class** | `NotificationItem` |
| **Version** | 1.1.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

A toast row. A press emits notification:activate. The close control starts a remove. copy adds the copy icon immediately before that close, and it copies the heading and the message. A timeout starts a hide, or a remove when autoRemove is set.

## Installation / Usage

### Basic

```html
<ui-notification-item
  .state.itemId=${'note-1'}
  .state.heading=${'Quote'}
  .state.message=${'The quote settled.'}
  .state.itemType=${'success'}
  @notification:activate=${this.handleOpen}></ui-notification-item>
```

```js
// notification:activate detail.data is id.
static state = {
  opened: '',
};
handleOpen(domEvent) {
  this.state.opened = domEvent.detail.data.id;
}
```

## Examples

### A timeout

```html
<ui-notification-item
  .state.itemId=${'note-1'}
  .state.heading=${'Quote'}
  .state.message=${'The quote settled.'}
  .state.timeout=${4000}
  @notification:hide=${this.handleHide}></ui-notification-item>
```

```js
// notification:hide detail.data is id.
static state = {
  hiddenId: '',
};
handleHide(domEvent) {
  this.state.hiddenId = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `null` | The id on notification:activate, notification:hide, and notification:remove. |
| `itemType` | string | `'default'` | Paints the row accent. success and danger are the named accents. Anything else uses the default accent. |
| `heading` | string | `'Notification'` | The title line. |
| `message` | string | `''` | The line under the title. |
| `copy` | boolean | `false` | Shows the copy icon immediately before close. It copies the heading and the message. |
| `timeout` | number | `0` | Milliseconds before the row hides. 0 waits. The timer runs from createdAt, or from connect when createdAt is 0. |
| `createdAt` | number | `0` | When the stack showed the notice, in ms since the epoch. A row painted again elsewhere keeps the time it had left, and one whose time ran out leaves at once. |
| `autoRemove` | boolean | `false` | With a timeout, the timer removes the row instead of hiding it. |
| `exiting` | boolean | `false` | Written while the row plays out. A page does not bind it. |

## Events

| Name | Data |
| --- | --- |
| `notification:activate` | `id: string` |
| `notification:hide` | `id: string` |
| `notification:remove` | `id: string` |

## Row contract

ui-notification-item and ui-notification-center-item extend NotificationRow (notificationRow.js): the notification's fields (itemId, itemType, message, heading, muted, seen, copy), the activate answer (a click, Enter or Space emits notification:activate) and the clipboard words. Only this toast row times out.

</i0-component-readme>
