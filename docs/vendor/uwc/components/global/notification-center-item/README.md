<i0-component-readme name="notification-center-item" tag="ui-notification-center-item" version="1.4.1">

# notification-center-item — `ui-notification-center-item`

| Field | Value |
| --- | --- |
| **Tag** | `ui-notification-center-item` |
| **Class** | `NotificationCenterItem` |
| **Version** | 1.4.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

One row in the notification center. A press emits notification:activate. The row's actions end in a slim vertical-dots trigger: a press builds a small card with Dismiss, which emits notification:remove. readToggle adds a mark read or mark unread control first in that card, which emits notification:toggle and leaves seen to the host. copy adds the copy icon just before the trigger, and it copies the heading and the message. createdAt paints how long ago the row landed, as a link to link that acts as the row (a press emits notification:activate), or to timeLink when the row gives a different one, which the router follows. avatar and user paint the social variant: a face ahead of the text and the name before the heading; neither keeps the general row. kind is the group the panel's kind filter sorts the row under. progress paints a bar under the message while something runs: its fill and percent follow value, and a value that is not a number sweeps.

## Installation / Usage

### Basic

```html
<ui-notification-center-item
  .state.itemId=${'note-1'}
  .state.heading=${'Quote'}
  .state.message=${'The quote settled.'}
  .state.itemType=${'success'}
  @notification:activate=${this.handleOpen}></ui-notification-center-item>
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

### Remove

```html
<ui-notification-center-item
  .state.itemId=${'note-1'}
  .state.heading=${'Quote'}
  .state.message=${'The quote settled.'}
  @notification:remove=${this.handleRemove}></ui-notification-center-item>
```

```js
// notification:remove detail.data is id.
static state = {
  gone: '',
};
handleRemove(domEvent) {
  this.state.gone = domEvent.detail.data.id;
}
```

### Read toggle and time

```html
<ui-notification-center-item
  .state.itemId=${'note-1'}
  .state.heading=${'Quote'}
  .state.message=${'The quote settled.'}
  .state.createdAt=${this.state.createdAt}
  .state.seen=${this.state.seen}
  .state.readToggle=${true}
  @notification:toggle=${this.handleToggle}></ui-notification-center-item>
```

```js
// notification:toggle detail.data is id, seen.
static state = {
  createdAt: Date.now() - 300000,
  seen: false,
};
handleToggle(domEvent) {
  this.state.seen = domEvent.detail.data.seen;
}
```

### Progress

```html
<ui-notification-center-item
  .state.itemId=${'download-1'}
  .state.heading=${'Downloading'}
  .state.message=${'1.2 GB of 3.4 GB · 12 MB/s'}
  .state.progress=${this.state.progress}></ui-notification-center-item>
```

```js
// The host writes progress as the work moves. value null sweeps.
static state = {
  progress: { value: 35, max: 100, label: 'model.gguf' },
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `itemId` | string | `null` | The id on notification:activate and notification:remove. |
| `itemType` | string | `'default'` | Paints the row accent. success and danger are the named accents. Anything else uses the default accent. |
| `heading` | string | `'Notification'` | The title line. |
| `message` | string | `''` | The line under the title. |
| `copy` | boolean | `false` | Shows the copy icon immediately before the more trigger. It copies the heading and the message. |
| `muted` | boolean | `false` | True marks the row muted. |
| `seen` | boolean | `false` | False marks the row unseen: a wash of its accent and a full-weight title. |
| `createdAt` | number | `0` | When the row landed, in epoch ms. The row paints Now, 12m, 5h, 3d, then the day, with the full date and time as its tooltip. 0 paints no time. |
| `timeLabel` | string | `''` | The host's own short time words. They win over the words createdAt derives, so a host that keeps its ages current writes them here. |
| `readToggle` | boolean | `false` | Shows the read toggle first in the more card, before Dismiss. It reads Mark as read while unseen and Mark as unread once seen. A press emits notification:toggle with the seen it asks for and changes nothing itself. |
| `moreOpen` | boolean | `false` | True from the press on the more trigger until its card has closed. Only then is the card in the row. The row writes it; a page does not. |
| `avatar` | string | `''` | The address of a photo. With avatar or user the row paints the social variant: the photo, the user's name before the message, and the time beside the name. Neither keeps the general row. |
| `user` | string | `''` | The name of the person behind the notification, shown before the message in the social variant. Without a photo the first letter stands in. |
| `kind` | string | `''` | The group ui-notification-panel's kind filter sorts the row under. Blank falls back to itemType. |
| `link` | string\|object | `null` | Where the notification goes: an address, { href }, or { route, params, query } that the router turns into an address. null has none. The row's own link acts as a press on the row: a plain click activates it, and a click with a modifier key opens a tab. |
| `timeLink` | string\|object | `null` | Where the time goes, in the same forms as link. null follows link. An empty string leaves the time plain. A press on it goes there without activating the row. |
| `progress` | object | `null` | A bar under the message while something runs, with its percent beside it. null paints no bar. The host rewrites it as the work moves and sets it back to null when the work ends.<br>`value?` number — The fill, between 0 and max. A value that is not a number sweeps, for work whose size is not known yet.<br>`max?` number — The high end of value. 100 when it is absent or not above 0.<br>`label?` string — The bar's name for a screen reader. Blank uses the heading.<br>`showValue?` boolean — false hides the percent beside the bar, for a message that already says it. The bar then draws at its own height. |
| `words` | object | `{}` | The names of the read toggle and the more menu, key by key over { markRead: 'Mark as read', markUnread: 'Mark as unread', more: 'More', dismiss: 'Dismiss' }.<br>`markRead?` string — The name of the control that marks the item read.<br>`markUnread?` string — The name of the control that marks the item unread.<br>`more?` string — The name of the vertical-dots trigger.<br>`dismiss?` string — The name of the control that dismisses the row. |

## Events

| Name | Data |
| --- | --- |
| `notification:activate` | `id: string` |
| `notification:remove` | `id: string` |
| `notification:toggle` | `id: string, seen: boolean` |

</i0-component-readme>
