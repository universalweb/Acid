<i0-component-readme name="task-edit" tag="ui-task-edit" version="1.8.10">

# task-edit — `ui-task-edit`

| Field | Value |
| --- | --- |
| **Tag** | `ui-task-edit` |
| **Class** | `UITaskEdit` |
| **Version** | 1.8.10 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

An edit form for a task column or a task card, in a wide dialog or a sidebar sheet. The parent opens it with openDraft and reads the draft back from task-edit:save, or calls save(). Wide, the task reads on the main side (title, description, checklist, assignees, sources) and its property rows on the aside. A card's form edits its lane, its checklist and its sources, and a lane's form edits its title, its sources and its rules. Each list row is a draft copy, so nothing reaches the record before Save. Cmd+Enter on Apple, or Ctrl+Enter elsewhere, saves from any field. An action tool emits task-edit:action with the tool's id and leaves the form open. The add buttons are ghost buttons with words, so Tab reaches them and Enter or Space opens them; focus comes back to them after Save, Cancel, Enter or Escape. Every close emits task-edit:close { saved } after the shell has returned focus to its opener. An unsaved close emits task-edit:cancel first.

## Installation / Usage

### Basic

```html
<ui-task-edit
  .state.heading=${'Edit the lane'}
  .state.fields=${this.state.fields}
  .state.description=${'Lane copy'}
  .state.priority=${'high'}
  .state.tags=${this.state.tags}
  .state.assignee=${this.state.people}></ui-task-edit>
```

```js
// The parent opens this dialog with openDraft. The board holds it.
static state = {
  fields: [
    'description',
    'priority',
    'assignee',
    'tags',
  ],
  tags: ['hvac'],
  people: [
    {
      name: 'Ada',
    },
  ],
};
```

## Examples

### Open

```html
<button type="button" @click=${this.handleOpen}>Open</button>
<ui-task-edit #editor
  .state.heading=${'Edit the card'}
  .state.fields=${this.state.fields}
  .state.assigneeOptions=${this.state.offered}
  @task-edit:save=${this.handleSave}
  @task-edit:cancel=${this.handleCancel}></ui-task-edit>
```

```js
// task-edit:save detail.data always carries label, description, priority, tags, assignee.
// Shown mapped fields add status, statusType, wipLimit and addPlacement.
// Shown optional fields add badge, start, dueDate, storyPoints, progress, checklist, sources, completed.
// task-edit:cancel detail.data has no fields.
// save() emits the save and closes. Cmd+Enter on Apple, or Ctrl+Enter elsewhere, calls it from any field.
// openDraft returns a promise. A surface change moves the form before it opens.
static state = {
  fields: [
    'label',
    'description',
    'priority',
    'assignee',
    'tags',
  ],
  offered: [
    {
      name: 'Ada',
    },
    {
      name: 'Bea',
    },
  ],
  draft: {
    label: 'Quote the swap',
    description: 'Lane copy',
    priority: 'high',
    tags: ['hvac'],
  },
  saved: null,
};
async handleOpen() {
  const draft = {
    label: 'Quote the swap',
    description: 'Lane copy',
    priority: 'high',
    tags: ['hvac'],
    assignee: [
      {
        name: 'Ada',
      },
    ],
  };
  this.state.draft = draft;
  await this.refs.editor.openDraft(draft);
}
handleSave(domEvent) {
  this.state.saved = domEvent.detail.data;
}
handleCancel(domEvent) {
  this.state.saved = null;
}
```

### Sidebar

```html
<ui-task-edit
  .state.surface=${'sidebar'}
  .state.heading=${'Edit the card'}
  .state.fields=${this.state.fields}
  @task-edit:save=${this.handleSave}></ui-task-edit>
```

