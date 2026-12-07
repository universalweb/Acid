<i0-component-readme name="maximize-button" tag="ui-maximize-button" version="1.1.2">

# maximize-button — `ui-maximize-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-maximize-button` |
| **Class** | `UIMaximizeButton` |
| **Version** | 1.1.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-maximize-button — the one maximize and restore toggle. An icon button whose glyph turns into its other shape when maximized changes: maximize-2 into minimize-2, or for kind fullscreen maximize into minimize. The owner writes maximized; a press asks for the other state with maximize-button:toggle and the button never flips itself. The tooltip names the press it offers (Maximize or Restore, Fullscreen or Exit fullscreen) and also names the button. An owner gives both names in its own words with growTooltip and shrinkTooltip. Size, variant, tone and radius are ui-icon-button's.

## Installation / Usage

### Basic

```html
  <ui-maximize-button .state.maximized=${this.state.maximized} @maximize-button:toggle=${this.handleMaximize}></ui-maximize-button>
```

```js
  import { UIMaximizeButton } from './index.js';
  const host = new UIMaximizeButton({ maximized: false });
  host.addEventListener('maximize-button:toggle', (event) => {
    host.state.maximized = event.detail.data.maximized;
  });
  document.body.append(host);
```

## Examples

### Fullscreen

```html
  <ui-maximize-button .state.kind=${'fullscreen'} .state.maximized=${this.state.fullscreen} .state.size=${'sm'} .state.radius=${'circle'}></ui-maximize-button>
```

```js
  import { UIMaximizeButton } from './index.js';
  const host = new UIMaximizeButton({ kind: 'fullscreen', size: 'sm', radius: 'circle' });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `maximized` | boolean | `false` | Which glyph shows and which name the tooltip gives. The owner writes it. The button only asks for the other state, so a refused request (a fullscreen the page did not grant) keeps the right glyph. |
| `kind` | string | `'maximize'` | maximize: maximize-2 and minimize-2, named Maximize and Restore. fullscreen: maximize and minimize, named Fullscreen and Exit fullscreen. Any other word is maximize.<br>Values: `'maximize'`, `'fullscreen'` |
| `icon` | string | `''` | The button writes it. maximize uses maximize-2 and minimize-2. fullscreen uses maximize and minimize. maximized picks the restore glyph. |
| `growTooltip` | string | `''` | The owner's name for the press that maximizes, in its own words: the tooltip and the button's name while maximized is false. Empty keeps the kind's name (Maximize or Fullscreen). |
| `shrinkTooltip` | string | `''` | The owner's name for the press that restores, while maximized is true. Empty keeps the kind's name (Restore or Exit fullscreen). |
| `size` | string | `'md'` | The ui-button steps. Empty is md. Any other word is set on the face.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `variant` | string | `'ghost'` | The face, as on ui-icon-button. Empty and icon are ghost. Any other word is set on the face.<br>Values: `'ghost'`, `'solid'`, `'outline'`, `'link'` |
| `radius` | string | `''` | square is no corner. circle is a disc. Empty and rounded are the slight corner. Any other word is the slight corner.<br>Values: `''`, `'square'`, `'circle'` |
| `aria` | object | `{}` | Screen-reader attributes. The tooltip already names the button; aria.label overrides that name.<br>`label?` string — The button name. Empty keeps the tooltip. |
| `disabled` | boolean | `false` | Blocks the press. A disabled button sends no toggle. |

## Events

| Name | Data |
| --- | --- |
| `maximize-button:toggle` | `maximized: boolean` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--icon-swap-duration` | `0.34s` | Length of the turn from one glyph to the other. Set on the host to change it. |
| `--icon-swap-ease` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Curve of the turn: a spring that overshoots a little. |
| `--icon-swap-enter-from` | `rotate(-90deg) scale(0.5)` | Where the incoming glyph starts. |
| `--icon-swap-exit-to` | `rotate(90deg) scale(0.5)` | Where the outgoing glyph ends. |

## Owner writes the state

A press emits maximize-button:toggle with maximized set to the state it asks for. The owner writes its own state and binds it back (.state.maximized=${this.state.maximized}), then stops the toggle event and emits its own (modal:maximize, panel:maximize, expandable-card:maximize). The button does not flip maximized itself, as ui-button never flips pressed. The label changes with the state, so the button sets no aria-pressed.

## The turn

One ui-icon whose name changes; its swap cross-fade draws the morph. The outgoing glyph turns a quarter and halves while the incoming one arrives from a quarter the other way, so the pair reads as one icon turning over. The four --icon-swap-* properties on the host set it, and the first paint draws the right glyph without a swap.

## Users

ui-modal's window strip, ui-panel's maximizable header, ui-expandable-card's maximizable head (and ui-ai-worker and ui-ai-memory), ui-video-player's fullscreen control and ui-media-toolbar's fullscreen tool. A new grow and shrink control uses this rather than swapping an icon name by hand.

## Related

- `ui-icon-button`
- `ui-close-button`
- `ui-modal`
- `ui-panel`
- `ui-expandable-card`
- `ui-video-player`
- `ui-media-toolbar`

</i0-component-readme>
