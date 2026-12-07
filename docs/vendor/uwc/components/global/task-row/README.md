<i0-component-readme name="task-row" tag="ui-task-row" version="1.1.1">

# task-row — `ui-task-row`

| Field | Value |
| --- | --- |
| **Tag** | `ui-task-row` |
| **Class** | `UITaskRow` |
| **Version** | 1.1.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One task as a row of a task board. The fold button names the task by its reference and its title, and beside it the row shows the priority as the card's icon menu, the people and how much of the task is done. The name is a fixed-width column and the meta sits in fixed tracks, so every row's columns line up, and the head spans the view. The cells are the swimlane's. Each row is a ruled line.

## Installation / Usage

### Basic

```html
<ui-task-row
  .state.id=${this.state.id}
  .state.label=${this.state.label}
  .state.priority=${this.state.priority}
  .state.assignee=${this.state.assignee}
  .state.lanes=${this.state.lanes}
  @task-swimlane:toggle=${this.handleToggle}></ui-task-row>
```

```js
// task-swimlane:toggle detail.data is id.
static state = {
  id: 'tk:537',
  label: 'Task rows by status',
  priority: 'high',
  assignee: [
    {
      name: 'Ada',
    },
  ],
  lanes: [
    {
      id: 'open',
      label: 'Open',
      statusType: 'todo',
      items: [
        {
          id: 'c1',
          label: 'Name the row class',
        },
      ],
    },
    {
      id: 'done',
      label: 'Done',
      statusType: 'done',
      items: [
        {
          id: 'c2',
          label: 'Stamp the cells',
        },
      ],
    },
  ],
  folded: '',
};
handleToggle(domEvent) {
  this.state.folded = domEvent.detail.data.id;
}
```

## Examples

### Folded

```html
<ui-task-row
  .state.id=${this.state.id}
  .state.label=${this.state.label}
  .state.count=${this.state.count}
  .state.wipLimit=${this.state.wipLimit}
  .state.collapsed=${this.state.collapsed}
  .state.lanes=${this.state.lanes}
  @task-swimlane:toggle=${this.handleToggle}></ui-task-row>
```

