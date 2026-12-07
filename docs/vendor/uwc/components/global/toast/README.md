<i0-component-readme name="toast" tag="ui-toast" version="1.0.7">

# toast — `ui-toast`

| Field | Value |
| --- | --- |
| **Tag** | `ui-toast` |
| **Class** | `UIToast` |
| **Version** | 1.0.7 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

Viewport toast stack. Host owns items; show() pushes. AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell. An empty host is marked but not shown, and joins the top layer with its first item.

## Installation / Usage

### Basic

```html
<ui-button @button:click=${this.handleSave}>Save</ui-button>
<ui-toast
  .show(${this.state.notice})
  @toast:show=${this.handleShown}></ui-toast>
```

```js
// toast:show detail.data is id, item.
// .show(spec) pushes one toast. An empty spec pushes nothing, so the first patch stays quiet.
static state = {
  notice: {},
  shown: 0,
};
handleSave() {
  this.state.notice = {
    title: 'Saved',
    itemType: 'success',
  };
}
handleShown(domEvent) {
  this.state.shown = domEvent.detail.data.id;
}
```

## Examples

### An action

```html
<ui-button @button:click=${this.handlePublish}>Publish</ui-button>
<ui-toast
  .show(${this.state.notice})
  @toast:action=${this.handleAction}></ui-toast>
```

```js
// toast:action detail.data is id. The toast dismisses itself after the event.
// toast:dismiss detail.data is id.
static state = {
  notice: {},
  acted: 0,
};
handlePublish() {
  this.state.notice = {
    title: 'Published',
    actionLabel: 'Undo',
  };
}
handleAction(domEvent) {
  this.state.acted = domEvent.detail.data.id;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Visible toast rows. Host-owned; show() unshifts and trims to limit. Each row's id is unique across every ui-toast on the page. |
| `position` | string | `bottom-center` | Viewport corner: bottom-center \| bottom-start \| bottom-end \| top-center \| top-start \| top-end.<br>Values: `'bottom-center'`, `'bottom-start'`, `'bottom-end'`, `'top-center'`, `'top-start'`, `'top-end'` |
| `limit` | number | `5` | Max visible toasts; older entries drop off the front. |
| `listen` | boolean | `false` | When true, delegate toast:notify on the document bus and push via show(). AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell. Never listens to toast:show. |

## Events

| Name | Data |
| --- | --- |
| `toast:show` | `id: number, item: object` |
| `toast:dismiss` | `id: number` |
| `toast:action` | `id: number` |
| `toast:notify` | `message: string, title: string, itemType: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `show(spec?)` | `number\|null` | Push a toast and emit toast:show. Returns its id, unique across every ui-toast on the page, or null when both title and description are empty.<br>`spec?` object — Toast fields: title, description, itemType, timeout, actionLabel, position. |
| `promise(task, labels?)` | `Promise` | Show a loading toast, then a success or error toast. Resolves or rejects with the task.<br>`task` Promise — Async work.<br>`labels?` object — loading, success and error copy. success and error may be text or a function of the result or the error. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--toast-gap` | `0.75rem` | Room between toasts once the stack is expanded. |
| `--toast-peek` | `0.55rem` | How far a toast behind the front one stays in view. |

## Inbound notify

listen:true is the shared inbound channel. Publishers emit toast:notify { message|title, itemType|type, description?, timeout? }. The handler calls show(), which emits toast:show outbound. Those names stay distinct so show() cannot recurse. The host ignores a toast:notify whose detail.source is itself. AppShell provides the listening host; mount your own listen:true ui-toast only outside an AppShell — each ui-toast self-promotes to the top layer, so a second listening host doubles every toast.

## Inside an open modal dialog

Everything outside an open modal dialog is inert, so a toast under the page would paint over the dialog and take no press. While a ui-modal or ui-media-lightbox is open as a modal, every ui-toast outside its dialog lends its toasts to the stack that dialog holds (its layer outlet). That stack paints them at the corner of the stack that showed the newest, where their close and action take presses. The toasts stay in their own stack's items, toast:dismiss and toast:action fire from that stack, and each toast keeps the time it had left. When the dialog closes, each stack paints its toasts again. With two modal dialogs open, the newest one paints them. A ui-toast inside the open dialog paints its own.

</i0-component-readme>
