<i0-component-readme name="alert-dialog" tag="ui-alert-dialog" version="1.6.4">

# alert-dialog — `ui-alert-dialog`

| Field | Value |
| --- | --- |
| **Tag** | `ui-alert-dialog` |
| **Class** | `UIAlertDialog` |
| **Version** | 1.6.4 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-alert-dialog — a modal confirm on ui-dialog: a question, a description, and cancel and action. The question wraps, so a long heading reads whole on a narrow screen.

## Installation / Usage

### Public entry

```html
  <ui-button .state.text=${'Delete wallet'} @button:click=${this.ask}></ui-button>
```

```js
  async ask() {
    if (!await this.confirm('Delete this wallet?', { actionLabel: 'Delete' })) return;
  }
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The modal title. confirmPrompt writes this from the message argument. |
| `description` | string | `''` | Detail under the heading. |
| `actionLabel` | string | `'Continue'` | Action button words. |
| `cancelLabel` | string | `'Cancel'` | Cancel button words. |
| `actionIcon` | string | `''` | ui-button leadicon on the action button. |
| `cancelIcon` | string | `''` | ui-button leadicon on the cancel button. |
| `tone` | string | `'danger'` | Action button tone.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `cancelTone` | string | `'neutral'` | Cancel button tone. The cancel button stays outline.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `requireText` | string | `''` | Type-to-confirm words (ui-dialog-actions). The action waits until they are typed. Each open starts empty. |
| `typePrompt` | string | `'Type "{0}" to confirm'` | The type-to-confirm field's label. {0} is the words to type. |
| `hold` | number | `0` | Hold-to-confirm milliseconds (ui-dialog-actions): the action answers after a press held that long. 0 answers on a click. |
| `holdHint` | string | `'Press and hold to confirm'` | The muted hint beside the buttons, and the action button's description, while a hold is required. |
| `alternateLabel` | string | `''` | A third answer between Cancel and the action (this.choose), such as Archive beside Delete. Empty draws none. |
| `alternateIcon` | string | `''` | ui-button leadicon on the alternate button. |
| `alternateTone` | string | `'neutral'` | Alternate button tone. It stays outline.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `closeOnBackdrop` | boolean | `false` | Whether a backdrop click cancels. Off, so a stray click answers nothing. |
| `open` | boolean | `false` | Overlay boolean. Driven by confirmPrompt, or open()/close(). |

## Events

| Name | Data |
| --- | --- |
| `alert-dialog:open` | `open: boolean` |
| `alert-dialog:action` |  |
| `alert-dialog:alternate` |  |
| `alert-dialog:cancel` |  |
| `alert-dialog:close` | `open: boolean, returnValue: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `ask(promptState, anchor)` | `Promise<boolean>` | Show one prompt at its place. One asked while the last leaves shows once that leave has played. One asked while a prompt shows takes that card, and a new anchor moves it there. One that changes place closes there first. False when a newer ask or a withdraw took the turn.<br>`promptState` Record<string, unknown> — The prompt's state: heading, description, the answer keys, icon, defaultFocus, side, align and showArrow. Passed on to the dialog.<br>`anchor` Element\|null — The element to ask beside, or null for the middle of the view. |
| `open()` |  | Open the prompt. While a leave plays, the open waits and runs when the leave lands. While a prompt shows, the answer row resets and focus moves to the first answer. Otherwise the dialog opens. |
| `withdraw()` |  | Close the prompt and drop an ask still waiting on a leave or a frame. |
| `close(returnValue?)` | `Promise` | Drop a waiting reopen, then close as the dialog does. A close from a script answers nothing.<br>`returnValue?` — Passed to the native dialog once the leave has settled. |

## The question

headingWrap is on, so a long question wraps and the bar grows from its one-line height. The body stays clear of that bar. A short question stays one line.

## Answer row

The buttons are ui-dialog-actions, the same answer row as ui-confirm-popup. The confirm service writes the row options (actionIcon, cancelIcon, cancelTone, requireText, typePrompt, hold, holdHint, and for this.choose the alternate's label, icon and tone) on every call. The alternate closes the dialog and emits `alert-dialog:alternate`. First focus here is the modal's own (its close button), not the typed field. The popup-only options (side, align, showArrow, icon, defaultFocus) are not given to this modal.

## Escape

Escape cancels. The close button and a press outside are each a cancel too. Each emits `alert-dialog:cancel` and then closes. A close from a script answers nothing.

## Close and reopen

close() plays the dialog leave, and that close never emits `alert-dialog:cancel`. An open() while the leave plays waits and opens again when the leave lands. A prompt asked for right after an answer stays open. The confirm service relies on this: docs/library/dialogs/confirm.md.

`alert-dialog:close` fires once the leave has played, before a waiting open reopens the dialog. The host's open flag drops as soon as a close is asked for. Code that moves focus after an answer waits for `alert-dialog:close`. The confirm service answers then.

## Related

- `ui-dialog-actions`
- `ui-confirm-popup`
- `ui-dialog`

</i0-component-readme>
