/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-task`,
	tag: `ui-ai-task`,
	className: `UIAiTask`,
	dirName: `ai-task`,
	version: `3.2.2`,
	description: `One task record: a task, a plan or a todo of a task board. The row names its level and reference, shows how many of its steps are done, and steps in under its parent or holds the rows under it (items). A press on the row shows those rows, the body, the note, the task fields and the tags: a short detail, and any row with items, opens as an accordion under the row, and a long one opens in a modal that can go full screen. The open icon opens what the host names in its tooltip and does not toggle the row. The row ends with the open icon and then the arrow, last.`,
	examples: [
		{
			title: `Row`,
			html: `  <ui-ai-task .state.id=\${'tk:1'} .state.heading=\${'Ship the row'} .state.status=\${'doing'}></ui-ai-task>`,
			js: `  import { UIAiTask } from './index.js';
  const host = new UIAiTask({ id: 'tk:1', heading: 'Ship the row', status: 'doing' });
  document.body.append(host);`,
		},
		{
			title: `A board: task, plan, todo`,
			html: `  <div data-direction="column" data-gap="xs">
    <ui-ai-task .state.id=\${'tk:12'} .state.level=\${'task'} .state.ref=\${'tk:12'} .state.heading=\${this.state.taskTitle} .state.status=\${'doing'} .state.progress=\${this.state.taskProgress} .state.openTooltip=\${'Open task'}></ui-ai-task>
    <ui-ai-task .state.id=\${'tk:12 plan 2'} .state.level=\${'plan'} .state.ref=\${'2'} .state.heading=\${this.state.planTitle} .state.progress=\${this.state.planProgress} .state.depth=\${1}></ui-ai-task>
    <ui-ai-task .state.id=\${'tk:12 todo 7'} .state.level=\${'todo'} .state.ref=\${'7'} .state.heading=\${this.state.todoTitle} .state.status=\${'doing'} .state.depth=\${2}></ui-ai-task>
  </div>`,
			js: `  static state = {
    taskTitle: 'Session view',
    taskProgress: { done: 6, total: 14 },
    planTitle: 'A component per tool',
    planProgress: { done: 3, total: 5 },
    todoTitle: 'Terminal calls paint as terminal output',
  };`,
		},
		{
			title: `A folded board: items`,
			html: `  <ui-ai-task .state.id=\${'tk:12'} .state.level=\${'task'} .state.ref=\${'tk:12'} .state.heading=\${'Session view'} .state.status=\${'doing'} .state.progress=\${this.state.taskProgress} .state.items=\${this.state.plans} .state.openTooltip=\${'Open task'}></ui-ai-task>`,
			js: `  static state = {
    taskProgress: { done: 6, total: 14 },
    plans: [
      {
        id: 'tk:12 plan 2',
        level: 'plan',
        ref: '2',
        heading: 'A component per tool',
        status: 'doing',
        progress: { done: 3, total: 5 },
        items: [
          { id: 'tk:12 todo 7', level: 'todo', ref: '7', heading: 'Terminal calls paint as terminal output', status: 'doing' },
        ],
      },
    ],
  };`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The task id. The open event carries it, and the detail lists it.`,
			sample: `tk:1`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The task title, on the row and on the surface head. The task record calls it title; title is an HTMLElement property, so the host maps title to heading. Every other key matches the record.`,
			sample: `Ship the row`,
		},
		{
			name: `body`,
			type: `string`,
			default: `''`,
			description: `The writeup. With the note, a short one opens under the row and a long one opens in the modal.`,
		},
		{
			name: `note`,
			type: `string`,
			default: `''`,
			description: `A line under the body, in the same detail.`,
		},
		{
			name: `status`,
			type: `string`,
			default: `'open'`,
			description: `The row mark. Empty hides it. dropped is the older word for canceled and reads the same. Any other word is a circle in neutral.`,
			values: [
				``,
				`open`,
				`doing`,
				`blocked`,
				`done`,
				`canceled`,
				`deferred`,
			],
		},
		{
			name: `level`,
			type: `string`,
			default: `''`,
			description: `The row's level on a task board: a task is a topic, a plan one feature of it, a todo one step of a plan. The badge reads Task, Plan or Todo. A task title is semibold, a plan medium, a todo regular. Empty, and any other word, draw no badge.`,
			values: [
				``,
				`task`,
				`plan`,
				`todo`,
			],
		},
		{
			name: `ref`,
			type: `string`,
			default: `''`,
			description: `A short reference after the level word in its badge: Task tk:12, Plan 2, Todo 7. Shown only with a level.`,
		},
		{
			name: `progress`,
			type: `object|null`,
			default: `null`,
			description: `The steps under the row. A total above 0 shows a ring one text line tall and the count (3/5) on the row, and a Progress row in the detail. done is held between 0 and total. null, or no total, draws nothing.`,
			fields: [
				{
					name: `done`,
					type: `number`,
					description: `The steps done.`,
				},
				{
					name: `total`,
					type: `number`,
					description: `All the steps the row counts.`,
				},
			],
		},
		{
			name: `depth`,
			type: `number`,
			default: `0`,
			description: `The row's step into a host's tree: 0 is the top, a plan under its task is 1, a todo under its plan 2. Each step indents the row and a hairline rail marks it. Held between 0 and 4.`,
		},
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			description: `The rows under this one, as ui-ai-task states: a task's plans, a plan's todos, and each may hold items of its own. They show first in the row's fold, before the body, the note and the tags, and take the row's frame: every one is frame false. A row with items always folds inline and shows no field grid: its row already names the level, the status and the progress, and the open icon reaches the rest.`,
		},
		{
			name: `frame`,
			type: `boolean`,
			default: `true`,
			description: `False: the row draws no frame of its own (fill, border, corners) and no inline inset, for a host that frames it. The host carries data-frameless, as on the record cards. A row in another row's fold is always frame false.`,
		},
		{
			name: `openTooltip`,
			type: `string`,
			default: `'Open file'`,
			description: `The open icon's tooltip: the words for what the host opens (Open task).`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `A disabled row ignores a press and does not emit.`,
		},
		{
			name: `stale`,
			type: `boolean`,
			default: `false`,
			description: `Shows a Stale badge on the row and in the popout.`,
		},
		{
			name: `tags`,
			type: `array`,
			default: `[]`,
			description: `Chips on the row. Empty hides them.`,
		},
		{
			name: `priority`,
			type: `number|null`,
			default: `null`,
			description: `0..1 in the popout. null hides it. 0 is shown. The text reads Priority and the number.`,
		},
		{
			name: `owner`,
			type: `string`,
			default: `''`,
			description: `Shown in the popout when set. The text reads Owner and the name.`,
		},
		{
			name: `lane`,
			type: `string`,
			default: `''`,
			description: `Shown in the detail when set. The text reads Lane and the name.`,
		},
		{
			name: `blockedBy`,
			type: `array`,
			default: `[]`,
			description: `Ids that block this row. The detail lists them.`,
		},
		{
			name: `anchors`,
			type: `array`,
			default: `[]`,
			description: `Code paths. The detail lists them.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `The detail shows: the accordion is open, or the modal is. A press on the row toggles it, and the modal's own close writes it back to false.`,
		},
		{
			name: `detailMode`,
			type: `string`,
			default: `'auto'`,
			description: `Where the detail opens. auto takes the inline accordion while the body and the note together stay within inlineLimit characters and six lines, and the modal past that. inline and modal force one. A row with items always folds inline. Empty, and any other word, follow auto.`,
			values: [
				`auto`,
				`inline`,
				`modal`,
			],
		},
		{
			name: `inlineLimit`,
			type: `number`,
			default: `280`,
			description: `The most characters, body and note together, that auto still opens inline.`,
		},
		{
			name: `details`,
			type: `array`,
			default: `[]`,
			description: `The detail rows, written from the id, the level, the progress, the status, the owner, the priority, the lane, stale, blocked by and anchors. A page does not bind them.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-task:open`,
			data: {
				id: `string`,
			},
		},
	],
	sections: [
		{
			title: `Row`,
			body: `The row reads the status mark, the level badge, the title, the stale badge, the progress ring and its count, the open icon, then the caret last: a ui-disclosure-arrow for the accordion, a maximize glyph for the modal. The caret is outside the face button, in a box the size of the open icon's, so it is as easy to hit; a press on it toggles the row as the face does, and a disabled row dims it and ignores the press. It is decoration for a pointer: the face is the one keyboard and screen-reader control.`,
		},
		{
			title: `Accordion or modal`,
			body: `The row is a disclosure. A short detail opens under it on the collapse grid ([data-collapse] with data-open; the closed body is inert), and the row's ui-disclosure-arrow turns. A long detail opens in ui-modal titled with the task, with a close button and the full screen toggle; Escape and the backdrop close it too, and the row's open follows. The detail is written once and each path places it. The open icon emits ai-task:open with the id and does not toggle the row. A disabled row does neither. The detail rows are state (details), rebuilt from id, level, progress, status, owner, priority, lane, stale, blockedBy and anchors when one of them changes. Record text and chips come from ai-record-card: its sheet and recordChipRow / recordChipKey.`,
		},
		{
			title: `Levels`,
			body: `A board is three levels: a task (a topic), its plans (one feature each) and their todos (one step each). level names the row's level in a badge with ref after it, the title's weight follows the level, and progress counts the steps under a task or a plan. A host nests a board in one of two ways. items folds it: a task holds its plans and a plan its todos, each opens to the rows under it, and the nested rows sit in the top row's one frame on its own text edge, with no indent. Or a host that lists a board flat sets depth on each row, so a plan steps in under its task and a todo under its plan, and the rail in each step's gutter shows the nesting.`,
		},
	],
	related: [
		`ui-modal`,
		`ui-progress-ring`,
		`ui-disclosure-arrow`,
		`ui-ai-memory`,
		`ui-icon-button`,
		`ui-badge`,
		`ui-chip`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `39fd4f1802cd8dde01766eb94d7a16dedeb035f1552f6b741e1bc75113aaf4d4`,
			'index.css': `063d4c381fde85699c0ed3b9934591aa63937490345e5760b371e853ca9c8de0`,
			'index.js': `7f30ee8d0a20c1ee553855c4156f4f307f0f5e8fc3a49620cd77279704c53183`,
			'manifest.js': `ab81811d56e27ffb829a993130c4fbcf789e0da3f144f1620c42a1585a29e92a`,
		},
	},
};
export default manifest;
