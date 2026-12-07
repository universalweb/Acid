/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `task-scheduler`,
	tag: `ui-task-scheduler`,
	className: `UITaskScheduler`,
	dirName: `task-scheduler`,
	version: `1.0.3`,
	description: `A task board with one row per task and one column per status. The rows are the board's swimlanes, painted by ui-task-row, and rowTools is on, so every row has its own toolbar. The row's plus adds a card to the first column that sets showAdd, or to the first column. The columns default to Open, Doing, Blocked, Done, Deferred and Canceled, and each column is a band. Folding a band folds that status in every row. Cards use status for the column and task for the row.`,
	category: `boards>tasks`,
	tags: [
		`task`,
		`scheduler`,
		`status`,
		`kanban`,
		`swimlane`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-task-scheduler
  .state.lazy=\${false}
  .state.swimlanes=\${this.state.swimlanes}
  .state.items=\${this.state.items}
  @task-board:change=\${this.handleChange}></ui-task-scheduler>`,
			js: `// task-board:change detail.data is items, id, lane, kind, ids.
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
}`,
		},
		{
			title: `Your own statuses`,
			html: `<ui-task-scheduler
  .state.lazy=\${false}
  .state.columns=\${this.state.columns}
  .state.swimlanes=\${this.state.swimlanes}
  .state.items=\${this.state.items}></ui-task-scheduler>`,
			js: `static state = {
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
};`,
		},
	],
	attributes: [
		{
			name: `laneField`,
			type: `string`,
			default: `'status'`,
			description: `Item field that names the status column.`,
		},
		{
			name: `swimlaneField`,
			type: `string`,
			default: `'task'`,
			description: `Item field that names the task row.`,
		},
		{
			name: `density`,
			type: `string`,
			default: `'compact'`,
			values: [`comfortable`, `compact`],
			description: `Written onto data-density. Compact is the default, and the sheet keeps the zero lane gap under it. Any other word is comfortable.`,
		},
		{
			name: `rowTools`,
			type: `boolean`,
			default: `true`,
			description: `Turns every row tool on for a row that does not set its own. A swimlane's own show flag wins. See Cells.`,
		},
		{
			name: `columns`,
			type: `array`,
			default: `[{ id: 'open', label: 'Open', statusType: 'todo', icon: 'circle' }, { id: 'doing', label: 'Doing', statusType: 'progress', icon: 'circle-dot' }, { id: 'blocked', label: 'Blocked', statusType: 'blocked', icon: 'circle-slash' }, { id: 'done', label: 'Done', statusType: 'done', icon: 'circle-check' }, { id: 'deferred', label: 'Deferred', statusType: 'deferred', icon: 'circle-pause' }, { id: 'canceled', label: 'Canceled', statusType: 'canceled', icon: 'circle-x' }]`,
			description: `Status columns. Each is { id, label, statusType, icon, showAdd?, color?, collapsed? }. The defaults are Open (todo, circle), Doing (progress, circle-dot), Blocked (blocked, circle-slash), Done (done, circle-check), Deferred (deferred, circle-pause) and Canceled (canceled, circle-x). None of them sets showAdd. Replacing the array replaces the bands.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The status id. A card's status matches it.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The column title. The band paints it.`,
				},
				{
					name: `statusType`,
					type: `string`,
					optional: true,
					description: `The stage token on the band colour. done counts its cards done. Empty keeps the muted token. Any other word is set on the band.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The band's ui-icon name.`,
				},
				{
					name: `showAdd`,
					type: `boolean`,
					optional: true,
					description: `True keeps Add in this status's cells. The defaults set none.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The band colour. Empty keeps the status token.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					optional: true,
					description: `True folds the band. A later fold is kept when the columns change.`,
				},
			],
		},
		{
			name: `swimlanes`,
			type: `array`,
			default: `null`,
			description: `The task rows, each { id, label, priority?, assignee?, collapsed? }. id is the reference in the fold button. null derives a row from each distinct task value on the items, with no priority or people.`,
			sample: [
				{
					id: `tk:537`,
					label: `Task rows by status`,
					priority: `high`,
					assignee: [
						{
							name: `Ada`,
						},
					],
				},
				{
					id: `tk:542`,
					label: `Create through the editor`,
					priority: `medium`,
					assignee: [
						{
							name: `Ben`,
						},
					],
				},
				{
					id: `tk:491`,
					label: `Ruled grid`,
					priority: `low`,
					assignee: [
						{
							name: `Cara`,
						},
					],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The row id. The fold button's reference, and the value a card's task matches.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The row title.`,
				},
				{
					name: `priority`,
					type: `string`,
					optional: true,
					description: `The row's priority.`,
				},
				{
					name: `assignee`,
					type: `array`,
					optional: true,
					description: `The row's people, up to three faces.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					optional: true,
					description: `True folds the row.`,
				},
			],
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Cards. status names the column and task names the row, unless laneField or swimlaneField says otherwise.`,
			sample: [
				{
					id: `sch-open`,
					label: `Name the row class`,
					status: `open`,
					task: `tk:537`,
					priority: `high`,
				},
				{
					id: `sch-doing`,
					label: `Paint the meta`,
					status: `doing`,
					task: `tk:537`,
				},
				{
					id: `sch-done`,
					label: `Read the add paths`,
					status: `done`,
					task: `tk:542`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The card id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The card title.`,
				},
				{
					name: `status`,
					type: `string`,
					optional: true,
					description: `The column, unless laneField names another field.`,
				},
				{
					name: `task`,
					type: `string`,
					optional: true,
					description: `The row, unless swimlaneField names another field. Empty sits in the unassigned row.`,
				},
			],
		},
		{
			name: `columnGroups`,
			type: `array`,
			default: `null`,
			description: `One band per column, written from columns: id, label, columns, color, icon, collapsed. color is the column's color, or the status token for its statusType. A fold is kept when the columns change. A page does not set this.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The status id.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The column title.`,
				},
				{
					name: `columns`,
					type: `array`,
					description: `The one status id this band covers.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `The column's colour, or the status token.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The column's icon.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					description: `True folds the status in every row. A fold is kept when the columns change.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--task-board-gap`,
			default: `0px`,
			description: `Lane gap. 0 makes the cells meet on the rows' hairlines. Set on :host and on :host([data-density]), so the board's compact gap does not win.`,
		},
		{
			name: `--task-column-min-inline-size`,
			default: `12rem`,
			description: `Minimum inline size of a status column.`,
		},
		{
			name: `--task-column-status-done`,
			default: `var(--color-success)`,
			description: `Status colour for done. The board's own done token is muted; the scheduler sets success.`,
		},
		{
			name: `--task-column-status-blocked`,
			default: `var(--color-danger)`,
			description: `Status colour for blocked. Defined on the board sheet the scheduler adopts.`,
		},
		{
			name: `--task-column-status-deferred`,
			default: `var(--color-warning)`,
			description: `Status colour for deferred. Defined on the board sheet the scheduler adopts.`,
		},
		{
			name: `--task-column-status-canceled`,
			default: `var(--text-muted)`,
			description: `Status colour for canceled. Defined on the board sheet the scheduler adopts.`,
		},
	],
	events: [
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
			name: `task-board:group-collapse`,
			data: {
				id: `string`,
				collapsed: `boolean`,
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
	],
	methods: [
		{
			name: `addToRow`,
			params: [
				{
					name: `rowId`,
					type: `string`,
					description: `The task row.`,
				},
			],
			returns: `object|null`,
			description: `The row's plus. Adds a card to the first column, in board order, that sets showAdd, or to the first column when none does. The card lands at that column's addPlacement, end or otherwise start. With createInEditor the form opens and the call returns null. A read-only board, a locked row or a locked column adds nothing.`,
		},
		{
			name: `setGroupCollapsed`,
			params: [
				{
					name: `groupId`,
					type: `string`,
					description: `The band. One band per status, and its id is the column id.`,
				},
				{
					name: `collapsed`,
					type: `boolean`,
					description: `True folds that status. False opens it.`,
				},
			],
			returns: `boolean`,
			description: `Fold or open one status band, in every row. A cell's fold asks the band, so the status folds together. A cancelable task-board:group-collapse goes first. Returns whether a column changed.`,
		},
	],
	sections: [
		{
			title: `Bands`,
			body: `Each column is one band: its icon, then its label, in the column's status colour unless the column sets color. Folding the band folds that status in every row. A cell the band has folded keeps a collapse chevron, and that chevron asks the band rather than the cell, because the band's fold overwrites the cell's.`,
		},
		{
			title: `Cells`,
			body: `The cells are bare. The band names the column and the cards are the only frame, so every lane show flag is off, and a column that sets showAdd keeps a plus in each of its cells. rowTools is true, so each row's toolbar is on unless that swimlane sets its own flags. The row's plus adds a card to the first column, in board order, that sets showAdd, and otherwise to the first column. Open no longer sets showAdd, so the row's plus adds to Open.`,
		},
	],
	related: [
		`ui-task-row`,
		`ui-task-board`,
		`ui-task-swimlane`,
		`ui-task-column`,
		`ui-task-card`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3dcd2f40b45341bbf541fb9dd13490f6f0825b012ae3f8268e583a5979551529`,
			'index.css': `efedf0d0bc4bf7104de5088766609faeeb5a9aefd9c2db501354356cefa91c3f`,
			'index.js': `fd1611d16600a292b95a989e8289fa77269c5aa4f29a07fc653d796011b92872`,
			'manifest.js': `249098709aa8d7ea9d5d22008a883be79ef4908261f7bae0270e50e1269d5924`,
		},
	},
};
export default manifest;
