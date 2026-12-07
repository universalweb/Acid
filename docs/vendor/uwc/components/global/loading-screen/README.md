<i0-component-readme name="loading-screen" tag="ui-loading-screen" version="1.1.1">

# loading-screen — `ui-loading-screen`

| Field | Value |
| --- | --- |
| **Tag** | `ui-loading-screen` |
| **Class** | `UILoadingScreen` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-loading-screen — a loading state: a ring spinner over a heading ('Loading' by default) and a message, announced as a polite status. variant picks the presentation (overlay by default) and blocking stops interaction underneath while open.

## Installation / Usage

### Basic

```html
<ui-loading-screen .state.heading=${'Loading'} .state.message=${'Fetching the index.'}></ui-loading-screen>
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<button type="button" @click=${this.handleClose}>Close</button>
<ui-loading-screen #screen .state.message=${'Fetching the index.'}></ui-loading-screen>
```

```js
handleOpen() {
  this.refs.screen?.open();
}
handleClose() {
  this.refs.screen?.close();
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | boolean | `false` | open() sets it and shows the screen. close() clears it. open() and close() report a real change. A write to open reports nothing. |
| `heading` | string | `'Loading'` | The line above the message. |
| `message` | string | `''` | The line under the heading. Empty hides it. |
| `variant` | string | `'overlay'` | overlay dims the page. inline is a clear contained catcher.<br>Values: `'overlay'`, `'inline'` |
| `blocking` | boolean | `true` | True catches pointer hits on the scrim while the screen is open. false lets clicks pass through the scrim. The card stays hittable. |

## Events

| Name | Data |
| --- | --- |
| `loading-screen:open` | `open: boolean` |
| `loading-screen:close` | `open: boolean` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `open(detail?)` |  | Open the screen and emit loading-screen:open { open: true } when it was closed. detail is copied onto state with open set. A second open() reports nothing.<br>`detail?` object — State fields copied on as it opens. |
| `close()` |  | Close the screen and emit loading-screen:close { open: false } when it was open. A second close() reports nothing. A write to open reports nothing. |

## Keyboard

A blocking screen absorbs pointer hits on the scrim. It does not inert the page and it does not trap focus, so Tab still reaches what is underneath. blocking: false sets pointer-events: none on the scrim so clicks pass through; the card itself stays hittable. The inline variant is a clear contained catcher, not the dim overlay.

</i0-component-readme>
