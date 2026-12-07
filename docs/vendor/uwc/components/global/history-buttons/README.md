<i0-component-readme name="history-buttons" tag="ui-history-buttons" version="2.0.1">

# history-buttons — `ui-history-buttons`

| Field | Value |
| --- | --- |
| **Tag** | `ui-history-buttons` |
| **Class** | `UIHistoryButtons` |
| **Version** | 2.0.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

Back and Forward buttons for the app's own history. Both are always drawn, so nothing around them shifts as history grows: a button with nowhere to go is disabled.

## Installation / Usage

### Basic

```html
  <ui-history-buttons .state.size=${'sm'} .state.words=${this.state.words}></ui-history-buttons>
```

```js
  // The buttons ask the app to step. The router answers router:back and router:forward.
  static state = {
    words: {
      back: 'Earlier',
      forward: 'Later',
    },
  };
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | string | `'sm'` | The size of the buttons, an icon button's size.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `variant` | string | `'ghost'` | The face of the buttons, an icon button's variant. Over a scrim, solid with circle and blur gives a round frosted face.<br>Values: `'ghost'`, `'solid'`, `'outline'`, `'link'` |
| `circle` | boolean | `false` | True makes each button round. |
| `blur` | boolean | `false` | True frosts the face of each button, for a button over a picture or a scrim. |
| `words` | object | `{}` | The names of the two buttons, key by key over { back: 'Back', forward: 'Forward' }. They are the tooltips and what a screen reader says. A new object replaces the last whole, so pass every key you set.<br>`back?` string — The name of the Back button.<br>`forward?` string — The name of the Forward button. |

## Events

| Name | Data |
| --- | --- |
| `router:back` |  |
| `router:forward` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `handlePrev()` | `boolean` | Ask the app to step back, the way a press on Back does. The request is cancelable: whoever answers it calls preventDefault, the router once it has moved. Returns false when something answered. |
| `handleNext()` | `boolean` | Ask the app to step forward, the same way. Returns false when something answered. |

## Asking the router

The buttons hold no router. A press emits router:back or router:forward, a request that can be cancelled and that bubbles to the document. The router answers it once it has stepped, and anything nearer that wants the request can answer first. The router's store says where history can go: Back is enabled while canGoBack is true and Forward while canGoForward is true, and each is disabled otherwise. The buttons are the house step arrows, so they point the way the page reads.

## Who holds them

A dialog draws the buttons on its backdrop, at its side or in its header, through its showNavigation state, and a window title bar draws them through its own. The pair always takes its room, so an owner draws its group around them whatever the history holds.

## Related

- `ui-arrow-button`
- `ui-dialog`
- `ui-window-title-bar`
- `ui-icon-button`

</i0-component-readme>
