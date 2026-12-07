/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `task-board`,
	tag: `ui-task-board`,
	className: `UITaskBoard`,
	dirName: `task-board`,
	version: `2.16.2`,
	description: `A board of lanes and cards. The bar paints, in order, the title with its line and icon, the people, and the lock. Under the bar, a toolbar leads with the column tools toggle, then the archive, the progress and the Fields menu, the toolbar slot, undo, redo, print and the exports, the app's tools as an sm tool strip, then the notes badge and, on a board with no bar, the full screen tool, as the last group. A drawer under the toolbar holds Add column, the card search, fold and unfold every lane, the column filter and clear filters. The toggle carries the active-filter count while the drawer is shut. Then the lanes or the swimlane rows. The parent supplies the columns and the items. A landed move emits task-board:change, and a refused move emits task-board:refused.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-task-board
  .state.lazy=\${false}
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.cards}
  @task-board:select=\${this.handleSelect}></ui-task-board>`,
			js: `// task-board:select detail.data is id, item, lane, ids, items, additive, range.
static state = {
  picked: '',
  columns: [
    {
      id: 'todo',
      label: 'To do',
    },
    {
      id: 'doing',
      label: 'Doing',
    },
  ],
  cards: [
    {
      id: 'c1',
      label: 'Quote the swap',
      lane: 'todo',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.id;
}`,
		},
		{
			title: `Board panel`,
			html: `<ui-task-board
  .state.lazy=\${false}
  .state.heading=\${'Website relaunch'}
  .state.description=\${this.state.summary}
  .state.assignee=\${this.state.people}
  .state.lockable=\${true}
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.cards}
  @task-board:lock=\${this.handleLock}></ui-task-board>`,
			js: `// task-board:lock detail.data is { locked }. It is cancelable.
// The board writes locked when nobody refused it.
static state = {
  summary: 'Design, build and launch the new site.',
  note: '',
  people: [
    {
      name: 'Ada',
    },
    {
      name: 'Ben',
    },
  ],
  columns: [
    {
      id: 'todo',
      label: 'To do',
    },
    {
      id: 'doing',
      label: 'Doing',
    },
  ],
  cards: [
    {
      id: 'c1',
      label: 'Write the copy',
      lane: 'todo',
    },
  ],
};
handleLock(domEvent) {
  this.state.note = domEvent.detail.data.locked ? 'Locked.' : 'Unlocked.';
}`,
		},
		{
			title: `Read only`,
			html: `<ui-task-board
  .state.lazy=\${false}
  .state.readOnly=\${true}
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.cards}></ui-task-board>`,
			js: `static state = {
  columns: [
    {
      id: 'todo',
      label: 'To do',
    },
  ],
  cards: [
    {
      id: 'c1',
      label: 'Quote the swap',
      lane: 'todo',
    },
  ],
};`,
		},
		{
			title: `Progress`,
			html: `<ui-task-board
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.items}
  .state.trackProgress=\${true}
  .state.fieldsMenu=\${true}
  @task-board:complete=\${this.handleComplete}></ui-task-board>`,
			js: `// task-board:complete detail.data is { completed }. A column whose
// statusType is done counts its cards done.
static state = {
  columns: [
    { id: 'doing', label: 'Doing' },
    { id: 'done', label: 'Done', statusType: 'done' },
  ],
  items: [
    { id: 'gauges', lane: 'doing', label: 'Calibrate the gauges', progress: 80 },
    { id: 'pumps', lane: 'done', label: 'Swap the pumps', progress: 100 },
  ],
  complete: false,
};
handleComplete(domEvent) {
  this.state.complete = domEvent.detail.data.completed;
}`,
		},
		{
			title: `People search`,
			html: `<ui-task-board
  .state.lazy=\${false}
  .state.peopleSearch=\${this.peopleSearch}
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.cards}></ui-task-board>`,
			js: `// A function in a binding is read as a computed value, so a method hands the lookup over.
// The lookup returns people, or a promise of them, each { id?, name, src?, description? }.
// A newer query aborts signal.
static state = {
  columns: [
    {
      id: 'todo',
      label: 'To do',
    },
  ],
  cards: [
    {
      id: 'c1',
      label: 'Quote the swap',
      lane: 'todo',
    },
  ],
};
peopleSearch() {
  return this.findPeople;
}
async findPeople(query, options) {
  const response = await fetch(\`/api/people?q=\${encodeURIComponent(query)}\`, {
    signal: options.signal,
  });
  return response.json();
}`,
		},
		{
			title: `App tools and content`,
			html: `<ui-task-board
  .state.lazy=\${false}
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.cards}
  .state.toolbarActions=\${this.state.tools}
  .state.columnActions=\${this.state.laneTools}
  .state.cardActions=\${this.state.cardTools}
  .state.columnExtraComponent=\${LaneOwner}
  .state.cardExtraComponent=\${CardLink}
  @task-board:toolbar-action=\${this.handleTool}
  @task-board:column-action=\${this.handleLaneTool}
  @task-board:card-action=\${this.handleCardTool}>
  <ui-button slot="toolbar"
    .state.text=\${'Sync'}
    .state.size=\${'sm'}
    @button:click=\${this.handleSync}></ui-button>
</ui-task-board>`,
			js: `// app owns LaneOwner, CardLink
// task-board:toolbar-action detail.data is action.
// task-board:column-action detail.data is action, id, swimlaneId, column.
// task-board:card-action detail.data is action, id, item, lane.
static state = {
  tools: [
    {
      id: 'share',
      icon: 'share-2',
      tooltip: 'Share the board',
    },
  ],
  laneTools: [
    {
      id: 'watch',
      icon: 'bell',
      tooltip: 'Watch this lane',
    },
  ],
  cardTools: [
    {
      id: 'link',
      icon: 'link',
      tooltip: 'Copy a link',
    },
  ],
  columns: [
    {
      id: 'todo',
      label: 'To do',
    },
  ],
  cards: [
    {
      id: 'pump',
      label: 'Wire the pump',
      lane: 'todo',
    },
  ],
  note: '',
};
handleTool(domEvent) {
  this.state.note = domEvent.detail.data.action;
}
handleLaneTool(domEvent) {
  this.state.note = domEvent.detail.data.action;
}
handleCardTool(domEvent) {
  this.state.note = domEvent.detail.data.action;
}
handleSync() {
  this.state.note = 'sync';
}`,
		},
	],
	attributes: [
		{
			name: `columns`,
			type: `array`,
			default: `[]`,
			description: `Lanes { id, label, collapsed?, cardsHidden?, pinned?, locked?, wipLimit?, addPlacement?, statusType?, description?, priority?, tags?, assignee?, sources?, toolActions?, cardToolActions?, extraComponent?, cardExtraComponent? }. addPlacement start puts Add above the cards; end keeps it at the foot. A column's toolActions, cardToolActions, extraComponent and cardExtraComponent win over the board's columnActions, cardActions, columnExtraComponent and cardExtraComponent, as its cardComponent does. A swimlane cell gets them too. See App tools.`,
			sample: [
				{
					id: `todo`,
					label: `Todo`,
				},
				{
					id: `doing`,
					label: `Doing`,
				},
				{
					id: `done`,
					label: `Done`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The lane id. Empty keeps the column's place.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The lane title.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					optional: true,
					description: `True folds the lane.`,
				},
				{
					name: `cardsHidden`,
					type: `boolean`,
					optional: true,
					description: `True hides the cards and keeps the head.`,
				},
				{
					name: `pinned`,
					type: `boolean`,
					optional: true,
					description: `True keeps the lane in view.`,
				},
				{
					name: `locked`,
					type: `boolean`,
					optional: true,
					description: `True blocks moves.`,
				},
				{
					name: `wipLimit`,
					type: `number`,
					optional: true,
					description: `The lane's own cap. The board's wipLimits wins when this is empty.`,
				},
				{
					name: `addPlacement`,
					type: `string`,
					optional: true,
					description: `start puts Add above the cards. end keeps it at the foot.`,
				},
				{
					name: `statusType`,
					type: `string`,
					optional: true,
					description: `todo, progress, blocked, done, deferred or canceled.`,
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
					name: `badge`,
					type: `string`,
					optional: true,
					description: `The badge on the lane's head. Empty shows the card count.`,
				},
				{
					name: `badgeTooltip`,
					type: `string`,
					optional: true,
					description: `Words on hover for the badge.`,
				},
				{
					name: `badgePlacement`,
					type: `string`,
					optional: true,
					description: `above or below the title. It wins over the board's badgePlacement for this lane and the cards in it.`,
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
					description: `The lane's people.`,
				},
				{
					name: `sources`,
					type: `array`,
					optional: true,
					description: `The lane's own sources.`,
				},
				{
					name: `toolActions`,
					type: `array`,
					optional: true,
					description: `Icon tools for this lane. They win over columnActions.`,
				},
				{
					name: `cardToolActions`,
					type: `array`,
					optional: true,
					description: `Icon tools for this lane's cards. They win over cardActions.`,
				},
				{
					name: `extraComponent`,
					type: `function`,
					optional: true,
					description: `The class mounted under this lane's title.`,
				},
				{
					name: `cardExtraComponent`,
					type: `function`,
					optional: true,
					description: `The class mounted in this lane's cards.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name. A scheduler band paints it.`,
				},
				{
					name: `showAdd`,
					type: `boolean`,
					optional: true,
					description: `True keeps Add in this lane's cells.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The band colour. Empty keeps the status token.`,
				},
			],
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Cards. lane names the column. id is the identity unless dataKey says otherwise.`,
			sample: [
				{
					id: `seal`,
					lane: `todo`,
					label: `Audit the north loop seals`,
				},
				{
					id: `pump`,
					lane: `doing`,
					label: `Wire the circulation pump`,
				},
				{
					id: `closeout`,
					lane: `done`,
					label: `Close the west loop`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The card id, unless dataKey names another field.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The card title.`,
				},
				{
					name: `lane`,
					type: `string`,
					optional: true,
					description: `The column, unless laneField names another field.`,
				},
			],
		},
		{
			name: `lazy`,
			type: `boolean`,
			default: `true`,
			description: `true holds the lanes until the board is on screen. false builds them on connect.`,
		},
		{
			name: `loaded`,
			type: `boolean`,
			default: `false`,
			description: `Set once the lanes have been built. A later connect does not hold again.`,
			derived: true,
		},
		{
			name: `editorMounted`,
			type: `boolean`,
			default: `false`,
			description: `Written when the edit dialog is first built. A page does not bind it.`,
			derived: true,
		},
		{
			name: `lanes`,
			type: `array`,
			default: `[]`,
			description: `Written from columns and items. The move gate counts these. A page does not bind it.`,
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
			name: `laneField`,
			type: `string`,
			default: `'lane'`,
			description: `The item field that names its column.`,
		},
		{
			name: `swimlaneField`,
			type: `string`,
			default: `''`,
			description: `A second item field. Empty is one row of columns. Set, the board paints a grid.`,
		},
		{
			name: `swimlanes`,
			type: `array`,
			default: `null`,
			description: `The row descriptors. null derives the rows from the items.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row id. The fold button's reference, and the value a card's swimlane field matches.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row title. Empty keeps the id.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					optional: true,
					description: `True folds the row.`,
				},
				{
					name: `order`,
					type: `number`,
					optional: true,
					description: `Sorts declared rows. A row with none keeps its place.`,
				},
				{
					name: `priority`,
					type: `string`,
					optional: true,
					description: `The row's priority. A task row paints it.`,
				},
				{
					name: `assignee`,
					type: `array`,
					optional: true,
					description: `The row's people. A task row paints up to three faces.`,
				},
			],
		},
		{
			name: `boardLanes`,
			type: `array`,
			default: `[]`,
			description: `The painted lanes. Empty while a grid is showing. A page does not bind it.`,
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
			name: `grid`,
			type: `array`,
			default: `[]`,
			description: `The painted rows. A page does not bind it.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The row id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row title.`,
				},
				{
					name: `count`,
					type: `number`,
					description: `How many cards the row holds.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					description: `True folds the row.`,
				},
				{
					name: `lanes`,
					type: `array`,
					optional: true,
					description: `The row's cells, one per column.`,
				},
				{
					name: `tracks`,
					type: `number`,
					optional: true,
					description: `How many lanes the row spans, while bands are showing.`,
				},
			],
		},
		{
			name: `columnGroups`,
			type: `array`,
			default: `null`,
			description: `Groups of lanes that sit together like tabs, { id?, label, columns, color?, icon?, wipLimit?, collapsed? }. The board keeps a group's lanes side by side: a lane that sits apart moves up beside the group's first lane, a lane reorder stays inside its group, and a lane past the group's edge leaves it. A lane in no group passes a group whole. A header paints over a group's lanes only. icon is a ui-icon name painted before the label. wipLimit counts the open cards in those lanes. The fold folds each lane as its own fold button does, and a folded group's header is a tab as wide as its rails, its label cut off to fit. collapsed folds the lanes when the groups are set; after that the board writes it back as the lanes fold and open. The lane form's Group row and setColumnGroup(laneId, groupId) move a lane in or out. null paints no header. See Group moves.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The group id. Empty keeps the label.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The header words.`,
				},
				{
					name: `columns`,
					type: `array`,
					optional: true,
					description: `The lane ids in the group.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The header colour.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name painted before the label.`,
				},
				{
					name: `wipLimit`,
					type: `number`,
					optional: true,
					description: `The cap across the group's open cards.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					optional: true,
					description: `True folds the group's lanes when the groups are set. The board writes it back as they fold.`,
				},
			],
		},
		{
			name: `columnBands`,
			type: `array`,
			default: `[]`,
			description: `Written from columnGroups. A page does not bind it.`,
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `The band key: the group id and its first lane.`,
				},
				{
					name: `id`,
					type: `string`,
					description: `The group id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The group label.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The group colour.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The ui-icon name before the label.`,
				},
				{
					name: `wipLimit`,
					type: `number`,
					optional: true,
					description: `The cap across the group's lanes.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					optional: true,
					description: `True while every lane in the band is folded.`,
				},
				{
					name: `start`,
					type: `number`,
					description: `The first grid column, one-based.`,
				},
				{
					name: `span`,
					type: `number`,
					description: `How many lanes the band covers.`,
				},
				{
					name: `columnIds`,
					type: `array`,
					optional: true,
					description: `The lane ids in the band.`,
				},
				{
					name: `count`,
					type: `number`,
					optional: true,
					description: `The open cards in the band.`,
				},
				{
					name: `limit`,
					type: `number`,
					optional: true,
					description: `The cap, or -1 when there is none.`,
				},
				{
					name: `wipState`,
					type: `string`,
					optional: true,
					description: `over, full, or empty.`,
				},
				{
					name: `wipLabel`,
					type: `string`,
					optional: true,
					description: `The count badge, such as 2/3.`,
				},
				{
					name: `wipWord`,
					type: `string`,
					optional: true,
					description: `The word beside a full or over cap.`,
				},
				{
					name: `wipTone`,
					type: `string`,
					optional: true,
					description: `The badge tone: danger when over, warning when full.`,
				},
				{
					name: `foldTip`,
					type: `string`,
					optional: true,
					description: `The fold button's tooltip.`,
				},
				{
					name: `labelTip`,
					type: `string`,
					optional: true,
					description: `The label tooltip while the band is folded.`,
				},
				{
					name: `foldIcon`,
					type: `string`,
					optional: true,
					description: `The fold button's icon.`,
				},
				{
					name: `movable`,
					type: `boolean`,
					optional: true,
					description: `True when the band can be dragged.`,
				},
				{
					name: `gripTip`,
					type: `string`,
					optional: true,
					description: `The grip's tooltip.`,
				},
				{
					name: `stripDir`,
					type: `string`,
					optional: true,
					description: `The head's direction.`,
				},
				{
					name: `wordsDir`,
					type: `string`,
					optional: true,
					description: `The words' direction.`,
				},
				{
					name: `lifted`,
					type: `boolean`,
					optional: true,
					description: `True while this band is the one being dragged.`,
				},
				{
					name: `leaving`,
					type: `boolean`,
					optional: true,
					description: `True while a lane is leaving this band.`,
				},
				{
					name: `leaveText`,
					type: `string`,
					optional: true,
					description: `The words shown while a lane leaves.`,
				},
			],
		},
		{
			name: `dataKey`,
			type: `string`,
			default: `'id'`,
			description: `The item field that identifies a card.`,
		},
		{
			name: `archivedField`,
			type: `string`,
			default: `'archived'`,
			description: `The item field that holds the archive flag. Same naming as laneField and dataKey.`,
		},
		{
			name: `readOnly`,
			type: `boolean`,
			default: `false`,
			description: `Blocks moves, edits, and history steps.`,
		},
		{
			name: `wipLimits`,
			type: `Record<string, number>|number`,
			default: `null`,
			description: `A cap per lane, or one number for every lane. null sets no cap.`,
		},
		{
			name: `swimlaneWipLimits`,
			type: `Record<string, number>|number`,
			default: `null`,
			description: `A cap per swimlane row, or one number for every row. null sets no cap. A restore counts as an entry.`,
		},
		{
			name: `transitions`,
			type: `Record<string, Array<string>>`,
			default: `null`,
			description: `Lanes a card may leave for. A lane with no entry is open. An empty list seals it.`,
		},
		{
			name: `transitionsFrom`,
			type: `Record<string, Array<string>>`,
			default: `null`,
			description: `Lanes a card may enter from. Keyed by the lane being entered.`,
		},
		{
			name: `requiredFields`,
			type: `Record<string, Array<string>>`,
			default: `null`,
			description: `Fields a card must have before it may enter a lane. Keyed by the lane being entered.`,
		},
		{
			name: `confirmOnEnter`,
			type: `Record<string, boolean>`,
			default: `null`,
			description: `Entry is allowed and waits. The move emits task-board:confirm. Keyed by the lane being entered; true asks for confirmation.`,
		},
		{
			name: `access`,
			type: `object`,
			default: `null`,
			description: `Board capability flags. null leaves them open.`,
			fields: [
				{
					name: `canEdit`,
					type: `boolean`,
					optional: true,
					description: `False blocks card, lane and row edits.`,
				},
				{
					name: `canCreate`,
					type: `boolean`,
					optional: true,
					description: `False blocks new cards and lanes.`,
				},
				{
					name: `canDelete`,
					type: `boolean`,
					optional: true,
					description: `False blocks deletes.`,
				},
				{
					name: `canReorderColumns`,
					type: `boolean`,
					optional: true,
					description: `False blocks lane reordering.`,
				},
				{
					name: `canDrag`,
					type: `boolean`,
					optional: true,
					description: `False blocks a drag, the flag a transfer uses.`,
				},
			],
		},
		{
			name: `columnAccess`,
			type: `Record<string, object>`,
			default: `null`,
			description: `Per-lane flags, including canMoveIn, canMoveOut, and canView. Keyed by lane id.`,
			fields: [
				{
					name: `canView`,
					type: `boolean`,
					optional: true,
					description: `False hides the lane.`,
				},
				{
					name: `canMoveIn`,
					type: `boolean`,
					optional: true,
					description: `False refuses a card moving into the lane.`,
				},
				{
					name: `canMoveOut`,
					type: `boolean`,
					optional: true,
					description: `False refuses a card moving out of the lane.`,
				},
			],
		},
		{
			name: `historyLimit`,
			type: `number`,
			default: `50`,
			description: `How many undo steps the stack keeps.`,
		},
		{
			name: `selectionMode`,
			type: `string`,
			default: `'multiple'`,
			values: [
				`multiple`,
				`single`,
				`none`,
			],
			description: `Empty is multiple. Any other word is multiple. Any mode but none gives every card its select toggle and takes a Shift-click, unless the board is read-only. Multiple also gives each lane its select tool. A change rebuilds no lane.`,
		},
		{
			name: `columnReorderable`,
			type: `boolean`,
			default: `false`,
			description: `The header can drag a column, and the keyboard can reorder one.`,
		},
		{
			name: `density`,
			type: `string`,
			default: `'comfortable'`,
			values: [`comfortable`, `compact`],
			description: `Written onto data-density. Any other word is comfortable.`,
		},
		{
			name: `rtl`,
			type: `boolean`,
			default: `false`,
			description: `true runs the board's words right to left: titles, descriptions, labels, menus and fields, and the lanes run from the right edge. Every row of controls keeps its left-to-right order, so each icon stays where it sits on a left-to-right board. false follows the page. See Right to left.`,
		},
		{
			name: `copyOnDblclick`,
			type: `boolean`,
			default: `false`,
			description: `A double-click on a title or a description copies it and emits task-board:copy.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The board's title, in the bar. With a heading the shell section is the region, named by the heading, and the host carries no role. It takes the case and the tracking of the page's headings (--heading-text-transform, --heading-letter-spacing).`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `A line under the title.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name before the title.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'enclosed'`,
			values: [`enclosed`, `open`],
			description: `The bar. enclosed draws its border, fill and padding. open leaves the title on the page. Any other word is enclosed.`,
		},
		{
			name: `lockable`,
			type: `boolean`,
			default: `false`,
			description: `Offer Lock in the bar's ⋯ menu. It is not offered while readOnly is set.`,
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `Two-way. The whole board is read-only while it is set, as with readOnly. The lock writes it after a task-board:lock nobody refused; a page may write it too.`,
		},
		{
			name: `barActions`,
			type: `array`,
			default: `[]`,
			description: `The rows of the bar's ⋯ menu, written by the board: the lock while it is offered. A page does not set it.`,
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The menu value. The lock row is lock.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The menu words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The menu icon.`,
				},
			],
		},
		{
			name: `createdAt`,
			type: `string|number`,
			default: `''`,
			description: `When the board was made: an ISO time or epoch ms. Host data: the board stamps the lanes and cards it adds, never itself. While it names a time the bar's end leads with a calendar tool. serializeState, restoreState and the JSON export keep it. See Created.`,
		},
		{
			name: `createdBy`,
			type: `string`,
			default: `''`,
			description: `Who made the board. The bar's created popover adds it under the date. See Created.`,
		},
		{
			name: `assignee`,
			type: `array`,
			default: `[]`,
			description: `The people on the board, a name or { id?, name, src?, description?, href?, target?, interactive?, tooltip? }, read through assigneeItems. An href makes the face a link (ui-avatar href); target opens it elsewhere, and only applies beside href. Without an href, interactive gives the face a press of its own. Every press emits avatar:click, and the router routes an in-app href at the end of the click. One avatar group in the bar, up to four faces and a +N.`,
			fields: [
				{
					name: `name`,
					type: `string`,
					description: `The name the face shows. A string entry is this name.`,
				},
				{
					name: `id`,
					type: `string|number`,
					optional: true,
					description: `The person's own id. Two people who share a name stay two.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `The picture.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line, such as a role.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `Makes the face a link.`,
				},
				{
					name: `target`,
					type: `string`,
					optional: true,
					description: `Where href opens. It applies only beside href.`,
				},
				{
					name: `interactive`,
					type: `boolean`,
					optional: true,
					description: `True gives the face a press of its own when it has no href.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `Hover words in place of the name.`,
				},
			],
		},
		{
			name: `assigneeOptions`,
			type: `array`,
			default: `[]`,
			description: `People the edit dialog's Assignees search offers, { id?, name, src?, description? }. A query matches a name or a description. With none and no peopleSearch, a typed name is added.`,
			fields: [
				{
					name: `id`,
					type: `string|number`,
					optional: true,
					description: `The person's own id.`,
				},
				{
					name: `name`,
					type: `string`,
					description: `The name the search matches and the face shows.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `The picture.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line the search also matches.`,
				},
			],
		},
		{
			name: `peopleSearch`,
			type: `function|null`,
			default: `null`,
			description: `The app's people lookup. The board hands it to its edit dialog. See ui-task-edit.`,
		},
		{
			name: `editorSurface`,
			type: `string`,
			default: `'modal'`,
			description: `Where an edit opens: modal, a wide dialog over the board, or sidebar, a sheet from the inline end that leaves the board in view. A change applies at the next edit.`,
		},
		{
			name: `cardMenu`,
			type: `boolean`,
			default: `true`,
			description: `On, a right-click on a card, the ContextMenu key or Shift+F10 opens Edit, Move to, Duplicate, Archive while archivable, Lock and Delete, unless a listener cancels task-board:card-context-menu. Off, the event still fires and the board draws nothing. See Card menu.`,
		},
		{
			name: `columnMenu`,
			type: `boolean`,
			default: `true`,
			description: `On, a right-click on a lane's head, strips or room, or the menu keys on its head, opens Edit, Add card, Move left and right while columnReorderable, Pin, Lock, Fold, Archive while archivable, and Delete, unless a listener cancels task-board:column-context-menu. Off, the event still fires and the board draws nothing. See Card menu.`,
		},
		{
			name: `archivable`,
			type: `boolean`,
			default: `false`,
			description: `Off, cards and lanes are archived only from code. On, the card menu and the editor gain Archive, a lane's strip and menu offer Archive, the toolbar's archive icon lists the archived lanes with their count, and each lane lists its own archived cards. See Archive.`,
		},
		{
			name: `columnAddable`,
			type: `boolean`,
			default: `false`,
			description: `Off, columns are added only from code. On, Add column sits in the column tools drawer. With createInEditor a press opens the column editor; Create adds the column. createInEditor false adds one at once and opens its title. Hidden while the board is read-only or locked. See Column tools.`,
		},
		{
			name: `createInEditor`,
			type: `boolean`,
			default: `true`,
			description: `Add column and a lane's plus open the editor on a draft. Create adds it. Cancel, Escape and close add nothing. False adds at once. addColumn and addCard from code stay immediate either way. See Add column.`,
		},
		{
			name: `creating`,
			type: `boolean`,
			default: `false`,
			description: `True while the open editor is creating, so its primary button reads Create. The board writes it. A page does not bind it.`,
			derived: true,
		},
		{
			name: `searchable`,
			type: `boolean`,
			default: `true`,
			description: `The card search in the column tools drawer, an inline field. Off leaves the field out. A lane still ANDs its own cardQuery and its tag filter. See Column tools.`,
		},
		{
			name: `showColumnFilter`,
			type: `boolean`,
			default: `true`,
			description: `The column filter icon menu, in the column tools drawer. Off leaves it out. A board with no lanes leaves it out too.`,
		},
		{
			name: `showUndo`,
			type: `boolean`,
			default: `true`,
			description: `Undo. Off leaves it out. A read-only or locked board leaves undo and redo out together.`,
		},
		{
			name: `showRedo`,
			type: `boolean`,
			default: `true`,
			description: `Redo. Off leaves it out. A read-only or locked board leaves undo and redo out together.`,
		},
		{
			name: `showFoldLanes`,
			type: `boolean`,
			default: `true`,
			description: `Fold every open lane, in the column tools drawer. Off leaves it out.`,
		},
		{
			name: `showUnfoldLanes`,
			type: `boolean`,
			default: `true`,
			description: `Unfold every folded lane, in the column tools drawer. Off leaves it out.`,
		},
		{
			name: `showPrint`,
			type: `boolean`,
			default: `true`,
			description: `Print. Off leaves it out.`,
		},
		{
			name: `showExportJson`,
			type: `boolean`,
			default: `true`,
			description: `Export JSON. Off leaves it out.`,
		},
		{
			name: `showExportCsv`,
			type: `boolean`,
			default: `true`,
			description: `Export CSV. Off leaves it out.`,
		},
		{
			name: `columnToolsExpanded`,
			type: `boolean`,
			default: `true`,
			description: `Whether the column tools drawer is open. It starts open; false starts it shut. setColumnToolsExpanded writes it. The same value again changes nothing. See Column tools.`,
		},
		{
			name: `showFullscreen`,
			type: `boolean`,
			default: `true`,
			description: `The full screen tool. It ends the title bar, after the ⋯ menu. A board with no bar keeps it in the toolbar's last group, with the notes badge, behind one hairline, and that tool alone keeps the toolbar up. On a page with no Fullscreen API (an iPhone, a frame that does not allow it) the board covers the page's window instead. Off leaves it out. Its tooltip names the press in the fullscreen and exitFullscreen words. See Full screen and panning.`,
		},
		{
			name: `onScreen`,
			type: `boolean`,
			default: `false`,
			description: `Whether the board is on the whole screen: the platform's, or the page's own where the browser gives an element none. Written by the board from the change it hears, so a request the browser refuses changes nothing. A page reads it and does not bind it.`,
		},
		{
			name: `grabPan`,
			type: `boolean`,
			default: `true`,
			description: `A mouse drag pans the lanes: a left drag from the room around them, a middle drag from anywhere. A lane, a card and a band keep a left press for their own drag. A read-only board pans on a left drag from anywhere but a control. A touch scrolls natively. Forwarded to the scroll area. See Full screen and panning.`,
		},
		{
			name: `edgePan`,
			type: `boolean|number`,
			default: `true`,
			description: `A pointer resting near the lanes' start or end edge scrolls them that way. A number is the band in px. Off stops it. Forwarded to the scroll area. The scroll area's arrows page lane by lane, a swimlane row's cells included, and land each lane clear of the arrow.`,
		},
		{
			name: `undoable`,
			type: `boolean`,
			default: `false`,
			description: `Whether undo can step. Written by the board from the history stack, on a commit, a step, a clear and a limit change. A page reads it and does not bind it.`,
		},
		{
			name: `redoable`,
			type: `boolean`,
			default: `false`,
			description: `Whether redo can step. Written by the board from the history stack, with undoable. A page reads it and does not bind it.`,
		},
		{
			name: `notes`,
			type: `array`,
			default: `[]`,
			description: `The board's own notes and progress reports. Each entry is { id, kind, author, time, text, title?, commits? }. A column, a row and a card keep theirs on their own entry. serializeState and restoreState keep this list. See Notes.`,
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
			default: `true`,
			description: `Off leaves notes out of the whole board: the toolbar's notes tool and every lane's, row's and card's. On, a notes tool opens one sheet for that scope. See Notes.`,
		},
		{
			name: `noteAuthor`,
			type: `string`,
			default: `''`,
			description: `The author written on a note this board adds. Empty leaves the author blank.`,
		},
		{
			name: `badgePlacement`,
			type: `string`,
			default: `'above'`,
			values: [`above`, `below`],
			description: `Where the badges of lanes and cards sit: on their own line above the title, or below it. Board-wide; a column's own badgePlacement wins for its lane and the cards in it.`,
		},
		{
			name: `notesSurface`,
			type: `string`,
			default: `'sidebar'`,
			values: [
				`sidebar`,
				`modal`,
				`event`,
			],
			description: `Where notes open. sidebar is a sheet from the inline end that leaves the board in view. modal is a dialog over the board. event is the host's own: every notes tool emits task-board:notes and the board builds no notes shell at all. Empty is sidebar. Any other word is sidebar. Read when the notes open, so a change shows on the next open. See Notes.`,
		},
		{
			name: `notesGroupBy`,
			type: `string`,
			default: `'day'`,
			values: [`day`, `none`],
			description: `The feed's headings. day heads each day's entries with Today, Yesterday or the date and its count. none lists the entries alone. Any other word heads each day. See Notes.`,
		},
		{
			name: `notesTimeline`,
			type: `object`,
			default: `{}`,
			description: `The feed's ui-timeline looks, handed to ui-task-notes: align, marker, line, timePosition and density. See Notes.`,
			fields: [
				{
					name: `align`,
					type: `string`,
					optional: true,
					description: `start sits the events after the rail and end before it. alternate takes turns. Anything else is start.`,
					values: [
						`start`,
						`end`,
						`alternate`,
					],
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `The marker: auto, dot, ring, number or icon.`,
					values: [
						`auto`,
						`dot`,
						`ring`,
						`number`,
						`icon`,
					],
				},
				{
					name: `line`,
					type: `string`,
					optional: true,
					description: `solid, dashed, dotted, gradient or none. gradient runs each event's colour into the next. Anything else is solid.`,
					values: [
						`solid`,
						`dashed`,
						`dotted`,
						`gradient`,
						`none`,
					],
				},
				{
					name: `timePosition`,
					type: `string`,
					optional: true,
					description: `Where the date sits: above, end or opposite.`,
					values: [
						`above`,
						`end`,
						`opposite`,
					],
				},
				{
					name: `density`,
					type: `string`,
					optional: true,
					description: `normal or compact. compact tightens the gaps and the markers. Anything else stays normal.`,
					values: [`normal`, `compact`],
				},
			],
		},
		{
			name: `notesTitleComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every entry's title in the feed (a progress report's title, a note's author), for content richer than text: ui-task-notes titleComponent. An entry's own titleComponent wins. See Notes.`,
		},
		{
			name: `notesTextComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every entry's text in the feed: ui-task-notes textComponent. An entry's own textComponent wins. See Notes.`,
		},
		{
			name: `notesAuthorComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class forwarded to the feed as ui-task-notes authorComponent. It draws every named writer: a note's label, and the writer in a progress report's line. It mounts with label set to the writer's words and entry set to the source entry. An entry's own titleComponent still draws that entry's title, and an entry's own authorComponent wins over this one. ui-task-scheduler inherits it. See Notes.`,
		},
		{
			name: `notesMounted`,
			type: `boolean`,
			default: `false`,
			description: `True once the notes sheet has been built. Written by the board on the first openNotes. A page does not bind it.`,
		},
		{
			name: `notesScope`,
			type: `string`,
			default: `''`,
			values: [
				`board`,
				`column`,
				`row`,
				`card`,
			],
			description: `The scope the open sheet shows: board, column, row or card. Written by the board. A page does not bind it.`,
		},
		{
			name: `notesId`,
			type: `string`,
			default: `''`,
			description: `The id of the scope the sheet shows. Empty for the board. Written by the board.`,
		},
		{
			name: `notesItems`,
			type: `array`,
			default: `[]`,
			description: `The sheet's feed, read from the scope's live notes. Written by the board.`,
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
			name: `notesHeading`,
			type: `string`,
			default: `''`,
			description: `The sheet heading, Notes and the scope's name. Written by the board.`,
		},
		{
			name: `notesReadOnly`,
			type: `boolean`,
			default: `false`,
			description: `True while the sheet's composer is shut: the board is read-only, or the scope is locked. Written by the board.`,
		},
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `The search text. setQuery writes it onto the board and every painted lane. The same value writes nothing. Empty shows every card the tag filters keep. See Search.`,
		},
		{
			name: `columnQuery`,
			type: `string`,
			default: `''`,
			description: `Hides lanes whose label or id misses this text. Empty shows every lane. setColumnQuery writes it and emits task-board:column-search when the text changes. No control renders this search. Clear filters calls setColumnQuery. The cards stay on the board. See Search.`,
		},
		{
			name: `columnFilter`,
			type: `Array<string>`,
			default: `[]`,
			description: `Lane ids to show. Empty shows every lane the access rules keep. setColumnFilter(values) writes it and emits task-board:column-filter when the ids change. The drawer pick and Clear filters call it. The cards stay, and progress still counts them. See Column tools.`,
		},
		{
			name: `cardComponent`,
			type: `function`,
			default: `null`,
			description: `An element class painted instead of the card. A column's own class wins. Anything else leaves the built-in card.`,
		},
		{
			name: `toolbarActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools, an sm tool strip in their own group after print and the exports and before the notes and full screen. Each item is { id, icon, tooltip, tone?, hoverTone?, pressed?, disabled?, hidden? }. A press emits task-board:toolbar-action { action }, action being the item's id. A viewer's board keeps them. See App tools.`,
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
			name: `columnActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools in every lane's strip, before pin and lock. A column's own toolActions wins. A press emits task-board:column-action { action, id, swimlaneId, column }. A viewer's board keeps them. See App tools.`,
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
			name: `cardActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools in every card's strip, before edit and lock. A column's own cardToolActions wins. A press emits task-board:card-action { action, id, item, lane }. A viewer's board keeps them. See App tools.`,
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
			name: `cardEditorActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools in the editor's action row on a card's form, before the board's own tools, so delete stays last. A create form carries them too. A press emits task-board:editor-action { action, id, kind, draft }. See App tools.`,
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
			name: `columnEditorActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools in the editor's action row on a lane's form, before the board's own tools. A create form carries them too. A press emits task-board:editor-action. See App tools.`,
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
			name: `cardEditorFields`,
			type: `Array<string>`,
			default: `null`,
			description: `The rows the card form shows, new or not, as ui-task-edit field names: label, status, badge, description, sources, progress, checklist, priority, assignee, tags, start, dueDate, storyPoints and completed. Null or an empty list keeps the board's own, CARD_EDIT_FIELDS, with completed on a board that tracks progress. A save leaves every field the form does not show as the card holds it, and a create writes none of them. ui-task-scheduler inherits it.`,
		},
		{
			name: `columnEditorFields`,
			type: `Array<string>`,
			default: `null`,
			description: `The rows the lane form shows, new or not, as ui-task-edit field names: label, description, sources, group, statusType, wipLimit, addPlacement, priority, assignee and tags. Null or an empty list keeps the board's own, COLUMN_EDIT_FIELDS. A wipLimits that is one number still leaves the WIP row out.`,
		},
		{
			name: `columnExtraComponent`,
			type: `function`,
			default: `null`,
			description: `The app's element class, mounted under each lane's title with { id, swimlaneId } as its state. A column's own extraComponent wins. Bind a WebComponent class directly. The template takes it as a value and does not call it. A plain function in that spot is still a computed. An assignment from JS still works. See App tools.`,
		},
		{
			name: `cardExtraComponent`,
			type: `function`,
			default: `null`,
			description: `The app's element class, mounted in each card with { id } as its state. A column's own cardExtraComponent wins. The same class rule as columnExtraComponent. See App tools.`,
		},
		{
			name: `rowTools`,
			type: `boolean`,
			default: `false`,
			description: `Turns every row tool on for a swimlane that does not set its own, notes included. A row's own boolean wins. A derived row and the unassigned row leave edit, lock, delete and notes off. showNotes false on the board turns every row's notes off. ui-task-scheduler sets it. Changing it re-stamps the rows. See Row toolbar.`,
		},
		{
			name: `rowActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools on every row, between edit and lock, unless the row's own toolActions is an array. A press emits task-board:row-action { action, id, row }. Changing it re-stamps the rows. See Row toolbar.`,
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
			name: `rowExtraComponent`,
			type: `function`,
			default: `null`,
			description: `The app's element class under each row's head, with { id }, unless the row's own extraComponent wins. The same class rule as columnExtraComponent. Changing it re-stamps the rows. See Row toolbar.`,
		},
		{
			name: `cardMenuItems`,
			type: `array`,
			default: `[]`,
			description: `The rows of the card menu, written by the board when the menu opens. A page does not set it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The value a pick writes.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The lead glyph.`,
				},
				{
					name: `iconTone`,
					type: `string`,
					optional: true,
					description: `The lead glyph tone.`,
				},
				{
					name: `activeIcon`,
					type: `string`,
					optional: true,
					description: `The lead glyph while the row is active.`,
				},
				{
					name: `leadText`,
					type: `string`,
					optional: true,
					description: `Letters in place of the lead glyph.`,
				},
				{
					name: `keyboard`,
					type: `string`,
					optional: true,
					description: `The shortcut text at the end of the row.`,
				},
				{
					name: `endIcon`,
					type: `string`,
					optional: true,
					description: `A glyph at the end of the row.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `An address. A pick navigates there.`,
				},
				{
					name: `checkable`,
					type: `boolean`,
					optional: true,
					description: `The row can be checked.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The row is checked.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The row is the active one.`,
				},
				{
					name: `danger`,
					type: `boolean`,
					optional: true,
					description: `The row is a danger action.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row does not pick.`,
				},
				{
					name: `separator`,
					type: `boolean`,
					optional: true,
					description: `A rule, not a pick.`,
				},
				{
					name: `heading`,
					type: `boolean`,
					optional: true,
					description: `A group label, not a pick.`,
				},
			],
		},
		{
			name: `confirmDelete`,
			type: `boolean`,
			default: `true`,
			description: `A card delete, a lane delete and the card menu's Delete ask first. The Delete action answers on a held press, and while archivable the question also offers Archive. False deletes at once. A remove from code never asks. See Delete.`,
		},
		{
			name: `confirmKeyDelete`,
			type: `boolean`,
			default: `false`,
			description: `The Delete and Backspace keys on a card ask the same question first. Off, the keys remove at once and undo brings the card back. Turn it on when the host deletes for good. See Delete.`,
		},
		{
			name: `trackProgress`,
			type: `boolean`,
			default: `false`,
			description: `Off, the board shows no progress. On, every card shows its progress row, every column its done count, and the board its percent. See Progress.`,
		},
		{
			name: `fields`,
			type: `array`,
			default: `null`,
			description: `The board's field map, { kind, key?, label? }. A card's own fields wins. null leaves every card its built-in face. See Field map.`,
			fields: [
				{
					name: `kind`,
					type: `string`,
					description: `The field kind, such as title, badge or a custom kind.`,
				},
				{
					name: `key`,
					type: `string`,
					optional: true,
					description: `The card field a custom kind reads.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words in the Fields menu.`,
				},
			],
		},
		{
			name: `fieldsMenu`,
			type: `boolean`,
			default: `false`,
			description: `A Fields menu above the lanes that edits the board's map. A read-only board shows none. See Field map.`,
		},
		{
			name: `progress`,
			type: `number`,
			default: `0`,
			description: `The board's percent, written while trackProgress is on. A page reads it and does not bind it.`,
			derived: true,
		},
		{
			name: `progressDone`,
			type: `number`,
			default: `0`,
			description: `How many cards are done, written while trackProgress is on. A page reads it and does not bind it.`,
			derived: true,
		},
		{
			name: `progressTotal`,
			type: `number`,
			default: `0`,
			description: `How many cards the percent counts, written while trackProgress is on. A page reads it and does not bind it.`,
			derived: true,
		},
		{
			name: `completed`,
			type: `boolean`,
			default: `false`,
			description: `Whether every card is done, written while trackProgress is on. The host carries data-completed then. A page reads it and does not bind it.`,
			derived: true,
		},
		{
			name: `data-density`,
			type: `string`,
			default: `comfortable`,
			description: `comfortable (default, today's rest) or compact. Compact remaps the token contract to tighter house spacing.`,
		},
		{
			name: `dir`,
			type: `string`,
			default: ``,
			description: `Written as rtl when state.rtl is true. Unset otherwise so the board inherits direction.`,
		},
		{
			name: `role`,
			type: `string`,
			default: `region`,
			description: `region while heading is empty. Removed while heading is set, because the shell section is the region.`,
		},
		{
			name: `aria-label`,
			type: `string`,
			default: `Task board`,
			description: `The region name while heading is empty: words.boardName. Removed with role while heading is set.`,
		},
		{
			name: `data-board-hold`,
			type: `boolean`,
			default: `true`,
			description: `Present while loaded is false, so the hold keeps a box the visibility observer can meet.`,
		},
		{
			name: `data-completed`,
			type: `boolean`,
			default: `false`,
			description: `Present while trackProgress is on and every card is done. Removed otherwise.`,
		},
		{
			name: `strings`,
			type: `object`,
			default: `{}`,
			description: `A host's words, one flat map by key: BOARD_WORDS for the board, and the COLUMN_WORDS, CARD_WORDS and EDIT_WORDS keys, which the board hands to every lane, card and the editor. Replace it, or change one key inside it; either reaches every part. A key it leaves out keeps its default. See Words.`,
			fields: [
				{
					name: `refuseNoMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No move to evaluate..`,
				},
				{
					name: `refuseReadOnly`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This board is read-only..`,
				},
				{
					name: `refuseEditing`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Editing is not allowed..`,
				},
				{
					name: `refuseCreating`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Creating is not allowed..`,
				},
				{
					name: `refuseDeleting`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Deleting is not allowed..`,
				},
				{
					name: `refuseColumnReorder`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Columns cannot be reordered..`,
				},
				{
					name: `refuseDragging`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Dragging is not allowed..`,
				},
				{
					name: `refuseCardLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This card is locked..`,
				},
				{
					name: `refuseLeave`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards cannot leave {0}..`,
				},
				{
					name: `refuseEnter`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards cannot enter {0}..`,
				},
				{
					name: `refuseTransition`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moving from {0} to {1} is not allowed..`,
				},
				{
					name: `refuseWip`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} is at its limit of {1}..`,
				},
				{
					name: `refuseRequired`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} requires {1}..`,
				},
				{
					name: `refuseVeto`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This move was refused..`,
				},
				{
					name: `moveCancelled`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move cancelled..`,
				},
				{
					name: `columnFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is column.`,
				},
				{
					name: `boardName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Task board.`,
				},
				{
					name: `boardActions`,
					type: `string`,
					optional: true,
					description: `A host word. The default is More actions.`,
				},
				{
					name: `boardProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board progress.`,
				},
				{
					name: `boardProgressText`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}% · {1} of {2} done.`,
				},
				{
					name: `completedLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed.`,
				},
				{
					name: `newTask`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New task.`,
				},
				{
					name: `editCardHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit card.`,
				},
				{
					name: `editColumnHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit column.`,
				},
				{
					name: `editRowHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit row.`,
				},
				{
					name: `saveEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Save.`,
				},
				{
					name: `createLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Create.`,
				},
				{
					name: `cancelEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cancel.`,
				},
				{
					name: `lockBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock board.`,
				},
				{
					name: `unlockBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlock board.`,
				},
				{
					name: `boardLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board locked.`,
				},
				{
					name: `boardUnlocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board unlocked.`,
				},
				{
					name: `fieldsMenu`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fields.`,
				},
				{
					name: `fieldsCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fields · {0}.`,
				},
				{
					name: `copied`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Copied.`,
				},
				{
					name: `cardFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card.`,
				},
				{
					name: `theBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is the board.`,
				},
				{
					name: `theColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is the column.`,
				},
				{
					name: `unassignedSwimlane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unassigned.`,
				},
				{
					name: `dragPreviewCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} · {1}.`,
				},
				{
					name: `confirmEnter`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Entering {0} needs confirmation..`,
				},
				{
					name: `refuseColumnLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This column is locked..`,
				},
				{
					name: `refuseColumnLockedMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked column cannot be moved..`,
				},
				{
					name: `refuseColumnLockedRemove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked column cannot be removed..`,
				},
				{
					name: `refuseRowLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This row is locked..`,
				},
				{
					name: `refuseRowLockedRemove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked row cannot be removed..`,
				},
				{
					name: `columnUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0} column..`,
				},
				{
					name: `columnAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added {0} column..`,
				},
				{
					name: `columnRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0} column..`,
				},
				{
					name: `rowUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0}..`,
				},
				{
					name: `rowRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0}..`,
				},
				{
					name: `columnMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} column..`,
				},
				{
					name: `cardsMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} cards to {1}..`,
				},
				{
					name: `cardUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0}..`,
				},
				{
					name: `cardAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added {0}..`,
				},
				{
					name: `cardRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0}..`,
				},
				{
					name: `cardMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} to {1}..`,
				},
				{
					name: `moveUndone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Change undone..`,
				},
				{
					name: `moveRedone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Change redone..`,
				},
				{
					name: `boardComplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board complete..`,
				},
				{
					name: `boardIncomplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board no longer complete..`,
				},
				{
					name: `lockedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Locked {0}..`,
				},
				{
					name: `unlockedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlocked {0}..`,
				},
				{
					name: `pinnedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pinned {0}..`,
				},
				{
					name: `unpinnedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unpinned {0}..`,
				},
				{
					name: `completedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed {0}..`,
				},
				{
					name: `reopenedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Reopened {0}..`,
				},
				{
					name: `progressAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} at {1}%..`,
				},
				{
					name: `grabbedCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `grabbedColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0} column. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `dropOn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop on {0}, position {1}..`,
				},
				{
					name: `dropColumnAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop as {0} column, position {1}..`,
				},
				{
					name: `collapsedIn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapsed {0} in {1}..`,
				},
				{
					name: `expandedIn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expanded {0} in {1}..`,
				},
				{
					name: `collapsedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapsed {0}..`,
				},
				{
					name: `expandedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expanded {0}..`,
				},
				{
					name: `cardsHiddenName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Hid the cards in {0}..`,
				},
				{
					name: `cardsShownName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Showed the cards in {0}..`,
				},
				{
					name: `menuEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit.`,
				},
				{
					name: `menuMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move to.`,
				},
				{
					name: `menuDuplicate`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Duplicate.`,
				},
				{
					name: `menuLock`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock.`,
				},
				{
					name: `menuUnlock`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlock.`,
				},
				{
					name: `menuDelete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete.`,
				},
				{
					name: `menuAddCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add card.`,
				},
				{
					name: `menuMoveLeft`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move left.`,
				},
				{
					name: `menuMoveRight`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move right.`,
				},
				{
					name: `menuPin`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pin.`,
				},
				{
					name: `menuUnpin`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unpin.`,
				},
				{
					name: `menuFold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold.`,
				},
				{
					name: `menuUnfold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold.`,
				},
				{
					name: `deleteCardHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}?.`,
				},
				{
					name: `deleteCardText`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The card leaves the board. Undo brings it back..`,
				},
				{
					name: `deleteColumnHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete the {0} column?.`,
				},
				{
					name: `deleteColumnEmpty`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The column is empty. Undo brings it back..`,
				},
				{
					name: `deleteColumnOne`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its card goes with it. Undo brings both back..`,
				},
				{
					name: `deleteColumnMany`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its {0} cards go with it. Undo brings them all back..`,
				},
				{
					name: `deleteRowHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}?.`,
				},
				{
					name: `deleteRowEmpty`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The row is empty. Undo brings it back..`,
				},
				{
					name: `deleteRowOne`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its card goes with it. Undo brings both back..`,
				},
				{
					name: `deleteRowMany`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its {0} cards go with it. Undo brings them all back..`,
				},
				{
					name: `deleteAction`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete.`,
				},
				{
					name: `deleteArchiveAction`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive.`,
				},
				{
					name: `deleteCancel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cancel.`,
				},
				{
					name: `deleteHoldHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Press and hold to confirm.`,
				},
				{
					name: `menuArchive`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive.`,
				},
				{
					name: `archivedColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived columns · {0}.`,
				},
				{
					name: `archivedColumnsNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No archived columns.`,
				},
				{
					name: `archivedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived {0}..`,
				},
				{
					name: `restoredName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Restored {0}..`,
				},
				{
					name: `addList`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add column.`,
				},
				{
					name: `newList`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New column.`,
				},
				{
					name: `searchCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Search cards.`,
				},
				{
					name: `filterColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Filter columns.`,
				},
				{
					name: `selectAllColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Select all.`,
				},
				{
					name: `clearAllColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear all.`,
				},
				{
					name: `boardTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board tools.`,
				},
				{
					name: `undo`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Undo.`,
				},
				{
					name: `redo`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Redo.`,
				},
				{
					name: `foldLanes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold all lanes.`,
				},
				{
					name: `unfoldLanes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold all lanes.`,
				},
				{
					name: `lanesFolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Folded every lane..`,
				},
				{
					name: `lanesUnfolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfolded every lane..`,
				},
				{
					name: `wipCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}/{1}.`,
				},
				{
					name: `wipFull`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Full.`,
				},
				{
					name: `wipOver`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Over.`,
				},
				{
					name: `groupFold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold group.`,
				},
				{
					name: `groupUnfold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold group.`,
				},
				{
					name: `groupFolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Folded {0}..`,
				},
				{
					name: `groupUnfolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfolded {0}..`,
				},
				{
					name: `noGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No group.`,
				},
				{
					name: `columnGrouped`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} joined {1}..`,
				},
				{
					name: `columnUngrouped`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} left {1}..`,
				},
				{
					name: `groupMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move {0}.`,
				},
				{
					name: `grabbedGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `dropGroupAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop {0} at position {1}..`,
				},
				{
					name: `groupMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0}..`,
				},
				{
					name: `leavesGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} leaves.`,
				},
				{
					name: `columnLeaving`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} leaves {1}..`,
				},
				{
					name: `columnStaying`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} stays in {1}..`,
				},
				{
					name: `printBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Print.`,
				},
				{
					name: `exportJson`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Export JSON.`,
				},
				{
					name: `exportCsv`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Export CSV.`,
				},
				{
					name: `fullscreen`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fullscreen.`,
				},
				{
					name: `exitFullscreen`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Exit fullscreen.`,
				},
				{
					name: `clearFilters`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear search and filters.`,
				},
				{
					name: `cardFiltered`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} is hidden by the search or a filter..`,
				},
				{
					name: `boardNotes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes.`,
				},
				{
					name: `boardNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `notesHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `noteAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added a note to {0}..`,
				},
				{
					name: `progressAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Posted progress on {0}..`,
				},
				{
					name: `columnDrawer`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column tools.`,
				},
				{
					name: `columnDrawerActive`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column tools · {0} active.`,
				},
				{
					name: `fieldCreated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created.`,
				},
				{
					name: `createdOn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created {0}.`,
				},
				{
					name: `createdBy`,
					type: `string`,
					optional: true,
					description: `A host word. The default is By {0}.`,
				},
				{
					name: `laneFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lane.`,
				},
				{
					name: `reorderColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Reorder {0} column.`,
				},
				{
					name: `expandColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expand {0}.`,
				},
				{
					name: `collapseColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapse {0}.`,
				},
				{
					name: `columnTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} column tools.`,
				},
				{
					name: `pinColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pin {0}.`,
				},
				{
					name: `lockColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock {0}.`,
				},
				{
					name: `archiveColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive {0}.`,
				},
				{
					name: `archivedCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived cards · {0}.`,
				},
				{
					name: `editColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit {0}.`,
				},
				{
					name: `deleteColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}.`,
				},
				{
					name: `columnNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {1}.`,
				},
				{
					name: `noMatchingTasks`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No matching tasks.`,
				},
				{
					name: `noTasks`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No tasks.`,
				},
				{
					name: `noCardsMatch`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No cards match this filter..`,
				},
				{
					name: `dropCardHere`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop a card here, or add one..`,
				},
				{
					name: `filterCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Filter cards.`,
				},
				{
					name: `searchLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Search {0}.`,
				},
				{
					name: `cardBarTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} card tools.`,
				},
				{
					name: `hideCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Hide cards.`,
				},
				{
					name: `showCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Show cards.`,
				},
				{
					name: `columnTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column title.`,
				},
				{
					name: `addTask`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add task.`,
				},
				{
					name: `sortLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Sort.`,
				},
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
					name: `shownOfTotal`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} of {1}.`,
				},
				{
					name: `laneProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lane progress.`,
				},
				{
					name: `doneOfTotal`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} of {1} done.`,
				},
				{
					name: `fieldSources`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Sources.`,
				},
				{
					name: `sourceUnavailable`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unavailable.`,
				},
				{
					name: `priorityMenu`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority.`,
				},
				{
					name: `priorityNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is None.`,
				},
				{
					name: `priorityLow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Low.`,
				},
				{
					name: `priorityMedium`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Medium.`,
				},
				{
					name: `priorityHigh`,
					type: `string`,
					optional: true,
					description: `A host word. The default is High.`,
				},
				{
					name: `priorityUrgent`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Urgent.`,
				},
				{
					name: `editCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit card.`,
				},
				{
					name: `deleteCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete card.`,
				},
				{
					name: `lockCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock card.`,
				},
				{
					name: `cardNotes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes.`,
				},
				{
					name: `cardNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `completeCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Complete.`,
				},
				{
					name: `cardTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card tools.`,
				},
				{
					name: `cardTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card title.`,
				},
				{
					name: `cardDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card description.`,
				},
				{
					name: `addDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is add description.`,
				},
				{
					name: `addTag`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add tag.`,
				},
				{
					name: `dateDue`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due.`,
				},
				{
					name: `dateStart`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Start.`,
				},
				{
					name: `pointsShort`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} pts.`,
				},
				{
					name: `pointsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} points.`,
				},
				{
					name: `checklistSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist, {0} of {1} done.`,
				},
				{
					name: `checklistItems`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist items.`,
				},
				{
					name: `checklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist item.`,
				},
				{
					name: `checklistShare`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}%.`,
				},
				{
					name: `addChecklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add item.`,
				},
				{
					name: `attachmentsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} attachments.`,
				},
				{
					name: `commentsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} comments.`,
				},
				{
					name: `fieldTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Title.`,
				},
				{
					name: `fieldBadge`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Badge.`,
				},
				{
					name: `fieldPriority`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority.`,
				},
				{
					name: `fieldDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Description.`,
				},
				{
					name: `fieldDate`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due date.`,
				},
				{
					name: `fieldChecklist`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist.`,
				},
				{
					name: `fieldPoints`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Points.`,
				},
				{
					name: `fieldAttachments`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Attachments.`,
				},
				{
					name: `fieldComments`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Comments.`,
				},
				{
					name: `fieldProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Progress.`,
				},
				{
					name: `fieldTags`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Tags.`,
				},
				{
					name: `fieldAssignees`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Assignees.`,
				},
				{
					name: `removeChecklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove item.`,
				},
				{
					name: `addSource`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add source.`,
				},
				{
					name: `removeSource`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove source.`,
				},
				{
					name: `sourceKind`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source kind.`,
				},
				{
					name: `sourceKindItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card.`,
				},
				{
					name: `sourceKindFile`,
					type: `string`,
					optional: true,
					description: `A host word. The default is File.`,
				},
				{
					name: `sourceKindLink`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Link.`,
				},
				{
					name: `sourceTarget`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source target.`,
				},
				{
					name: `sourcePickCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pick a card.`,
				},
				{
					name: `sourceCardHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card id.`,
				},
				{
					name: `sourceFileHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Path or URL.`,
				},
				{
					name: `sourceLinkHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Web address.`,
				},
				{
					name: `sourceLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source label.`,
				},
				{
					name: `sourceLabelHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Label.`,
				},
				{
					name: `clearProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear progress.`,
				},
				{
					name: `fieldStatus`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Status.`,
				},
				{
					name: `fieldGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Group.`,
				},
				{
					name: `fieldDoneLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Done lane.`,
				},
				{
					name: `doneLaneSwitch`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards here count as done.`,
				},
				{
					name: `fieldWipLimit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is WIP limit.`,
				},
				{
					name: `wipNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is None.`,
				},
				{
					name: `fieldNewCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New cards.`,
				},
				{
					name: `newCardsTop`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Top.`,
				},
				{
					name: `newCardsBottom`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Bottom.`,
				},
				{
					name: `saveShortcut`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Saves from any field.`,
				},
				{
					name: `editStart`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Start.`,
				},
				{
					name: `editDue`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due.`,
				},
				{
					name: `editCompleted`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed.`,
				},
				{
					name: `markComplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Mark complete.`,
				},
				{
					name: `removeAssignee`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove {0}.`,
				},
			],
		},
		{
			name: `childStrings`,
			type: `object`,
			default: `{}`,
			description: `The copy of strings the board hands its lanes, its rows and its editor, written on every lane sync. A row reads it as strings. An equal copy keeps the one they hold. A page does not set it.`,
			derived: true,
			fields: [
				{
					name: `refuseNoMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No move to evaluate..`,
				},
				{
					name: `refuseReadOnly`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This board is read-only..`,
				},
				{
					name: `refuseEditing`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Editing is not allowed..`,
				},
				{
					name: `refuseCreating`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Creating is not allowed..`,
				},
				{
					name: `refuseDeleting`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Deleting is not allowed..`,
				},
				{
					name: `refuseColumnReorder`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Columns cannot be reordered..`,
				},
				{
					name: `refuseDragging`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Dragging is not allowed..`,
				},
				{
					name: `refuseCardLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This card is locked..`,
				},
				{
					name: `refuseLeave`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards cannot leave {0}..`,
				},
				{
					name: `refuseEnter`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards cannot enter {0}..`,
				},
				{
					name: `refuseTransition`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moving from {0} to {1} is not allowed..`,
				},
				{
					name: `refuseWip`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} is at its limit of {1}..`,
				},
				{
					name: `refuseRequired`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} requires {1}..`,
				},
				{
					name: `refuseVeto`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This move was refused..`,
				},
				{
					name: `moveCancelled`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move cancelled..`,
				},
				{
					name: `columnFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is column.`,
				},
				{
					name: `boardName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Task board.`,
				},
				{
					name: `boardActions`,
					type: `string`,
					optional: true,
					description: `A host word. The default is More actions.`,
				},
				{
					name: `boardProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board progress.`,
				},
				{
					name: `boardProgressText`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}% · {1} of {2} done.`,
				},
				{
					name: `completedLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed.`,
				},
				{
					name: `newTask`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New task.`,
				},
				{
					name: `editCardHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit card.`,
				},
				{
					name: `editColumnHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit column.`,
				},
				{
					name: `editRowHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit row.`,
				},
				{
					name: `saveEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Save.`,
				},
				{
					name: `createLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Create.`,
				},
				{
					name: `cancelEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cancel.`,
				},
				{
					name: `lockBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock board.`,
				},
				{
					name: `unlockBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlock board.`,
				},
				{
					name: `boardLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board locked.`,
				},
				{
					name: `boardUnlocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board unlocked.`,
				},
				{
					name: `fieldsMenu`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fields.`,
				},
				{
					name: `fieldsCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fields · {0}.`,
				},
				{
					name: `copied`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Copied.`,
				},
				{
					name: `cardFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card.`,
				},
				{
					name: `theBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is the board.`,
				},
				{
					name: `theColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is the column.`,
				},
				{
					name: `unassignedSwimlane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unassigned.`,
				},
				{
					name: `dragPreviewCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} · {1}.`,
				},
				{
					name: `confirmEnter`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Entering {0} needs confirmation..`,
				},
				{
					name: `refuseColumnLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This column is locked..`,
				},
				{
					name: `refuseColumnLockedMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked column cannot be moved..`,
				},
				{
					name: `refuseColumnLockedRemove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked column cannot be removed..`,
				},
				{
					name: `refuseRowLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This row is locked..`,
				},
				{
					name: `refuseRowLockedRemove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked row cannot be removed..`,
				},
				{
					name: `columnUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0} column..`,
				},
				{
					name: `columnAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added {0} column..`,
				},
				{
					name: `columnRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0} column..`,
				},
				{
					name: `rowUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0}..`,
				},
				{
					name: `rowRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0}..`,
				},
				{
					name: `columnMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} column..`,
				},
				{
					name: `cardsMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} cards to {1}..`,
				},
				{
					name: `cardUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0}..`,
				},
				{
					name: `cardAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added {0}..`,
				},
				{
					name: `cardRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0}..`,
				},
				{
					name: `cardMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} to {1}..`,
				},
				{
					name: `moveUndone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Change undone..`,
				},
				{
					name: `moveRedone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Change redone..`,
				},
				{
					name: `boardComplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board complete..`,
				},
				{
					name: `boardIncomplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board no longer complete..`,
				},
				{
					name: `lockedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Locked {0}..`,
				},
				{
					name: `unlockedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlocked {0}..`,
				},
				{
					name: `pinnedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pinned {0}..`,
				},
				{
					name: `unpinnedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unpinned {0}..`,
				},
				{
					name: `completedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed {0}..`,
				},
				{
					name: `reopenedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Reopened {0}..`,
				},
				{
					name: `progressAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} at {1}%..`,
				},
				{
					name: `grabbedCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `grabbedColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0} column. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `dropOn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop on {0}, position {1}..`,
				},
				{
					name: `dropColumnAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop as {0} column, position {1}..`,
				},
				{
					name: `collapsedIn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapsed {0} in {1}..`,
				},
				{
					name: `expandedIn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expanded {0} in {1}..`,
				},
				{
					name: `collapsedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapsed {0}..`,
				},
				{
					name: `expandedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expanded {0}..`,
				},
				{
					name: `cardsHiddenName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Hid the cards in {0}..`,
				},
				{
					name: `cardsShownName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Showed the cards in {0}..`,
				},
				{
					name: `menuEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit.`,
				},
				{
					name: `menuMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move to.`,
				},
				{
					name: `menuDuplicate`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Duplicate.`,
				},
				{
					name: `menuLock`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock.`,
				},
				{
					name: `menuUnlock`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlock.`,
				},
				{
					name: `menuDelete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete.`,
				},
				{
					name: `menuAddCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add card.`,
				},
				{
					name: `menuMoveLeft`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move left.`,
				},
				{
					name: `menuMoveRight`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move right.`,
				},
				{
					name: `menuPin`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pin.`,
				},
				{
					name: `menuUnpin`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unpin.`,
				},
				{
					name: `menuFold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold.`,
				},
				{
					name: `menuUnfold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold.`,
				},
				{
					name: `deleteCardHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}?.`,
				},
				{
					name: `deleteCardText`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The card leaves the board. Undo brings it back..`,
				},
				{
					name: `deleteColumnHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete the {0} column?.`,
				},
				{
					name: `deleteColumnEmpty`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The column is empty. Undo brings it back..`,
				},
				{
					name: `deleteColumnOne`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its card goes with it. Undo brings both back..`,
				},
				{
					name: `deleteColumnMany`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its {0} cards go with it. Undo brings them all back..`,
				},
				{
					name: `deleteRowHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}?.`,
				},
				{
					name: `deleteRowEmpty`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The row is empty. Undo brings it back..`,
				},
				{
					name: `deleteRowOne`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its card goes with it. Undo brings both back..`,
				},
				{
					name: `deleteRowMany`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its {0} cards go with it. Undo brings them all back..`,
				},
				{
					name: `deleteAction`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete.`,
				},
				{
					name: `deleteArchiveAction`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive.`,
				},
				{
					name: `deleteCancel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cancel.`,
				},
				{
					name: `deleteHoldHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Press and hold to confirm.`,
				},
				{
					name: `menuArchive`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive.`,
				},
				{
					name: `archivedColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived columns · {0}.`,
				},
				{
					name: `archivedColumnsNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No archived columns.`,
				},
				{
					name: `archivedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived {0}..`,
				},
				{
					name: `restoredName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Restored {0}..`,
				},
				{
					name: `addList`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add column.`,
				},
				{
					name: `newList`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New column.`,
				},
				{
					name: `searchCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Search cards.`,
				},
				{
					name: `filterColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Filter columns.`,
				},
				{
					name: `selectAllColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Select all.`,
				},
				{
					name: `clearAllColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear all.`,
				},
				{
					name: `boardTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board tools.`,
				},
				{
					name: `undo`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Undo.`,
				},
				{
					name: `redo`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Redo.`,
				},
				{
					name: `foldLanes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold all lanes.`,
				},
				{
					name: `unfoldLanes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold all lanes.`,
				},
				{
					name: `lanesFolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Folded every lane..`,
				},
				{
					name: `lanesUnfolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfolded every lane..`,
				},
				{
					name: `wipCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}/{1}.`,
				},
				{
					name: `wipFull`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Full.`,
				},
				{
					name: `wipOver`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Over.`,
				},
				{
					name: `groupFold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold group.`,
				},
				{
					name: `groupUnfold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold group.`,
				},
				{
					name: `groupFolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Folded {0}..`,
				},
				{
					name: `groupUnfolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfolded {0}..`,
				},
				{
					name: `noGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No group.`,
				},
				{
					name: `columnGrouped`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} joined {1}..`,
				},
				{
					name: `columnUngrouped`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} left {1}..`,
				},
				{
					name: `groupMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move {0}.`,
				},
				{
					name: `grabbedGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `dropGroupAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop {0} at position {1}..`,
				},
				{
					name: `groupMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0}..`,
				},
				{
					name: `leavesGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} leaves.`,
				},
				{
					name: `columnLeaving`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} leaves {1}..`,
				},
				{
					name: `columnStaying`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} stays in {1}..`,
				},
				{
					name: `printBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Print.`,
				},
				{
					name: `exportJson`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Export JSON.`,
				},
				{
					name: `exportCsv`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Export CSV.`,
				},
				{
					name: `fullscreen`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fullscreen.`,
				},
				{
					name: `exitFullscreen`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Exit fullscreen.`,
				},
				{
					name: `clearFilters`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear search and filters.`,
				},
				{
					name: `cardFiltered`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} is hidden by the search or a filter..`,
				},
				{
					name: `boardNotes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes.`,
				},
				{
					name: `boardNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `notesHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `noteAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added a note to {0}..`,
				},
				{
					name: `progressAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Posted progress on {0}..`,
				},
				{
					name: `columnDrawer`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column tools.`,
				},
				{
					name: `columnDrawerActive`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column tools · {0} active.`,
				},
				{
					name: `fieldCreated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created.`,
				},
				{
					name: `createdOn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created {0}.`,
				},
				{
					name: `createdBy`,
					type: `string`,
					optional: true,
					description: `A host word. The default is By {0}.`,
				},
				{
					name: `laneFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lane.`,
				},
				{
					name: `reorderColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Reorder {0} column.`,
				},
				{
					name: `expandColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expand {0}.`,
				},
				{
					name: `collapseColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapse {0}.`,
				},
				{
					name: `columnTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} column tools.`,
				},
				{
					name: `pinColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pin {0}.`,
				},
				{
					name: `lockColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock {0}.`,
				},
				{
					name: `archiveColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive {0}.`,
				},
				{
					name: `archivedCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived cards · {0}.`,
				},
				{
					name: `editColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit {0}.`,
				},
				{
					name: `deleteColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}.`,
				},
				{
					name: `columnNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {1}.`,
				},
				{
					name: `noMatchingTasks`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No matching tasks.`,
				},
				{
					name: `noTasks`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No tasks.`,
				},
				{
					name: `noCardsMatch`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No cards match this filter..`,
				},
				{
					name: `dropCardHere`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop a card here, or add one..`,
				},
				{
					name: `filterCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Filter cards.`,
				},
				{
					name: `searchLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Search {0}.`,
				},
				{
					name: `cardBarTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} card tools.`,
				},
				{
					name: `hideCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Hide cards.`,
				},
				{
					name: `showCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Show cards.`,
				},
				{
					name: `columnTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column title.`,
				},
				{
					name: `addTask`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add task.`,
				},
				{
					name: `sortLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Sort.`,
				},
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
					name: `shownOfTotal`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} of {1}.`,
				},
				{
					name: `laneProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lane progress.`,
				},
				{
					name: `doneOfTotal`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} of {1} done.`,
				},
				{
					name: `fieldSources`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Sources.`,
				},
				{
					name: `sourceUnavailable`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unavailable.`,
				},
				{
					name: `priorityMenu`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority.`,
				},
				{
					name: `priorityNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is None.`,
				},
				{
					name: `priorityLow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Low.`,
				},
				{
					name: `priorityMedium`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Medium.`,
				},
				{
					name: `priorityHigh`,
					type: `string`,
					optional: true,
					description: `A host word. The default is High.`,
				},
				{
					name: `priorityUrgent`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Urgent.`,
				},
				{
					name: `editCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit card.`,
				},
				{
					name: `deleteCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete card.`,
				},
				{
					name: `lockCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock card.`,
				},
				{
					name: `cardNotes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes.`,
				},
				{
					name: `cardNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `completeCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Complete.`,
				},
				{
					name: `cardTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card tools.`,
				},
				{
					name: `cardTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card title.`,
				},
				{
					name: `cardDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card description.`,
				},
				{
					name: `addDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is add description.`,
				},
				{
					name: `addTag`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add tag.`,
				},
				{
					name: `dateDue`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due.`,
				},
				{
					name: `dateStart`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Start.`,
				},
				{
					name: `pointsShort`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} pts.`,
				},
				{
					name: `pointsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} points.`,
				},
				{
					name: `checklistSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist, {0} of {1} done.`,
				},
				{
					name: `checklistItems`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist items.`,
				},
				{
					name: `checklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist item.`,
				},
				{
					name: `checklistShare`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}%.`,
				},
				{
					name: `addChecklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add item.`,
				},
				{
					name: `attachmentsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} attachments.`,
				},
				{
					name: `commentsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} comments.`,
				},
				{
					name: `fieldTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Title.`,
				},
				{
					name: `fieldBadge`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Badge.`,
				},
				{
					name: `fieldPriority`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority.`,
				},
				{
					name: `fieldDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Description.`,
				},
				{
					name: `fieldDate`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due date.`,
				},
				{
					name: `fieldChecklist`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist.`,
				},
				{
					name: `fieldPoints`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Points.`,
				},
				{
					name: `fieldAttachments`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Attachments.`,
				},
				{
					name: `fieldComments`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Comments.`,
				},
				{
					name: `fieldProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Progress.`,
				},
				{
					name: `fieldTags`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Tags.`,
				},
				{
					name: `fieldAssignees`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Assignees.`,
				},
				{
					name: `removeChecklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove item.`,
				},
				{
					name: `addSource`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add source.`,
				},
				{
					name: `removeSource`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove source.`,
				},
				{
					name: `sourceKind`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source kind.`,
				},
				{
					name: `sourceKindItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card.`,
				},
				{
					name: `sourceKindFile`,
					type: `string`,
					optional: true,
					description: `A host word. The default is File.`,
				},
				{
					name: `sourceKindLink`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Link.`,
				},
				{
					name: `sourceTarget`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source target.`,
				},
				{
					name: `sourcePickCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pick a card.`,
				},
				{
					name: `sourceCardHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card id.`,
				},
				{
					name: `sourceFileHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Path or URL.`,
				},
				{
					name: `sourceLinkHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Web address.`,
				},
				{
					name: `sourceLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source label.`,
				},
				{
					name: `sourceLabelHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Label.`,
				},
				{
					name: `clearProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear progress.`,
				},
				{
					name: `fieldStatus`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Status.`,
				},
				{
					name: `fieldGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Group.`,
				},
				{
					name: `fieldDoneLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Done lane.`,
				},
				{
					name: `doneLaneSwitch`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards here count as done.`,
				},
				{
					name: `fieldWipLimit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is WIP limit.`,
				},
				{
					name: `wipNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is None.`,
				},
				{
					name: `fieldNewCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New cards.`,
				},
				{
					name: `newCardsTop`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Top.`,
				},
				{
					name: `newCardsBottom`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Bottom.`,
				},
				{
					name: `saveShortcut`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Saves from any field.`,
				},
				{
					name: `editStart`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Start.`,
				},
				{
					name: `editDue`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due.`,
				},
				{
					name: `editCompleted`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed.`,
				},
				{
					name: `markComplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Mark complete.`,
				},
				{
					name: `removeAssignee`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove {0}.`,
				},
			],
		},
		{
			name: `words`,
			type: `object`,
			default: `BOARD_WORDS`,
			derived: true,
			description: `The words the board paints, rebuilt from BOARD_WORDS and strings on each read. A page does not set it.`,
			fields: [
				{
					name: `refuseNoMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No move to evaluate..`,
				},
				{
					name: `refuseReadOnly`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This board is read-only..`,
				},
				{
					name: `refuseEditing`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Editing is not allowed..`,
				},
				{
					name: `refuseCreating`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Creating is not allowed..`,
				},
				{
					name: `refuseDeleting`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Deleting is not allowed..`,
				},
				{
					name: `refuseColumnReorder`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Columns cannot be reordered..`,
				},
				{
					name: `refuseDragging`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Dragging is not allowed..`,
				},
				{
					name: `refuseCardLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This card is locked..`,
				},
				{
					name: `refuseLeave`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards cannot leave {0}..`,
				},
				{
					name: `refuseEnter`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards cannot enter {0}..`,
				},
				{
					name: `refuseTransition`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moving from {0} to {1} is not allowed..`,
				},
				{
					name: `refuseWip`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} is at its limit of {1}..`,
				},
				{
					name: `refuseRequired`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} requires {1}..`,
				},
				{
					name: `refuseVeto`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This move was refused..`,
				},
				{
					name: `moveCancelled`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move cancelled..`,
				},
				{
					name: `columnFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is column.`,
				},
				{
					name: `boardName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Task board.`,
				},
				{
					name: `boardActions`,
					type: `string`,
					optional: true,
					description: `A host word. The default is More actions.`,
				},
				{
					name: `boardProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board progress.`,
				},
				{
					name: `boardProgressText`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}% · {1} of {2} done.`,
				},
				{
					name: `completedLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed.`,
				},
				{
					name: `newTask`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New task.`,
				},
				{
					name: `editCardHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit card.`,
				},
				{
					name: `editColumnHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit column.`,
				},
				{
					name: `editRowHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit row.`,
				},
				{
					name: `saveEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Save.`,
				},
				{
					name: `createLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Create.`,
				},
				{
					name: `cancelEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cancel.`,
				},
				{
					name: `lockBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock board.`,
				},
				{
					name: `unlockBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlock board.`,
				},
				{
					name: `boardLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board locked.`,
				},
				{
					name: `boardUnlocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board unlocked.`,
				},
				{
					name: `fieldsMenu`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fields.`,
				},
				{
					name: `fieldsCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fields · {0}.`,
				},
				{
					name: `copied`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Copied.`,
				},
				{
					name: `cardFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card.`,
				},
				{
					name: `theBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is the board.`,
				},
				{
					name: `theColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is the column.`,
				},
				{
					name: `unassignedSwimlane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unassigned.`,
				},
				{
					name: `dragPreviewCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} · {1}.`,
				},
				{
					name: `confirmEnter`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Entering {0} needs confirmation..`,
				},
				{
					name: `refuseColumnLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This column is locked..`,
				},
				{
					name: `refuseColumnLockedMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked column cannot be moved..`,
				},
				{
					name: `refuseColumnLockedRemove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked column cannot be removed..`,
				},
				{
					name: `refuseRowLocked`,
					type: `string`,
					optional: true,
					description: `A host word. The default is This row is locked..`,
				},
				{
					name: `refuseRowLockedRemove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is A locked row cannot be removed..`,
				},
				{
					name: `columnUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0} column..`,
				},
				{
					name: `columnAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added {0} column..`,
				},
				{
					name: `columnRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0} column..`,
				},
				{
					name: `rowUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0}..`,
				},
				{
					name: `rowRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0}..`,
				},
				{
					name: `columnMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} column..`,
				},
				{
					name: `cardsMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} cards to {1}..`,
				},
				{
					name: `cardUpdated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Updated {0}..`,
				},
				{
					name: `cardAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added {0}..`,
				},
				{
					name: `cardRemoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Removed {0}..`,
				},
				{
					name: `cardMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0} to {1}..`,
				},
				{
					name: `moveUndone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Change undone..`,
				},
				{
					name: `moveRedone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Change redone..`,
				},
				{
					name: `boardComplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board complete..`,
				},
				{
					name: `boardIncomplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board no longer complete..`,
				},
				{
					name: `lockedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Locked {0}..`,
				},
				{
					name: `unlockedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlocked {0}..`,
				},
				{
					name: `pinnedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pinned {0}..`,
				},
				{
					name: `unpinnedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unpinned {0}..`,
				},
				{
					name: `completedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed {0}..`,
				},
				{
					name: `reopenedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Reopened {0}..`,
				},
				{
					name: `progressAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} at {1}%..`,
				},
				{
					name: `grabbedCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `grabbedColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0} column. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `dropOn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop on {0}, position {1}..`,
				},
				{
					name: `dropColumnAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop as {0} column, position {1}..`,
				},
				{
					name: `collapsedIn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapsed {0} in {1}..`,
				},
				{
					name: `expandedIn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expanded {0} in {1}..`,
				},
				{
					name: `collapsedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapsed {0}..`,
				},
				{
					name: `expandedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expanded {0}..`,
				},
				{
					name: `cardsHiddenName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Hid the cards in {0}..`,
				},
				{
					name: `cardsShownName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Showed the cards in {0}..`,
				},
				{
					name: `menuEdit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit.`,
				},
				{
					name: `menuMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move to.`,
				},
				{
					name: `menuDuplicate`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Duplicate.`,
				},
				{
					name: `menuLock`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock.`,
				},
				{
					name: `menuUnlock`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unlock.`,
				},
				{
					name: `menuDelete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete.`,
				},
				{
					name: `menuAddCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add card.`,
				},
				{
					name: `menuMoveLeft`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move left.`,
				},
				{
					name: `menuMoveRight`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move right.`,
				},
				{
					name: `menuPin`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pin.`,
				},
				{
					name: `menuUnpin`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unpin.`,
				},
				{
					name: `menuFold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold.`,
				},
				{
					name: `menuUnfold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold.`,
				},
				{
					name: `deleteCardHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}?.`,
				},
				{
					name: `deleteCardText`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The card leaves the board. Undo brings it back..`,
				},
				{
					name: `deleteColumnHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete the {0} column?.`,
				},
				{
					name: `deleteColumnEmpty`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The column is empty. Undo brings it back..`,
				},
				{
					name: `deleteColumnOne`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its card goes with it. Undo brings both back..`,
				},
				{
					name: `deleteColumnMany`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its {0} cards go with it. Undo brings them all back..`,
				},
				{
					name: `deleteRowHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}?.`,
				},
				{
					name: `deleteRowEmpty`,
					type: `string`,
					optional: true,
					description: `A host word. The default is The row is empty. Undo brings it back..`,
				},
				{
					name: `deleteRowOne`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its card goes with it. Undo brings both back..`,
				},
				{
					name: `deleteRowMany`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Its {0} cards go with it. Undo brings them all back..`,
				},
				{
					name: `deleteAction`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete.`,
				},
				{
					name: `deleteArchiveAction`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive.`,
				},
				{
					name: `deleteCancel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cancel.`,
				},
				{
					name: `deleteHoldHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Press and hold to confirm.`,
				},
				{
					name: `menuArchive`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive.`,
				},
				{
					name: `archivedColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived columns · {0}.`,
				},
				{
					name: `archivedColumnsNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No archived columns.`,
				},
				{
					name: `archivedName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived {0}..`,
				},
				{
					name: `restoredName`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Restored {0}..`,
				},
				{
					name: `addList`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add column.`,
				},
				{
					name: `newList`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New column.`,
				},
				{
					name: `searchCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Search cards.`,
				},
				{
					name: `filterColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Filter columns.`,
				},
				{
					name: `selectAllColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Select all.`,
				},
				{
					name: `clearAllColumns`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear all.`,
				},
				{
					name: `boardTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Board tools.`,
				},
				{
					name: `undo`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Undo.`,
				},
				{
					name: `redo`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Redo.`,
				},
				{
					name: `foldLanes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold all lanes.`,
				},
				{
					name: `unfoldLanes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold all lanes.`,
				},
				{
					name: `lanesFolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Folded every lane..`,
				},
				{
					name: `lanesUnfolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfolded every lane..`,
				},
				{
					name: `wipCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}/{1}.`,
				},
				{
					name: `wipFull`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Full.`,
				},
				{
					name: `wipOver`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Over.`,
				},
				{
					name: `groupFold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fold group.`,
				},
				{
					name: `groupUnfold`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfold group.`,
				},
				{
					name: `groupFolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Folded {0}..`,
				},
				{
					name: `groupUnfolded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unfolded {0}..`,
				},
				{
					name: `noGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No group.`,
				},
				{
					name: `columnGrouped`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} joined {1}..`,
				},
				{
					name: `columnUngrouped`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} left {1}..`,
				},
				{
					name: `groupMove`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Move {0}.`,
				},
				{
					name: `grabbedGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels..`,
				},
				{
					name: `dropGroupAt`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop {0} at position {1}..`,
				},
				{
					name: `groupMoved`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Moved {0}..`,
				},
				{
					name: `leavesGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} leaves.`,
				},
				{
					name: `columnLeaving`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} leaves {1}..`,
				},
				{
					name: `columnStaying`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} stays in {1}..`,
				},
				{
					name: `printBoard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Print.`,
				},
				{
					name: `exportJson`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Export JSON.`,
				},
				{
					name: `exportCsv`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Export CSV.`,
				},
				{
					name: `fullscreen`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Fullscreen.`,
				},
				{
					name: `exitFullscreen`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Exit fullscreen.`,
				},
				{
					name: `clearFilters`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear search and filters.`,
				},
				{
					name: `cardFiltered`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} is hidden by the search or a filter..`,
				},
				{
					name: `boardNotes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes.`,
				},
				{
					name: `boardNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `notesHeading`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `noteAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Added a note to {0}..`,
				},
				{
					name: `progressAdded`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Posted progress on {0}..`,
				},
				{
					name: `columnDrawer`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column tools.`,
				},
				{
					name: `columnDrawerActive`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column tools · {0} active.`,
				},
				{
					name: `fieldCreated`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created.`,
				},
				{
					name: `createdOn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Created {0}.`,
				},
				{
					name: `createdBy`,
					type: `string`,
					optional: true,
					description: `A host word. The default is By {0}.`,
				},
				{
					name: `laneFallback`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lane.`,
				},
				{
					name: `reorderColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Reorder {0} column.`,
				},
				{
					name: `expandColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Expand {0}.`,
				},
				{
					name: `collapseColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Collapse {0}.`,
				},
				{
					name: `columnTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} column tools.`,
				},
				{
					name: `pinColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pin {0}.`,
				},
				{
					name: `lockColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock {0}.`,
				},
				{
					name: `archiveColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archive {0}.`,
				},
				{
					name: `archivedCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Archived cards · {0}.`,
				},
				{
					name: `editColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit {0}.`,
				},
				{
					name: `deleteColumn`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete {0}.`,
				},
				{
					name: `columnNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {1}.`,
				},
				{
					name: `noMatchingTasks`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No matching tasks.`,
				},
				{
					name: `noTasks`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No tasks.`,
				},
				{
					name: `noCardsMatch`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No cards match this filter..`,
				},
				{
					name: `dropCardHere`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Drop a card here, or add one..`,
				},
				{
					name: `filterCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Filter cards.`,
				},
				{
					name: `searchLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Search {0}.`,
				},
				{
					name: `cardBarTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} card tools.`,
				},
				{
					name: `hideCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Hide cards.`,
				},
				{
					name: `showCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Show cards.`,
				},
				{
					name: `columnTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Column title.`,
				},
				{
					name: `addTask`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add task.`,
				},
				{
					name: `sortLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Sort.`,
				},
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
					name: `shownOfTotal`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} of {1}.`,
				},
				{
					name: `laneProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lane progress.`,
				},
				{
					name: `doneOfTotal`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} of {1} done.`,
				},
				{
					name: `fieldSources`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Sources.`,
				},
				{
					name: `sourceUnavailable`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Unavailable.`,
				},
				{
					name: `priorityMenu`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority.`,
				},
				{
					name: `priorityNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is None.`,
				},
				{
					name: `priorityLow`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Low.`,
				},
				{
					name: `priorityMedium`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Medium.`,
				},
				{
					name: `priorityHigh`,
					type: `string`,
					optional: true,
					description: `A host word. The default is High.`,
				},
				{
					name: `priorityUrgent`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Urgent.`,
				},
				{
					name: `editCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Edit card.`,
				},
				{
					name: `deleteCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Delete card.`,
				},
				{
					name: `lockCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Lock card.`,
				},
				{
					name: `cardNotes`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes.`,
				},
				{
					name: `cardNotesCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Notes · {0}.`,
				},
				{
					name: `completeCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Complete.`,
				},
				{
					name: `cardTools`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card tools.`,
				},
				{
					name: `cardTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card title.`,
				},
				{
					name: `cardDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card description.`,
				},
				{
					name: `addDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is add description.`,
				},
				{
					name: `addTag`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add tag.`,
				},
				{
					name: `dateDue`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due.`,
				},
				{
					name: `dateStart`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Start.`,
				},
				{
					name: `pointsShort`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} pts.`,
				},
				{
					name: `pointsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} points.`,
				},
				{
					name: `checklistSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist, {0} of {1} done.`,
				},
				{
					name: `checklistItems`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist items.`,
				},
				{
					name: `checklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist item.`,
				},
				{
					name: `checklistShare`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0}%.`,
				},
				{
					name: `addChecklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add item.`,
				},
				{
					name: `attachmentsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} attachments.`,
				},
				{
					name: `commentsSpoken`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} comments.`,
				},
				{
					name: `fieldTitle`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Title.`,
				},
				{
					name: `fieldBadge`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Badge.`,
				},
				{
					name: `fieldPriority`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Priority.`,
				},
				{
					name: `fieldDescription`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Description.`,
				},
				{
					name: `fieldDate`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due date.`,
				},
				{
					name: `fieldChecklist`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Checklist.`,
				},
				{
					name: `fieldPoints`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Points.`,
				},
				{
					name: `fieldAttachments`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Attachments.`,
				},
				{
					name: `fieldComments`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Comments.`,
				},
				{
					name: `fieldProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Progress.`,
				},
				{
					name: `fieldTags`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Tags.`,
				},
				{
					name: `fieldAssignees`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Assignees.`,
				},
				{
					name: `removeChecklistItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove item.`,
				},
				{
					name: `addSource`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add source.`,
				},
				{
					name: `removeSource`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove source.`,
				},
				{
					name: `sourceKind`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source kind.`,
				},
				{
					name: `sourceKindItem`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card.`,
				},
				{
					name: `sourceKindFile`,
					type: `string`,
					optional: true,
					description: `A host word. The default is File.`,
				},
				{
					name: `sourceKindLink`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Link.`,
				},
				{
					name: `sourceTarget`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source target.`,
				},
				{
					name: `sourcePickCard`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Pick a card.`,
				},
				{
					name: `sourceCardHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Card id.`,
				},
				{
					name: `sourceFileHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Path or URL.`,
				},
				{
					name: `sourceLinkHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Web address.`,
				},
				{
					name: `sourceLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Source label.`,
				},
				{
					name: `sourceLabelHint`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Label.`,
				},
				{
					name: `clearProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Clear progress.`,
				},
				{
					name: `fieldStatus`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Status.`,
				},
				{
					name: `fieldGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Group.`,
				},
				{
					name: `fieldDoneLane`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Done lane.`,
				},
				{
					name: `doneLaneSwitch`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Cards here count as done.`,
				},
				{
					name: `fieldWipLimit`,
					type: `string`,
					optional: true,
					description: `A host word. The default is WIP limit.`,
				},
				{
					name: `wipNone`,
					type: `string`,
					optional: true,
					description: `A host word. The default is None.`,
				},
				{
					name: `fieldNewCards`,
					type: `string`,
					optional: true,
					description: `A host word. The default is New cards.`,
				},
				{
					name: `newCardsTop`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Top.`,
				},
				{
					name: `newCardsBottom`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Bottom.`,
				},
				{
					name: `saveShortcut`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Saves from any field.`,
				},
				{
					name: `editStart`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Start.`,
				},
				{
					name: `editDue`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Due.`,
				},
				{
					name: `editCompleted`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Completed.`,
				},
				{
					name: `markComplete`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Mark complete.`,
				},
				{
					name: `removeAssignee`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Remove {0}.`,
				},
			],
		},
	],
	slots: [
		{
			name: `toolbar`,
			description: `On the toolbar, after the archive, the progress and the Fields menu, and before undo and redo. The toolbar stays shown while the slot is filled.`,
		},
		{
			name: `editor`,
			description: `Forwarded into ui-task-edit's extra slot. One slot serves every form, card and lane, edit and create. The app shows its content by the kind from task-board:editor-open.`,
		},
	],
	cssVars: [
		{
			name: `--task-board-bar-fill`,
			default: `color-mix(in oklab, var(--background-panel, Canvas) 72%, transparent)`,
			description: `The toolbar's fill and a swimlane head's, frosted with --popup-glass-blur. The column tools drawer lays it over the page ground a shade darker.`,
		},
		{
			name: `--task-board-cols`,
			default: `1`,
			description: `How many lanes the row holds. The board writes it on every lane sync, at least 1.`,
		},
		{
			name: `--task-board-tracks`,
			default: `repeat(var(--task-board-cols, 1), minmax(var(--task-column-min-inline-size, 0), 1fr))`,
			description: `Grid tracks for a grouped flat board. The board writes them on its host on every lane sync, so the lane minimum they read is the host's. A folded lane's track is the rail.`,
		},
		{
			name: `--task-board-group-color`,
			default: `transparent`,
			description: `The group rule and its label. A group cell sets it from the band's color.`,
		},
		{
			name: `--task-card-gap`,
			default: `var(--space-3, 0.5rem)`,
			description: `Gap between the rows of a card. Compact density sets var(--space-2, 0.25rem). It stays under --task-column-gap in both densities.`,
		},
		{
			name: `--task-column-gap`,
			default: `var(--space-4, 0.75rem)`,
			description: `Gap between a lane's head, cards and foot, and between the cards. Compact density sets var(--space-3, 0.5rem).`,
		},
		{
			name: `--task-board-gap`,
			default: `var(--space-5, 1rem)`,
			description: `Gap between lanes, and between swimlane rows. Compact density sets var(--space-4, 0.75rem).`,
		},
		{
			name: `--task-column-min-inline-size`,
			default: `17rem`,
			description: `Default lane min-inline-size. It holds the head and a card at the surface padding. More lanes than fit scroll the board. A column minInlineSize is an inline style on that host and overrides this token for that lane. Under 36rem the lanes stack full width. On paper no lane keeps a minimum, its own included, so a row of lanes shares the page width.`,
		},
		{
			name: `--task-column-max-inline-size`,
			default: `none`,
			description: `Lane max. none leaves the track uncapped.`,
		},
		{
			name: `--task-column-rail-size`,
			default: `3rem`,
			description: `Inline size of a folded lane in the row.`,
		},
		{
			name: `--task-column-pad-block`,
			default: `var(--space-3, 0.5rem)`,
			description: `Block padding of a lane. Compact density sets var(--space-2, 0.25rem).`,
		},
		{
			name: `--task-column-pad-inline`,
			default: `var(--space-4, 0.75rem)`,
			description: `Inline padding of a lane. Compact density sets var(--space-3, 0.5rem).`,
		},
		{
			name: `--task-column-radius`,
			default: `var(--radius-md, 0.5rem)`,
			description: `Column face radius.`,
		},
		{
			name: `--task-column-bg`,
			default: `color-mix(in oklch, var(--background-panel) 78%, transparent)`,
			description: `Column face background.`,
		},
		{
			name: `--task-card-pad-block`,
			default: `var(--space-3, 0.5rem)`,
			description: `Block padding of a card. Compact density sets var(--space-2, 0.25rem).`,
		},
		{
			name: `--task-card-pad-inline`,
			default: `var(--space-4, 0.75rem)`,
			description: `Inline padding of a card. Compact density sets var(--space-3, 0.5rem).`,
		},
		{
			name: `--task-card-radius`,
			default: `var(--radius-sm, 0.25rem)`,
			description: `Card face radius.`,
		},
		{
			name: `--task-card-bg`,
			default: `light-dark(color-mix(in oklab, var(--background-panel, Canvas) 55%, oklch(1 0 0)), color-mix(in oklab, var(--background-panel, Canvas) 95%, var(--text-main)))`,
			description: `Card face background. Near white in a light scheme, a step lighter than the lane in a dark one.`,
		},
		{
			name: `--task-card-border`,
			default: `color-mix(in oklab, var(--text-main) 12%, transparent)`,
			description: `Card hairline.`,
		},
		{
			name: `--task-card-border-hover`,
			default: `color-mix(in oklab, var(--text-main) 22%, transparent)`,
			description: `Card hairline while the pointer is over it, and the hairline of a dragged card.`,
		},
		{
			name: `--task-card-shadow`,
			default: `inset 0 1px 0 light-dark(oklch(1 0 0 / 0.6), oklch(1 0 0 / 0.05)), 0 1px 2px light-dark(oklch(0 0 0 / 0.06), oklch(0 0 0 / 0.32)), 0 2px 8px -2px light-dark(oklch(0 0 0 / 0.08), oklch(0 0 0 / 0.28))`,
			description: `Card lift: a top highlight and two soft drops.`,
		},
		{
			name: `--task-card-shadow-hover`,
			default: `inset 0 1px 0 light-dark(oklch(1 0 0 / 0.6), oklch(1 0 0 / 0.07)), 0 2px 4px light-dark(oklch(0 0 0 / 0.08), oklch(0 0 0 / 0.36)), 0 8px 20px -6px light-dark(oklch(0 0 0 / 0.14), oklch(0 0 0 / 0.44))`,
			description: `Card lift while the pointer is over it.`,
		},
		{
			name: `--task-board-drop`,
			default: `var(--focus-ring-color, var(--teal, var(--cyan)))`,
			description: `Insert-bar colour.`,
		},
		{
			name: `--task-card-selected-ring`,
			default: `var(--cyan, var(--teal))`,
			description: `Border colour of a selected card.`,
		},
		{
			name: `--task-card-focus-ring`,
			default: `var(--focus-ring-color, var(--teal, var(--cyan)))`,
			description: `Outline of a :focus-visible card.`,
		},
		{
			name: `--task-card-drag-shadow`,
			default: `0 0 0 1px var(--task-card-border-hover), 0 4px 8px light-dark(oklch(0 0 0 / 0.1), oklch(0 0 0 / 0.4)), 0 16px 32px -8px light-dark(oklch(0 0 0 / 0.2), oklch(0 0 0 / 0.56))`,
			description: `Shadow of a card while it is dragged.`,
		},
		{
			name: `--task-board-motion`,
			default: `var(--duration-fast, 0.18s)`,
			description: `Column and insert-bar transition duration.`,
		},
		{
			name: `--task-column-status`,
			default: `transparent`,
			description: `Top-border colour of a lane. A lane with a statusType points it at --task-column-status- plus that word. Empty status leaves it transparent.`,
		},
		{
			name: `--task-column-status-todo`,
			default: `var(--text-muted)`,
			description: `Status colour for statusType todo.`,
		},
		{
			name: `--task-column-status-progress`,
			default: `var(--focus-ring-color, var(--teal, var(--cyan)))`,
			description: `Status colour for statusType progress.`,
		},
		{
			name: `--task-column-status-done`,
			default: `var(--text-muted)`,
			description: `Status colour for statusType done.`,
		},
		{
			name: `--task-column-status-blocked`,
			default: `var(--color-danger)`,
			description: `Status colour for statusType blocked.`,
		},
		{
			name: `--task-column-status-deferred`,
			default: `var(--color-warning)`,
			description: `Status colour for statusType deferred.`,
		},
		{
			name: `--task-column-status-canceled`,
			default: `var(--text-muted)`,
			description: `Status colour for statusType canceled.`,
		},
		{
			name: `--task-board-swimlane-size`,
			default: `auto`,
			description: `The sheet sets it to auto. No rule reads it.`,
		},
		{
			name: `--task-board-scrollbar`,
			default: `auto`,
			description: `The sheet sets it to auto. No rule reads it.`,
		},
		{
			name: `--task-board-screen-room-inline`,
			default: `clamp(var(--space-4, 0.75rem), 0.25rem + 2.5cqi, var(--space-12, 4rem))`,
			description: `On the whole screen, the room between the screen's side edges and the board. It grows with the screen's width, and a notch's safe area widens it.`,
		},
		{
			name: `--task-board-screen-room-block`,
			default: `clamp(var(--space-4, 0.75rem), 0.25rem + 1.5cqi, var(--space-9, 2.5rem))`,
			description: `On the whole screen, the room above and below the board. It grows with the screen's width, and a notch's safe area widens it.`,
		},
		{
			name: `--task-board-screen-measure`,
			default: `120rem`,
			description: `On the whole screen, the widest the board grows, its room included, unless its lanes need more at their minimum width and a gap each. A wider screen centers it.`,
		},
		{
			name: `--task-column-fold-turn`,
			default: `-90deg`,
			description: `Set on each lane in the row, so the fold chevron points at the row's start. dir rtl sets 90deg. A board stacked under 36rem sets 0deg.`,
		},
	],
	events: [
		{
			name: `task-board:move`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				fromIndex: `number`,
				toIndex: `number`,
			},
		},
		{
			name: `task-board:card-create`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
			},
		},
		{
			name: `task-board:card-update`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				patch: `object`,
			},
		},
		{
			name: `task-board:card-delete`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
			},
		},
		{
			name: `task-board:column-create`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				fromIndex: `number`,
				toIndex: `number`,
			},
		},
		{
			name: `task-board:column-update`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				patch: `object`,
			},
		},
		{
			name: `task-board:column-delete`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				fromIndex: `number`,
				toIndex: `number`,
			},
		},
		{
			name: `task-board:refused`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				rule: `string`,
				reason: `string`,
				failedFields: `array`,
				ids: `array`,
				patch: `object`,
				fromIndex: `number`,
				toIndex: `number`,
			},
		},
		{
			name: `task-board:column-reorder`,
			data: {
				columns: `array`,
				id: `string`,
				from: `number`,
				to: `number`,
				group: `string`,
				ids: `array`,
			},
		},
		{
			name: `task-board:change`,
			data: {
				items: `array`,
				id: `string`,
				lane: `string`,
				kind: `string`,
				ids: `array`,
			},
		},
		{
			name: `task-board:confirm`,
			data: {
				id: `string`,
				from: `string`,
				to: `string`,
				ids: `array`,
				rule: `string`,
				reason: `string`,
			},
		},
		{
			name: `task-board:history`,
			data: {
				direction: `string`,
				label: `string`,
				canUndo: `boolean`,
				canRedo: `boolean`,
			},
		},
		{
			name: `task-board:export`,
			data: {
				format: `string`,
				filename: `string`,
				mime: `string`,
				body: `string`,
			},
		},
		{
			name: `task-board:copy`,
			data: {
				text: `string`,
			},
		},
		{
			name: `task-board:select`,
			data: {
				id: `string`,
				item: `object`,
				lane: `string`,
				ids: `array`,
				items: `array`,
				additive: `boolean`,
				range: `boolean`,
			},
		},
		{
			name: `task-board:selection-change`,
			data: {
				ids: `array`,
				items: `array`,
				added: `array`,
				removed: `array`,
				reason: `string`,
			},
		},
		{
			name: `task-board:drag-start`,
			data: {
				id: `string`,
				label: `string`,
				from: `string`,
				clientX: `number`,
				clientY: `number`,
				index: `number`,
			},
		},
		{
			name: `task-board:drag-move`,
			data: {
				id: `string`,
				label: `string`,
				from: `string`,
				to: `string`,
				clientX: `number`,
				clientY: `number`,
				index: `number`,
			},
		},
		{
			name: `task-board:drag-end`,
			data: {
				id: `string`,
				label: `string`,
				from: `string`,
				to: `string`,
				clientX: `number`,
				clientY: `number`,
				index: `number`,
				cancelled: `boolean`,
			},
		},
		{
			name: `task-board:drag-cancel`,
			data: {
				id: `string`,
				label: `string`,
				from: `string`,
				to: `string`,
				clientX: `number`,
				clientY: `number`,
				index: `number`,
				cancelled: `boolean`,
			},
		},
		{
			name: `task-board:card-activate`,
			data: {
				id: `string`,
				item: `object`,
				lane: `string`,
			},
		},
		{
			name: `task-board:card-context-menu`,
			data: {
				id: `string`,
				item: `object`,
				lane: `string`,
				clientX: `number`,
				clientY: `number`,
			},
		},
		{
			name: `task-board:source-open`,
			data: {
				origin: `object`,
				item: `object`,
				index: `number`,
				revealed: `boolean`,
			},
		},
		{
			name: `task-board:swimlane-collapse`,
			data: {
				id: `string`,
				collapsed: `boolean`,
			},
		},
		{
			name: `task-board:column-collapse`,
			data: {
				id: `string`,
				collapsed: `boolean`,
				swimlaneId: `string`,
			},
		},
		{
			name: `task-board:column-cards`,
			data: {
				id: `string`,
				cardsHidden: `boolean`,
			},
		},
		{
			name: `task-board:complete`,
			data: {
				completed: `boolean`,
			},
		},
		{
			name: `task-board:lane-complete`,
			data: {
				id: `string`,
				completed: `boolean`,
			},
		},
		{
			name: `task-board:fields`,
			data: {
				fields: `array`,
			},
		},
		{
			name: `task-board:lock`,
			data: {
				locked: `boolean`,
			},
		},
		{
			name: `task-board:lane-sort`,
			data: {
				id: `string`,
				swimlane: `string`,
				field: `string`,
				direction: `string`,
			},
		},
		{
			name: `task-board:group-collapse`,
			data: {
				id: `string`,
				collapsed: `boolean`,
			},
		},
		{
			name: `task-board:column-group`,
			data: {
				id: `string`,
				group: `string`,
				from: `string`,
			},
		},
		{
			name: `task-board:card-archive`,
			data: {
				id: `string`,
				item: `object`,
				archived: `boolean`,
			},
		},
		{
			name: `task-board:column-archive`,
			data: {
				id: `string`,
				item: `object`,
				archived: `boolean`,
			},
		},
		{
			name: `task-board:column-context-menu`,
			data: {
				id: `string`,
				column: `object`,
				swimlaneId: `string|null`,
				clientX: `number`,
				clientY: `number`,
			},
		},
		{
			name: `task-board:toolbar-action`,
			data: {
				action: `string`,
			},
		},
		{
			name: `task-board:column-action`,
			data: {
				action: `string`,
				id: `string`,
				swimlaneId: `string`,
				column: `object`,
			},
		},
		{
			name: `task-board:card-action`,
			data: {
				action: `string`,
				id: `string`,
				item: `object`,
				lane: `string`,
			},
		},
		{
			name: `task-board:editor-action`,
			data: {
				action: `string`,
				id: `string`,
				kind: `string`,
				draft: `object`,
			},
		},
		{
			name: `task-board:editor-open`,
			data: {
				kind: `string`,
				id: `string`,
			},
		},
		{
			name: `task-board:search`,
			data: {
				query: `string`,
			},
		},
		{
			name: `task-board:column-search`,
			data: {
				query: `string`,
			},
		},
		{
			name: `task-board:column-filter`,
			data: {
				values: `array`,
			},
		},
		{
			name: `task-board:print`,
		},
		{
			name: `task-board:column-add`,
		},
		{
			name: `task-board:card-add`,
			data: {
				lane: `string`,
				swimlaneId: `string`,
				at: `string`,
			},
		},
		{
			name: `task-board:row-action`,
			data: {
				action: `string`,
				id: `string`,
				row: `object`,
			},
		},
		{
			name: `task-board:row-sort`,
			data: {
				id: `string`,
				field: `string`,
				direction: `string`,
			},
		},
		{
			name: `task-board:swimlane-update`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				patch: `object`,
			},
		},
		{
			name: `task-board:swimlane-delete`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				kind: `string`,
				fromIndex: `number`,
				toIndex: `number`,
			},
		},
		{
			name: `task-board:column-tools`,
			data: {
				expanded: `boolean`,
			},
		},
		{
			name: `task-board:note-add`,
			data: {
				scope: `string`,
				id: `string`,
				note: `object`,
			},
		},
		{
			name: `task-board:notes`,
			data: {
				scope: `string`,
				id: `string`,
				item: `object|null`,
				notes: `array`,
				label: `string`,
				readOnly: `boolean`,
				component: `HTMLElement`,
			},
		},
	],
	methods: [
		{
			name: `undo`,
			returns: `boolean`,
			description: `Apply the previous command and announce it. A read-only board, or an empty undo stack, returns false.`,
		},
		{
			name: `redo`,
			returns: `boolean`,
			description: `Apply the next command and announce it. A read-only board, or an empty redo stack, returns false.`,
		},
		{
			name: `clearHistory`,
			returns: `void`,
			description: `Drop both stacks and any open capture. Does not revert the board.`,
		},
		{
			name: `serializeState`,
			returns: `object`,
			description: `Plain copy of the data this board owns: columns, cards, swimlanes, order, which rows are collapsed, the selection, focus, and when the board was made and by whom. A class such as cardComponent is not data and is not included.`,
		},
		{
			name: `restoreState`,
			params: [
				{
					name: `data`,
					type: `object`,
					description: `From serializeState or exportToJSON.`,
				},
			],
			returns: `boolean`,
			description: `Put a document back. Keys that are absent stay as they are, so a host can restore only the selection or only the collapsed rows. tasks is accepted as the export name for the card list. Returns false when data is not an object.`,
		},
		{
			name: `exportToJSON`,
			returns: `object`,
			description: `Columns, master cards, swimlanes, column groups, and when the board was made and by whom. Not the filtered view.`,
		},
		{
			name: `findItem`,
			params: [
				{
					name: `id`,
					description: `Identity on the board's data key.`,
				},
			],
			returns: `object|null`,
			description: `The master card with that identity, or null. A blank identity matches nothing.`,
		},
		{
			name: `selectAll`,
			returns: `void`,
			description: `Select every painted card key, stamp the selection, and sync the painted cards.`,
		},
		{
			name: `setSelected`,
			params: [
				{
					name: `ids`,
					type: `Array<string>`,
					description: `Identities.`,
				},
			],
			returns: `void`,
			description: `Replace the selection with ids, then drop any archived or missing id. A filtered member may be named: it stays selected and stays off the action list until the filter shows it. The stamp still walks the master, so an archived card is marked unselected.`,
		},
		{
			name: `addCard`,
			params: [
				{
					name: `item`,
					type: `object`,
					description: `Card fields. A missing identity is assigned.`,
				},
				{
					name: `laneId`,
					description: `Column the card joins.`,
				},
				{
					name: `index`,
					type: `number`,
					optional: true,
					description: `Place among that lane's cards. A missing index adds the card at the end.`,
				},
			],
			returns: `object|null`,
			description: `Add a card to a lane. A locked column or row, or a move the board refuses, adds nothing and returns null. Otherwise returns the card record.`,
		},
		{
			name: `updateCard`,
			params: [
				{
					name: `id`,
					description: `Card identity.`,
				},
				{
					name: `patch`,
					type: `object`,
					description: `Fields to copy onto the card. id is left as it is.`,
				},
			],
			returns: `boolean`,
			description: `Copy a patch onto a card. Returns false when the card is missing, the patch is not an object, a locked column or row refuses it, or the board refuses the move.`,
		},
		{
			name: `removeCard`,
			params: [
				{
					name: `id`,
					description: `Card identity.`,
				},
			],
			returns: `boolean`,
			description: `Remove a card. Returns false when it is missing, a locked column or row holds it, or the board refuses the move.`,
		},
		{
			name: `addList`,
			returns: `object|null`,
			description: `The toolbar's Add column. With createInEditor, the column editor opens on a draft and Create adds it. Otherwise the column is added at the end and its title opens. A board without columnAddable, or a read-only board, adds nothing. A cancelable task-board:column-add goes first, so an app that adds its own way prevents it and the board adds nothing. Returns the new column, or null when the editor opened or the add was refused.`,
		},
		{
			name: `activateCard`,
			params: [
				{
					name: `id`,
					description: `Card identity.`,
				},
			],
			returns: `boolean`,
			description: `Open the card: emit task-board:card-activate. Opening leaves the selection and the editors alone. A missing card returns false.`,
		},
		{
			name: `setColumnLocked`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Column id.`,
				},
				{
					name: `locked`,
					type: `boolean`,
					description: `The new state.`,
				},
			],
			returns: `boolean`,
			description: `Lock or unlock a column. A locked column holds its place when others reorder and takes no card moves and no edits except unlocking. Returns whether it landed.`,
		},
		{
			name: `setColumnPinned`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Column id.`,
				},
				{
					name: `pinned`,
					type: `boolean`,
					description: `The new state.`,
				},
			],
			returns: `boolean`,
			description: `Pin or unpin a column. A pinned column keeps its index, scrolls with the other lanes, and no reorder moves it. A locked column refuses the pin. Returns whether it landed.`,
		},
		{
			name: `setCardCompleted`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Card id.`,
				},
				{
					name: `completed`,
					type: `boolean`,
					description: `The new state.`,
				},
			],
			returns: `boolean`,
			description: `Mark a card done or not, through updateCard, so the gate and the history see it and one undo puts it back. Its progress is left as it is. Returns whether it landed.`,
		},
		{
			name: `setCardProgress`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Card id.`,
				},
				{
					name: `percent`,
					type: `number`,
					description: `The new percent.`,
				},
			],
			returns: `boolean`,
			description: `Set a card's progress through updateCard, a whole percent held to 0–100. A value that is not a number is stored as 0. Its done mark is left as it is. Returns whether it landed.`,
		},
		{
			name: `columns`,
			returns: `Array<Element>`,
			description: `The painted lanes, in painted order: the flat lane list, then each swimlane row's lanes in row order. It reads the lists' drawn rows, so it never walks the cards under the lanes.`,
		},
		{
			name: `cardById`,
			params: [
				{
					name: `id`,
					description: `Card identity.`,
				},
			],
			returns: `Element|null`,
			description: `The painted card with that identity, or null while it is not drawn.`,
		},
		{
			name: `setColumnCollapsed`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Column id.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					description: `The new state.`,
				},
				{
					name: `swimlaneId`,
					type: `string`,
					optional: true,
					description: `The row, in a swimlane grid.`,
				},
			],
			returns: `boolean`,
			description: `Fold or open a column. Given a swimlane in a swimlane grid, only that row's cell folds. With no swimlane, or no grid, the whole column folds. Returns whether anything changed.`,
		},
		{
			name: `setColumnCardsHidden`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Column id.`,
				},
				{
					name: `hidden`,
					type: `boolean`,
					description: `Whether the cards fold away.`,
				},
			],
			returns: `boolean`,
			description: `Fold a column's cards away, or show them. The lane keeps its title bar, its tools and its fold, and its frame closes to them. A view flag like collapsed: it is not an edit, so a locked or read-only board still folds, and it takes no undo. It rides on the column descriptor, so serializeState keeps it. Returns whether anything changed.`,
		},
		{
			name: `setQuery`,
			params: [
				{
					name: `value`,
					type: `string`,
					description: `The query. An empty string shows every card.`,
				},
			],
			returns: `void`,
			description: `Search the board: write the query onto the board and every painted column. The column hides the cards the query misses; the tag filter still applies. A page routes a hashtag here. A change emits task-board:search with the query.`,
		},
		{
			name: `addNote`,
			params: [
				{
					name: `scope`,
					type: `string`,
					description: `board, column, row or card.`,
				},
				{
					name: `id`,
					type: `*`,
					description: `The column, swimlane or card id. An empty string is the board.`,
				},
				{
					name: `draft`,
					type: `object`,
					description: `What was written: kind, title and text.`,
				},
			],
			returns: `object|null`,
			description: `Add a note or a progress report to one scope. task-board:note-add goes first and is cancelable: a host that keeps notes itself prevents it, writes the note its own way and hands the notes back. Otherwise a lane's, a row's and a card's note lands through their update, one undoable step, and the board's own lands in notes. A read-only board, a locked scope and an unfinished draft add nothing.`,
		},
	],
	sections: [
		{
			title: `Event timing`,
			body: `Each event fires inside the gesture, while the press or the drag is still open and a cancel can still stop the write, or after the fact, once the write has landed. Cancelable is yes only when the emit passes cancelable: true.

| Event | Fires | Cancelable |
| --- | --- | --- |
| \`task-board:move\` | inside the gesture | yes |
| \`task-board:card-create\` | inside the gesture | yes |
| \`task-board:card-update\` | inside the gesture | yes |
| \`task-board:card-delete\` | inside the gesture | yes |
| \`task-board:column-create\` | inside the gesture | yes |
| \`task-board:column-update\` | inside the gesture | yes |
| \`task-board:column-delete\` | inside the gesture | yes |
| \`task-board:refused\` | after the fact | no |
| \`task-board:column-reorder\` | after the fact | no |
| \`task-board:change\` | after the fact | no |
| \`task-board:confirm\` | after the fact | no |
| \`task-board:history\` | after the fact | no |
| \`task-board:export\` | inside the gesture | yes |
| \`task-board:copy\` | after the fact | no |
| \`task-board:select\` | inside the gesture | no |
| \`task-board:selection-change\` | after the fact | no |
| \`task-board:drag-start\` | inside the gesture | yes |
| \`task-board:drag-move\` | inside the gesture | no |
| \`task-board:drag-end\` | after the fact | no |
| \`task-board:drag-cancel\` | after the fact | no |
| \`task-board:card-activate\` | inside the gesture | no |
| \`task-board:card-context-menu\` | inside the gesture | yes |
| \`task-board:source-open\` | after the fact | no |
| \`task-board:swimlane-collapse\` | after the fact | no |
| \`task-board:column-collapse\` | after the fact | no |
| \`task-board:column-cards\` | after the fact | no |
| \`task-board:complete\` | after the fact | no |
| \`task-board:lane-complete\` | after the fact | no |
| \`task-board:fields\` | inside the gesture | yes |
| \`task-board:lock\` | inside the gesture | yes |
| \`task-board:lane-sort\` | inside the gesture | yes |
| \`task-board:group-collapse\` | inside the gesture | yes |
| \`task-board:column-group\` | inside the gesture | yes, except undo and redo |
| \`task-board:card-archive\` | inside the gesture | yes |
| \`task-board:column-archive\` | inside the gesture | yes |
| \`task-board:column-context-menu\` | inside the gesture | yes |
| \`task-board:toolbar-action\` | inside the gesture | no |
| \`task-board:column-action\` | inside the gesture | no |
| \`task-board:card-action\` | inside the gesture | no |
| \`task-board:editor-action\` | inside the gesture | no |
| \`task-board:editor-open\` | inside the gesture | yes |
| \`task-board:search\` | after the fact | no |
| \`task-board:column-search\` | after the fact | no |
| \`task-board:column-filter\` | after the fact | no |
| \`task-board:print\` | inside the gesture | yes |
| \`task-board:column-add\` | inside the gesture | yes |
| \`task-board:card-add\` | inside the gesture | yes |
| \`task-board:row-action\` | inside the gesture | no |
| \`task-board:row-sort\` | inside the gesture | yes |
| \`task-board:swimlane-update\` | inside the gesture | yes |
| \`task-board:swimlane-delete\` | inside the gesture | yes |
| \`task-board:column-tools\` | after the fact | no |
| \`task-board:note-add\` | inside the gesture | yes |
| \`task-board:notes\` | inside the gesture | no |

task-board:select fires inside the press and names the painted selection. task-board:selection-change fires once per turn, in a microtask after the turn's selection writes land. The reason is the turn's first route: click, toggle, range, reveal, all, clear, set, restore, mode, prune, undo, redo. ids and items are the whole selection in board order, a filtered-out card included. added and removed are the ids that joined and left since the last announce. An unchanged set emits nothing. The board writes item.selected onto its raw items and does not notify state, so a host subscribes to task-board:selection-change, never to the items.N.selected path.

columns() is the drawn lanes in painted order: the lane list, then each swimlane row's lanes in row order.`,
		},
		{
			title: `Bar and lock`,
			body: `The bar is one flat row: the icon, the title and the line under it, then the people, then its end: the created calendar while the board names createdAt, the ⋯ menu while it has rows, and the full screen tool. A board with none of these shows no bar. The title keeps 11rem, so on a narrow board the people and the end wrap to a row under it. The toolbar under the bar leads with the column tools toggle, then the archive, the progress and the Fields menu, the toolbar slot, undo and redo, print and the exports, the app's tools as an sm tool strip, then the notes badge and, on a board with no bar, the full screen tool, as the last group. The drawer under it holds the card search, fold and unfold every lane, the column filter, and Add column last. See Column tools. variant enclosed draws the bar's border, fill and padding. variant open leaves the title on the page. With a heading, the shell section is the region, named by the heading, and the host carries no role. Without one the host is a region named Task board.

The lock is a row of the bar's ⋯ menu (barActions), offered while lockable is set. A press emits a cancelable task-board:lock { locked } and then writes locked. setLocked(locked) does the same from code. While locked the board is read-only, as with readOnly (see Read-only), and the lock reads Unlock board. readOnly is the page's permission: while it is set no lock is offered, and a viewer cannot unlock a board the page made read-only.

While a lazy board has not loaded, the body holds a 12rem placeholder and the host carries data-board-hold, so a titled board shows its bar at once.`,
		},
		{
			title: `Progress`,
			body: `trackProgress (default false, which leaves a board as it was) turns progress on. A card's progress is a whole percent, 0 to 100, and completed is its own done mark (core/board/progress.js reads both; docs/library/board/progress.md). A card is done when it is marked completed or when it sits in a column whose statusType is 'done'. That lane does not write the card's flag. So a To do, Doing, Done board completes when every card is in Done or marked complete. A done card counts 100, any other card its own percent or 0.

While tracking, every card shows its progress row led by a complete check (pressed and disabled in a done column), every column header shows a check once all its cards are done, a slim bar and done/total, and the board shows its percent, done of total and a Completed badge above the lanes. A column and the board take data-completed when every card in them is done. Every rollup is derived on every change and never stored: the board writes progress, progressDone, progressTotal and completed for a page to read, not to bind. In a swimlane grid a cell counts its own cards; the events count a column across every row.

task-board:lane-complete { id, completed } and task-board:complete { completed } fire when a completion changes, never on the first sync or when tracking turns on. The check lands through task-card:edit as one undoable step. setCardCompleted(id, completed) and setCardProgress(id, percent) do the same from code (a percent past either end is held there) and announce the change; progress, completed, fields, checklist, the date keys, storyPoints and locked are all undoable. The edit dialog shows a Progress slider (step 1) with a clear on every card. While tracking it adds a Completed switch, and saves completed only then. task-board:card-context-menu is cancelable. With cardMenu the board opens its own menu unless a listener cancels the event; otherwise a host wires the event itself. See Card menu.`,
		},
		{
			title: `Field map`,
			body: `fields is the board's field map, the same { kind, key?, label? } entries a card takes. A card's own fields wins; a card with none paints the board's, and null leaves every card its built-in face. fieldsMenu (default false) puts a Fields menu above the lanes: one multiple pick over the kinds (FIELD_KINDS from ui-task-card), reading Fields · N. A pick builds the next map with mapForKinds, which keeps the entries the map already holds, with their key, label and meta order, and adds new kinds in zone order. It asks first with a cancelable task-board:fields { fields }; a refused pick puts the menu back. A read-only board shows no menu.`,
		},
		{
			title: `Locks and pins`,
			body: `Two column flags hold a column's place. pinned keeps a column at its index: it stays in the row and scrolls with the other lanes, and no reorder moves it. locked keeps its index too, and also refuses every card move in or out of it and every edit but unlocking. When a free column reorders, the pinned and locked columns stay put and the free ones flow around them. A drop aimed at a held column gives way to the next free slot in the drag's direction. With nothing free past it, the drop takes the nearest free slot back toward the source, so a column dragged onto a locked last lane lands just before it. The pointer aim is resolved from the column that moves, never from the previous aim, so it depends only on where the pointer is. The preview slides each free column to the slot it lands in, so a lane that jumps a held one crosses that lane's full width, and a held column never moves. The pointer preview, the keyboard aim and the drop all resolve through the same rule, so the preview never shows a slot the drop would refuse. The lock check runs on the slot the reorder resolves to, not the one aimed at.

Every column head has a tool strip above the title bar: edit, pin and lock, then the collapse at the strip's end. toolsStretch on the column makes that strip take the head's full inline size, and toolsAlign (start, center, or end; default end) places the icons. Pin and lock are toggle buttons (aria-pressed; the lock icon is lock or lock-open, lit while locked). They emit task-column:pin { id, swimlaneId, pinned } and task-column:lock { id, swimlaneId, locked } with the flipped flag, and the board writes it, so a refused toggle never shows the wrong state. While a column is locked, edit, pin and delete are disabled and unlock stays live. The collapse stays. A pinned or locked column has no grip, because it cannot start a drag.

A pin never floats. A pinned lane is not sticky and takes no offset, so the lanes after it never slide under it while the row scrolls, at any scrollport width. The same holds in a swimlane grid. Lanes carry contain: inline-size, so cards never widen them, and the row never shrinks under the sum of the lane minimums.

A card with locked holds its place: the move gate (core/board/moves.js, rule locked) refuses every drag, reorder and lane change of it, on this board and the schedule board. A block holding a locked card refuses whole. Editing still passes, so it can be unlocked. The card's lock toggle emits task-card:lock { id, locked }, its grip reads as disabled while locked, and the column never arms a drag from it.

setColumnPinned(id, pinned), setColumnLocked(id, locked), and setCardLocked(id, locked) go through updateColumn and updateCard, so the gate and the history see them and one undo reverses them. A locked column refuses setColumnPinned like any other edit. A refused move emits task-board:refused with rule locked.`,
		},
		{
			title: `App tools`,
			body: `toolbarActions, columnActions and cardActions are the app's icon tools, each { id, icon, tooltip, tone?, hoverTone?, pressed?, disabled?, hidden? }. toolbarActions sit in an sm tool strip of their own after print and the exports, before the notes badge and the full screen tool. columnActions sit in every lane's strip before pin and lock, and cardActions in every card's strip before edit and lock. cardEditorActions and columnEditorActions sit in the editor's action row before the board's own tools, so delete stays last, on a card's form or a lane's form, create included. A viewer's board, readOnly or locked, keeps the app's tools.

columnExtraComponent is the app's element class, mounted under each lane's title with { id, swimlaneId } as its state. cardExtraComponent is mounted in each card with { id }. A column descriptor's toolActions, cardToolActions, extraComponent and cardExtraComponent win over the board's, as a column's cardComponent does, and a swimlane cell gets them too. Bind a WebComponent class directly, as \`.state.columnExtraComponent=\${LaneOwner}\`. The template takes it as a value and does not call it. A plain function in that spot is still a computed. A column descriptor's own class still wins, and an assignment from JS still works.

A press emits task-board:toolbar-action { action }, task-board:column-action { action, id, swimlaneId, column }, task-board:card-action { action, id, item, lane }, task-board:row-action { action, id, row }, or task-board:editor-action { action, id, kind, draft }. kind is card, card-create, column or column-create. A row form carries no app editor tools. draft is the form's unsaved values. The lane's task-column:action, the card's task-card:action and the row's task-swimlane:action bubble on beside the board's. task-board:editor-open { kind, id } is cancelable and goes before any form opens. An app that opens its own form prevents it, and editKind is reset. rowActions are the app's tools on every row, and rowExtraComponent is the class under the row's head. A swimlane's own toolActions, extraComponent and show flags win. See Row toolbar.

setQuery emits task-board:search { query }, setColumnQuery emits task-board:column-search { query }, and setColumnFilter(values) emits task-board:column-filter { values }. Each is sent only when its value changes, so Clear filters sends one per value it clears. column-search comes from setColumnQuery and Clear filters only: no control renders the lane-name search. printBoard() sends cancelable task-board:print first, and a prevented print leaves the page's print shut. Add column sends cancelable task-board:column-add before it adds or opens its form. A lane's plus sends cancelable task-board:card-add { lane, swimlaneId, at } before it adds or opens its form.

The toolbar slot sits after the archive, the progress and the Fields menu, and before undo and redo. The toolbar stays shown while it is filled. The editor slot is forwarded into ui-task-edit's extra slot. One slot serves every form, so the app shows its content by the kind from editor-open.`,
		},
		{
			title: `Lane show flags`,
			body: `LANE_SHOW_FLAGS, exported from index.js, is the list stampLaneFlags copies from a column onto every lane: showCreated, showNotes, showAdd, showSort, showFilter, showSearch, showEdit, showPin, showLock, showArchive, showCollapse, showCardsToggle, showDelete, showTitle and showFrame. Only false leaves that part out. showSearch is the lane's own search. showTitle false leaves out the title bar. showFrame false drops the border and the fill. The same pass copies the app keys: the column's own toolActions, cardToolActions, extraComponent and cardExtraComponent, else the board's columnActions, cardActions, columnExtraComponent and cardExtraComponent. A swimlane cell gets them too.`,
		},
		{
			title: `Row toolbar`,
			body: `ROW_SHOW_FLAGS, exported from index.js, is showSearch, showAdd, showSort, showFilter, showNotes, showEdit, showLock and showDelete. stampSwimlaneFlags copies them onto every grid row in the same pass as the row's work-in-progress mark. A boolean the row already carries wins. Otherwise rowTools true turns the flag on. A row with no descriptor, a derived row or the unassigned row, gets showNotes, showEdit, showLock and showDelete false. The row's readOnly follows the board. locked follows the descriptor. toolActions is the descriptor's own array, or rowActions. extraComponent is the descriptor's class, or rowExtraComponent. rowQuery and rowTags come from the board's maps, which the row writes and the board keeps across a rebuild. A locked row stamps locked on its cells, so they offer what a locked lane offers. Changing rowTools, rowActions or rowExtraComponent re-stamps the rows.

setRowQuery(id, query) and setRowTags(id, values) write the map and the painted row, and emit nothing. '' and an empty pick forget the row. clearBoardFilters clears both maps and the painted rows, then the board search, the lane-name search and the lane pick.

requestCardAdd(laneId, swimlaneId, at) is the one add path. A read-only board, a locked lane or a locked row emits task-board:refused and adds nothing. Otherwise a cancelable task-board:card-add { lane, swimlaneId, at } goes first. at is start or end. With createInEditor the card form opens and the call returns null. addToRow(rowId) picks the first column, in board order, that sets showAdd, or the first column, and calls requestCardAdd at that column's addPlacement (end, otherwise start).

updateSwimlane(id, patch) mirrors updateColumn: the gate, one undo step in the swimlanes bag, then task-board:change { items, id, lane, kind } with kind swimlane-update. lane is the row id. task-board:swimlane-update can cancel it. A locked row refuses every patch except one that only sets locked to false, so it can be unlocked. The gate treats swimlane-update as an edit. No descriptor returns false.

removeSwimlane(id) removes the descriptor and every card in that row as one undo step, and emits task-board:change with kind swimlane-delete. task-board:swimlane-delete can cancel it. The gate treats that kind as a delete. A locked row refuses. confirmRemoveSwimlane(id, fromEditor) asks first. The heading is Delete {0}?.

rowIsLocked(rowId) reads the descriptor. A move into or out of a locked row is refused, and a card edit in a locked row is refused, the same as a locked lane. sortRow(id, field, direction) sorts every cell of the row as one undo step, skips a locked lane, and refuses a read-only board or a locked row. A cancelable task-board:row-sort { id, field, direction } goes first. openRowEditor(id) opens the row form on ROW_EDIT_FIELDS, which are label, description, priority and assignee. Delete is the form's tool unless showDelete is false, and it is disabled while the row is locked. A locked row and a missing descriptor open nothing.

The board listens on its host and does not stop the row's events. task-swimlane:search writes setRowQuery, :filter writes setRowTags, :add calls addToRow, :sort calls sortRow, :edit-request opens the row form, :lock calls updateSwimlane with the asked locked value, :remove asks confirmRemoveSwimlane, :edit writes that field through updateSwimlane, and :action emits task-board:row-action. Undo restores state.swimlanes with the row's cards.`,
		},
		{
			title: `Swimlane rows act on their own cells`,
			body: `static swimlaneRow is the row class a swimlane grid paints. It is UITaskSwimlane unless a subclass names its own. Rows are found by data-swimlane. stampSwimlaneWip writes the board's childStrings onto each painted row as strings, the same copy its lanes get.

A swimlane grid repeats every column in each row, so a lane id alone no longer names one cell. Every task-column event carries the cell's swimlaneId as well (collapse, add, edit, edit-request, lock, header-drag, header-key), and the board resolves hosts by lane and swimlane (columnFor). Events that carried only the lane id acted on another row: Add in the second row put the card in Unassigned, and Collapse folded the column in every row.

- A plus in a row opens on that row. With createInEditor the card editor's draft already carries the row's swimlane field (the Unassigned row writes none), and Create adds the card there. createInEditor false adds it there at once. Focus lands on the new card once the editor has closed, or at once when the add is immediate.
- Collapse is per cell in a grid. setColumnCollapsed(id, collapsed, swimlaneId) folds one cell; without a swimlane it folds the whole column in every row and clears that column's cell overrides. task-board:column-collapse carries swimlaneId for a cell. Cell overrides round-trip through serializeState / restoreState as collapsedCells [{ laneId, swimlaneId, collapsed }].
- A descriptor edit (title, description, tags, lock) reaches every row's host, not only the first.
- Keyboard focus on a column header stays in its row after a move.
- A focus request waits (a few frames) for a card that is still painting, instead of falling back to the first card on the board. Cards inside a folded column, cell or row are not focus targets.

Lock stays column-wide: a locked column holds its place and refuses cards in every row.

Every lane a row paints is a cell, the Unassigned row's included: ui-task-swimlane sets swimlaneCell on each through rowState, so an Unassigned cell shows no delete strip and folds in height like any other cell.

A row folds with motion. captureSwimlaneFold() reads every row before the fold and playLaneFold() slides them from there on the lane-fold FLIP (a fold that names no lane), so the rows under a folding row move to their new places while its own lanes ease in. task-board:swimlane-collapse { id, collapsed } fires when a row folds, with the next collapsed value. A column-wide fold emits task-board:column-collapse { id, collapsed } and omits swimlaneId. A cell fold includes swimlaneId. The fold bar emits task-board:column-cards { id, cardsHidden } for the whole column. It is not an edit and takes no undo.`,
		},
		{
			title: `Read-only`,
			body: `readOnly refuses every mutation at the move gate (rule read-only): moves, addCard, updateCard, removeCard, the column edits, the pin and lock toggles, and undo and redo. A refused call returns false or null, emits task-board:refused, and records no history, so task-board:history never fires and a host that saves on it saves nothing. The lanes stop offering the edits too: every lane gets readOnly and is not reorderable even with columnReorderable on, the column hides Add, edit, pin, lock and the delete strip, and its grip, and its cards hide pencil, lock, delete and grip, refuse their editors, and paint priority without its menu. The app's tools stay, on the toolbar, the lanes and the cards. The edit dialog never opens, and activating a card opens no title editor. Collapse works, and so does the fold bar. Flipping readOnly rebuilds the lanes and repaints the cards. The flag rides through the column's list rowState, so it never lands on an item or in exportToJSON.`,
		},
		{
			title: `Tab stop`,
			body: `One card is the board's tab stop: Tab enters the board on it, and the arrow keys move the stop from there. The board writes the stop, the selection marks and the grab marks onto painted cards, at each lane sync and again a frame later, once the lanes have painted the cards that sync changed. So a board that is handed its columns and cards after it mounts, through restoreState or by writing columns and items, is reached by Tab as one that mounted with them. A swimlane grid paints a level later and gets a few more frames. That later pass never moves focus: only a move, an add or a delete does. The board host carries no tabindex: a shadow host with one of its own is left out of the Tab order together with everything inside it. board.focus() focuses the frame inside the board, which is where focus goes when a delete leaves no card and no column head to focus, so undo and redo still reach the board.`,
		},
		{
			title: `Long lanes`,
			body: `A lane draws only the cards near its view: its cards sit in a virtual ui-collection, so a lane of hundreds costs what a screenful does. Everything that reaches a card works past what the lane has drawn. Home, End, the arrow keys, scrollToCard and a reveal scroll the lane to a card it has not drawn, aiming again each frame until the card is drawn, then focus it. A card that holds focus stays mounted while its lane scrolls past it, so a reader who scrolls away keeps focus there and an arrow key moves on from that card. A pointer drag passes one card for each card centre it crosses, a card dropped from another lane enters where the pointer is, and the insert mark opens there. A dragged card held at the edge of a lane's card list scrolls the list. A keyboard grab scrolls the lane to its aim before the mark opens there, and the grabbed card keeps focus while the lane moves.`,
		},
		{
			title: `Card and column ids`,
			body: `addCard and addColumn mint card-N and column-N past the highest N the board holds, so a board restored from a saved document never hands out an id a card or column already has. A repeated id made the board focus, select, edit and delete the first card that carried it. restoreState gives every later repeat of a card or column id a fresh one; a column's cards name it by id, so cards filed under a repeated column id stay with the first column. A card's own delete button emits task-card:remove. The board asks when confirmDelete is on, then removes the card through the move gate as one undo step. A locked column refuses it. The Delete key removes the card without asking. Focus moves to the next card. See Delete.`,
		},
		{
			title: `Assignee picker`,
			body: `state.assigneeOptions ({ id?, name, src?, description? }) and state.peopleSearch are handed to the edit dialog every time it opens. peopleSearch is the search. Without it the dialog filters assigneeOptions, and with neither a typed name is added. The id keeps two people with one name apart. See ui-task-edit.`,
		},
		{
			title: `Editor surface`,
			body: `A card or column edit opens ui-task-edit, built on the first request. editorSurface 'modal' opens it as a wide dialog; 'sidebar' opens it in a sheet from the inline end, so the board stays in view. A read-only or locked board never opens it. The card form's Status row lists the board's lanes, from statusOptions, in board order. The card's own lane stays open. A locked lane, or a lane the move gate refuses, is disabled through laneRefuses, the same gate as Move to. Save writes the fields through updateCard, so the move gate and the history see them and one undo puts the whole edit back, then moves the card to the end of the chosen lane when the status changed. The lane it is already in is no move. A refused move leaves the fields written. The column form writes the title when it trims to something, plus the description, sources, priority, people and tags, and only the lane rules that changed: statusType, addPlacement and wipLimit, through copyLaneRules. Clearing a cap the lane holds on its own writes null. Clearing a cap the board declares for that lane writes -1. A board whose wipLimits is one number caps every lane alike, and columnEditFields leaves the WIP row out. The action row is cardEditTools: the card menu's duplicate, archive and delete, through cardMenuRows, as icons, with the same gates. Archive is there only while archivable is on. A lane's row is columnEditTools, delete alone, and it is empty when showDelete is false. A locked lane disables that delete. Delete asks over the open form and closes it only on a yes, so a no keeps the draft. Duplicate and archive call save() first, so the copy, or the card put away, is the card as the form showed it, then take the board's own path. The card edit shows title, status, badge, description, sources, progress, checklist, priority, assignees, tags, start, due and points. A board that tracks progress adds completed. cardEditorFields and columnEditorFields keep the card form and the lane form, new or not, to the rows an app names, so a form never offers a field the app's store drops. A save leaves every field its form does not show as it was. See Checklist and Sources.`,
		},
		{
			title: `Drag aim`,
			body: `Drag aim policy — \`resolveIndex\` from \`dragFrom\`; \`orderAroundHeld\` shifts. \`onMove\` reports only whether the aim changed. A dragged lane aims the slot of the lane under the pointer, and two slots meet halfway across the gap between them, so a lane pressed anywhere and nudged keeps its slot until the pointer crosses into the next one. The click a card or lane drag ends with selects nothing.`,
		},
		{
			title: `Escape`,
			body: `A card grab, a column grab and a group grab are layers while a session is held. Escape cancels that grab through the layer stack and says moveCancelled ("Move cancelled." by default). With no grab, Escape clears the selection and the board claims the key. That clear is reason clear on task-board:selection-change, once the turn lands. With neither, the key is left for the surface around the board. The card and column relays claim a keydown only when the board claimed the relay.`,
		},
		{
			title: `Search`,
			body: `The card search lives in the column tools drawer. searchable (default true) puts an inline ui-search-input there. Off leaves the field out. setQuery(value) writes the board's query and every painted lane's query. The same value writes nothing. handleSearch routes the field's search-input:input through setQuery. A card shows when it matches that query, the lane's own cardQuery, and the lane's tag filter. The board hears task-column:search and task-column:filter and keeps each lane's own search and tag picks by lane slot. It stamps them onto the lane when it builds it, so a lane rebuilt by a column or item change keeps them. A keystroke or a pick in a lane rebuilds no lane. Removing a column or a swimlane row forgets its slots. columnQuery hides lanes whose label or id misses it. No control renders that lane-name search. columnFilter is an icon menu in the drawer of the lane ids to show; empty shows every lane. Neither removes a card, and the progress rollup still counts every card. showColumnFilter, showFoldLanes and showUnfoldLanes each leave that one drawer tool out. The column filter clears its own picks from the clear-all beside Select all. showUndo, showRedo, showPrint, showExportJson and showExportCsv each leave that one toolbar tool out. A group left with no tool is not drawn. Under 22rem the groups share the search's line, the hairline between them drops, and the search grows to 10rem. The arrow keys, Home, End, a shift-range and Select all walk the cards that are showing. A drop among those cards lands at that card's place in the full column, so a hidden card stays where it was. The column count reads n of m while a search or a tag filter is set. A work-in-progress limit counts every card.`,
		},
		{
			title: `Add column`,
			body: `columnAddable (default false) puts Add column in the column tools drawer. createInEditor (default true) opens the column editor on a draft named New column and adds nothing yet. The primary button reads Create (createLabel) while creating is true. Create adds the column with the edited fields as one undo step. Cancel, Escape or close adds nothing, and the editor offers no delete, duplicate or archive while creating. Once that editor has closed and returned focus, the board scrolls the new column into the horizontal scroller and the page and focuses it. createInEditor false adds a column named New column at the end and opens that title, selected. addList() follows the same rule and returns null when the editor opened. addColumn from code adds at once either way. The control hides while the board is read-only, including while it is locked. A gate that refuses the column adds nothing.

A lane's plus follows the same rule. createInEditor opens the card editor on a draft for that lane and, in a swimlane grid, that row. Create adds the card through addCard, so task-board:card-create still fires, at the start when the lane's plus asked for the start and otherwise at the end. A Status change in the form places the card by the destination column's addPlacement. Cancel, Escape or close adds nothing. The reveal and focus wait until task-edit:close. createInEditor false adds the card at once. addCard from code stays immediate.`,
		},
		{
			title: `Card menu`,
			body: `cardMenu (default true) gives a card a menu: Edit, Move to, Duplicate, Archive while archivable, Lock or Unlock, and Delete. A right-click opens it at the pointer, and the ContextMenu key or Shift+F10 under the card. task-board:card-context-menu still fires first and is cancelable; a listener that prevents it keeps this menu closed. columnMenu (default true) gives a lane the same: Edit, Add card, Move left and Move right while columnReorderable, Pin, Lock, Fold, Archive while archivable, and Delete (a grid cell offers Edit, Add card, Lock and Fold), from a right-click on its head, strips or room, or the menu keys on its head, after a cancelable task-board:column-context-menu { id, column, swimlaneId, clientX, clientY }. A card answers its own right-click, so a lane menu never opens from under a card, and a right-click in a field or on a source, or over selected text, keeps the browser's menu (core/board/contextMenu.js). Both menus are one ui-context-menu, built on the first request, whose rows the board writes as it opens (menuItems). Edit opens the edit form on the card, as the card's pencil does. Move to lists every column, keeps the card's swimlane, and disables a column the move gate would refuse, a column group at its cap included, and the column the card is already in. duplicateCard(id) copies the card into the next slot of the same column with a new id, through the same gate as adding a card, so one undo removes the copy. When that gate would refuse the copy (a locked lane or row, or a lane or group at its cap), Duplicate is disabled and its second line says why. A read-only board, and a column the gate refuses, disable the rows that would not land. The lane menu asks the same gate: a row its access or lane rules refuse (canEdit for Edit, Pin, Lock and Archive, canCreate or a lane no card may enter for Add card, canDelete for Delete, canReorderColumns for the moves) is disabled. A lane's required fields leave Add card on while createInEditor is set, because the card form asks for them.`,
		},
		{
			title: `Moves`,
			body: `A change asks the gate first, as a cancelable event. task-board:move covers a reorder, a transfer and a column reorder. detail.data is id, item, from, to and kind, and a column reorder also sends fromIndex and toIndex. A lane's own list reorder sends id '' and item null. task-board:card-create, task-board:card-update, task-board:card-delete, task-board:column-create, task-board:column-update and task-board:column-delete cover those kinds, with patch on an update and fromIndex and toIndex on a column create or delete. A listener that refuses the event stops the change.

A refusal emits task-board:refused with the move, rule and reason, plus failedFields or ids when the gate has them, and records nothing. A landed card change emits task-board:change { items, id, lane, kind }, and ids when the move names more than one card. A landed column reorder emits task-board:column-reorder { columns, id, from, to } with from and to as indexes, plus group and ids when a whole group moved. A lane that leaves its group where it stands sends no column-reorder. See Group moves. A column create, update or delete emits task-board:history and no task-board:change, except a lane delete that takes its cards: that group emits task-board:change. A row edit emits task-board:change with kind swimlane-update, and a row delete with kind swimlane-delete. task-board:swimlane-update and task-board:swimlane-delete can cancel them. See Row toolbar. Entering a confirmOnEnter lane emits task-board:confirm { id, from, to, ids, rule, reason } after the move has landed. task-board:history { direction, label, canUndo, canRedo } fires on the commit and on undo and redo. direction is commit, undo or redo.

A pointer drag emits task-board:drag-start { id, label, from, clientX, clientY, index } on the first frame. It is cancelable, and a refusal aborts before the insert bar. task-board:drag-move { id, label, from, to, clientX, clientY, index } follows the pointer. to is empty when the pointer is over no lane. A drop emits task-board:drag-end with those keys and cancelled false. A cancelled gesture emits task-board:drag-cancel with cancelled true. A click on a card's face, or Enter, emits task-board:card-activate { id, item, lane }: the open event. It leaves the selection and the editors alone. A card's select toggle and a Shift-click emit task-board:select { id, item, lane, ids, items, additive, range }. A double-click on a card's words, or F2, edits them in place. copyOnDblclick emits task-board:copy { text }. downloadJSON and downloadCSV emit task-board:export { format, filename, mime, body }. The event is cancelable. The board saves the file unless the app calls preventDefault.`,
		},
		{
			title: `Group moves`,
			body: `placeGroup(groupId, toIndex) moves that group's lanes as one block and returns whether the group moved. placeColumn(fromIndex, toIndex, leave) reorders one lane and returns whether the reorder landed. leave takes the lane out of its group where it lands, which may be where it stands, and one undo restores its place and its group.

Press a group's band and drag past the threshold to carry the whole group. Its lanes fold to rails while it is carried. Nothing is written to the columns and no fold event fires, and the lanes open where the group lands. It lands only between whole groups and loose lanes. A pinned or locked lane keeps its place, and a group with a held member does not move. The move is one undo step. Escape cancels. A swimlane grid moves the group without folding.

The grip is the ui-icon-button with data-grip. It shows on a group that can move: columnReorderable is on, the board is not read-only, and the run has a place to land. A folded one-lane group is a narrow tab that keeps the grip and the fold, each a 1.25rem face in a 1.75rem box. Space or Enter on the grip grabs the group. The arrow keys aim it, and a slot inside another group is skipped. Home and End jump to either end. Space or Enter drops it. Escape cancels, and focus returns to the grip.

While a lane or a group is aimed, each band moves with the first lane of its run, so a group's band slides with its lanes as they make room. A lane that moves inside its own run leaves that band on the run's tracks. A lane that leaves its group closes the band to the lanes that stay, so the band never spans a lane outside its group, and a group with no other lane keeps its band whole. A carried group's band follows the pointer. A drop of a lane or a group, from the pointer or the keys, lands where the preview drew it: the lanes and bands that made room stay where they are, and the moved lane or group glides into its slot. A dropped group's lanes open from their rails as it lands, and every lane and band glides on that one clock, so a band grows with the lanes under it. A band that lands at another width grows or closes from the width it showed. A lane dropped at the edge of the view lands in its slot without scrolling the lanes. One whose slot lies out of view brings the lanes along in the same glide, its head focused before the glide starts. A cancelled or refused move glides back. While it lands the host carries data-landing, which sets --task-board-motion to 0s for one frame, so no lane, band or swimlane cell replays its move. In a swimlane grid every row makes room as the gripped row does, and a carried lane takes its cell in every row along.

A lane dragged past its group's edge marks the band. The band's rule is dashed, a chip reads "{lane} leaves", and the lane's outline is dashed. The drop takes the lane out of the group. From the keyboard, one arrow step past the run's edge leaves the group, and a step back across the run re-enters it. The same band mark shows for that aim.

task-board:column-reorder carries columns, id, from and to. When a whole group moved it also carries group, the group id, and ids, the lanes it carried. The event is not sent when a lane leaves its group in place. task-board:column-group { id, group, from } is cancelable when a change of group is asked. On undo or redo of a lane that left its group, the event is sent again as a notice that cannot be cancelled, with the membership the step restored: group is the group the lane belongs to after the step, and from is the group it belonged to before the step.`,
		},
		{
			title: `Sources`,
			body: `A card or a lane source emits task-board:source-open. detail.data is origin, item, index and revealed. origin is { kind, id, swimlaneId }. kind is card or column, and swimlaneId is present on a lane source. An item source reveals its card: the board unfolds the swimlane row, the lane and its cards, selects the card, and focuses and scrolls it on the next turn. revealed is true then. A missing card reveals nothing. A card the search or its lane's tag filter hides stays hidden: the filter is left as it is and the board says cardFiltered. revealed is false in both cases. A file or a link is the page's to open, and revealed stays false. itemLabels, one map of every card title by id, go to every lane and every card. The editor's sourceItemOptions are that map in board order, and a card edit leaves out the card itself. A column edit offers every card.`,
		},
		{
			title: `Delete`,
			body: `confirmDelete (default true) asks before a card's delete button, a lane's delete button, and the card menu's Delete. The question is this.choose with hold, so the Delete action answers on a held press. While archivable, a card that could be archived now and a lane that shows Archive (not locked, not archived) get a third answer, Archive (deleteArchiveAction), on a plain press: it archives the card or the lane the way its menu or strip does (task-board:card-archive, task-board:column-archive) instead of deleting. confirmDelete false deletes at once. The Delete and Backspace keys ask only with confirmKeyDelete; otherwise they remove at once, and undo brings the card back. A remove from code never asks. Every lane delete emits task-board:change with kind column-delete, an empty lane's too, so a host that writes deletes on change hears each one. A card delete goes through the move gate as one undo step. Focus lands on the next card, or on the lane head when the lane has no card left, or on the board frame when no card and no lane head remain. A lane delete takes the lane and its cards in one undo step. Focus lands on the next lane's head, or the previous lane's head, or the board frame. A row delete asks with Delete {0}?, then takes the row and its cards in one undo step. confirmRemoveSwimlane closes the row form first when the form asked.`,
		},
		{
			title: `Tags and mentions`,
			body: `Cards emit hashtag:open and mention:open with { value }, the name without its sigil. The events bubble out of the board. A page routes a tag to setQuery, as the Boards demo does. A mention is the page's to handle. The press stays on the token, so the card does not select, drag or edit under it.`,
		},
		{
			title: `Checklist`,
			body: `A check on a card emits task-card:edit with the next checklist, and the board writes it through updateCard, so one undo puts that check back. An editor save writes the whole draft, checklist included, as one undo step. A counted checklist is not on the form, so that save leaves the list as it was.`,
		},
		{
			title: `Column tools`,
			body: `The column tools toggle leads the toolbar. The drawer starts open, and columnToolsExpanded false starts it shut. Its tools fade in as it opens, so a drawer open at load shows them at once. setColumnToolsExpanded(expanded) opens or shuts the drawer and writes columnToolsExpanded. The same value again changes nothing and emits nothing. A change emits task-board:column-tools { expanded }.

The drawer under the toolbar holds the card search, fold and unfold every lane, the column filter, and Add column in a group of its own at the end. The search is ui-search-input's expandable face: an icon that grows into its field while it has focus or holds a query. The column filter is one icon menu with Select all at its head, which reads Clear all once every lane is picked. Clear search and filters is an icon beside it, and stays on a board whose column filter is off. The toggle carries the active-filter count while the drawer is shut: the card query, the column query and a column filter each add one. The count is empty while the drawer is open, and while nothing is filtering. The tip reads Column tools, or Column tools · N active while a filter is set.

The toolbar keeps the archive, the progress, the Fields menu, the toolbar slot, undo and redo, print and the exports, and the app's tools as an sm tool strip. The notes badge and the full screen tool, on a board with no title bar, are the last group, behind one hairline. A tool that is off is left out, and so is a group with nothing on. It stays shown while the drawer has a tool, even when every tool on the toolbar itself is off.`,
		},
		{
			title: `Full screen and panning`,
			body: `The full screen tool is a ui-maximize-button. It ends the bar, after the ⋯ menu, because it takes the whole board, bar included. A board with no title bar (no heading, description, icon, people or actions) keeps it in the toolbar's last group, with the notes badge, behind one hairline. The tool only asks: the board writes onScreen from the change it hears, so a refused request leaves the glyph as it was, and Escape or the tool brings the board back. Where the browser gives an element no full screen (Safari on iPhone, a frame that does not allow it), the board covers the page's window in the top layer and the page under it holds still (core/dom/fullscreen.js). On the screen the board paints the page's own background and keeps a room from the screen's edges that grows with the screen, from 0.75rem on a phone to 4rem at the sides and 2.5rem above and below, and a notch's safe area widens it. The board grows to --task-board-screen-measure (120rem, its room included), or, when a long row needs more, to each lane's minimum width and a gap, and no wider, centered: an ultra-wide screen neither stretches a few lanes edge to edge nor scrolls a row it has room for. A row wider than the screen scrolls, and under 36rem the lanes stack. The room sits on the board's shell, because the tree that holds the board resets the padding of its host. The notes sheet and the card editor still open above it. showFullscreen false leaves the tool out. Print leaves the tool out.

The lanes sit in a ui-scroll-area with grabPan and edgePan on. A left drag on the room around the lanes pans them. A press on a lane, a card or a band is claimed by that drag (claimPress), so the pan lets it pass: an empty part of a lane still carries the lane. A middle drag pans from anywhere. On a read-only board nothing claims a left press, so it pans from anywhere but a control. A touch scrolls natively. A pointer resting near the start or the end edge scrolls the lanes that way. grabPan false and edgePan false turn them off.`,
		},
		{
			title: `Print`,
			body: `A board prints its lanes unrolled. A row of lanes stacks full width, as under 36rem, so every lane prints. A grouped row and a swimlane row keep their tracks and share the page width: on paper no lane keeps a minimum, a column's own minInlineSize included, and a folded board-row lane prints as its rail. Every name the screen cuts prints whole: a card title, a source, a band, a row. The toolbars, the band grip and fold, a row's tools and fold arrow, the lanes' and cards' tool strips, a chip's remove and the notes composer stay on the screen. The ink is dark and the fills light in every theme, and a card never splits across pages. A host prints with print(); the board adds no method.`,
		},
		{
			title: `Notes`,
			body: `notes is the board's own list. A column, a swimlane and a card keep notes on their own entry. showNotes false leaves the notes tool off the toolbar and off every lane, row and card. noteAuthor is the name written on a note the board adds.

Every notes tool, on the toolbar, a lane, a row or a card, reads Notes, and Notes · and the count while the scope holds notes. A notes tool opens one surface holding ui-task-notes on that scope: a sheet from the inline end (ui-drawer), or with notesSurface modal a dialog over the board (ui-modal). The feed scrolls under the composer in a ui-scroll-area with faded edges, so a long feed never runs out of the sheet. notesSurface is read when the notes open, so a change shows on the next open. The surface is not built until the first open.

notesSurface event hands notes to the host's own viewer. Every notes tool, and openNotes, emits task-board:notes { scope, id, item, notes, label, readOnly, component } and opens nothing, and the board builds no sheet, no dialog and no ui-task-notes: none of them is in the DOM, and a board that turns to event drops the ones it built. scope is board, column, row or card and id its id ('' for the board). item is the raw record that holds the notes: the column, the swimlane or the card entry, and null for the board. notes is that scope's entries, label its name, and readOnly whether it refuses a new note (a read-only board, a locked lane or row). component is the element that asked: the ui-task-card, ui-task-column or ui-task-swimlane, or the board for its own notes. The host writes a note with addNote(scope, id, draft), which lands as a built-in one does.

For content richer than text, notesTitleComponent, notesTextComponent and notesAuthorComponent are WebComponent classes that draw every entry's title, text and writer in the feed, through ui-task-notes and ui-timeline. An entry's own titleComponent, textComponent and authorComponent win, and a note's label is the title class, else the writer class. notesAuthorComponent mounts with the writer's words as label and the source entry as entry. A progress report's line is ui-task-note-byline: the date, the writer and the commits. The title and text classes mount with the feed row (label, description, time, badge, tone, id) and the source entry as entry. ui-task-scheduler inherits these. notesGroupBy (day, the default, or none) and notesTimeline (the ui-timeline looks: align, marker, line, timePosition, density) are handed to the feed, which heads each day with Today, Yesterday or the date and its count, and gives each entry its full date and a badge. See docs/library/board/notes.md. openNotes(scope, id) mounts it, fills it from that scope and resolves true. scope is board, column, row or card, and id is empty for the board. An unknown target, or showNotes false, resolves false and builds nothing. closeNotes shuts the sheet.

The sheet's heading is Notes and the scope's name. Its feed is that scope's notes. The composer is shut while the board is read-only or the scope is locked. A card's own lock holds its place and still takes a note. A locked lane, a locked row and a read-only board refuse one.

addNote(scope, id, draft) writes one note. draft is { kind, title, text }. task-board:note-add { scope, id, note } is cancelable and fires before the write. preventDefault writes nothing. A card, a column and a row note land through their update, so one undo restores the old notes. A board note is written on state.notes and is not an undo step. serializeState and restoreState keep the board notes.

undoable and redoable mirror the history stacks. Written by the board. notesMounted is written by the board on the first openNotes. notesScope, notesId, notesItems, notesHeading and notesReadOnly are written by the board for the open sheet. A page reads them and does not bind them.`,
		},
		{
			title: `Archive`,
			body: `archivable (default false) lets the board archive. archiveCard(id) and restoreCard(id) set and clear the card's archived field (archivedField) through updateCard, after a cancelable task-board:card-archive { id, item, archived }, as one undo step: an archived card leaves its lane, its counts and the selection, and stays in items, so an export or a saved board keeps it. The card menu and the editor offer Archive. archiveColumn(id) and restoreColumn(id) do the same for a lane, after a cancelable task-board:column-archive { id, item, archived }: the lane leaves the board with its cards and keeps its slot, like a pinned or locked lane, so a restore puts it back where it was. Move to, Status, the column filter and an add skip an archived lane, and a reorder steps past it. A lane offers Archive in its strip and its menu. The toolbar's archive is an icon with the archived lanes' count on its corner, and a pick from its menu restores that lane and focuses its head. Each lane lists its own archived cards behind an archive-restore icon with their count in its card bar, and a pick puts the card back in its place and focuses it. A grid cell lists its own row's cards.`,
		},
		{
			title: `Created`,
			body: `The board stamps createdAt on every lane and card it adds (core/board/created.js). A duplicated card is a new card and takes a new date. An edit, an undo and a redo keep the date, and a record the host hands in keeps its own or names none. The board's own createdAt and createdBy are host data, never stamped. While a card, a lane or the board names a time, a calendar tool leads its foot strip, or the bar's end, named Created and the full date. A press opens one ui-popover, built on the first press, beside that tool: Created, the full date and, for the board, createdBy. The popover is anchored with openFrom, so it draws no trigger of its own, and a press outside closes it. The lane and row sort menus order by createdAt, and the editor ends its property rows with Created as text. showCreated false on a column or a card leaves its calendar out.`,
		},
		{
			title: `Right to left`,
			body: `rtl runs the board's words right to left: the title and the line, the lanes' and cards' titles, descriptions and tags, the menus and the editor's fields, and the lanes run from the right edge. Every row of controls (the bar's end, the toolbar, the drawer, a lane's strip and card bar, a card's strips) keeps its left-to-right order, so every icon sits where it sits on a left-to-right board. The board hands its direction to every lane, row and card as textDir, and each puts stripDirection on its rows of controls and wordsDirection on the words inside them (core/board/direction.js). A board whose rtl is off follows its page, so a right-to-left page mirrors the whole board, controls included.`,
		},
		{
			title: `Words`,
			body: `Every word the board says or paints has a key in BOARD_WORDS, exported from index.js: the bar and lock words, the Fields menu, the editor's heading and buttons, every live announcement and every refusal. strings is one flat map. The board reads its own keys and hands the rest to its lanes, their cards and the editor (COLUMN_WORDS, CARD_WORDS and EDIT_WORDS, in those manifests). A key it leaves out keeps its default. Replace strings, or change one key inside it: the board copies it once per lane sync into childStrings, so either form reaches every part. The move gate's sentences are MOVE_WORDS in core/board/moves.js, which BOARD_WORDS carries. A refusal names its key as word and its slot values as params, and task-board:refused carries reason in the board's words; a host's veto string has no word and passes as written. The headings apply when the editor opens, so an open editor keeps its heading until the next open; its fields follow strings at once. newTask names a card the board adds, and renaming it never renames a card that exists. A child component's own words stay with it: ui-menu's messages, ui-empty-state and ui-panel keep theirs, and the board routes into them only where a key here names one.

The drag preview (\`.task-board-preview\`) is a manual popover in the top layer. It follows the pointer by translate. The first move of a gesture writes its words and its size, and later moves only place it. One card shows its label. Several cards show dragPreviewCount, with the label in {0} and the count in {1}.

| key | default |
| --- | --- |
| \`refuseNoMove\` | No move to evaluate. |
| \`refuseReadOnly\` | This board is read-only. |
| \`refuseEditing\` | Editing is not allowed. |
| \`refuseCreating\` | Creating is not allowed. |
| \`refuseDeleting\` | Deleting is not allowed. |
| \`refuseColumnReorder\` | Columns cannot be reordered. |
| \`refuseDragging\` | Dragging is not allowed. |
| \`refuseCardLocked\` | This card is locked. |
| \`refuseLeave\` | Cards cannot leave {0}. |
| \`refuseEnter\` | Cards cannot enter {0}. |
| \`refuseTransition\` | Moving from {0} to {1} is not allowed. |
| \`refuseWip\` | {0} is at its limit of {1}. |
| \`refuseRequired\` | {0} requires {1}. |
| \`refuseVeto\` | This move was refused. |
| \`moveCancelled\` | Move cancelled. |
| \`columnFallback\` | column |
| \`boardName\` | Task board |
| \`boardActions\` | More actions |
| \`boardProgress\` | Board progress |
| \`boardProgressText\` | {0}% · {1} of {2} done |
| \`completedLabel\` | Completed |
| \`newTask\` | New task |
| \`editCardHeading\` | Edit card |
| \`editColumnHeading\` | Edit column |
| \`editRowHeading\` | Edit row |
| \`saveEdit\` | Save |
| \`createLabel\` | Create |
| \`cancelEdit\` | Cancel |
| \`lockBoard\` | Lock board |
| \`unlockBoard\` | Unlock board |
| \`boardLocked\` | Board locked |
| \`boardUnlocked\` | Board unlocked |
| \`fieldsMenu\` | Fields |
| \`fieldsCount\` | Fields · {0} |
| \`copied\` | Copied |
| \`cardFallback\` | Card |
| \`theBoard\` | the board |
| \`theColumn\` | the column |
| \`unassignedSwimlane\` | Unassigned |
| \`dragPreviewCount\` | {0} · {1} |
| \`confirmEnter\` | Entering {0} needs confirmation. |
| \`refuseColumnLocked\` | This column is locked. |
| \`refuseColumnLockedMove\` | A locked column cannot be moved. |
| \`refuseColumnLockedRemove\` | A locked column cannot be removed. |
| \`refuseRowLocked\` | This row is locked. |
| \`refuseRowLockedRemove\` | A locked row cannot be removed. |
| \`columnUpdated\` | Updated {0} column. |
| \`columnAdded\` | Added {0} column. |
| \`columnRemoved\` | Removed {0} column. |
| \`rowUpdated\` | Updated {0}. |
| \`rowRemoved\` | Removed {0}. |
| \`columnMoved\` | Moved {0} column. |
| \`cardsMoved\` | Moved {0} cards to {1}. |
| \`cardUpdated\` | Updated {0}. |
| \`cardAdded\` | Added {0}. |
| \`cardRemoved\` | Removed {0}. |
| \`cardMoved\` | Moved {0} to {1}. |
| \`moveUndone\` | Change undone. |
| \`moveRedone\` | Change redone. |
| \`boardComplete\` | Board complete. |
| \`boardIncomplete\` | Board no longer complete. |
| \`lockedName\` | Locked {0}. |
| \`unlockedName\` | Unlocked {0}. |
| \`pinnedName\` | Pinned {0}. |
| \`unpinnedName\` | Unpinned {0}. |
| \`completedName\` | Completed {0}. |
| \`reopenedName\` | Reopened {0}. |
| \`progressAt\` | {0} at {1}%. |
| \`grabbedCard\` | Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels. |
| \`grabbedColumn\` | Grabbed {0} column. Arrow keys choose a slot, Space drops, Escape cancels. |
| \`dropOn\` | Drop on {0}, position {1}. |
| \`dropColumnAt\` | Drop as {0} column, position {1}. |
| \`groupMove\` | Move {0} |
| \`grabbedGroup\` | Grabbed {0}. Arrow keys choose a slot, Space drops, Escape cancels. |
| \`dropGroupAt\` | Drop {0} at position {1}. |
| \`groupMoved\` | Moved {0}. |
| \`leavesGroup\` | {0} leaves |
| \`columnLeaving\` | {0} leaves {1}. |
| \`columnStaying\` | {0} stays in {1}. |
| \`collapsedIn\` | Collapsed {0} in {1}. |
| \`expandedIn\` | Expanded {0} in {1}. |
| \`collapsedName\` | Collapsed {0}. |
| \`expandedName\` | Expanded {0}. |
| \`cardsHiddenName\` | Hid the cards in {0}. |
| \`cardsShownName\` | Showed the cards in {0}. |
| \`menuEdit\` | Edit |
| \`menuMove\` | Move to |
| \`menuDuplicate\` | Duplicate |
| \`menuLock\` | Lock |
| \`menuUnlock\` | Unlock |
| \`menuDelete\` | Delete |
| \`menuAddCard\` | Add card |
| \`menuMoveLeft\` | Move left |
| \`menuMoveRight\` | Move right |
| \`menuPin\` | Pin |
| \`menuUnpin\` | Unpin |
| \`menuFold\` | Fold |
| \`menuUnfold\` | Unfold |
| \`deleteCardHeading\` | Delete {0}? |
| \`deleteCardText\` | The card leaves the board. Undo brings it back. |
| \`deleteColumnHeading\` | Delete the {0} column? |
| \`deleteColumnEmpty\` | The column is empty. Undo brings it back. |
| \`deleteColumnOne\` | Its card goes with it. Undo brings both back. |
| \`deleteColumnMany\` | Its {0} cards go with it. Undo brings them all back. |
| \`deleteRowHeading\` | Delete {0}? |
| \`deleteRowEmpty\` | The row is empty. Undo brings it back. |
| \`deleteRowOne\` | Its card goes with it. Undo brings both back. |
| \`deleteRowMany\` | Its {0} cards go with it. Undo brings them all back. |
| \`deleteAction\` | Delete |
| \`deleteArchiveAction\` | Archive |
| \`deleteCancel\` | Cancel |
| \`deleteHoldHint\` | Press and hold to confirm |
| \`menuArchive\` | Archive |
| \`archivedColumns\` | Archived columns · {0} |
| \`archivedColumnsNone\` | No archived columns |
| \`archivedName\` | Archived {0}. |
| \`restoredName\` | Restored {0}. |
| \`addList\` | Add column |
| \`newList\` | New column |
| \`searchCards\` | Search cards |
| \`filterColumns\` | Filter columns |
| \`selectAllColumns\` | Select all |
| \`clearAllColumns\` | Clear all |
| \`boardTools\` | Board tools |
| \`undo\` | Undo |
| \`redo\` | Redo |
| \`foldLanes\` | Fold all lanes |
| \`unfoldLanes\` | Unfold all lanes |
| \`lanesFolded\` | Folded every lane. |
| \`lanesUnfolded\` | Unfolded every lane. |
| \`wipCount\` | {0}/{1} |
| \`wipFull\` | Full |
| \`wipOver\` | Over |
| \`groupFold\` | Fold group |
| \`groupUnfold\` | Unfold group |
| \`groupFolded\` | Folded {0}. |
| \`groupUnfolded\` | Unfolded {0}. |
| \`noGroup\` | No group |
| \`columnGrouped\` | {0} joined {1}. |
| \`columnUngrouped\` | {0} left {1}. |
| \`printBoard\` | Print |
| \`exportJson\` | Export JSON |
| \`exportCsv\` | Export CSV |
| \`fullscreen\` | Fullscreen |
| \`exitFullscreen\` | Exit fullscreen |
| \`clearFilters\` | Clear search and filters |
| \`cardFiltered\` | {0} is hidden by the search or a filter. |
| \`boardNotes\` | Notes |
| \`boardNotesCount\` | Notes · {0} |
| \`notesHeading\` | Notes · {0} |
| \`noteAdded\` | Added a note to {0}. |
| \`progressAdded\` | Posted progress on {0}. |
| \`columnDrawer\` | Column tools |
| \`columnDrawerActive\` | Column tools · {0} active |
| \`fieldCreated\` | Created |
| \`createdOn\` | Created {0} |
| \`createdBy\` | By {0} |`,
		},
	],
	related: [
		`ui-task-column`,
		`ui-task-card`,
		`ui-task-edit`,
		`ui-task-swimlane`,
		`ui-source-list`,
		`ui-search-input`,
		`ui-task-notes`,
		`ui-overlay-badge`,
		`ui-drawer`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `dae398cbd364785c8c950f037c160d640b8cefc2c5ea012742ce5a6346ff2b5f`,
			'index.css': `139425171972ced60775a3380a99c41e8a41c1f1771507382192081e8e3751a1`,
			'index.js': `5bf19fb3a91140d63f627a5d5de3424900050aa3ca6457cffb828f70629cd81f`,
			'manifest.js': `43a56fc8cd4c5f3b5fc31255081485f4e7c5adcca8ea130b9f06bb4afdfd4144`,
		},
	},
};
export default manifest;
