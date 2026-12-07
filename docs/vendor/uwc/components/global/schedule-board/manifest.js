/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `schedule-board`,
	tag: `ui-schedule-board`,
	className: `UIScheduleBoard`,
	dirName: `schedule-board`,
	version: `1.0.11`,
	description: `Resource board over an hour to a month. \`view\` \`'day'\` (default) shows \`value\` from \`start\` to \`end\`; \`'hour'\` shows that day, today from the current quarter hour and any other day from \`start\`, on to the day's last block; \`'week'\` and \`'month'\` show the whole days of the week or month that holds \`value\`. A toolbar switches the view, steps through the dates, goes back to today and names the range, and a switch keeps the moment it aimed at, even when the canvas cannot centre it. A now-line marks the current minute. A dragged block lands where its leading edge is, snapped to \`snap\` minutes (default 15) in the hour and day views and moved by whole days, keeping its time, in the week and month views, while a ghost slot and a chip show the landing. A drag of one of two or more selected blocks carries them all and keeps their spacing. \`placement\` \`'stack'\` (default) gives overlapping blocks their own track and a resource's \`capacity\` flags only what runs beyond it; \`'push'\` ripples later blocks instead. Repeating and locked blocks stay put. A refused drop springs back, shakes, and says why. Space grabs a focused block, the arrows aim it at a time or a lane, and Space or Enter drops it. The lanes scroll on both axes under a sticky time header and resource rail, and a drag near an edge scrolls them.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-schedule-board
  .state.resources=\${this.state.resources}
  .state.items=\${this.state.assignments}
  .state.value=\${'2026-08-22'}
  @schedule-board:change=\${this.handleChange}
  @schedule-board:refused=\${this.handleRefused}></ui-schedule-board>`,
			js: `// schedule-board:change detail.data is items, id, lane, ids.
// schedule-board:refused detail.data is the move, plus rule, reason, blockedBy.
// schedule-board:select detail.data is item, id, lane, ids, items, additive, range.
static state = {
  notice: '',
  resources: [
    {
      id: 'ada',
      label: 'Ada',
    },
    {
      id: 'ben',
      label: 'Ben',
      capacity: 1,
    },
  ],
  assignments: [
    {
      id: 'hvac',
      resourceId: 'ada',
      date: '2026-08-22',
      start: '09:00',
      end: '10:30',
      label: 'HVAC service',
    },
  ],
};
handleChange(domEvent) {
  this.state.assignments = domEvent.detail.data.items;
}
handleRefused(domEvent) {
  this.state.notice = domEvent.detail.data.reason;
}`,
		},
	],
	attributes: [
		{
			name: `resources`,
			type: `array`,
			default: `[]`,
			description: `Lanes: { id, label, tone?, capacity? }. capacity is how many jobs the resource runs at once; without it overlap is never flagged. The board has no lane for unassigned work: an assignment whose lane field names no resource is not shown.`,
			sample: [
				{
					id: `ada`,
					label: `Ada`,
				},
				{
					id: `ben`,
					label: `Ben`,
					capacity: 1,
				},
			],
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Assignments: { id, resourceId, date?, start, end, label?, tone?, locked?, recurrence? }. One assignment is one block in one lane, inside one day: its end is a time of its own date, 24:00 at the latest. A recurrence rule expands onto the visible days. The board writes track, conflict, startAt, endAt and selected onto each assignment, so give each board its own array.`,
			sample: [
				{
					id: `hvac`,
					resourceId: `ada`,
					date: `2026-08-22`,
					start: `09:00`,
					end: `10:30`,
					label: `HVAC service`,
				},
				{
					id: `inspect`,
					resourceId: `ben`,
					date: `2026-08-22`,
					start: `11:00`,
					end: `12:00`,
					label: `Site inspect`,
				},
				{
					id: `filter`,
					resourceId: `ada`,
					date: `2026-08-22`,
					start: `13:00`,
					end: `14:30`,
					label: `Filter change`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The ISO day the day view shows, and the day the week and month views are built around. Empty is today.`,
			sample: `2026-08-22`,
		},
		{
			name: `start`,
			type: `string`,
			default: `'08:00'`,
			description: `The day view's clock window opens here. The hour view opens a day other than today here. Blocks wholly outside the window are left out of the lanes.`,
		},
		{
			name: `end`,
			type: `string`,
			default: `'18:00'`,
			description: `The day view's clock window closes here. The hour view's day ends here, or at the day's last block when that is later.`,
		},
		{
			name: `view`,
			type: `string`,
			default: `'day'`,
			description: `day shows value from start to end. hour shows that day: today from the quarter hour it was opened at, any other day from start. week shows the seven days from weekStart that hold value. month shows the days of its month. Any other word is day.`,
			values: [
				`hour`,
				`day`,
				`week`,
				`month`,
			],
		},
		{
			name: `showToolbar`,
			type: `boolean`,
			default: `true`,
			description: `The toolbar above the lanes: the views, the date steps, and the range shown.`,
		},
		{
			name: `viewItems`,
			type: `array`,
			default: `[{ value: 'hour', label: 'Hour' }, { value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]`,
			description: `The views the toolbar offers, as { value, label } in order. A host may relabel them or leave some out.`,
		},
		{
			name: `showAdd`,
			type: `boolean`,
			default: `true`,
			description: `A plus on each resource row, the date board's row tool.`,
		},
		{
			name: `weekStart`,
			type: `number`,
			default: `0`,
			description: `The week view's first weekday, 0 (Sunday) to 6. A value that is not an integer reads as 0.`,
		},
		{
			name: `now`,
			type: `object|function|null`,
			default: `null`,
			description: `The clock. null reads the system time. A Date, or a function returning one, fixes it. Set a function from JS: a template binding calls it instead of storing it.`,
		},
		{
			name: `step`,
			type: `number`,
			default: `60`,
			description: `Minutes between header ticks and grid lines in the hour and day views. A value that is not a positive number reads as 60. The week view draws a line every six hours and the month view one a day.`,
		},
		{
			name: `snap`,
			type: `number`,
			default: `15`,
			description: `Minutes a dragged block snaps to in the hour and day views, independent of step. A value that is not a positive number reads as 15. The week and month views move a block by whole days.`,
		},
		{
			name: `placement`,
			type: `string`,
			default: `'stack'`,
			description: `stack lands a drop where it is released; overlapping blocks take their own track. push moves later blocks in the lane out of the way and refuses a push past the window end or into a repeating block. Any other word is stack.`,
			values: [`stack`, `push`],
		},
		{
			name: `readOnly`,
			type: `boolean`,
			default: `false`,
			description: `Blocks ignore drops and edits.`,
		},
		{
			name: `wipLimits`,
			type: `object|null`,
			default: `null`,
			description: `How many jobs one resource may hold on the landing day, through the same gate as ui-task-board. null sets no cap.`,
		},
		{
			name: `transitions`,
			type: `object|null`,
			default: `null`,
			description: `Who may hand work to whom, through the same gate as ui-task-board. null allows every hand-off.`,
		},
		{
			name: `laneField`,
			type: `string`,
			default: `'resourceId'`,
			description: `The assignment field that names its lane. Any other field name works.`,
		},
		{
			name: `dataKey`,
			type: `string`,
			default: `'id'`,
			description: `The assignment field that holds its identity. Any other field name works.`,
		},
		{
			name: `historyLimit`,
			type: `number`,
			default: `50`,
			description: `How many undo steps the board keeps.`,
		},
		{
			name: `selectionMode`,
			type: `string`,
			default: `'multiple'`,
			description: `multiple keeps a set. single keeps one block, and the editor follows it. none clears the set. Any other word is multiple.`,
			values: [
				`single`,
				`multiple`,
				`none`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--schedule-board-hour-width`,
			default: `6rem`,
			description: `The narrowest an hour may be in the hour and day views. A board narrower than its window scrolls sideways instead of squeezing.`,
		},
		{
			name: `--schedule-board-week-day-width`,
			default: `10rem`,
			description: `The narrowest a day may be in the week view.`,
		},
		{
			name: `--schedule-board-month-day-width`,
			default: `3rem`,
			description: `The narrowest a day may be in the month view.`,
		},
		{
			name: `--schedule-board-max-height`,
			default: `28rem`,
			description: `Height of the scroller before the lanes scroll vertically.`,
		},
		{
			name: `--schedule-board-rail`,
			default: `9rem`,
			description: `Width of the sticky resource column.`,
		},
		{
			name: `--schedule-board-now-color`,
			default: `var(--color-danger)`,
			description: `The now-line and its dot on the time strip.`,
		},
	],
	events: [
		{
			name: `schedule-board:change`,
			data: {
				items: `Array`,
				id: `string`,
				lane: `string`,
				ids: `Array`,
			},
		},
		{
			name: `schedule-board:refused`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				date: `string`,
				start: `number`,
				ids: `Array`,
				rule: `string`,
				reason: `string`,
				blockedBy: `object or null`,
			},
		},
		{
			name: `schedule-board:move`,
			data: {
				id: `string`,
				item: `object`,
				from: `string`,
				to: `string`,
				date: `string`,
				start: `number`,
			},
		},
		{
			name: `schedule-board:select`,
			data: {
				item: `object`,
				id: `string`,
				lane: `string`,
				ids: `Array`,
				items: `Array`,
			},
		},
		{
			name: `schedule-board:history`,
			data: {
				direction: `string`,
				label: `string`,
				canUndo: `boolean`,
				canRedo: `boolean`,
			},
		},
		{
			name: `schedule-board:view`,
			data: {
				view: `string`,
				value: `string`,
				from: `string`,
				to: `string`,
			},
		},
	],
	methods: [
		{
			name: `undo`,
			returns: `boolean`,
			description: `Apply the previous command. A read-only board, or an empty undo stack, returns false.`,
		},
		{
			name: `redo`,
			returns: `boolean`,
			description: `Apply the next command. A read-only board, or an empty redo stack, returns false.`,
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
			description: `The master item with that identity, or null. A blank identity matches nothing.`,
		},
		{
			name: `selectAll`,
			returns: `void`,
			description: `Select every visible lane key and stamp the selection.`,
		},
		{
			name: `resizeBlock`,
			params: [
				{
					name: `id`,
					description: `Identity on the board's data key.`,
				},
				{
					name: `edge`,
					description: `'start' or 'end'.`,
				},
				{
					name: `clockMinutes`,
					description: `The edge's new clock, in minutes from midnight of the block's own day.`,
				},
			],
			returns: `boolean`,
			description: `Move one edge. The other edge stays. The block stays on its day, at least one snap long, and no later than midnight. A locked or repeating block returns false.`,
		},
		{
			name: `editSelection`,
			params: [
				{
					name: `patch`,
					description: `{ label, start, end }. start and end are clocks.`,
				},
			],
			returns: `boolean`,
			description: `Write the one selected job. Any other selection, or a start that is not before the end, returns false. Undo restores the name and the clocks.`,
		},
		{
			name: `addJob`,
			params: [
				{
					name: `resourceId`,
					description: `Lane id. Blank returns null.`,
				},
			],
			returns: `object|null`,
			description: `Add a one-hour job on that resource, on the day the board is on, starting at start. The job is selected. Undo removes it.`,
		},
	],
	sections: [
		{
			title: `Toolbar and switching`,
			body: `With showToolbar on (the default) a toolbar sits above the lanes: a ui-toggle-group of the views in viewItems, then ‹ Today ›, then the range shown in the reader's locale; in en-US that reads 'Saturday, August 22, 2026', 'Aug 16 – 22, 2026' or 'August 2026'. The arrows step a day, a week or a month; a month step keeps the day of the month, or takes the month's last day when it is shorter. The hour view shows the day the board is on, and its arrows open the day view on the day before or after, as its Tomorrow step does. Today shows today in the current view with the current minute in the middle, and opens the hour view again at the current quarter hour. A view switch keeps the day and the clock it aimed at. When the canvas cannot put that moment in the middle, the next switch still uses it, so the date does not walk; once the reader scrolls, the moment under the middle is the one that is kept. The new view keeps value while it still shows that day, so undated blocks stay put, and moves value to that day otherwise; then that clock scrolls back to the middle. Each of these emits schedule-board:view { view, value, from, to }: value is the day the view is built around, and from and to are the first and last day shown, so a host can load just those days. With the toolbar off, a host's own controls call stepRange(steps) and showToday(), or set view and value; setting state moves no scroll and emits nothing.`,
		},
		{
			title: `Hour view`,
			body: `The hour view shows the day the board is on. When that day is today it opens on the quarter hour at or before now and runs to \`end\`, or on to the day's last block when that ends later, and blocks that finished before it are left out. Any other day opens at \`start\` and runs to \`end\` or that day's last block, so a switch onto it still shows that day's jobs. A block already running shows from the left edge. Until the view is entered again the left edge stays put and the right edge only grows, so a drop never rescales the canvas, and a drag cannot land before the left edge. Once today has no blocks left, the lanes give way to a Tomorrow step: it opens the next day in the day view and emits schedule-board:view. In every view a now-line marks the current minute while it is inside the window; it moves once a minute.`,
		},
		{
			title: `Week and month`,
			body: `The week view shows the seven days from \`weekStart\` that hold \`value\` and the month view the days of its month, both from midnight; with an empty \`value\` they show today's. Each day is labelled once, centred ('Mon 24' in the week, '24' in the month), and a stronger line divides the days. A dragged block keeps its time of day and moves by whole days, only to a day it still fits on, and the chip names the day. A block paints at least four hours wide in the week view and twelve in the month view, so it stays visible, and blocks that would paint over each other take their own track. A recurrence rule expands onto every day shown.`,
		},
		{
			title: `Resize and edit`,
			body: `Each edge of a block resizes that edge. The other edge stays, the block stays on its day, and it cannot run past midnight or shrink below one snap. A locked or repeating block has no edges. resizeBlock(id, edge, clockMinutes) does the same in code. One selected job opens an editor for its name and its clocks; Apply writes them through editSelection, and undo restores the name and the clocks. Each resource row has a plus while showAdd is on (the default). It calls addJob, which puts a one-hour job on that resource for the day the board is showing and selects it. Undo removes the job.`,
		},
		{
			title: `Dragging`,
			body: `A block lands where its leading edge is when released, not where the pointer is, so it stays under the hand that grabbed it. While it moves, a dashed ghost marks the slot in the target lane and a chip above the block names the time and the lane. Both turn red with the reason when the board's own rules refuse that slot. Those rules are read-only, WIP limits, transitions, locked and repeating blocks, and push limits. A WIP limit counts the jobs a resource has on the landing day, finished ones included, so a move to another day of the same lane can be refused too. A schedule-board:move listener is asked on release, once for each block the drop moves, until one calls preventDefault(), which refuses the drop. A refused drop springs back, shakes, writes the reason to a status line, and emits schedule-board:refused. Released off every lane, a block keeps its last landing. A drop glides every block it moves from where it was let go, into another lane too, and a refused block shakes as it glides home. schedule-board:change lists the blocks a move carried in ids; undo and redo send none.`,
		},
		{
			title: `Moving a selection`,
			body: `A drag of a selected block carries every selected block the lanes show, when there are two or more. The group keeps its shape: every block moves as far in time and as many lanes as the one under the pointer, by whole days in the week and month views, so each keeps its time of day there. It stops where its first or last block meets the window's edge or the first or last lane, and a group with a block already past an edge, such as one still running when the hour view opens, holds still that way. A ghost marks each block's landing and the chip counts the blocks. The group lands whole or not at all. A repeating or locked block in it refuses the drop. A WIP limit counts each landing day after every block of the group has left its own day, so one block may take the place another leaves. In push placement a group pushes nothing: a block in its way refuses the drop with rule 'overlap' and is named in blockedBy. schedule-board:refused names the block that refused it and lists every carried block in ids. One undo puts the whole group back.`,
		},
		{
			title: `Keyboard`,
			body: `Tab reaches each block. Space grabs the focused block: a dashed ring marks it, the ghost marks the slot it is aimed at, and the status line under the board says how to move it. While it is grabbed, ← and → aim it a snap step earlier or later (a day in the week and month views, keeping its time), ↑ and ↓ aim it at the lane above or below, and the scroller follows the slot. Each aim reads out the landing, and the reason when the board's rules refuse it. Space or Enter drops it through the same verdict as a pointer drop, the host's schedule-board:move veto included. A refused drop shakes the block, says why and keeps the grab for another aim, and a block that changed lanes keeps focus. Escape cancels a grab through the layer stack. With no grab it clears the selection. Otherwise the key is left for the surface around the board. A repeating or locked block, or a read-only board, says why and is not grabbed. The keyboard moves one block at a time, even out of a selection. With nothing grabbed Enter selects the block and the arrows scroll the lanes. Ctrl, Cmd and Alt chords, and Shift with Space or an arrow, stay the browser's. A change to the window shown (the view, the date, \`start\` or \`end\`, the hour view opened again) cancels a grab, and so do an edit that takes the block off the lanes and a pointer drag.`,
		},
		{
			title: `Status line`,
			body: `The line under the board is a live region. It says why a drop was refused, in the danger colour, and reads out a keyboard grab's steps in the text colour. announce(text, refused) writes it.`,
		},
		{
			title: `Programmatic moves`,
			body: `reschedule(id, start, resourceId, date) takes minutes of the day and an optional ISO date, which defaults to the block's own day. It does not snap: the caller already chose the minute. It goes through the same placement verdict as a drag, refusals included, and a start that would end the block after midnight is refused with rule 'window'. schedule-board:move and schedule-board:refused speak the same terms in every view: the date a block lands on and its start in minutes of that day. One history command covers the drop and every block a push moved, its day included; undo() and redo() step it.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `29b66e587ef153ca52968436dce7d39cc3ca32e69541a4654f3c000f1035f03c`,
			'index.css': `960697a1250a93cefbd9fbd8b65991f5e8252ae7d43592fa6b91fd1cb6cb9ced`,
			'index.js': `febd2b650bb664216a51289be42e5f561ea98efcd71e61f23bdf1a2768114284`,
			'manifest.js': `712f385ce74be196841d1b62a7b31a000befa50f3e502a7d4600e41c4ab39d9b`,
		},
	},
};
export default manifest;
