<i0-component-readme name="floating-button" tag="ui-floating-button" version="1.2.4">

# floating-button — `ui-floating-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-floating-button` |
| **Class** | `UIFloatingButton` |
| **Version** | 1.2.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-floating-button — A button that floats in a corner of the screen: an icon disc, or an icon and text pill when extended. It is composed over ui-button and parked in a viewport corner by an inner position: fixed wrapper while the host stays display: contents. position static keeps it inline. text is the words. The default slot is those words too and wins when it has words. An icon-only disc keeps the words as its tooltip, which is its accessible name. aria forwards to ui-button and overrides that name. There is no caption.

## Installation / Usage

### Basic

```html
  <ui-floating-button .state.icon=${'plus'} .state.text=${'New'} @floating-button:click=${this.create}></ui-floating-button>
  <ui-floating-button .state.icon=${'edit'} .state.extended=${true} .state.position=${'bottom-start'}>Compose</ui-floating-button>
  <ui-floating-button .state.icon=${'plus'} .state.position=${'static'}></ui-floating-button>
```

```js
  import { UIFloatingButton } from './index.js';
  const host = new UIFloatingButton({ icon: 'plus', text: 'New' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | string | `''` | A ui-icon name on the button. An icon-only disc uses it as the face. |
| `text` | string | `''` | The words. An extended pill shows them. An icon-only disc keeps them as the tooltip, and the default slot wins when it has words. |
| `tone` | string | `'primary'` | Passed to the ui-button. Empty is neutral. Any other word is set on the face and draws the variant's base.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `size` | string | `'lg'` | Passed to the ui-button. Empty is md. Any other word is set on the face.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `extended` | boolean | `false` | An icon and the words in a pill. Off is an icon disc, and the words stay the tooltip. |
| `position` | string | `'bottom-end'` | The corner the button floats in. static keeps it inline.<br>Values: `'bottom-end'`, `'bottom-start'`, `'top-end'`, `'top-start'`, `'static'` |
| `disabled` | boolean | `false` | Passed to the ui-button. |
| `aria` | object | `{}` | Forwarded to ui-button. aria.label overrides the computed name. Empty values are omitted.<br>`label?` string — The accessible name. It overrides the computed name. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Words. Wins when it has words. An extended pill shows them. An icon-only disc uses them as the tooltip. |

## Events

| Name | Data |
| --- | --- |
| `floating-button:click` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--floating-inset-block-end` | `--floating-inset plus the bottom safe area` | :root. The seat from the bottom edge for a bottom corner. Shared with ui-speed-dial. An app whose dock or status bar sits there sets it to clear that bar. |
| `--floating-inset-block-start` | `--floating-inset plus the top safe area` | :root. The seat from the top edge for a top corner. An app with a top bar sets it to --top-bar-clearance. |
| `--floating-inset-inline-start` | `--floating-inset plus the left safe area` | :root. The seat from the start edge for a start corner. |
| `--floating-inset-inline-end` | `--floating-inset plus the right safe area` | :root. The seat from the end edge for an end corner. |

## Placement

position is bottom-end (default), bottom-start, top-end, top-start, or static for an inline button. tone and size forward to ui-button; the default size is lg. text is the words. The default slot wins when it has words. An extended pill shows them. An icon-only disc uses them as the tooltip, which is the accessible name.

## Related

- `ui-button`

</i0-component-readme>
