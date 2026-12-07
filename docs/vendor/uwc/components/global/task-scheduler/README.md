<i0-component-readme name="task-scheduler" tag="ui-task-scheduler" version="1.0.3">

# task-scheduler — `ui-task-scheduler`

| Field | Value |
| --- | --- |
| **Tag** | `ui-task-scheduler` |
| **Class** | `UITaskScheduler` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A task board with one row per task and one column per status. The rows are the board's swimlanes, painted by ui-task-row, and rowTools is on, so every row has its own toolbar. The row's plus adds a card to the first column that sets showAdd, or to the first column. The columns default to Open, Doing, Blocked, Done, Deferred and Canceled, and each column is a band. Folding a band folds that status in every row. Cards use status for the column and task for the row.

## Installation / Usage

### Basic

```html
<ui-task-scheduler
  .state.lazy=${false}
  .state.swimlanes=${this.state.swimlanes}
  .state.items=${this.state.items}
  @task-board:change=${this.handleChange}></ui-task-scheduler>
```

```js
// task-board:change detail.data is items, id, lane, kind, ids.
static state = {
  swimlanes: [
    {
      id: 'tk:537',
      label: 'Task rows by status',
      priority: 'high',
      assignee: [
        {
          name: 'Ada',
        },
      ],
    },
  ],
  items: [
    {
      id: 'c1',
      label: 'Name the row class',
      status: 'open',
      task: 'tk:537',
    },
    {
      id: 'c2',
      label: 'Stamp the cells',
      status: 'done',
      task: 'tk:537',
    },
  ],
  moved: '',
};
handleChange(domEvent) {
  this.state.moved = domEvent.detail.data.id;
}
```

## Examples

### Your own statuses

```html
<ui-task-scheduler
  .state.lazy=${false}
  .state.columns=${this.state.columns}
  .state.swimlanes=${this.state.swimlanes}
  .state.items=${this.state.items}></ui-task-scheduler>
```

