<i0-component-readme name="dialog-actions" tag="ui-dialog-actions" version="2.2.3">

# dialog-actions — `ui-dialog-actions`

| Field | Value |
| --- | --- |
| **Tag** | `ui-dialog-actions` |
| **Class** | `UIDialogActions` |
| **Version** | 2.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

The answer row of a dialog: Cancel, an optional alternate answer and the action button, each emitting its own event.

## Installation / Usage

### In a dialog

```html
<ui-dialog-actions
  .state.actionLabel=${'Delete'}
  .state.tone=${'danger'}
  @dialog-actions:cancel=${this.handleCancel}
  @dialog-actions:action=${this.handleDelete}></ui-dialog-actions>
```

```js
// dialog-actions:cancel and dialog-actions:action carry no detail.data fields.
static state = {
  choice: '',
};
handleCancel(domEvent) {
  this.state.choice = 'cancel';
}
handleDelete(domEvent) {
  this.state.choice = 'delete';
}
```

## Examples

### Type to confirm

```html
<ui-dialog-actions
  .state.actionLabel=${'Delete'}
  .state.tone=${'danger'}
  .state.requireText=${'delete'}
  @dialog-actions:action=${this.handleDelete}></ui-dialog-actions>
```

```js
// The action stays disabled until the field matches requireText.
// dialog-actions:action carries no detail.data fields.
static state = {
  choice: '',
};
handleDelete(domEvent) {
  this.state.choice = 'delete';
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `actionLabel` | string | `'Continue'` | Action button words. |
| `cancelLabel` | string | `'Cancel'` | Cancel button words. |
| `actionIcon` | string | `''` | ui-button leadicon on the action button. |
| `cancelIcon` | string | `''` | ui-button leadicon on the cancel button. |
| `tone` | string | `'primary'` | Action button tone.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `cancelTone` | string | `'neutral'` | Cancel button tone. The cancel button stays outline.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `requireText` | string | `''` | Type-to-confirm words. While set, a labelled field shows above the buttons and the action stays disabled until the field holds exactly these words (outer spaces forgiven, case kept). |
| `typePrompt` | string | `'Type "{0}" to confirm'` | The field's label. {0} is the words to type. |
| `typedText` | string | `''` | What the user has typed so far. reset() clears it. |
| `hold` | number | `0` | Hold-to-confirm: milliseconds the action button must stay pressed. 0 answers on a click. Passed to the action ui-button's hold. |
| `holdHint` | string | `'Press and hold to confirm'` | The muted hint beside the buttons, and the action button's description, while a hold is required. |
| `alternateLabel` | string | `''` | A third answer between Cancel and the action, such as Archive beside Delete. Empty draws no button, so a two-answer row holds two. |
| `alternateIcon` | string | `''` | ui-button leadicon on the alternate button. |
| `alternateTone` | string | `'neutral'` | Alternate button tone. It stays outline.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |

## Events

| Name | Data |
| --- | --- |
| `dialog-actions:action` |  |
| `dialog-actions:alternate` |  |
| `dialog-actions:cancel` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `reset()` | `void` | Clear the typed text and cancel a hold still running. An owner calls it when a new prompt opens. |
| `firstFocusTarget(settings)` | `HTMLElement\|null` | The control an owner focuses when its prompt opens. The owner's template copies these settings onto this row on the next patch, after a focus move made in the same tick.<br>`settings` object — defaultFocus is action, cancel or alternate. requireText focuses the typed field. An empty choice focuses cancel for a danger tone, otherwise the action. |

## Owners

One answer row for every dialog: ui-confirm-popup, ui-alert-dialog and ui-task-edit render it and pass their own labels, icons and tones. The row only reports the answer. The owner closes its dialog and emits its own event.

## First focus

`firstFocusTarget(settings)` returns the control an owner focuses when its prompt opens. `settings` is the owner's own state. A `requireText` focuses the field. Otherwise `defaultFocus` ('action' or 'cancel') wins, and without it a `tone` of 'danger' focuses Cancel and any other tone the action. The owner passes its settings because its template copies them onto this row only on the next patch.

## Alternate answer

With `alternateLabel` set, a third outline button sits between Cancel and the action and emits `dialog-actions:alternate`: a safer second choice, such as Archive beside a held Delete. The hold and the typed words guard the action only, so the alternate answers on a plain press. `firstFocusTarget` takes `defaultFocus: 'alternate'`. this.choose draws it; this.confirm never does (docs/library/dialogs/confirm.md).

## Type to confirm

With `requireText` set, a ui-field labelled with `typePrompt` ('Type "words" to confirm') holds a ui-input, and the action button is disabled until the typed words match. Enter in the field answers once they match, unless a hold is set. An owner calls `reset()` when a new prompt opens, so nothing typed for one prompt unlocks the next.

## Hold to confirm

With `hold` set, the action is a hold button (ui-button hold, on the core hold gesture): it is drawn as an outline in its tone, and a press (the primary pointer, Space or Enter) fills it over `hold` ms. The answer goes out when it is full, while the press is still down. Releasing early, sliding the pointer off, or losing focus drains the fill and answers nothing. The click a release fires is swallowed, and every Enter keydown, repeats included, is cancelled, so a press never answers early. A click with no press at all, such as a screen reader's activate or `host.click()`, answers at once: the hold is friction for a hand on the button, not a lock on assistive technology. The button carries `holdHint` ('Press and hold to confirm') as its description, and a muted hint shows the same words. `reset()` stops a running hold, and so does the row leaving the page.

## Related

- `ui-confirm-popup`
- `ui-alert-dialog`
- `ui-task-edit`

</i0-component-readme>
