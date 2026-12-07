<i0-component-readme name="copy-button" tag="ui-copy-button" version="2.0.3">

# copy-button — `ui-copy-button`

| Field | Value |
| --- | --- |
| **Tag** | `ui-copy-button` |
| **Class** | `UICopyButton` |
| **Version** | 2.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

Copies a value to the clipboard and flashes a check, as an icon, as words, or as both. A successful copy swaps to a check and copiedText, then reverts. hoverVariant is wash or iris. A link keeps the wash.

## Installation / Usage

### Basic

```html
  <ui-copy-button .state.value=${'0x9f3a'} .state.display=${'both'}></ui-copy-button>
```

```js
  import { UICopyButton } from './index.js';
  const host = new UICopyButton({
    value: '0x9f3a',
    display: 'both',
  });
  document.body.append(host);
```

## Examples

### Iris

```html
<ui-copy-button .state.value=${'0x9f3a'} .state.text=${'Copy hash'} .state.variant=${'outline'} .state.tone=${'neutral'} .state.hoverVariant=${'iris'}></ui-copy-button>
<ui-copy-button .state.value=${'0x9f3a'} .state.display=${'icon'} .state.text=${'Copy hash'} .state.variant=${'ghost'} .state.hoverVariant=${'iris'}></ui-copy-button>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | string | `''` | Text written to the clipboard. |
| `display` | string | `'both'` | icon hides the labels. text hides the glyph. Any other word is both.<br>Values: `'icon'`, `'text'`, `'both'` |
| `text` | string | `'Copy'` | Resting words. Icon-only uses them as the accessible name. |
| `copiedText` | string | `'Copied'` | Words shown during the flash, and the polite live-region text. |
| `delay` | number | `1200` | How long the flash stays, in milliseconds. A second success reschedules the same timer. |
| `toast` | boolean | `false` | When true, a successful write also emits toast:notify { message, itemType:'success' }. |
| `toastMessage` | string | `''` | toast:notify message. Empty uses copiedText. |
| `variant` | string | `''` | Set on the hit as data-variant. Empty omits it, so the control does not pick up shared button chrome. link keeps the wash. Any other word is set on the face.<br>Values: `''`, `'solid'`, `'outline'`, `'ghost'`, `'link'`, `'icon'` |
| `hoverVariant` | string | `'wash'` | iris opens a circle on the hit. A link keeps the wash. Any other word is wash.<br>Values: `'wash'`, `'iris'` |
| `size` | string | `''` | Set on the hit as data-size. The glyph is sm at md and md at lg, and xs at every other size. Empty omits it, unless a variant is set, which brings md. Any other word is set on the face.<br>Values: `''`, `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `tone` | string | `''` | Set on the hit as data-tone. Empty omits it, unless a variant is set, which brings neutral. primary, success, warning and danger keep the check in the face's ink. Any other word is set on the face.<br>Values: `''`, `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `iconPosition` | string | `'start'` | start leads with the glyph. end trails it after the words. Any other word is start.<br>Values: `'start'`, `'end'` |

## Slots

| Name | Description |
| --- | --- |
| `default` | Visible content in front of the glyph. The whole control, including this content, is the click target, and the glyph trails. An empty slot is not shown. |

## Events

| Name | Data |
| --- | --- |
| `copy-button:copy` | `value: string` |
| `copy-button:error` | `value: string` |
| `toast:notify` | `message: string, itemType: string` |

## Display

display 'both' (the default) shows the glyph and the words. 'icon' shows only the glyph and takes its accessible name from text. 'text' shows only the words. The resting glyph is --text-muted at full opacity; hover and focus-visible use the current colour. variant and size, when set, are forwarded to the inner button as data-variant and data-size so the shared button rules style it. Empty omits both attributes. A sized copy is as tall as a ui-button of that size: the size step's floor sets its height, so it lines up in a row of buttons. With a variant and nothing slotted, icon display is the framework's icon-only face (data-iconic): a square of the size step with the glyph in its middle, like ui-icon-button. A slotted value is the face's words, so the face keeps the value's width.

## Flash

A successful write sets an internal copied flag for delay milliseconds (1200 by default). The glyph swaps copy to check through ui-icon's pop preset. The check is the success green on a face with no tone of its own (bare, neutral, subtle or muted); on a primary, success, warning or danger face it keeps the face's ink, so it reads on that fill, and the two labels swap: each folds on the inline axis (the core data-collapse="inline"), so the control is as wide as the word it shows and eases to the other word's width while they cross-fade. Reduced motion swaps them at once. A second success while the flash is up reschedules that same timer. Disconnect clears the flag. A polite live region announces copiedText and goes quiet when the flash ends. A failed write emits copy-button:error and does not flash.

## Slotted value

The default slot is extra visible content, with the glyph after it. ui-detail-list puts the row value there so the whole value is the click target and text stays an accessible name rather than a second caption. Only the glyph alone sits in the middle of the face. With a slotted value or the words the row ends on them, so a copy stretched across a cell keeps its value at the cell's end, as ui-detail-list's values are.

</i0-component-readme>
