<i0-component-readme name="confirm-popup" tag="ui-confirm-popup" version="1.6.3">

# confirm-popup — `ui-confirm-popup`

| Field | Value |
| --- | --- |
| **Tag** | `ui-confirm-popup` |
| **Class** | `UIConfirmPopup` |
| **Version** | 1.6.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

Anchored confirm on ui-dialog: the page-wide prompt of this.confirm(message, { anchor }), or a declarative instance. There is no second Promise API.

## Installation / Usage

### Public entry

```html
  <ui-button #wipe .state.text=${'Delete'} @button:click=${this.ask}></ui-button>
```

```js
  async ask() {
    const ok = await this.confirm('Delete this draft?', { anchor: this.refs.wipe });
    if (!ok) return;
  }
```

## Examples

### Declarative instance

```html
  <ui-button #wipe .state.text=${'Delete'} @button:click=${this.ask}></ui-button>
  <ui-confirm-popup #wipe_confirm .state.heading=${'Delete this draft?'} @confirm-popup:action=${this.wipe}></ui-confirm-popup>
```

```js
  ask() {
    const popup = this.refs.wipe_confirm;
    popup.state.anchor = this.refs.wipe;
    popup.open();
  }
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | Prompt title. confirmPrompt writes this from the message argument. |
| `description` | string | `''` | Detail under the heading. It describes the alertdialog. |
| `icon` | string | `''` | ui-icon name painted before the heading. |
| `actionLabel` | string | `'Continue'` | Action button words. |
| `cancelLabel` | string | `'Cancel'` | Cancel button words. |
| `actionIcon` | string | `''` | ui-button leadicon on the action button. |
| `cancelIcon` | string | `''` | ui-button leadicon on the cancel button. |
| `tone` | string | `'danger'` | Action button tone.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `cancelTone` | string | `'neutral'` | Cancel button tone. The cancel button stays outline.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `defaultFocus` | string | `''` | First focus: action, cancel or alternate. Empty is cancel for a danger tone and the action otherwise. A requireText starts focus in its field.<br>Values: `'action'`, `'cancel'`, `'alternate'` |
| `requireText` | string | `''` | Type-to-confirm words (ui-dialog-actions). Focus starts in the field and the action waits until they are typed. Each open starts empty. |
| `typePrompt` | string | `'Type "{0}" to confirm'` | The type-to-confirm field's label. {0} is the words to type. |
| `hold` | number | `0` | Hold-to-confirm milliseconds (ui-dialog-actions): the action answers after a press held that long. 0 answers on a click. |
| `holdHint` | string | `'Press and hold to confirm'` | The muted hint beside the buttons, and the action button's description, while a hold is required. |
| `alternateLabel` | string | `''` | A third answer between Cancel and the action (this.choose), such as Archive beside Delete. Empty draws none. |
| `alternateIcon` | string | `''` | ui-button leadicon on the alternate button. |
| `alternateTone` | string | `'neutral'` | Alternate button tone. It stays outline.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `anchor` | Element | `null` | The element the card grows from and sits beside, held by reference. ask() writes it with the anchored look. With none, the prompt is the centred window. The popup draws no trigger of its own. |
| `side` | string | `'bottom'` | Preferred side of the anchor: top, bottom, left or right. It flips on collision.<br>Values: `'top'`, `'bottom'`, `'left'`, `'right'` |
| `align` | string | `'center'` | start, center or end along that side.<br>Values: `'start'`, `'center'`, `'end'` |
| `showArrow` | boolean | `false` | An arrow pointing at the anchor. |
| `open` | boolean | `false` | Overlay boolean. Driven by confirmPrompt, or open()/close(). An open() while open moves the popup to the current anchor. |

## Events

| Name | Data |
| --- | --- |
| `confirm-popup:open` | `open: boolean` |
| `confirm-popup:close` | `open: boolean, returnValue: string` |
| `confirm-popup:action` |  |
| `confirm-popup:alternate` |  |
| `confirm-popup:cancel` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `ask(promptState, anchor)` | `Promise<boolean>` | Show one prompt at its place. One asked while the last leaves shows once that leave has played. One asked while a prompt shows takes that card, and a new anchor moves it there. One that changes place closes there first. False when a newer ask or a withdraw took the turn.<br>`promptState` Record<string, unknown> — The prompt's state: heading, description, the answer keys, icon, defaultFocus, side, align and showArrow. Passed on to the dialog.<br>`anchor` Element\|null — The element to ask beside, or null for the middle of the view. |
| `open()` |  | Open the prompt. While a leave plays, the open waits and runs when the leave lands. While a prompt shows, the answer row resets and focus moves to the first answer. Otherwise the dialog opens. |
| `withdraw()` |  | Close the prompt and drop an ask still waiting on a leave or a frame. |
| `close(returnValue?)` | `Promise` | Drop a waiting reopen, then close as the dialog does. A close from a script answers nothing.<br>`returnValue?` — Passed to the native dialog once the leave has settled. |

## One Promise path

`this.confirm(message, options?)` is the only API (`confirmPrompt` on the prototype). No `confirmPopup()`.

- No `anchor` → the page-wide `ui-alert-dialog`.
- `options.anchor` or `options.target` → this chrome, the compact card beside that element.

One prompt at a time: a newer call settles the pending one with false. On this popup it stays open and moves to the new anchor; a modal prompt closes it. `options.signal` aborts. Both elements take the answer row's `actionIcon`, `cancelIcon`, `cancelTone`, `requireText`, `typePrompt`, `hold` and `holdHint`; an anchored call also takes `side`, `align`, `showArrow`, `icon` and `defaultFocus`. Every call writes all of them, so one prompt's options never carry into the next. Contract: docs/library/dialogs/confirm.md.

The buttons are ui-dialog-actions, the answer row ui-alert-dialog also renders.

Cancel, Action, Escape, a backdrop click and a scroll all close through close() and shrink back into the anchor. A `<ui-confirm-popup>` in a template is its own instance: the service never opens, closes or answers it.

## Role and events

The surface is an `alertdialog` named by the heading and described by the description. Each prompt emits `confirm-popup:open`, then `confirm-popup:close` when it starts to close, then its answer, `confirm-popup:action` or `confirm-popup:cancel`. A takeover moves the open popup and emits neither open nor close.

## Focus

Open moves focus to the default answer (defaultFocus), or into the type-to-confirm field when requireText is set. A FocusTrap keeps Tab inside the surface, which is `aria-modal` while the prompt is open. Close returns focus, without scrolling, to what was focused before the popup opened, or to the anchor when nothing was. Focus is back before `confirm-popup:close` and the answer event. A takeover moves focus to the new prompt's default answer. Contract: docs/library/dialogs/confirm.md.

## Related

- `ui-dialog-actions`
- `ui-popover`
- `ui-alert-dialog`

</i0-component-readme>
