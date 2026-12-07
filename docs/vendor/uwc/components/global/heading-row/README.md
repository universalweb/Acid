<i0-component-readme name="heading-row" tag="ui-heading-row" version="1.1.6">

# heading-row — `ui-heading-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-heading-row` |
| **Class** | `UIHeadingRow` |
| **Version** | 1.1.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-heading-row — closable heading row. Heading is uppercase and centered. Optional start/end slots for controls; `showClose` mounts a trailing `<ui-close-button>`. The strip is a ui-region-bar.

## Installation / Usage

### Basic

```html
  <ui-heading-row .state.heading=${'Notifications'} .state.showClose=${true}>
    <button slot="end" type="button">Clear all</button>
  </ui-heading-row>
```

```js
  import { UIHeadingRow } from './index.js';
  const host = new UIHeadingRow({ heading: 'Notifications', showClose: true });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | Centered title. Empty leaves it out of the DOM, and the start region takes the free space. |
| `align` | string | `'center'` | Where the heading sits: center, or start on the strip's start edge, after any start controls. Anything else is center. The header carries it as data-heading-align.<br>Values: `'center'`, `'start'` |
| `showClose` | boolean | `false` | Shows the trailing ui-close-button, which is in the DOM only while this is true. The centered heading keeps its place either way. |
| `closeLabel` | string | `'Close'` | Accessible name of the close button (its aria.label). |
| `closeIcon` | string | `'x'` | Lucide icon of the close button. |

## Slots

| Name | Description |
| --- | --- |
| `start` | Controls before the heading. |
| `end` | Controls after the heading, before the close button. |

## Events

| Name | Data |
| --- | --- |
| `heading-row:close` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--panel-header-padding` | `var(--space-4) var(--space-4) var(--space-3)` | Padding of the title strip. Column heads set this to 0. |
| `--panel-header-border` | `1px solid color-mix(in oklab, var(--dark-divider, rgb(255 255 255 / 0.1)) 100%, transparent)` | Block-end border of the title strip. Column heads set this to none. |
| `--panel-header-font-family` | `var(--font-display, inherit)` | Face of the heading. |

## Layout

A ui-region-bar inside a <header>. The start and end regions are equal, so the heading stays centred however wide the controls are. Each side keeps the width of its controls, so a heading too long for the row is cut with an ellipsis and the close button stays in the row. With no heading, the start region takes the free space and the end region hugs its controls. align start puts the heading on the start edge, the body's text edge, so it drops its start margin; start controls before it keep that margin from it. The host carries data-has-start while the start slot shows anything, read flattened, so a forwarding slot that assigns nothing is no control. ui-panel draws its own header on the same bar, and a dialog's head (ui-modal, ui-drawer) is ui-window-title-bar. A close click emits heading-row:close; the host decides what closing means.

</i0-component-readme>