```js
// The form opens in a sheet from the inline end, and the page stays in view.
// A surface change applies at the next openDraft.
static state = {
  fields: [
    'label',
    'description',
    'priority',
    'start',
    'dueDate',
    'storyPoints',
  ],
  saved: null,
};
handleSave(domEvent) {
  this.state.saved = domEvent.detail.data;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `'Edit'` | The heading of the dialog or the sheet. |
| `surface` | string | `'modal'` | Where the form opens: modal, a wide dialog over the page, or sidebar, a sheet from the inline end. Empty, and any other word, are modal. A change applies at the next openDraft.<br>Values: `'modal'`, `'sidebar'` |
| `formSurface` | string | `'modal'` | The shell that holds the form now. openDraft writes it from surface: sidebar, or modal for empty and any other word. A page does not bind it.<br>Values: `'modal'`, `'sidebar'` |
| `textDir` | string | `''` | The board's text direction. Empty lets a native field follow its own letters. rtl turns the tag field right to left. Any other word follows the field, the same as empty. The board writes it.<br>Values: `''`, `'rtl'` |
| `fields` | array | `['label', 'description', 'sources', 'statusType', 'wipLimit', 'addPlacement', 'priority', 'assignee', 'tags']` | Field names to show. An empty list shows every field. The default is COLUMN_EDIT_FIELDS: label, description, sources, statusType, wipLimit, addPlacement, priority, assignee, tags. CARD_EDIT_FIELDS is the card set: label, status, badge, description, sources, progress, checklist, priority, assignee, tags, start, dueDate, storyPoints. CARD_PROGRESS_EDIT_FIELDS adds completed. MAPPED_EDIT_FIELDS (status, statusType, wipLimit, addPlacement) ride the save only when shown, and the host maps them instead of copying them onto the row. |
| `label` | string | `''` | Title field. openDraft copies it from the draft. |
| `description` | string | `''` | Description field. openDraft copies it from the draft. |
| `priority` | string | `''` | Priority field. Empty is None. The picker offers that and the four ranks. Any other word is kept on the draft. openDraft copies it from the draft.<br>Values: `''`, `'low'`, `'medium'`, `'high'`, `'urgent'` |
| `tags` | array | `[]` | Tag labels. openDraft copies them from the draft. |
| `assignee` | array | `[]` | People on the draft, { id?, name, src?, description? }. The id keeps two people with one name apart. openDraft copies them. |
| `assigneeRows` | array | `[]` | One painted row per assignee. syncAssigneeRows writes them. A page does not bind them. |
| `badge` | string | `''` | The short mark on the card face. The save carries it only when fields names badge. |
| `start` | string | `''` | Start day, an ISO yyyy-mm-dd, on a ui-date-input. Empty is no date. The save carries it only when fields names start. |
| `dueDate` | string | `''` | Due day, an ISO yyyy-mm-dd, on a ui-date-input. Empty is no date. The save carries it only when fields names dueDate. |
| `storyPoints` | number\|null | `null` | The estimate, on a ui-number-stepper from 0. null is none and shows as 0; a draft without points saves null until the stepper moves. The save carries it only when fields names storyPoints. |
| `progress` | number\|null | `null` | A whole percent, 0 to 100, on a ui-slider with step 1, or null for none. openDraft reads it through progressPercent. The slider shows none as 0, and the percent stays null until it moves. The clear beside it sets null again and hands focus back to the slider. The save carries it only when fields names progress. |
| `checklist` | array | `[]` | The draft's checklist items, copies of the card's { id, label, done, share? }. The save carries it only when fields names checklist: an item with no words is dropped, a share left empty is cleared, and an empty list saves null. A counts form { done, total } has no items, so the field hides and the save leaves the card's checklist as it was. |
| `checklistRows` | array | `[]` | One painted row per draft item. syncChecklistRows writes them from checklist. A page does not bind them. |
| `sources` | array | `[]` | The draft's sources, copies of the card's or the lane's { id?, kind, target, label? }. The save carries it only when fields names sources: a source with no target is dropped, a label of only spaces is no label, and an empty list saves null. |
| `sourceRows` | array | `[]` | One painted row per draft source. syncSourceRows writes them from sources. A page does not bind them. |
| `sourceItemOptions` | array | `[]` | Cards an item source can name, { value, label }, the value a card's id. Set, an item source's target is a picker over them, and a target the board no longer has stays in the picker so a save never drops it. Empty, the target is a typed id. ui-task-board passes every card but the one being edited. |
| `completed` | boolean | `false` | The card's done mark, on a ui-switch. The save carries it only when fields names completed. |
| `status` | string | `''` | The card's lane id. The save carries it, as status, only when fields names it. ui-task-board writes the fields first, then moves the card when this differs from the lane it is in. |
| `statusOptions` | array | `[]` | The lanes the Status row offers, { value, label, disabled? }. Empty hides the row. ui-task-board passes every lane and disables one the card may not enter. |
| `group` | string | `''` | The lane's column group id. '' is none. The save carries it only when fields names it. ui-task-board moves the lane into that group, or out of its group for ''. |
| `groupOptions` | array | `[]` | The groups the Group row offers, { value, label }, with a row for none. Empty hides the row. ui-task-board passes its columnGroups to every lane form. |
| `statusType` | string | `''` | The lane's stage. done counts its cards done. The Done lane switch turns that on, and off restores the stage the lane had, or empty when it opened already done. The save carries it only when fields names it. |
| `wipLimit` | number\|null | `null` | The lane's own cap, a whole number at or above 0, or null for none. 0 takes no card. Empty shows the None placeholder. The save carries it only when fields names it. |
| `addPlacement` | string | `'start'` | Where the lane adds a new card. end appends. Empty, and any other word, insert first. The save carries it only when fields names it.<br>Values: `'start'`, `'end'` |
| `createdAt` | string | `''` | When the card, the lane or the row was made. The last property row shows it while it names a time. It is never saved. |
| `actions` | array | `[]` | The host's tools, at the start of the action row, { id, icon, tooltip, hoverTone?, disabled? }. A press emits task-edit:action with value, the tool's id. The form stays open. The host closes it. ui-task-board puts its editor actions here, before its own tools, so delete stays last. |
| `assigneeOptions` | array | `[]` | People the Assignees search offers, { id?, name, src?, description? }. A query matches a name or a description. With none and no peopleSearch, a typed name is added. |
| `peopleSearch` | function\|null | `null` | A function (query, { signal }) that returns, or resolves to, people in the assigneeOptions shape. It runs once the typing pauses (180ms), and a newer query aborts the older one. A throw or rejection is logged and finds no one. Set, it is the search instead of assigneeOptions. |
| `peopleRows` | array | `[]` | The rows the assignee search shows. The search writes them from the query. A page does not bind them. |
| `saveLabel` | string | `'Save'` | Save button label. |
| `cancelLabel` | string | `'Cancel'` | Cancel button label. |
| `strings` | object | `{}` | A host's words by EDIT_WORDS key. A key it leaves out keeps its default. heading, saveLabel and cancelLabel stay their own keys. ui-task-board passes its strings. See Words. |
| `words` | object | `{}` | The words the form paints. The getter reads EDIT_WORDS with strings over it, and writes nothing. A page sets strings. |

## Slots

| Name | Description |
| --- | --- |
| `extra` | The host's own content, at the end of the main side. It is a bare slot, so an empty one adds no gap. ui-task-board forwards its editor slot here. |

## Events

| Name | Data |
| --- | --- |
| `task-edit:save` | `label: string, description: string, priority: string, tags: array, assignee: array, badge: string (when shown), start: string (when shown), dueDate: string (when shown), storyPoints: number|null (when shown), progress: number|null (when shown), checklist: array|null (when shown), sources: array|null (when shown), completed: boolean (when shown), status: string (when shown), statusType: string (when shown), wipLimit: number|null (when shown), addPlacement: string (when shown)` |
| `task-edit:cancel` |  |
| `task-edit:close` | `saved: boolean` |
| `task-edit:action` | `value: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `openDraft(draft?)` | `Promise<void>` | Open the form on a draft. When the surface changed since the last open, move the form to the other shell first, then open the shell. The promise settles when that open call returns.<br>`draft?` object — The row the form copies. |
| `closeEditor()` | `Promise\|undefined` | Close the shell. A modal close returns the shell's close promise. A sidebar close returns undefined. |
| `savePayload()` | `object` | The draft the save emits: label, description, priority, tags, assignee, and each extra field this form shows. A counted checklist is set to undefined, so the save leaves the card's list as it was. |
| `save()` | `Promise\|undefined` | Emit task-edit:save with the draft and close the shell, as the Save button does. A modal close returns the shell's close promise. A sidebar close returns undefined. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--ui-modal-max-width` | `min(60rem, calc(100% - var(--space-8)))` | How wide the dialog may grow. The host sets it so the 56rem form and the modal's inset fit; set it on the host to change it. |
| `--drawer-size` | `32rem` | How far the sidebar sheet reaches into the page. Set it on the host to change it. |