```js
static state = {
  columns: [
    {
      id: 'triage',
      label: 'Triage',
      statusType: 'todo',
      icon: 'circle',
      color: 'var(--text-muted)',
      showAdd: true,
    },
    {
      id: 'build',
      label: 'Build',
      statusType: 'progress',
      icon: 'circle-dot',
      color: 'var(--focus-ring-color, var(--teal, var(--cyan)))',
    },
    {
      id: 'hold',
      label: 'Hold',
      statusType: 'blocked',
      icon: 'circle-slash',
      color: 'var(--color-danger)',
    },
    {
      id: 'shipped',
      label: 'Shipped',
      statusType: 'done',
      icon: 'circle-check',
      color: 'var(--color-success)',
    },
  ],
  swimlanes: [
    {
      id: 'tk:542',
      label: 'Create through the editor',
    },
  ],
  items: [
    {
      id: 'c1',
      label: 'Open the column editor',
      status: 'triage',
      task: 'tk:542',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `laneField` | string | `'status'` | Item field that names the status column. |
| `swimlaneField` | string | `'task'` | Item field that names the task row. |
| `density` | string | `'compact'` | Written onto data-density. Compact is the default, and the sheet keeps the zero lane gap under it. Any other word is comfortable.<br>Values: `'comfortable'`, `'compact'` |
| `rowTools` | boolean | `true` | Turns every row tool on for a row that does not set its own. A swimlane's own show flag wins. See Cells. |
| `columns` | array | `[{ id: 'open', label: 'Open', statusType: 'todo', icon: 'circle' }, { id: 'doing', label: 'Doing', statusType: 'progress', icon: 'circle-dot' }, { id: 'blocked', label: 'Blocked', statusType: 'blocked', icon: 'circle-slash' }, { id: 'done', label: 'Done', statusType: 'done', icon: 'circle-check' }, { id: 'deferred', label: 'Deferred', statusType: 'deferred', icon: 'circle-pause' }, { id: 'canceled', label: 'Canceled', statusType: 'canceled', icon: 'circle-x' }]` | Status columns. Each is { id, label, statusType, icon, showAdd?, color?, collapsed? }. The defaults are Open (todo, circle), Doing (progress, circle-dot), Blocked (blocked, circle-slash), Done (done, circle-check), Deferred (deferred, circle-pause) and Canceled (canceled, circle-x). None of them sets showAdd. Replacing the array replaces the bands.<br>`id` string — The status id. A card's status matches it.<br>`label?` string — The column title. The band paints it.<br>`statusType?` string — The stage token on the band colour. done counts its cards done. Empty keeps the muted token. Any other word is set on the band.<br>`icon?` string — The band's ui-icon name.<br>`showAdd?` boolean — True keeps Add in this status's cells. The defaults set none.<br>`color?` string — The band colour. Empty keeps the status token.<br>`collapsed?` boolean — True folds the band. A later fold is kept when the columns change. |
| `swimlanes` | array | `null` | The task rows, each { id, label, priority?, assignee?, collapsed? }. id is the reference in the fold button. null derives a row from each distinct task value on the items, with no priority or people.<br>`id` string — The row id. The fold button's reference, and the value a card's task matches.<br>`label?` string — The row title.<br>`priority?` string — The row's priority.<br>`assignee?` array — The row's people, up to three faces.<br>`collapsed?` boolean — True folds the row. |
| `items` | array | `[]` | Cards. status names the column and task names the row, unless laneField or swimlaneField says otherwise.<br>`id?` string — The card id.<br>`label?` string — The card title.<br>`status?` string — The column, unless laneField names another field.<br>`task?` string — The row, unless swimlaneField names another field. Empty sits in the unassigned row. |
| `columnGroups` | array | `null` | One band per column, written from columns: id, label, columns, color, icon, collapsed. color is the column's color, or the status token for its statusType. A fold is kept when the columns change. A page does not set this.<br>`id` string — The status id.<br>`label` string — The column title.<br>`columns` array — The one status id this band covers.<br>`color?` string — The column's colour, or the status token.<br>`icon?` string — The column's icon.<br>`collapsed` boolean — True folds the status in every row. A fold is kept when the columns change. |

## Events

| Name | Data |
| --- | --- |
| `task-board:change` | `items: array, id: string, lane: string, kind: string, ids: array` |
| `task-board:group-collapse` | `id: string, collapsed: boolean` |
| `task-board:card-create` | `id: string, item: object, from: string, to: string, kind: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `addToRow(rowId)` | `object\|null` | The row's plus. Adds a card to the first column, in board order, that sets showAdd, or to the first column when none does. The card lands at that column's addPlacement, end or otherwise start. With createInEditor the form opens and the call returns null. A read-only board, a locked row or a locked column adds nothing.<br>`rowId` string — The task row. |
| `setGroupCollapsed(groupId, collapsed)` | `boolean` | Fold or open one status band, in every row. A cell's fold asks the band, so the status folds together. A cancelable task-board:group-collapse goes first. Returns whether a column changed.<br>`groupId` string — The band. One band per status, and its id is the column id.<br>`collapsed` boolean — True folds that status. False opens it. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--task-board-gap` | `0px` | Lane gap. 0 makes the cells meet on the rows' hairlines. Set on :host and on :host([data-density]), so the board's compact gap does not win. |
| `--task-column-min-inline-size` | `12rem` | Minimum inline size of a status column. |
| `--task-column-status-done` | `var(--color-success)` | Status colour for done. The board's own done token is muted; the scheduler sets success. |
| `--task-column-status-blocked` | `var(--color-danger)` | Status colour for blocked. Defined on the board sheet the scheduler adopts. |
| `--task-column-status-deferred` | `var(--color-warning)` | Status colour for deferred. Defined on the board sheet the scheduler adopts. |
| `--task-column-status-canceled` | `var(--text-muted)` | Status colour for canceled. Defined on the board sheet the scheduler adopts. |

## Bands

Each column is one band: its icon, then its label, in the column's status colour unless the column sets color. Folding the band folds that status in every row. A cell the band has folded keeps a collapse chevron, and that chevron asks the band rather than the cell, because the band's fold overwrites the cell's.

## Cells

The cells are bare. The band names the column and the cards are the only frame, so every lane show flag is off, and a column that sets showAdd keeps a plus in each of its cells. rowTools is true, so each row's toolbar is on unless that swimlane sets its own flags. The row's plus adds a card to the first column, in board order, that sets showAdd, and otherwise to the first column. Open no longer sets showAdd, so the row's plus adds to Open.

## Related

- `ui-task-row`
- `ui-task-board`
- `ui-task-swimlane`
- `ui-task-column`
- `ui-task-card`

</i0-component-readme>