```js
// task-swimlane:toggle detail.data is id. The header does not write collapsed.
static state = {
  id: 'tk:542',
  label: 'Create through the editor',
  count: 2,
  wipLimit: 4,
  collapsed: true,
  lanes: [
    {
      id: 'open',
      label: 'Open',
    },
  ],
};
handleToggle(domEvent) {
  this.state.collapsed = this.state.collapsed !== true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `data-swimlane` | string | `''` | The row id. Empty is the unassigned row. |
| `data-collapsed` | boolean | `false` | Present while the cells are hidden. |
| `id` | string | `''` | The task reference, painted before the title in the fold button. Empty leaves that reference out. The toggle event carries it. |
| `label` | string | `''` | The task title, one line, cut with an ellipsis. On paper it prints whole. |
| `priority` | string | `''` | The card's priority menu beside the fold button. A pick emits task-swimlane:edit. A read-only or locked row paints the bare glyph. Empty leaves it out. none leaves it out the same way. Any other word draws the neutral mark.<br>Values: `''`, `'low'`, `'medium'`, `'high'`, `'urgent'` |
| `assignee` | array | `[]` | People beside the fold button, up to three faces. Empty leaves them out.<br>`name` string — The name the face shows. A string entry is this name.<br>`id?` string\|number — The person's own id. Two people who share a name stay two.<br>`src?` string — The picture.<br>`description?` string — A second line, such as a role.<br>`href?` string — Makes the face a link.<br>`target?` string — Where href opens. It applies only beside href.<br>`interactive?` boolean — True gives the face a press of its own when it has no href.<br>`tooltip?` string — Hover words in place of the name. |
| `collapsed` | boolean | `false` | Hides the cells. The header emits task-swimlane:toggle and does not write this key. |
| `count` | number | `0` | Card count. The badge shows only while wipLimit is a number of at least 0, as count/limit. The board sets both. |
| `wipLimit` | number | `-1` | Cap for the count badge. Below 0 leaves the badge out. The progress line is separate and counts the cards. |
| `lanes` | array | `[]` | The cells, one task column per status. The row rolls them up into rollup.<br>`id` string — The lane id. The list key, and the value a card's lane field matches.<br>`label?` string — The lane title. Empty keeps the id.<br>`items?` array — The cards in the lane.<br>`collapsed?` boolean — True folds the lane.<br>`locked?` boolean — True blocks moves in and out of the lane.<br>`readOnly?` boolean — True when the board takes no edit.<br>`reorderable?` boolean — True when the lane can be dragged.<br>`pinned?` boolean — True keeps the lane in view while the others scroll.<br>`cardsHidden?` boolean — True hides the cards and keeps the head.<br>`toolsStretch?` boolean — True stretches the tool strip.<br>`toolsAlign?` string — Where the tool strip sits. Empty keeps end.<br>`statusType?` string — The lane's status. A done lane counts its cards done.<br>`minInlineSize?` string — The lane's minimum inline size. Empty keeps the board's.<br>`cardComponent?` function — The card class. Empty keeps the board's, then ui-task-card.<br>`toolActions?` array — The lane's icon tools. Empty keeps the board's columnActions.<br>`cardToolActions?` array — The card tools. Empty keeps the board's cardActions.<br>`extraComponent?` function — The class mounted under the title.<br>`cardExtraComponent?` function — The class mounted in each card.<br>`description?` string — The lane's own words.<br>`priority?` string — The lane's priority.<br>`createdAt?` string — When the lane was made.<br>`addPlacement?` string — start puts Add above the cards. end keeps it at the foot.<br>`tags?` array — The lane's tags.<br>`assignee?` array — The lane's people, already read through assigneeItems.<br>`notes?` array — The lane's notes and progress reports.<br>`boardNotes?` boolean — False hides notes on every lane.<br>`trackProgress?` boolean — True shows the lane's progress.<br>`boardFields?` array — The board's field map. A card's own fields win.<br>`strings?` object — The copy of the host words handed to the lane.<br>`textDir?` string — The board's text direction, rtl or empty.<br>Values: `'rtl'`<br>`query?` string — The board's card search.<br>`cardQuery?` string — The lane's own search. A grid cell gets it from its row.<br>`filterValues?` array — The lane's tag picks.<br>`sources?` array — The lane's own sources. Null keeps none.<br>`itemLabels?` object — Every card's title by id.<br>`progress?` object — The lane rollup: percent, done, total and completed. Null while progress is off.<br>`wipLimit?` number — The cap. Left out when the lane has none.<br>`archivable?` boolean — True offers Archive.<br>`archivedItems?` array — The lane's archived cards.<br>`showArchive?` boolean — False hides the archive tool. A grid cell sets it false.<br>`swimlaneId?` string — The row id, on a grid cell.<br>`showCreated?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showNotes?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showAdd?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showSort?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showFilter?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showSearch?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showEdit?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showPin?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showLock?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showArchive?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showCollapse?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showCardsToggle?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showDelete?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showTitle?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showFrame?` boolean — False hides that part of the lane. Only false leaves it out. |
| `rollup` | object | `null` | Derived from lanes: percent, done, total, completed. syncRollup writes it. A page does not set it. No cards leaves the progress line out. A finished row uses the success tone and a check.<br>`percent` number — The share done, 0 to 100. No cards is 0.<br>`done` number — How many cards count done.<br>`total` number — How many cards the row holds.<br>`completed` boolean — True when every card counts done. |
| `strings` | object | `{}` | Host words over the row's own. The board hands its rows the same copy as its lanes.<br>`sortTitleAsc?` string — A host word. The default is Title, A to Z.<br>`sortTitleDesc?` string — A host word. The default is Title, Z to A.<br>`sortPriorityAsc?` string — A host word. The default is Priority, low to high.<br>`sortPriorityDesc?` string — A host word. The default is Priority, high to low.<br>`sortDueAsc?` string — A host word. The default is Due date, earliest.<br>`sortDueDesc?` string — A host word. The default is Due date, latest.<br>`sortAssigneeAsc?` string — A host word. The default is Assignee, A to Z.<br>`sortAssigneeDesc?` string — A host word. The default is Assignee, Z to A.<br>`sortCreatedAsc?` string — A host word. The default is Created, oldest.<br>`sortCreatedDesc?` string — A host word. The default is Created, newest.<br>`rowFallback?` string — A host word. The default is row.<br>`rowTools?` string — A host word. The default is {0} row tools.<br>`addTask?` string — A host word. The default is Add task.<br>`sortRow?` string — A host word. The default is Sort.<br>`filterCards?` string — A host word. The default is Filter cards.<br>`searchRow?` string — A host word. The default is Search {0}.<br>`editRow?` string — A host word. The default is Edit {0}.<br>`lockRow?` string — A host word. The default is Lock {0}.<br>`deleteRow?` string — A host word. The default is Delete {0}.<br>`notesRowCount?` string — A host word. The default is Notes · {1}.<br>`editCard?` string — A host word. The default is Edit card.<br>`deleteCard?` string — A host word. The default is Delete card.<br>`lockCard?` string — A host word. The default is Lock card.<br>`cardNotes?` string — A host word. The default is Notes.<br>`cardNotesCount?` string — A host word. The default is Notes · {0}.<br>`completeCard?` string — A host word. The default is Complete.<br>`cardTools?` string — A host word. The default is Card tools.<br>`cardTitle?` string — A host word. The default is Card title.<br>`cardDescription?` string — A host word. The default is Card description.<br>`addDescription?` string — A host word. The default is add description.<br>`addTag?` string — A host word. The default is Add tag.<br>`priorityMenu?` string — A host word. The default is Priority.<br>`priorityNone?` string — A host word. The default is None.<br>`priorityLow?` string — A host word. The default is Low.<br>`priorityMedium?` string — A host word. The default is Medium.<br>`priorityHigh?` string — A host word. The default is High.<br>`priorityUrgent?` string — A host word. The default is Urgent.<br>`dateDue?` string — A host word. The default is Due.<br>`dateStart?` string — A host word. The default is Start.<br>`pointsShort?` string — A host word. The default is {0} pts.<br>`pointsSpoken?` string — A host word. The default is {0} points.<br>`checklistSpoken?` string — A host word. The default is Checklist, {0} of {1} done.<br>`checklistItems?` string — A host word. The default is Checklist items.<br>`checklistItem?` string — A host word. The default is Checklist item.<br>`checklistShare?` string — A host word. The default is {0}%.<br>`addChecklistItem?` string — A host word. The default is Add item.<br>`attachmentsSpoken?` string — A host word. The default is {0} attachments.<br>`commentsSpoken?` string — A host word. The default is {0} comments.<br>`sourceUnavailable?` string — A host word. The default is Unavailable.<br>`fieldTitle?` string — A host word. The default is Title.<br>`fieldBadge?` string — A host word. The default is Badge.<br>`fieldPriority?` string — A host word. The default is Priority.<br>`fieldDescription?` string — A host word. The default is Description.<br>`fieldSources?` string — A host word. The default is Sources.<br>`fieldDate?` string — A host word. The default is Due date.<br>`fieldChecklist?` string — A host word. The default is Checklist.<br>`fieldPoints?` string — A host word. The default is Points.<br>`fieldAttachments?` string — A host word. The default is Attachments.<br>`fieldComments?` string — A host word. The default is Comments.<br>`fieldProgress?` string — A host word. The default is Progress.<br>`fieldTags?` string — A host word. The default is Tags.<br>`fieldAssignees?` string — A host word. The default is Assignees.<br>`fieldCreated?` string — A host word. The default is Created.<br>`createdOn?` string — A host word. The default is Created {0}.<br>`createdBy?` string — A host word. The default is By {0}.<br>`rowProgress?` string — A host word. The default is Task progress.<br>`doneOfTotal?` string — A host word. The default is {0} of {1} done. |
| `words` | object | `{}` | The words the row paints. The getter reads ROW_WORDS with strings over it, and writes nothing. ROW_WORDS is the swimlane's words, the card's priority words, rowProgress (Task progress) and doneOfTotal ({0} of {1} done). A page sets strings.<br>`sortTitleAsc?` string — A host word. The default is Title, A to Z.<br>`sortTitleDesc?` string — A host word. The default is Title, Z to A.<br>`sortPriorityAsc?` string — A host word. The default is Priority, low to high.<br>`sortPriorityDesc?` string — A host word. The default is Priority, high to low.<br>`sortDueAsc?` string — A host word. The default is Due date, earliest.<br>`sortDueDesc?` string — A host word. The default is Due date, latest.<br>`sortAssigneeAsc?` string — A host word. The default is Assignee, A to Z.<br>`sortAssigneeDesc?` string — A host word. The default is Assignee, Z to A.<br>`sortCreatedAsc?` string — A host word. The default is Created, oldest.<br>`sortCreatedDesc?` string — A host word. The default is Created, newest.<br>`rowFallback?` string — A host word. The default is row.<br>`rowTools?` string — A host word. The default is {0} row tools.<br>`addTask?` string — A host word. The default is Add task.<br>`sortRow?` string — A host word. The default is Sort.<br>`filterCards?` string — A host word. The default is Filter cards.<br>`searchRow?` string — A host word. The default is Search {0}.<br>`editRow?` string — A host word. The default is Edit {0}.<br>`lockRow?` string — A host word. The default is Lock {0}.<br>`deleteRow?` string — A host word. The default is Delete {0}.<br>`notesRowCount?` string — A host word. The default is Notes · {1}.<br>`editCard?` string — A host word. The default is Edit card.<br>`deleteCard?` string — A host word. The default is Delete card.<br>`lockCard?` string — A host word. The default is Lock card.<br>`cardNotes?` string — A host word. The default is Notes.<br>`cardNotesCount?` string — A host word. The default is Notes · {0}.<br>`completeCard?` string — A host word. The default is Complete.<br>`cardTools?` string — A host word. The default is Card tools.<br>`cardTitle?` string — A host word. The default is Card title.<br>`cardDescription?` string — A host word. The default is Card description.<br>`addDescription?` string — A host word. The default is add description.<br>`addTag?` string — A host word. The default is Add tag.<br>`priorityMenu?` string — A host word. The default is Priority.<br>`priorityNone?` string — A host word. The default is None.<br>`priorityLow?` string — A host word. The default is Low.<br>`priorityMedium?` string — A host word. The default is Medium.<br>`priorityHigh?` string — A host word. The default is High.<br>`priorityUrgent?` string — A host word. The default is Urgent.<br>`dateDue?` string — A host word. The default is Due.<br>`dateStart?` string — A host word. The default is Start.<br>`pointsShort?` string — A host word. The default is {0} pts.<br>`pointsSpoken?` string — A host word. The default is {0} points.<br>`checklistSpoken?` string — A host word. The default is Checklist, {0} of {1} done.<br>`checklistItems?` string — A host word. The default is Checklist items.<br>`checklistItem?` string — A host word. The default is Checklist item.<br>`checklistShare?` string — A host word. The default is {0}%.<br>`addChecklistItem?` string — A host word. The default is Add item.<br>`attachmentsSpoken?` string — A host word. The default is {0} attachments.<br>`commentsSpoken?` string — A host word. The default is {0} comments.<br>`sourceUnavailable?` string — A host word. The default is Unavailable.<br>`fieldTitle?` string — A host word. The default is Title.<br>`fieldBadge?` string — A host word. The default is Badge.<br>`fieldPriority?` string — A host word. The default is Priority.<br>`fieldDescription?` string — A host word. The default is Description.<br>`fieldSources?` string — A host word. The default is Sources.<br>`fieldDate?` string — A host word. The default is Due date.<br>`fieldChecklist?` string — A host word. The default is Checklist.<br>`fieldPoints?` string — A host word. The default is Points.<br>`fieldAttachments?` string — A host word. The default is Attachments.<br>`fieldComments?` string — A host word. The default is Comments.<br>`fieldProgress?` string — A host word. The default is Progress.<br>`fieldTags?` string — A host word. The default is Tags.<br>`fieldAssignees?` string — A host word. The default is Assignees.<br>`fieldCreated?` string — A host word. The default is Created.<br>`createdOn?` string — A host word. The default is Created {0}.<br>`createdBy?` string — A host word. The default is By {0}.<br>`rowProgress?` string — A host word. The default is Task progress.<br>`doneOfTotal?` string — A host word. The default is {0} of {1} done. |
| `tracks` | number | `0` | Above 0, the cells share the column-group header's tracks. The board sets it. |

## Events

| Name | Data |
| --- | --- |
| `task-swimlane:toggle` | `id: string` |
| `task-swimlane:edit` | `id: string, field: string, value: string, prior: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `columns()` | `Array<Element>` | The cells this row draws, in painted order. The board reads them here, so it never walks the cards under the row. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--strip-rule` | `color-mix(in oklab, var(--text-main) 8%, transparent)` | The row's closing rule, the hairline between cells, and the head strip's frame. |
| `--task-board-bar-fill` | `color-mix(in oklab, var(--background-panel, Canvas) 72%, transparent)` | The head strip's fill, the board toolbar's own. It frosts with --popup-glass-blur. |
| `--task-board-gap` | `var(--space-8, 2rem)` | Gap between the cells. ui-task-scheduler sets it to 0, so the hairlines are where the cells meet. |

## Meta

The reference and the title sit in the fold button. The fold button is a fixed-width column of its own, and beside it the meta sits in three fixed tracks, the priority, the people and the progress, so those columns line up on every row. Tools that do not fit on the line take a line of their own. The priority is the card's icon menu: priorityPickerItems, and a pick emits task-swimlane:edit { id, field, value, prior } with field priority. priorityPick ignores a pick of the current rank or of a value no row holds, and settlePriorityMenu puts the menu back on the row's priority. A read-only or locked row paints the bare glyph, with the rank's word as its tooltip. Empty and none leave it out. The progress leaves when the row has no cards. The head is a toolbar strip, as the board's toolbar is, with a step of room above and below. It spans the view, short of the scroll fade at its end so its frame shows whole, and stays at the view's start while the board scrolls, so a wide row never carries its name or its tools out of sight. Under a board of 24.375rem the title takes the first line.

## Related

- `ui-task-scheduler`
- `ui-task-swimlane`
- `ui-task-board`
- `ui-task-column`
- `ui-progress-bar`

</i0-component-readme>