## Surface

surface 'modal' opens the form in a ui-modal capped at 60rem, so the 56rem form reads wider than tall. surface 'sidebar' opens it in a ui-drawer at the inline end, 32rem wide, that locks the page scroll: the fields scroll between its head and a pinned Cancel and Save row. Both shells stay rendered and the form lives in one of them. openDraft moves the form when surface has changed since the last open: it closes the open shell (a cancel), gives up the old form, and opens the new shell once the new form has mounted, so it returns a promise. save() commits an open tag or person add, emits task-edit:save with savePayload(), and closes the form. The primary button reads saveLabel and calls save(). Cmd+Enter on Apple, or Ctrl+Enter elsewhere, calls it from any field. A key that is still composing text does not. Cancel closes without a save. Every close, after the shell has returned focus to its opener, emits task-edit:close { saved }. saved is true after a save and false otherwise, and an unsaved close emits task-edit:cancel first. An action tool emits task-edit:action with { value }, the tool's id, and the form stays open.

## Escape

An inplace add inside the form is its own layer. The first Escape cancels that edit and adds nothing. The next Escape closes the dialog or the sheet. That close emits task-edit:cancel and then task-edit:close { saved: false }, after focus has returned to the opener.

## Layout

The form is the container its columns answer. From 40rem wide it reads in two: the main side holds the title, the description, the checklist, the assignees and the sources, and the aside holds the property rows (status, done lane, WIP limit, new cards, priority, tags, start and due, points, badge, progress, completed, created). A hairline parts the aside from the main side. Narrower, as in the sheet or on a phone, the two stack in that order and the hairline sits above the property rows. A side with no field shown is hidden and the other takes the row. The property rows are inline ui-field labels in one 6.5rem column, so every control starts on the same line. A label centres on its control. A chip row keeps its label on the first line. Start and due, and points and badge, each take their own row. The points stepper reads --control-size-sm. A coarse pointer raises the control scale, so that size rises with it.

