/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `task-swimlane`,
	tag: `ui-task-swimlane`,
	className: `UITaskSwimlane`,
	dirName: `task-swimlane`,
	version: `1.6.1`,
	description: `One row of a task board. The header is a disclosure arrow, the row name from rowTitle() and the card count, with rowMeta() beside the fold button, then the row's tools. The head wraps. The fold button takes the spare width down to a 10rem floor, and past that the tools take a line of their own. Each lane is a task column marked as a cell of its column, and the row hands it rowQuery and rowTags through rowState. A row that opens brings its lanes in on the collapse clock.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-task-swimlane
  .state.id=\${'hull'}
  .state.label=\${'Hull'}
  .state.count=\${2}
  .state.lanes=\${this.state.lanes}></ui-task-swimlane>`,
			js: `// The board holds this row and paints each lane as a task column.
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
};`,
		},
		{
			title: `Collapse`,
			html: `<button type="button" @click=\${this.handleCollapse}>Collapse</button>
<ui-task-swimlane
  .state.id=\${'hull'}
  .state.label=\${'Hull'}
  .state.count=\${1}
  .state.collapsed=\${this.state.collapsed}
  .state.lanes=\${this.state.lanes}
  @task-swimlane:toggle=\${this.handleToggle}></ui-task-swimlane>`,
			js: `// task-swimlane:toggle detail.data is id.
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
}`,
		},
	],
	attributes: [
		{
			name: `data-swimlane`,
			type: `string`,
			default: `''`,
			description: `Swimlane id. Empty string is the unassigned row.`,
		},
		{
			name: `data-collapsed`,
			type: `boolean`,
			default: `false`,
			description: `Present when the row's lanes are hidden.`,
		},
		{
			name: `id`,
			type: `string`,
			default: `''`,
			sample: `tk:537`,
			description: `Row id. The toggle event carries it. Empty is the unassigned row.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			sample: `Task rows by status`,
			description: `Name on the header.`,
		},
		{
			name: `count`,
			type: `number`,
			default: `0`,
			sample: 3,
			description: `Card count on the header. The board sets it.`,
		},
		{
			name: `wipLimit`,
			type: `number`,
			default: `-1`,
			description: `Cap beside the count. At least 0 paints count/limit. Below 0 paints the count alone. The board sets it.`,
		},
		{
			name: `wipState`,
			type: `string`,
			default: `''`,
			values: [
				``,
				`full`,
				`over`,
			],
			description: `The cap mark. Empty hides the word. full is a warning and over is danger. The board writes it. Any other word hides the word, the same as empty.`,
		},
		{
			name: `wipWord`,
			type: `string`,
			default: `''`,
			description: `The word beside a full or over cap. The board writes it.`,
		},
		{
			name: `collapsed`,
			type: `boolean`,
			default: `false`,
			description: `Hides the lanes, and turns the header's ui-disclosure-arrow to point at the row name. The header emits task-swimlane:toggle and does not write this key.`,
		},
		{
			name: `lanes`,
			type: `array`,
			default: `[]`,
			description: `Lane state for each task column in the row. Each lane renders with swimlaneCell true, the unassigned row's included, so a cell never shows the lane delete strip.`,
			sample: [
				{
					id: `open`,
					label: `Open`,
					items: [
						{
							id: `sch-open`,
							label: `Name the row class`,
							priority: `high`,
						},
					],
				},
				{
					id: `doing`,
					label: `Doing`,
					items: [
						{
							id: `sch-doing`,
							label: `Paint the meta`,
						},
					],
				},
				{
					id: `blocked`,
					label: `Blocked`,
					items: [
						{
							id: `sch-blocked`,
							label: `Wait on the band fold`,
							priority: `urgent`,
						},
					],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The lane id. The list key, and the value a card's lane field matches.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The lane title. Empty keeps the id.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `The cards in the lane.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					optional: true,
					description: `True folds the lane.`,
				},
				{
					name: `locked`,
					type: `boolean`,
					optional: true,
					description: `True blocks moves in and out of the lane.`,
				},
				{
					name: `readOnly`,
					type: `boolean`,
					optional: true,
					description: `True when the board takes no edit.`,
				},
				{
					name: `reorderable`,
					type: `boolean`,
					optional: true,
					description: `True when the lane can be dragged.`,
				},
				{
					name: `pinned`,
					type: `boolean`,
					optional: true,
					description: `True keeps the lane in view while the others scroll.`,
				},
				{
					name: `cardsHidden`,
					type: `boolean`,
					optional: true,
					description: `True hides the cards and keeps the head.`,
				},
				{
					name: `toolsStretch`,
					type: `boolean`,
					optional: true,
					description: `True stretches the tool strip.`,
				},
				{
					name: `toolsAlign`,
					type: `string`,
					optional: true,
					description: `Where the tool strip sits. Empty keeps end.`,
				},
				{
					name: `statusType`,
					type: `string`,
					optional: true,
					description: `The lane's status. A done lane counts its cards done.`,
				},
				{
					name: `minInlineSize`,
					type: `string`,
					optional: true,
					description: `The lane's minimum inline size. Empty keeps the board's.`,
				},
				{
					name: `cardComponent`,
					type: `function`,
					optional: true,
					description: `The card class. Empty keeps the board's, then ui-task-card.`,
				},
				{
					name: `toolActions`,
					type: `array`,
					optional: true,
					description: `The lane's icon tools. Empty keeps the board's columnActions.`,
				},
				{
					name: `cardToolActions`,
					type: `array`,
					optional: true,
					description: `The card tools. Empty keeps the board's cardActions.`,
				},
				{
					name: `extraComponent`,
					type: `function`,
					optional: true,
					description: `The class mounted under the title.`,
				},
				{
					name: `cardExtraComponent`,
					type: `function`,
					optional: true,
					description: `The class mounted in each card.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The lane's own words.`,
				},
				{
					name: `priority`,
					type: `string`,
					optional: true,
					description: `The lane's priority.`,
				},
				{
					name: `createdAt`,
					type: `string`,
					optional: true,
					description: `When the lane was made.`,
				},
				{
					name: `addPlacement`,
					type: `string`,
					optional: true,
					description: `start puts Add above the cards. end keeps it at the foot.`,
				},
				{
					name: `tags`,
					type: `array`,
					optional: true,
					description: `The lane's tags.`,
				},
				{
					name: `assignee`,
					type: `array`,
					optional: true,
					description: `The lane's people, already read through assigneeItems.`,
				},
				{
					name: `notes`,
					type: `array`,
					optional: true,
					description: `The lane's notes and progress reports.`,
				},
				{
					name: `boardNotes`,
					type: `boolean`,
					optional: true,
					description: `False hides notes on every lane.`,
				},
				{
					name: `trackProgress`,
					type: `boolean`,
					optional: true,
					description: `True shows the lane's progress.`,
				},
				{
					name: `boardFields`,
					type: `array`,
					optional: true,
					description: `The board's field map. A card's own fields win.`,
				},
				{
					name: `strings`,
					type: `object`,
					optional: true,
					description: `The copy of the host words handed to the lane.`,
				},
				{
					name: `textDir`,
					type: `string`,
					optional: true,
					description: `The board's text direction, rtl or empty.`,
					values: [`rtl`],
				},
				{
					name: `query`,
					type: `string`,
					optional: true,
					description: `The board's card search.`,
				},
				{
					name: `cardQuery`,
					type: `string`,
					optional: true,
					description: `The lane's own search. A grid cell gets it from its row.`,
				},
				{
					name: `filterValues`,
					type: `array`,
					optional: true,
					description: `The lane's tag picks.`,
				},
				{
					name: `sources`,
					type: `array`,
					optional: true,
					description: `The lane's own sources. Null keeps none.`,
				},
				{
					name: `itemLabels`,
					type: `object`,
					optional: true,
					description: `Every card's title by id.`,
				},
				{
					name: `progress`,
					type: `object`,
					optional: true,
					description: `The lane rollup: percent, done, total and completed. Null while progress is off.`,
				},
				{
					name: `wipLimit`,
					type: `number`,
					optional: true,
					description: `The cap. Left out when the lane has none.`,
				},
				{
					name: `archivable`,
					type: `boolean`,
					optional: true,
					description: `True offers Archive.`,
				},
				{
					name: `archivedItems`,
					type: `array`,
					optional: true,
					description: `The lane's archived cards.`,
				},
				{
					name: `showArchive`,
					type: `boolean`,
					optional: true,
					description: `False hides the archive tool. A grid cell sets it false.`,
				},
				{
					name: `swimlaneId`,
					type: `string`,
					optional: true,
					description: `The row id, on a grid cell.`,
				},
				{
					name: `showCreated`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showNotes`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showAdd`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showSort`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showFilter`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showSearch`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showEdit`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showPin`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showLock`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showArchive`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showCollapse`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showCardsToggle`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showDelete`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showTitle`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
				{
					name: `showFrame`,
					type: `boolean`,
					optional: true,
					description: `False hides that part of the lane. Only false leaves it out.`,
				},
			],
		},
		{
			name: `tracks`,
			type: `number`,
			default: `0`,
			description: `Above 0, the lanes are a grid of this many tracks. 0 keeps a flex row. The board sets it when a column-group header is showing.`,
		},
		{
			name: `showSearch`,
			type: `boolean`,
			default: `false`,
			description: `The row's search. Off unless the board's rowTools is on or the row sets it. A viewer's row keeps it.`,
		},
		{
			name: `showAdd`,
			type: `boolean`,
			default: `false`,
			description: `The row's plus. The board adds a card in the row's add lane. A locked or read-only row leaves it out.`,
		},
		{
			name: `showSort`,
			type: `boolean`,
			default: `false`,
			description: `The row's sort menu. A pick emits task-swimlane:sort. A locked or read-only row leaves it out.`,
		},
		{
			name: `showFilter`,
			type: `boolean`,
			default: `false`,
			description: `The row's tag filter. A viewer's row and a locked row keep it. A row with no tags has nothing to pick.`,
		},
		{
			name: `notes`,
			type: `array`,
			default: `[]`,
			description: `The row's notes and progress reports. The board keeps the same list on the swimlane descriptor. A press emits task-swimlane:notes. The row does not write a note. See Notes.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The entry id. Empty keeps a place key.`,
				},
				{
					name: `kind`,
					type: `string`,
					optional: true,
					description: `note or progress. ev progress reads the same way.`,
				},
				{
					name: `ev`,
					type: `string`,
					optional: true,
					description: `Engram's kind. progress marks a progress report.`,
				},
				{
					name: `author`,
					type: `string`,
					optional: true,
					description: `Who wrote it. by reads the same way.`,
				},
				{
					name: `by`,
					type: `string`,
					optional: true,
					description: `Engram's author.`,
				},
				{
					name: `time`,
					type: `string|number`,
					optional: true,
					description: `When it was written. createdAt and at read the same way.`,
				},
				{
					name: `createdAt`,
					type: `string|number`,
					optional: true,
					description: `Engram's time.`,
				},
				{
					name: `at`,
					type: `string|number`,
					optional: true,
					description: `Engram's time when createdAt is empty.`,
				},
				{
					name: `text`,
					type: `string`,
					optional: true,
					description: `The words. note and body read the same way.`,
				},
				{
					name: `note`,
					type: `string`,
					optional: true,
					description: `Engram's text.`,
				},
				{
					name: `body`,
					type: `string`,
					optional: true,
					description: `Engram's text when note is empty.`,
				},
				{
					name: `title`,
					type: `string`,
					optional: true,
					description: `A progress report's title.`,
				},
				{
					name: `commits`,
					type: `array`,
					optional: true,
					description: `The commits a progress report covers. A commit is a string, or an object with id, hash or sha.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `Replaces the kind's badge.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `Colours the marker and the badge.`,
				},
				{
					name: `titleComponent`,
					type: `function`,
					optional: true,
					description: `Draws this entry's title. It wins over the feed's.`,
				},
				{
					name: `textComponent`,
					type: `function`,
					optional: true,
					description: `Draws this entry's text. It wins over the feed's.`,
				},
				{
					name: `authorComponent`,
					type: `function`,
					optional: true,
					description: `Draws this entry's writer.`,
				},
			],
		},
		{
			name: `showNotes`,
			type: `boolean`,
			default: `false`,
			description: `The notes tool, before edit. Off unless the board's rowTools is on or the row sets it. The board's showNotes false turns it off. A locked or read-only row keeps it only while the row holds notes.`,
		},
		{
			name: `showEdit`,
			type: `boolean`,
			default: `false`,
			description: `Edit in the tool strip. A press emits task-swimlane:edit-request. A derived row and the unassigned row leave it off.`,
		},
		{
			name: `showLock`,
			type: `boolean`,
			default: `false`,
			description: `Lock in the tool strip. A press emits task-swimlane:lock with the asked next locked value.`,
		},
		{
			name: `showDelete`,
			type: `boolean`,
			default: `false`,
			description: `Delete in the tool strip. A press emits task-swimlane:remove. A locked row disables it.`,
		},
		{
			name: `readOnly`,
			type: `boolean`,
			default: `false`,
			description: `A viewer's row. Search, the tag filter and the app's tools stay. Add, sort, edit, lock and delete leave.`,
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `The board writes it. A locked row takes no add, sort or edit, and delete is disabled. Unlock stays. The row does not write it.`,
		},
		{
			name: `textDir`,
			type: `string`,
			default: `''`,
			values: [``, `rtl`],
			description: `The board's text direction. Empty inherits the page. rtl turns the row's label, its WIP word, and the sort, filter and search menus right to left, and the head's controls keep their left-to-right order. Any other word inherits, the same as empty. The board writes it from its rtl.`,
		},
		{
			name: `toolActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools, between edit and lock. A press emits task-swimlane:action { id, action }.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The tool id. A press reports it as action. It must not be a built-in id.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The ui-icon name.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `The hover words.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The tool tone.`,
				},
				{
					name: `hoverTone`,
					type: `string`,
					optional: true,
					description: `The tone while the pointer is over it.`,
				},
				{
					name: `pressed`,
					type: `boolean`,
					optional: true,
					description: `True fills the tool.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `True blocks a press.`,
				},
				{
					name: `hidden`,
					type: `boolean`,
					optional: true,
					description: `True leaves the tool out of the strip.`,
				},
				{
					name: `size`,
					type: `string`,
					optional: true,
					description: `The control size. Empty keeps the strip's.`,
				},
			],
		},
		{
			name: `extraComponent`,
			type: `function`,
			default: `null`,
			description: `The app's element class, mounted under the head with { id }. Bind a WebComponent class directly. The template takes it as a value and does not call it. A plain function in that spot is still a computed. An assignment from JS still works.`,
		},
		{
			name: `rowQuery`,
			type: `string`,
			default: `''`,
			description: `The row's search. The row writes it and emits task-swimlane:search. The cells take it through rowState. The board keeps it across a rebuild.`,
		},
		{
			name: `rowTags`,
			type: `Array<string>`,
			default: `[]`,
			description: `The row's tag picks. The row writes them and emits task-swimlane:filter. The cells take them through rowState.`,
		},
		{
			name: `filterItems`,
			type: `array`,
			default: `[]`,
			description: `The tags the row's cards carry, the tag filter's rows. syncFilterItems writes them from the lanes. A page does not bind them.`,
			derived: true,
		},
		{
			name: `toolItems`,
			type: `array`,
			default: `[]`,
			description: `Edit, the app's tools, lock and delete. syncToolItems writes them. A page does not bind them.`,
			derived: true,
		},
		{
			name: `extraRows`,
			type: `array`,
			default: `[]`,
			description: `The app's content as one row. syncExtraRows writes it from extraComponent. A page does not bind it.`,
			derived: true,
		},
		{
			name: `strings`,
			type: `object`,
			default: `{}`,
			description: `Host words over SWIMLANE_WORDS. The board hands its rows the same copy as its lanes. See Words.`,
			fields: [
				{
					name: `sortTitleAsc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Title, A to Z.`,
				},
				{
					name: `sortTitleDesc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Title, Z to A.`,
				},
				{
					name: `sortPriorityAsc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority, low to high.`,
				},
				{
					name: `sortPriorityDesc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority, high to low.`,
				},
				{
					name: `sortDueAsc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due date, earliest.`,
				},
				{
					name: `sortDueDesc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due date, latest.`,
				},
				{
					name: `sortAssigneeAsc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Assignee, A to Z.`,
				},
				{
					name: `sortAssigneeDesc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Assignee, Z to A.`,
				},
				{
					name: `sortCreatedAsc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created, oldest.`,
				},
				{
					name: `sortCreatedDesc`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created, newest.`,
				},
				{
					name: `rowFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is row.`,
				},
				{
					name: `rowTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} row tools.`,
				},
				{
					name: `addTask`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add task.`,
				},
				{
					name: `sortRow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Sort.`,
				},
				{
					name: `filterCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Filter cards.`,
				},
				{
					name: `selectAllTags`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Select all.`,
				},
				{
					name: `clearAllTags`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear all.`,
				},
				{
					name: `searchRow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Search {0}.`,
				},
				{
					name: `editRow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit {0}.`,
				},
				{
					name: `lockRow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock {0}.`,
				},
				{
					name: `deleteRow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}.`,
				},
				{
					name: `notesRowCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {1}.`,
				},
			],
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The words the row paints. The getter reads SWIMLANE_WORDS with strings over it, and writes nothing. A page sets strings.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--task-board-gap`,
			default: `var(--space-8, 2rem)`,
			description: `Gap between the lanes. ui-task-board sets it on its host, so this default shows only on a swimlane outside a board.`,
		},
		{
			name: `--task-board-cols`,
			default: `1`,
			description: `Column count when tracks is above 0. The board writes it.`,
		},
		{
			name: `--task-column-min-inline-size`,
			default: `0`,
			description: `Minimum inline size of each lane in the row. Inherited from ui-task-board.`,
		},
		{
			name: `--task-column-max-inline-size`,
			default: `none`,
			description: `Maximum inline size of each lane in the row. Inherited from ui-task-board.`,
		},
		{
			name: `--task-board-motion`,
			default: `var(--duration-fast, 0.18s)`,
			description: `Transform duration on the lanes. Inherited from ui-task-board.`,
		},
	],
	events: [
		{
			name: `task-swimlane:toggle`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-swimlane:search`,
			data: {
				id: `string`,
				query: `string`,
			},
		},
		{
			name: `task-swimlane:filter`,
			data: {
				id: `string`,
				values: `array`,
			},
		},
		{
			name: `task-swimlane:add`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-swimlane:sort`,
			data: {
				id: `string`,
				field: `string`,
				direction: `string`,
			},
		},
		{
			name: `task-swimlane:edit-request`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-swimlane:lock`,
			data: {
				id: `string`,
				locked: `boolean`,
			},
		},
		{
			name: `task-swimlane:remove`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-swimlane:action`,
			data: {
				id: `string`,
				action: `string`,
			},
		},
		{
			name: `task-swimlane:notes`,
			data: {
				id: `string`,
			},
		},
	],
	methods: [
		{
			name: `columns`,
			returns: `Array<Element>`,
			description: `The lanes this row draws, in painted order. A board reads them here, so it never walks the cards under the row.`,
		},
	],
	sections: [
		{
			title: `Header`,
			body: `The head wraps (data-wrap). The fold button takes the head's spare width down to a 10rem floor, and anything beside it keeps its own width. Past that floor the tools take a line of their own, so the name stays readable. The fold button holds a ui-disclosure-arrow, rowTitle() and the count badge. rowTitle() paints the row name. rowMeta() sits beside the button and returns nothing on this row, so a subclass can paint priority, people or progress there. The tools follow, at the end of the head. hideCount() is false, so the count badge shows. The button emits task-swimlane:toggle and does not write collapsed. On paper the tools and the arrow stay on the screen.`,
		},
		{
			title: `Fold`,
			body: `The header button leads with a ui-disclosure-arrow that turns as the row folds and opens. An opened row's lanes fade in and settle from a little above on the collapse clock (--collapse-duration, --collapse-ease, --collapse-fade-shift). Inside ui-task-board the rows below slide to their new places on the board's lane-fold FLIP, so nothing under a folding row jumps.`,
		},
		{
			title: `Toolbar`,
			body: `The tools sit at the end of the head: plus, sort, tag filter, search, then the notes tool, then a strip of edit, the app's toolActions, lock and delete. Each show flag is off unless the board turns rowTools on or the row's own boolean is set. A folded row leaves the card tools out. Add and sort leave on a locked or read-only row. Search stays for a viewer. The tag filter stays for a viewer and a locked row, and leaves when the row's cards carry no tags. The filter's rows are cardTagChoices of every card in the row, listed A to Z, and a pick whose tag is gone leaves through keptTagPicks. Its Select all row picks every tag the filter's search shows, and the clear-all button on that row clears every pick. The sort menu is cardSortItems of the row's words. SWIMLANE_WORDS holds the tool words and spreads SORT_WORDS, so one key renames a sort row on the lanes and on the rows. strings replaces any of them. The row's own keys are rowFallback, rowTools, addTask, sortRow, filterCards, selectAllTags, clearAllTags, searchRow, editRow, lockRow, deleteRow, notesRow and notesRowCount. {0} is the row's name, and the notes words take the count as {1}. See Notes and Words.`,
		},
		{
			title: `Notes`,
			body: `The notes tool sits before edit, with the row's count on its corner, and reads Notes, then Notes · and the count while the row holds notes. notesRow and notesRowCount take the row's name as {0} and the count as {1}, for a host that wants either. A press emits task-swimlane:notes { id }. The row does not open a sheet. The board does, or with notesSurface event hands the request on in task-board:notes, with this row as its component. showNotes is off unless rowTools is on or the row sets it. The board's showNotes false turns it off even when the row set it. A derived row and the unassigned row leave it off. A locked row and a read-only row offer the tool only while the row holds notes.`,
		},
		{
			title: `Words`,
			body: `strings renames any key of SWIMLANE_WORDS. A key it leaves out keeps its default. {0} is the row's name, and {1} is the count. The sort keys are SORT_WORDS, the same words a lane uses.

| key | default |
| --- | --- |
| \`notesRow\` | Notes |
| \`notesRowCount\` | Notes · {1} |`,
		},
		{
			title: `Cells`,
			body: `Every lane in a row is a ui-task-column with swimlaneCell set through the list's rowState. cellFlags() also hands each cell the row's rowQuery and rowTags, so a cell shows a card only when the row's search and the row's tag picks keep it. A change of either re-merges rowState. The flags never reach the board's data. A cell carries data-swimlane with the row id (empty for the unassigned row), has no delete strip, and folds in height instead of narrowing to a rail, because its column's track is shared with every other row. columns() is this row's drawn lanes, in painted order.`,
		},
	],
	related: [
		`ui-task-board`,
		`ui-task-column`,
		`ui-disclosure-arrow`,
		`ui-overlay-badge`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `15a2d2b60827bf823caee268d9aefbafd0f69d33ce96de32921a8e6df052177d`,
			'index.css': `60eb5d8426e915251042c28666fd2794cbefaa76ede84417617e77c7880e9e24`,
			'index.js': `85f88bb1e0c72bed89d8cc72e3e2643590fbe1928a570af02e82cc72db83ab06`,
			'manifest.js': `514a57cece8aae5597153915546b5b209ad4714d0a0d91703a739bc8aaaafe82`,
		},
	},
};
export default manifest;
