<i0-component-readme name="chip" tag="ui-chip" version="1.6.0">

# chip — `ui-chip`

| Field | Value |
| --- | --- |
| **Tag** | `ui-chip` |
| **Class** | `UIChip` |
| **Version** | 1.6.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

ui-chip — an interactive pill. Distinct from ui-badge (a passive status pill): a chip can be CLICKED to toggle selected (filter chips) and/or REMOVED via a trailing control (input/token chips), and carries a leading slot for an avatar/icon. The remove is a ui-icon-button in the chip's own ink. removeText names that control. Empty is Remove and the chip's words. Shares badge's tone/size vocabulary but owns its own behavior. A chip is never wider than the box it sits in: text longer than that is cut with an ellipsis and the remove control stays inside the pill. A chip that fits keeps its full width. The check is built only while the chip is selected and interactive, and kept for the next selection. A chip joins a form only while it is interactive, a selected chip submits its value the way a checkbox does, and its HTML default attribute is selected.

## Installation / Usage

### Removable

```html
  <ui-chip .state.text=${'Red'} .state.value=${'red'} .state.removable=${true}
    @chip:remove=${this.handleRemove}></ui-chip>
```

```js
  import { UIChip } from './index.js';
  const chip = new UIChip({ text: 'Red', value: 'red', removable: true });
  document.body.append(chip);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | string | `''` | The words on the pill. Words in the default slot replace them. Whitespace around a child is not words. |
| `value` | string | `''` | Carried by chip:click and chip:remove. |
| `tone` | string | `'neutral'` | Any other word uses the base tone.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `size` | string | `'md'` | Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `removable` | boolean | `false` | Shows the remove button. On paper it stays on the screen and the chip prints plain. |
| `interactive` | boolean | `false` | A press toggles selected and emits chip:click. The chip joins a form only while this is set. The interactive attribute sets it from plain HTML, and removing the attribute clears it. |
| `selected` | boolean | `false` | The pressed state of an interactive chip. The check is built only while the chip is selected and interactive, and kept for the next selection. |
| `disabled` | boolean | `false` | Dims the chip. It answers no press and no key. A disabled fieldset does the same through formDisabled. |
| `removeText` | string | `''` | Accessible name of the remove control. Empty is Remove and the chip's words. |
| `name` | string | `''` | Form name. A named interactive chip submits its value while selected, and nothing while it is clear or not interactive. |
| `required` | boolean | `false` | The form rejects a chip that is not selected. |
| `formDisabled` | boolean | `false` | Written when a parent fieldset is disabled. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Words on the pill. They replace the state text. Whitespace is not words. |
| `leading` | An avatar or icon before the text, drawn as a disc. A selected interactive chip adds a check beside the disc; the disc stays. |

## Events

| Name | Data |
| --- | --- |
| `chip:click` | `value: string, selected: boolean` |
| `chip:remove` | `value: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `focusRemove()` | `boolean` | Move focus to the remove control. True when focus landed inside this chip. |

## Remove

removable shows a ui-icon-button at the end of the pill, in the ghost inherit tone, so it takes the chip tone as its ink. A press emits chip:remove with the value and never toggles the chip. The remove clears its rim (--ui-button-border-width: 0). It is a disc in the pill's end cap and does not make a removable chip taller. On a plain chip the remove is the chip's tab stop. On an interactive chip the remove stays out of the tab order, and Delete or Backspace on the focused chip removes it. A disabled chip answers neither. focusRemove() moves focus to the remove and returns whether focus landed. An interactive removable chip's face announces Delete and Backspace through aria-keyshortcuts; a disabled one does not.

## Notes

Tone/size are data-* ATTRIBUTES so the uwc.util `.tone-*` text utilities can't override the chip's full-tone color (the badge/surface doctrine).

</i0-component-readme>