## Priority

Priority is a ui-menu, selection single, feature task-priority, size sm. The rows are priorityPickerItems: none, then each rank, and each rank carries the glyph and tone the card paints. text is Priority, so the trigger name reads Priority: None. None is the blank item and writes priority ''.

## Assignees

A person is a face, an @mention (the inline-token button, so a click emits mention:open { value: name }), and a remove. One combobox adds people. Suggestion rows show the face and the second line. A person this edit added grows in. The id keeps two people with one name apart. A person's remove hands focus to the search, so the next person is a keystroke away.

## Tags

Each tag is a removable chip, and Add tag opens a field for the next one. After a remove that held focus, focus goes to the remove of the tag that took its place, or the one before it, or Add tag when no tag is left (FocusAfterRemove, core/dom/focus.js).

## Checklist rows

Each item is a row: a ui-check-button box for its done mark, its words, its share in percent and a remove. While an item names no share, its share field shows the split it gets now as its placeholder (checklistShares in core/board/checklist.js), so the rows always add up to 100. An empty share field clears the share, and a share above 100 is held at 100. Add item appends an empty item and focuses its words. After a remove, focus goes to the row that took its place, or the one before it, or Add item when no row is left.

## Source rows

Each source is a row: a kind menu (Card, File, Link), its target, its label and a remove. An item source picks its target from sourceItemOptions; without them, and for a file or a link, the target is typed, with a hint for the kind (Card id, Path or URL, Web address). A change between a file and a link keeps the target, and a change to or from a card clears it, since a card id is not a path. The label's placeholder is the label the source shows without one of its own (sourceDefaultLabel from ui-source-list). Add source appends a card source while the board offers cards, else a link, and focuses its target. On a narrow form the label wraps under the target, and the rows sit a step further apart than a row's own lines.

