<i0-component-readme name="task-swimlane" tag="ui-task-swimlane" version="1.6.1">

# task-swimlane — `ui-task-swimlane`

| Field | Value |
| --- | --- |
| **Tag** | `ui-task-swimlane` |
| **Class** | `UITaskSwimlane` |
| **Version** | 1.6.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

One row of a task board. The header is a disclosure arrow, the row name from rowTitle() and the card count, with rowMeta() beside the fold button, then the row's tools. The head wraps. The fold button takes the spare width down to a 10rem floor, and past that the tools take a line of their own. Each lane is a task column marked as a cell of its column, and the row hands it rowQuery and rowTags through rowState. A row that opens brings its lanes in on the collapse clock.

## Installation / Usage

### Basic

```html
<ui-task-swimlane
  .state.id=${'hull'}
  .state.label=${'Hull'}
  .state.count=${2}
  .state.lanes=${this.state.lanes}></ui-task-swimlane>
```

```js
// The board holds this row and paints each lane as a task column.
static state = {
  lanes: [
    {
      id: 'todo',
      label: 'To do',
      items: [
        {
          id: 'c1',
          label: 'Quote the swap',
        },
      ],
    },
  ],
};
```

## Examples

### Collapse

```html
<button type="button" @click=${this.handleCollapse}>Collapse</button>
<ui-task-swimlane
  .state.id=${'hull'}
  .state.label=${'Hull'}
  .state.count=${1}
  .state.collapsed=${this.state.collapsed}
  .state.lanes=${this.state.lanes}
  @task-swimlane:toggle=${this.handleToggle}></ui-task-swimlane>
```

