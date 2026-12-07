<i0-component-readme name="notification" tag="ui-notification" version="1.0.5">

# notification — `ui-notification`

| Field | Value |
| --- | --- |
| **Tag** | `ui-notification` |
| **Class** | `UINotification` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-notification — toast stack + history pane. An empty host is marked but not shown, and joins the top layer with its first item or when its centre opens.

## Installation / Usage

### Show

```html
<button type="button" @click=${this.handleShow}>Show</button>
<ui-notification #notices @notification:show=${this.handleShown}></ui-notification>
```

```js
// notification:show detail.data is id.
static state = {
  shown: 0,
};
handleShow() {
  this.refs.notices?.show({
    heading: 'Quote',
    message: 'The yard is open.',
  });
}
handleShown(domEvent) {
  this.state.shown = domEvent.detail.data.id;
}
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-notification
  #notices
  .state.centerOpen=${this.state.open}
  @notification-panel:close=${this.handleClose}></ui-notification>
```

```js
// notification-panel:close detail.data is open.
static state = {
  open: false,
};
handleOpen() {
  this.state.open = true;
}
handleClose() {
  this.state.open = false;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The notices. show() adds one at the front. Each is { id, itemId, heading, message, itemType, timeout, autoRemove, muted, seen, createdAt }; itemId is unique across every ui-notification on the page. Muted notices stay in the list and drop off the stack. |
| `position` | string | `'top-end'` | The stack corner: top-end, top-start, bottom-end, or bottom-start. Anything else becomes top-end.<br>Values: `'top-end'`, `'top-start'`, `'bottom-end'`, `'bottom-start'` |
| `clickAction` | string | `'hide'` | What a press on a notice does. hide keeps it in the pane. remove drops it from the list. |
| `centerOpen` | boolean | `false` | True shows the history pane and hides the stack. openCenter() writes it true and closeCenter() writes it false. The pane emits notification-panel:close with open when it closes. |
| `stackLimit` | number | `4` | How many notices stay in a column. Past this the stack layers the rest behind the front one. |

## Events

| Name | Data |
| --- | --- |
| `notification:show` | `id: number` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `show(spec?)` | `number\|null` | Add a notice and emit notification:show. Returns its id, unique across every ui-notification on the page, or null when message is empty.<br>`spec?` object — Notice fields. message is required. |
| `openCenter()` |  | Open the notification center. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--stack-limit` | `4` | Written from stackLimit. A page sets stackLimit. |

## Inside an open modal dialog

Everything outside an open modal dialog is inert, so a notice under the page would paint over the dialog and take no press. While a ui-modal or ui-media-lightbox is open as a modal, every ui-notification outside its dialog lends its notices to the stack that dialog holds (its layer outlet). That stack paints them at the corner of the stack that showed the newest, where a press, hide and close reach them; each goes back to the stack that owns the notice, so items stay in that stack and every timer keeps the time it had left. While a stack lends, openCenter, closeCenter, toggleCenter and the notification-center bus open the centre inside the dialog, listing the lent notices, and its clear and delete act on the stacks that own them. When the dialog closes, each stack paints its notices again. A ui-notification inside the open dialog paints its own.

</i0-component-readme>