## Created

A draft that names createdAt, as a card, a lane or a row the board opens does, ends the property rows with Created: the full date it was made, the medium date and the short time, as text in a time element whose datetime is the ISO time (core/board/created.js). It is read-only and never in the saved draft. A draft with no createdAt, as on a form that creates, has no Created row.

## Words

Every word the form paints has a key in EDIT_WORDS, exported from index.js. strings renames any of them; a key it leaves out keeps its default. The field labels, the priority words, addTag and the checklist item words share their keys and defaults with CARD_WORDS, so one map renames a field on the card, in the board's Fields menu and here. addTagButton is the form's own, since the card's tag add is an icon and this is a button. addPerson names the Assignees search, and removeAssignee names a person's remove. editDue and fieldDate differ on purpose: the date field says Due, the field kind says Due date. heading, saveLabel and cancelLabel are their own state keys; ui-task-board writes them from its editCardHeading, editColumnHeading, saveEdit and cancelEdit words when it opens the form. While that board is creating, it writes saveLabel from createLabel, so the primary button reads Create. The form does not read createLabel itself.

| key | default |
| --- | --- |
| `fieldTitle` | Title |
| `fieldDescription` | Description |
| `fieldProgress` | Progress |
| `fieldChecklist` | Checklist |
| `checklistItem` | Checklist item |
| `addChecklistItem` | Add item |
| `checklistShareField` | Share of the checklist, in percent |
| `removeChecklistItem` | Remove item |
| `fieldSources` | Sources |
| `addSource` | Add source |
| `removeSource` | Remove source |
| `sourceKind` | Source kind |
| `sourceKindItem` | Card |
| `sourceKindFile` | File |
| `sourceKindLink` | Link |
| `sourceTarget` | Source target |
| `sourcePickCard` | Pick a card |
| `sourceCardHint` | Card id |
| `sourceFileHint` | Path or URL |
| `sourceLinkHint` | Web address |
| `sourceLabel` | Source label |
| `sourceLabelHint` | Label |
| `clearProgress` | Clear progress |
| `fieldTags` | Tags |
| `fieldPriority` | Priority |
| `fieldAssignees` | Assignees |
| `fieldPoints` | Points |
| `fieldBadge` | Badge |
| `fieldStatus` | Status |
| `fieldGroup` | Group |
| `fieldDoneLane` | Done lane |
| `doneLaneSwitch` | Cards here count as done |
| `fieldWipLimit` | WIP limit |
| `wipNone` | None |
| `fieldNewCards` | New cards |
| `newCardsTop` | Top |
| `newCardsBottom` | Bottom |
| `saveShortcut` | Saves from any field |
| `createLabel` | Create |
| `priorityMenu` | Priority |
| `priorityNone` | None |
| `priorityLow` | Low |
| `priorityMedium` | Medium |
| `priorityHigh` | High |
| `priorityUrgent` | Urgent |
| `addTag` | Add tag |
| `addTagButton` | Add tag |
| `editStart` | Start |
| `editDue` | Due |
| `editCompleted` | Completed |
| `markComplete` | Mark complete |
| `addPerson` | Add a person |
| `removeAssignee` | Remove {0} |
| `fieldCreated` | Created |

## Related

- `ui-task-board`
- `ui-task-card`
- `ui-task-column`
- `ui-source-list`
- `ui-field`

</i0-component-readme>