```js
// task-swimlane:toggle detail.data is id.
// The header button emits the id and does not write collapsed.
static state = {
  collapsed: false,
  lanes: [
    {
      id: 'todo',
      label: 'To do',
    },
  ],
};
handleCollapse(domEvent) {
  this.state.collapsed = true;
}
handleToggle(domEvent) {
  this.state.collapsed = this.state.collapsed !== true;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `data-swimlane` | string | `''` | Swimlane id. Empty string is the unassigned row. |
| `data-collapsed` | boolean | `false` | Present when the row's lanes are hidden. |
| `id` | string | `''` | Row id. The toggle event carries it. Empty is the unassigned row. |
| `label` | string | `''` | Name on the header. |
| `count` | number | `0` | Card count on the header. The board sets it. |
| `wipLimit` | number | `-1` | Cap beside the count. At least 0 paints count/limit. Below 0 paints the count alone. The board sets it. |
| `wipState` | string | `''` | The cap mark. Empty hides the word. full is a warning and over is danger. The board writes it. Any other word hides the word, the same as empty.<br>Values: `''`, `'full'`, `'over'` |
| `wipWord` | string | `''` | The word beside a full or over cap. The board writes it. |
| `collapsed` | boolean | `false` | Hides the lanes, and turns the header's ui-disclosure-arrow to point at the row name. The header emits task-swimlane:toggle and does not write this key. |
| `lanes` | array | `[]` | Lane state for each task column in the row. Each lane renders with swimlaneCell true, the unassigned row's included, so a cell never shows the lane delete strip.<br>`id` string — The lane id. The list key, and the value a card's lane field matches.<br>`label?` string — The lane title. Empty keeps the id.<br>`items?` array — The cards in the lane.<br>`collapsed?` boolean — True folds the lane.<br>`locked?` boolean — True blocks moves in and out of the lane.<br>`readOnly?` boolean — True when the board takes no edit.<br>`reorderable?` boolean — True when the lane can be dragged.<br>`pinned?` boolean — True keeps the lane in view while the others scroll.<br>`cardsHidden?` boolean — True hides the cards and keeps the head.<br>`toolsStretch?` boolean — True stretches the tool strip.<br>`toolsAlign?` string — Where the tool strip sits. Empty keeps end.<br>`statusType?` string — The lane's status. A done lane counts its cards done.<br>`minInlineSize?` string — The lane's minimum inline size. Empty keeps the board's.<br>`cardComponent?` function — The card class. Empty keeps the board's, then ui-task-card.<br>`toolActions?` array — The lane's icon tools. Empty keeps the board's columnActions.<br>`cardToolActions?` array — The card tools. Empty keeps the board's cardActions.<br>`extraComponent?` function — The class mounted under the title.<br>`cardExtraComponent?` function — The class mounted in each card.<br>`description?` string — The lane's own words.<br>`priority?` string — The lane's priority.<br>`createdAt?` string — When the lane was made.<br>`addPlacement?` string — start puts Add above the cards. end keeps it at the foot.<br>`tags?` array — The lane's tags.<br>`assignee?` array — The lane's people, already read through assigneeItems.<br>`notes?` array — The lane's notes and progress reports.<br>`boardNotes?` boolean — False hides notes on every lane.<br>`trackProgress?` boolean — True shows the lane's progress.<br>`boardFields?` array — The board's field map. A card's own fields win.<br>`strings?` object — The copy of the host words handed to the lane.<br>`textDir?` string — The board's text direction, rtl or empty.<br>Values: `'rtl'`<br>`query?` string — The board's card search.<br>`cardQuery?` string — The lane's own search. A grid cell gets it from its row.<br>`filterValues?` array — The lane's tag picks.<br>`sources?` array — The lane's own sources. Null keeps none.<br>`itemLabels?` object — Every card's title by id.<br>`progress?` object — The lane rollup: percent, done, total and completed. Null while progress is off.<br>`wipLimit?` number — The cap. Left out when the lane has none.<br>`archivable?` boolean — True offers Archive.<br>`archivedItems?` array — The lane's archived cards.<br>`showArchive?` boolean — False hides the archive tool. A grid cell sets it false.<br>`swimlaneId?` string — The row id, on a grid cell.<br>`showCreated?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showNotes?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showAdd?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showSort?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showFilter?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showSearch?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showEdit?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showPin?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showLock?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showArchive?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showCollapse?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showCardsToggle?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showDelete?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showTitle?` boolean — False hides that part of the lane. Only false leaves it out.<br>`showFrame?` boolean — False hides that part of the lane. Only false leaves it out. |
| `tracks` | number | `0` | Above 0, the lanes are a grid of this many tracks. 0 keeps a flex row. The board sets it when a column-group header is showing. |
| `showSearch` | boolean | `false` | The row's search. Off unless the board's rowTools is on or the row sets it. A viewer's row keeps it. |
| `showAdd` | boolean | `false` | The row's plus. The board adds a card in the row's add lane. A locked or read-only row leaves it out. |
| `showSort` | boolean | `false` | The row's sort menu. A pick emits task-swimlane:sort. A locked or read-only row leaves it out. |
| `showFilter` | boolean | `false` | The row's tag filter. A viewer's row and a locked row keep it. A row with no tags has nothing to pick. |
| `notes` | array | `[]` | The row's notes and progress reports. The board keeps the same list on the swimlane descriptor. A press emits task-swimlane:notes. The row does not write a note. See Notes.<br>`id?` string — The entry id. Empty keeps a place key.<br>`kind?` string — note or progress. ev progress reads the same way.<br>`ev?` string — Engram's kind. progress marks a progress report.<br>`author?` string — Who wrote it. by reads the same way.<br>`by?` string — Engram's author.<br>`time?` string\|number — When it was written. createdAt and at read the same way.<br>`createdAt?` string\|number — Engram's time.<br>`at?` string\|number — Engram's time when createdAt is empty.<br>`text?` string — The words. note and body read the same way.<br>`note?` string — Engram's text.<br>`body?` string — Engram's text when note is empty.<br>`title?` string — A progress report's title.<br>`commits?` array — The commits a progress report covers. A commit is a string, or an object with id, hash or sha.<br>`badge?` string — Replaces the kind's badge.<br>`tone?` string — Colours the marker and the badge.<br>`titleComponent?` function — Draws this entry's title. It wins over the feed's.<br>`textComponent?` function — Draws this entry's text. It wins over the feed's.<br>`authorComponent?` function — Draws this entry's writer. |
| `showNotes` | boolean | `false` | The notes tool, before edit. Off unless the board's rowTools is on or the row sets it. The board's showNotes false turns it off. A locked or read-only row keeps it only while the row holds notes. |
| `showEdit` | boolean | `false` | Edit in the tool strip. A press emits task-swimlane:edit-request. A derived row and the unassigned row leave it off. |
| `showLock` | boolean | `false` | Lock in the tool strip. A press emits task-swimlane:lock with the asked next locked value. |
| `showDelete` | boolean | `false` | Delete in the tool strip. A press emits task-swimlane:remove. A locked row disables it. |
| `readOnly` | boolean | `false` | A viewer's row. Search, the tag filter and the app's tools stay. Add, sort, edit, lock and delete leave. |
| `locked` | boolean | `false` | The board writes it. A locked row takes no add, sort or edit, and delete is disabled. Unlock stays. The row does not write it. |
| `textDir` | string | `''` | The board's text direction. Empty inherits the page. rtl turns the row's label, its WIP word, and the sort, filter and search menus right to left, and the head's controls keep their left-to-right order. Any other word inherits, the same as empty. The board writes it from its rtl.<br>Values: `''`, `'rtl'` |
| `toolActions` | array | `[]` | The app's icon tools, between edit and lock. A press emits task-swimlane:action { id, action }.<br>`id` string — The tool id. A press reports it as action. It must not be a built-in id.<br>`icon?` string — The ui-icon name.<br>`tooltip?` string — The hover words.<br>`tone?` string — The tool tone.<br>`hoverTone?` string — The tone while the pointer is over it.<br>`pressed?` boolean — True fills the tool.<br>`disabled?` boolean — True blocks a press.<br>`hidden?` boolean — True leaves the tool out of the strip.<br>`size?` string — The control size. Empty keeps the strip's. |
| `extraComponent` | function | `null` | The app's element class, mounted under the head with { id }. Bind a WebComponent class directly. The template takes it as a value and does not call it. A plain function in that spot is still a computed. An assignment from JS still works. |
| `rowQuery` | string | `''` | The row's search. The row writes it and emits task-swimlane:search. The cells take it through rowState. The board keeps it across a rebuild. |
| `rowTags` | Array<string> | `[]` | The row's tag picks. The row writes them and emits task-swimlane:filter. The cells take them through rowState. |
| `filterItems` | array | `[]` | The tags the row's cards carry, the tag filter's rows. syncFilterItems writes them from the lanes. A page does not bind them. |
| `toolItems` | array | `[]` | Edit, the app's tools, lock and delete. syncToolItems writes them. A page does not bind them. |
| `extraRows` | array | `[]` | The app's content as one row. syncExtraRows writes it from extraComponent. A page does not bind it. |
| `strings` | object | `{}` | Host words over SWIMLANE_WORDS. The board hands its rows the same copy as its lanes. See Words.<br>`sortTitleAsc?` string — A host word. The default is Title, A to Z.<br>`sortTitleDesc?` string — A host word. The default is Title, Z to A.<br>`sortPriorityAsc?` string — A host word. The default is Priority, low to high.<br>`sortPriorityDesc?` string — A host word. The default is Priority, high to low.<br>`sortDueAsc?` string — A host word. The default is Due date, earliest.<br>`sortDueDesc?` string — A host word. The default is Due date, latest.<br>`sortAssigneeAsc?` string — A host word. The default is Assignee, A to Z.<br>`sortAssigneeDesc?` string — A host word. The default is Assignee, Z to A.<br>`sortCreatedAsc?` string — A host word. The default is Created, oldest.<br>`sortCreatedDesc?` string — A host word. The default is Created, newest.<br>`rowFallback?` string — A host word. The default is row.<br>`rowTools?` string — A host word. The default is {0} row tools.<br>`addTask?` string — A host word. The default is Add task.<br>`sortRow?` string — A host word. The default is Sort.<br>`filterCards?` string — A host word. The default is Filter cards.<br>`selectAllTags?` string — A host word. The default is Select all.<br>`clearAllTags?` string — A host word. The default is Clear all.<br>`searchRow?` string — A host word. The default is Search {0}.<br>`editRow?` string — A host word. The default is Edit {0}.<br>`lockRow?` string — A host word. The default is Lock {0}.<br>`deleteRow?` string — A host word. The default is Delete {0}.<br>`notesRowCount?` string — A host word. The default is Notes · {1}. |
| `words` | object | `{}` | The words the row paints. The getter reads SWIMLANE_WORDS with strings over it, and writes nothing. A page sets strings. |

## Events

| Name | Data |
| --- | --- |
| `task-swimlane:toggle` | `id: string` |
| `task-swimlane:search` | `id: string, query: string` |
| `task-swimlane:filter` | `id: string, values: array` |
| `task-swimlane:add` | `id: string` |
| `task-swimlane:sort` | `id: string, field: string, direction: string` |
| `task-swimlane:edit-request` | `id: string` |
| `task-swimlane:lock` | `id: string, locked: boolean` |
| `task-swimlane:remove` | `id: string` |
| `task-swimlane:action` | `id: string, action: string` |
| `task-swimlane:notes` | `id: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `columns()` | `Array<Element>` | The lanes this row draws, in painted order. A board reads them here, so it never walks the cards under the row. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--task-board-gap` | `var(--space-8, 2rem)` | Gap between the lanes. ui-task-board sets it on its host, so this default shows only on a swimlane outside a board. |
| `--task-board-cols` | `1` | Column count when tracks is above 0. The board writes it. |
| `--task-column-min-inline-size` | `0` | Minimum inline size of each lane in the row. Inherited from ui-task-board. |
| `--task-column-max-inline-size` | `none` | Maximum inline size of each lane in the row. Inherited from ui-task-board. |
| `--task-board-motion` | `var(--duration-fast, 0.18s)` | Transform duration on the lanes. Inherited from ui-task-board. |

## Header

The head wraps (data-wrap). The fold button takes the head's spare width down to a 10rem floor, and anything beside it keeps its own width. Past that floor the tools take a line of their own, so the name stays readable. The fold button holds a ui-disclosure-arrow, rowTitle() and the count badge. rowTitle() paints the row name. rowMeta() sits beside the button and returns nothing on this row, so a subclass can paint priority, people or progress there. The tools follow, at the end of the head. hideCount() is false, so the count badge shows. The button emits task-swimlane:toggle and does not write collapsed. On paper the tools and the arrow stay on the screen.

## Fold

The header button leads with a ui-disclosure-arrow that turns as the row folds and opens. An opened row's lanes fade in and settle from a little above on the collapse clock (--collapse-duration, --collapse-ease, --collapse-fade-shift). Inside ui-task-board the rows below slide to their new places on the board's lane-fold FLIP, so nothing under a folding row jumps.

## Toolbar

The tools sit at the end of the head: plus, sort, tag filter, search, then the notes tool, then a strip of edit, the app's toolActions, lock and delete. Each show flag is off unless the board turns rowTools on or the row's own boolean is set. A folded row leaves the card tools out. Add and sort leave on a locked or read-only row. Search stays for a viewer. The tag filter stays for a viewer and a locked row, and leaves when the row's cards carry no tags. The filter's rows are cardTagChoices of every card in the row, listed A to Z, and a pick whose tag is gone leaves through keptTagPicks. Its Select all row picks every tag the filter's search shows, and the clear-all button on that row clears every pick. The sort menu is cardSortItems of the row's words. SWIMLANE_WORDS holds the tool words and spreads SORT_WORDS, so one key renames a sort row on the lanes and on the rows. strings replaces any of them. The row's own keys are rowFallback, rowTools, addTask, sortRow, filterCards, selectAllTags, clearAllTags, searchRow, editRow, lockRow, deleteRow, notesRow and notesRowCount. {0} is the row's name, and the notes words take the count as {1}. See Notes and Words.

## Notes

The notes tool sits before edit, with the row's count on its corner, and reads Notes, then Notes · and the count while the row holds notes. notesRow and notesRowCount take the row's name as {0} and the count as {1}, for a host that wants either. A press emits task-swimlane:notes { id }. The row does not open a sheet. The board does, or with notesSurface event hands the request on in task-board:notes, with this row as its component. showNotes is off unless rowTools is on or the row sets it. The board's showNotes false turns it off even when the row set it. A derived row and the unassigned row leave it off. A locked row and a read-only row offer the tool only while the row holds notes.

## Words

strings renames any key of SWIMLANE_WORDS. A key it leaves out keeps its default. {0} is the row's name, and {1} is the count. The sort keys are SORT_WORDS, the same words a lane uses.

| key | default |
| --- | --- |
| `notesRow` | Notes |
| `notesRowCount` | Notes · {1} |

## Cells

Every lane in a row is a ui-task-column with swimlaneCell set through the list's rowState. cellFlags() also hands each cell the row's rowQuery and rowTags, so a cell shows a card only when the row's search and the row's tag picks keep it. A change of either re-merges rowState. The flags never reach the board's data. A cell carries data-swimlane with the row id (empty for the unassigned row), has no delete strip, and folds in height instead of narrowing to a rail, because its column's track is shared with every other row. columns() is this row's drawn lanes, in painted order.

## Related

- `ui-task-board`
- `ui-task-column`
- `ui-disclosure-arrow`
- `ui-overlay-badge`

</i0-component-readme>
