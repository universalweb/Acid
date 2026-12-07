/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `task-card`,
	tag: `ui-task-card`,
	className: `UITaskCard`,
	dirName: `task-card`,
	version: `2.8.2`,
	description: `A card on a task board. The face paints, in order, a priority edge, the notes tool, then select, edit and lock, the badge on its own line, then the title row (the priority glyph is the title's first character, and a long title wraps under it), the description, the sources, the meta row, the checklist, the progress row, the tags and people, and the delete strip at the foot. A fields map chooses which kinds show. With no map of its own the card uses the board map, and with neither it keeps the built-in face. A click on the face opens the card, a double-click or F2 on the words of its title or description edits them in place, and the strip's select toggle or a Shift-click selects it while selectable is on. A press on its title row arms a drag, and a move past 6px emits that drag. Inside a column the lane reads the clicks, the keys and that drag. The badge is built only while the card shows one. The people are built only while the card has any to show. The app's content zone is built only while it has a row. A part that is off is not built: the priority edge, the top strip, the notes tool, a strip's toolbar with no tools, the foot, the tags, the tag add and the bottom bar. A part that goes off keeps its root out of the tree.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-task-card
  .state.id=\${this.state.id}
  .state.label=\${this.state.label}
  .state.description=\${this.state.description}
  .state.priority=\${this.state.priority}
  .state.tags=\${this.state.tags}
  .state.assignee=\${this.state.assignee}
  @task-card:edit=\${this.handleCardEdit}
  @task-card:select=\${this.handleCardSelect}></ui-task-card>`,
			js: `// task-card:edit detail.data is id, field, value, prior.
// task-card:select detail.data is id, additive, range.
static state = {
  id: 'pump',
  label: 'Wire the pump',
  description: 'Swap the cartridge and bleed the loop.',
  priority: 'high',
  tags: ['hvac'],
  assignee: [{ name: 'Ada' }],
  lastEdit: null,
  lastSelect: null,
};
handleCardEdit(domEvent) {
  this.state.lastEdit = domEvent.detail.data;
}
handleCardSelect(domEvent) {
  this.state.lastSelect = domEvent.detail.data;
}`,
		},
		{
			title: `Field map`,
			html: `<ui-task-card
  .state.label=\${this.state.label}
  .state.badge=\${this.state.badge}
  .state.priority=\${this.state.priority}
  .state.description=\${this.state.description}
  .state.dueDate=\${this.state.dueDate}
  .state.checklist=\${this.state.checklist}
  .state.storyPoints=\${this.state.storyPoints}
  .state.progress=\${this.state.progress}
  .state.tags=\${this.state.tags}
  .state.assignee=\${this.state.assignee}
  .state.fields=\${this.state.fields}></ui-task-card>`,
			js: `// Zones stay in template order. The meta row follows fields order
// and holds date, points, attachments and comments. Each kind reads
// one key: title label, badge badge, priority priority, description
// description, sources sources, date dueDate (key overrides),
// checklist checklist, points storyPoints, progress progress,
// tags tags, assignee assignee. An assignee is a name, or { id?, name, src?, description?, href?, target?, interactive?, tooltip? }.
// The id keeps two people with one name apart.
static state = {
  label: 'Close the west loop',
  badge: 'P1',
  priority: 'high',
  description: 'Sign the punch list.',
  dueDate: '2026-09-01',
  checklist: { done: 2, total: 5 },
  storyPoints: 3,
  progress: 40,
  tags: ['hvac'],
  assignee: [{ name: 'Ada' }],
  fields: [
    { kind: 'title' },
    { kind: 'badge' },
    { kind: 'priority' },
    { kind: 'description' },
    { kind: 'date', key: 'dueDate' },
    { kind: 'checklist' },
    { kind: 'points' },
    { kind: 'progress' },
    { kind: 'tags' },
    { kind: 'assignee' },
  ],
};`,
		},
		{
			title: `Progress`,
			html: `<ui-task-card
  .state.id=\${'west'}
  .state.label=\${this.state.label}
  .state.progress=\${this.state.progress}
  .state.completed=\${this.state.completed}
  .state.trackProgress=\${true}
  @task-card:edit=\${this.handleCardEdit}></ui-task-card>`,
			js: `// task-card:edit detail.data is id, field, value, prior. The complete
// check sends field completed; the owner writes it back.
static state = {
  label: 'Close the west loop',
  progress: 40,
  completed: false,
};
handleCardEdit(domEvent) {
  if (domEvent.detail.data.field === 'completed') {
    this.state.completed = domEvent.detail.data.value;
  }
}`,
		},
		{
			title: `In a board`,
			html: `<ui-task-board
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.items}></ui-task-board>`,
			js: `// The item carries the same keys the card reads. Lanes, drag and
// selection are in the ui-task-board docs.
static state = {
  columns: [
    { id: 'todo', label: 'To do' },
  ],
  items: [
    {
      id: 'west',
      lane: 'todo',
      label: 'Close the west loop',
      badge: 'P1',
      priority: 'high',
      description: 'Sign the punch list.',
      dueDate: '2026-09-01',
      checklist: { done: 2, total: 5 },
      storyPoints: 3,
      progress: 40,
      tags: ['hvac'],
      assignee: [{ name: 'Ada' }],
      fields: [
        { kind: 'title' },
        { kind: 'badge' },
        { kind: 'priority' },
        { kind: 'description' },
        { kind: 'date', key: 'dueDate' },
        { kind: 'checklist' },
        { kind: 'points' },
        { kind: 'progress' },
        { kind: 'tags' },
        { kind: 'assignee' },
      ],
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `role`,
			type: `string`,
			default: `listitem`,
			description: `Set on connect. The card is one row of its lane.`,
		},
		{
			name: `data-task-id`,
			type: `string`,
			default: ``,
			description: `Item key (the board dataKey, default id). Omitted when the key is empty.`,
		},
		{
			name: `data-selected`,
			type: `boolean`,
			default: `false`,
			description: `Present while state.selected is true. The empty description well folds open on the collapse grid only in this state, or while its editor is open, and folds away again when the card is deselected.`,
		},
		{
			name: `aria-selected`,
			type: `string`,
			default: `false`,
			description: `The string true or false, written with data-selected. The inner article carries the same value.`,
		},
		{
			name: `data-focused`,
			type: `boolean`,
			default: `false`,
			description: `Present while the card is the board's roving tab stop (focusId). ui-task-board sets it; a standalone card never has it.`,
		},
		{
			name: `data-priority`,
			type: `string`,
			default: ``,
			description: `Current priority string. Omitted when priority is empty.`,
		},
		{
			name: `data-editing`,
			type: `boolean`,
			default: `false`,
			description: `Present while a title, description, tag-add or checklist-add editor is open. The title row then drops its grab cursor.`,
		},
		{
			name: `data-grabbed`,
			type: `boolean`,
			default: `false`,
			description: `Present while the board marks this card as the grab source through setGrabbed. The face draws the selected ring a gap outside.`,
		},
		{
			name: `aria-grabbed`,
			type: `string`,
			default: `false`,
			description: `The string true or false, written with data-grabbed.`,
		},
		{
			name: `notes`,
			type: `array`,
			default: `[]`,
			description: `The card's notes and progress reports. Each entry is { id, kind, author, time, text, title?, commits? }. A press on the notes tool emits task-card:notes. The card does not write a note. See Notes.`,
		},
		{
			name: `boardNotes`,
			type: `boolean`,
			default: `true`,
			description: `Whether the board keeps notes at all. The board writes it. False leaves the notes tool out whatever showNotes says.`,
		},
		{
			name: `showNotes`,
			type: `boolean`,
			default: `true`,
			description: `The notes tool, first in the strip above the title. Off builds none. A read-only card builds it only while the card holds notes. A disabled card builds none.`,
		},
		{
			name: `createdAt`,
			type: `string|number`,
			default: `''`,
			description: `When the card was made: an ISO time or epoch ms. ui-task-board stamps it on every card it adds, and a card the host hands in keeps its own. Empty names no time, and the card draws no calendar tool. See Created.`,
		},
		{
			name: `showCreated`,
			type: `boolean`,
			default: `true`,
			description: `The calendar tool at the start of the bottom bar. Off leaves it out, carried on the item like the other show flags. See Created.`,
		},
		{
			name: `textDir`,
			type: `string`,
			default: `''`,
			values: [`rtl`],
			description: `The board's text direction, 'rtl' or '' to inherit. The lane writes it. While it is rtl the title, the description and the tags run right to left, and both tool strips keep their left-to-right order, so every icon stays in its place (core/board/direction.js).`,
		},
		{
			name: `toolActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools in the strip, before edit and lock. Each item is { id, icon, tooltip, tone?, hoverTone?, pressed?, disabled?, hidden? }. A press emits task-card:action { id, action }. A read-only card keeps them. A disabled card drops every tool.`,
		},
		{
			name: `extraComponent`,
			type: `function`,
			default: `null`,
			description: `The app's element class, mounted in the card with { id } as its state. A class that is not a registered custom element mounts nothing. A lane's cardExtraComponent arrives here through cardFlags.`,
		},
		{
			name: `strings`,
			type: `object`,
			default: `{}`,
			description: `State: a host's words by CARD_WORDS key. A key it leaves out keeps its default. Inside ui-task-column the lane writes it, so every card gets a copy of the board's strings. See Words.`,
		},
		{
			name: `id`,
			type: `string`,
			default: `''`,
			sample: `seal`,
			description: `The card id. The lane writes it onto data-task-id.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			sample: `Audit the north loop seals`,
			description: `The title.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			sample: `Photograph the failed seals.`,
			description: `The words under the title.`,
		},
		{
			name: `priority`,
			type: `string`,
			default: `''`,
			sample: `high`,
			values: [
				`low`,
				`medium`,
				`high`,
				`urgent`,
				`none`,
			],
			description: `The rank. none draws no rank. Empty clears it. Any other word draws the neutral mark.`,
		},
		{
			name: `tags`,
			type: `array`,
			default: `[]`,
			sample: [
				`hvac`,
				`north`,
				`seals`,
			],
			description: `Tag words on the card.`,
		},
		{
			name: `assignee`,
			type: `array`,
			default: `[]`,
			sample: [
				`Ada`,
				`Lin`,
				`Bo`,
			],
			description: `People. A string is a name. An object uses name, and may carry id, src, description, href, target, interactive and tooltip.`,
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `A short mark on the card, on a line of its own. A long one is cut with an ellipsis at the card's width. Empty draws none.`,
		},
		{
			name: `badgeTooltip`,
			type: `string`,
			default: `''`,
			description: `Words on hover for the badge. Empty shows the badge's own words, and only while they are cut.`,
		},
		{
			name: `badgePlacement`,
			type: `string`,
			default: `'above'`,
			values: [`above`, `below`],
			description: `Where the badge sits: on its own line above the title, or below it. A lane hands its own placement to its cards.`,
		},
		{
			name: `selected`,
			type: `boolean`,
			default: `false`,
			description: `The card is selected. Its board writes it, through the lane. The select toggle and a Shift-click ask for it with task-card:select.`,
		},
		{
			name: `selectable`,
			type: `boolean`,
			default: `false`,
			description: `The card may be selected: the strip shows the select toggle, named selectCard with the title, and a Shift-click selects. A lane hands each card its board's choice; a standalone card leaves it to its host.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The card does not take a press.`,
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `The card stays in its lane. It can still be edited, and unlocked from its toggle.`,
		},
		{
			name: `readOnly`,
			type: `boolean`,
			default: `false`,
			description: `No editors, tools, drag, tag add or priority menu. It still opens, and selects while selectable is on. A read-only lane sets it.`,
		},
		{
			name: `fields`,
			type: `array`,
			default: `null`,
			description: `Which zones to show, { kind, key?, label? }. Null keeps the built-in face. Order applies inside the meta row only.`,
			sample: [
				{
					kind: `title`,
				},
				{
					kind: `badge`,
				},
				{
					kind: `priority`,
				},
				{
					kind: `description`,
				},
				{
					kind: `sources`,
				},
				{
					kind: `date`,
					key: `dueDate`,
				},
				{
					kind: `date`,
					key: `start`,
				},
				{
					kind: `checklist`,
				},
				{
					kind: `points`,
				},
				{
					kind: `attachments`,
				},
				{
					kind: `comments`,
				},
				{
					kind: `progress`,
				},
				{
					kind: `tags`,
				},
				{
					kind: `assignee`,
				},
			],
		},
		{
			name: `dueDate`,
			type: `string`,
			default: `''`,
			description: `The due time. Empty shows none.`,
			values: [
				``,
				`2026-10-27`,
				`2026-11-02`,
				`2026-11-21`,
			],
		},
		{
			name: `start`,
			type: `string`,
			default: `''`,
			description: `The start time. Empty shows none.`,
			values: [
				``,
				`2026-10-20`,
				`2026-10-27`,
				`2026-11-02`,
			],
		},
		{
			name: `checklist`,
			type: `array`,
			default: `null`,
			sample: [
				{
					id: `check-1`,
					label: `Photograph the failed seals`,
					done: true,
				},
				{
					id: `check-2`,
					label: `Rewrite the checklist`,
					done: false,
				},
				{
					id: `check-3`,
					label: `File the signed copy`,
					done: false,
				},
			],
			description: `Checklist items { id, label, done, share? }. A { done, total } object draws the count with no rows.`,
		},
		{
			name: `sources`,
			type: `array`,
			default: `null`,
			description: `Sources { id?, kind, target, label?, icon? }. An item source's target is another card's id.`,
		},
		{
			name: `storyPoints`,
			type: `number`,
			default: `null`,
			description: `The point count. Null shows none.`,
		},
		{
			name: `attachments`,
			type: `number`,
			default: `null`,
			description: `The attachment count. Null shows none.`,
		},
		{
			name: `comments`,
			type: `number`,
			default: `null`,
			description: `The comment count. Null shows none.`,
		},
		{
			name: `progress`,
			type: `number`,
			default: `null`,
			description: `A whole percent, 0 to 100. The card does not write it.`,
		},
		{
			name: `completed`,
			type: `boolean`,
			default: `false`,
			description: `The card's own done mark. It does not write progress.`,
		},
		{
			name: `trackProgress`,
			type: `boolean`,
			default: `false`,
			description: `The lane sets it. It shows the progress row and the complete check. It is not written onto the item.`,
		},
		{
			name: `laneDone`,
			type: `boolean`,
			default: `false`,
			description: `The lane sets it when the lane's status is done, so every card counts done.`,
		},
		{
			name: `boardFields`,
			type: `array`,
			default: `null`,
			description: `The board's field map, used when fields is unset. The lane sets it.`,
		},
		{
			name: `itemLabels`,
			type: `object`,
			default: `null`,
			description: `Card titles by id, which item sources read. The lane sets it.`,
		},
		{
			name: `metaFields`,
			type: `array`,
			default: `[]`,
			description: `Dates, points, attachments and comments to show, each { kind, key }.`,
		},
		{
			name: `showEdit`,
			type: `boolean`,
			default: `true`,
			description: `Shows the edit tool. An item carries it like any other field.`,
		},
		{
			name: `showLock`,
			type: `boolean`,
			default: `true`,
			description: `Shows the lock tool.`,
		},
		{
			name: `showTagAdd`,
			type: `boolean`,
			default: `true`,
			description: `Shows the tag add.`,
		},
		{
			name: `showDelete`,
			type: `boolean`,
			default: `true`,
			description: `Shows the delete tool.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `CARD_WORDS`,
			derived: true,
			description: `The words the card paints, rebuilt from CARD_WORDS and strings on each read. A page does not set it.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--task-card-gap`,
			default: `var(--space-5, 1rem)`,
			description: `Gap between the rows of one card, and between the lines of a wrapped title.`,
		},
		{
			name: `--task-card-pad-block`,
			default: `var(--surface-padding-block, 0.75rem)`,
			description: `Block padding of the face. The tool strips cancel it on their outer edge.`,
		},
		{
			name: `--task-card-pad-inline`,
			default: `var(--surface-padding-inline, 1rem)`,
			description: `Inline padding of the face. The tool strips cancel it so they run edge to edge.`,
		},
		{
			name: `--task-card-border`,
			default: `color-mix(in oklab, var(--text-main) 12%, transparent)`,
			description: `Face border colour.`,
		},
		{
			name: `--task-card-border-hover`,
			default: `color-mix(in oklab, var(--text-main) 22%, transparent)`,
			description: `Border colour while the pointer is over the face.`,
		},
		{
			name: `--task-card-radius`,
			default: `var(--radius-sm, 0.25rem)`,
			description: `Face radius. The strips and the priority edge follow it.`,
		},
		{
			name: `--task-card-bg`,
			default: `color-mix(in oklch, var(--background-panel, Canvas) 88%, transparent)`,
			description: `Face background. Selection does not replace it.`,
		},
		{
			name: `--task-card-shadow`,
			default: `none`,
			description: `Resting shadow of the face. ui-task-board sets a shadow and its hover lift on its host for every card it holds; a bare card has none.`,
		},
		{
			name: `--task-card-shadow-hover`,
			default: `var(--task-card-shadow, none)`,
			description: `Shadow while the pointer is over the face, and while the card is selected.`,
		},
		{
			name: `--task-card-selected-ring`,
			default: `var(--cyan, var(--teal))`,
			description: `Border colour of a selected card, at the border's resting width, and of a grabbed card's outer outline.`,
		},
		{
			name: `--task-card-focus-ring`,
			default: `var(--focus-ring-color, var(--teal, var(--cyan)))`,
			description: `Outline of the host when it is :focus-visible.`,
		},
		{
			name: `--task-card-rule`,
			default: `color-mix(in oklch, var(--text-muted) 16%, transparent)`,
			description: `Hairline the sheet sets on the face. The checklist panel's top rule reads it.`,
		},
		{
			name: `--task-card-edge-size`,
			default: `var(--space-1, 0.125rem)`,
			description: `Thickness of the priority edge. The top strip adds this much room above its icons.`,
		},
		{
			name: `--task-card-strip-pad-inline`,
			default: `calc(var(--task-card-pad-inline, var(--surface-padding-inline, 1rem)) - var(--space-3, 0.5rem))`,
			description: `Inline padding of both tool strips, half a step inside the face so the icons line up with the title.`,
		},
	],
	events: [
		{
			name: `task-card:edit-request`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-card:edit`,
			data: {
				id: `string`,
				field: `string`,
				value: `string|array|boolean`,
				prior: `string|array|boolean`,
			},
		},
		{
			name: `task-card:select`,
			data: {
				id: `string`,
				additive: `boolean`,
				range: `boolean`,
			},
		},
		{
			name: `task-card:activate`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-card:lock`,
			data: {
				id: `string`,
				locked: `boolean`,
			},
		},
		{
			name: `task-card:remove`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-card:key`,
			data: {
				id: `string`,
				key: `string`,
				additive: `boolean`,
				range: `boolean`,
			},
		},
		{
			name: `task-card:drag`,
			data: {
				id: `string`,
				clientX: `number`,
				clientY: `number`,
				pointerId: `number`,
			},
		},
		{
			name: `task-card:context-menu`,
			data: {
				id: `string`,
				clientX: `number`,
				clientY: `number`,
			},
		},
		{
			name: `task-card:focus`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-card:source-open`,
			data: {
				id: `string`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `hashtag:open`,
			data: {
				value: `string`,
			},
		},
		{
			name: `mention:open`,
			data: {
				value: `string`,
			},
		},
		{
			name: `task-card:action`,
			data: {
				id: `string`,
				action: `string`,
			},
		},
		{
			name: `task-card:checklist-toggle`,
			data: {
				id: `string`,
				open: `boolean`,
			},
		},
		{
			name: `task-card:notes`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-card:tag-add-open`,
			data: {
				id: `string`,
			},
		},
		{
			name: `task-card:created-info`,
			data: {
				id: `string`,
			},
		},
	],
	methods: [
		{
			name: `isEditing`,
			returns: `boolean`,
			description: `True while the title editor, the add editor, or the description editor is open.`,
		},
		{
			name: `titleInput`,
			returns: `Element|null`,
			description: `The title field, or null when this face has none.`,
		},
		{
			name: `createdAnchor`,
			returns: `Element|null`,
			description: `The calendar tool, while the date tool is painted. Null while that tool is off.`,
		},
		{
			name: `beginEdit`,
			params: [
				{
					name: `field`,
					type: `'label'|'description'`,
					optional: true,
					description: `Field to edit. label when it is omitted.`,
				},
			],
			returns: `boolean`,
			description: `Open one text editor. Refused while another is open, while edits are refused, and when this face paints no editor for the field. Returns whether an editor opened.`,
		},
		{
			name: `cancelEdit`,
			returns: `void`,
			description: `Close the title, tag, checklist and description editors without saving.`,
		},
		{
			name: `setGrabbed`,
			params: [
				{
					name: `on`,
					type: `boolean`,
					description: `Whether the card is grabbed.`,
				},
			],
			returns: `void`,
			description: `Mark the card grabbed or not: data-grabbed and aria-grabbed.`,
		},
	],
	sections: [
		{
			title: `Read-only`,
			body: `state.readOnly is a viewer's card. editsRefused() is true while the card is disabled or read-only, and it gates every edit: edit, lock and delete are left unbuilt, the title and description editors refuse to open, the tag add is not built, tag chips are not removable, and the priority paints as the bare glyph instead of the icon menu. A read-only card keeps the app's tools. A disabled card drops them all, fades, and takes no pointer events. The empty description well stays hidden, including on a selected card. A read-only card paints at full strength and still selects and activates. A left press on the description or the tags of a card that takes edits stays with its editor, so it never lifts the card. On a card that refuses edits, and for a middle press, it goes on to the board, which pans from it. A read-only column sets readOnly on every card. Opening the checklist emits task-card:checklist-toggle { id, open }. Opening tag add emits task-card:tag-add-open { id }.`,
		},
		{
			title: `Edits`,
			body: `Every edit on the card's face emits task-card:edit with id, field, value and prior. value and prior take the field's own type: a string for label, description and priority, an array for tags and the checklist, a boolean for completed. The card does not write the field itself. The owner writes the value back, and ui-task-board does it through updateCard, so one undo puts the edit back. A tag remove that held focus hands it on once the owner writes the tags back: to the remove of the tag now in its place, else the one before it, else the tag add, else the card. An edit the owner refuses through cancelEdit, or focus the page has moved elsewhere, stays where it is (FocusAfterRemove, core/dom/focus.js).`,
		},
		{
			title: `Progress`,
			body: `progress is a whole percent from 0 to 100, read by progressPercent in core/board/progress.js. A value past either end is held there. completed is the card's own done mark and it never writes progress. trackProgress, laneDone and boardFields ride the column's rowState and never reach the item. While trackProgress is set the progress row always shows, led by a ui-check-button named Complete. A press sends task-card:edit with field completed, and the owner writes completed back. A done card, marked complete or sitting in a done lane, shows 100 percent in the success tone and a struck, muted title. In a done lane the check is pressed and disabled. A card that refuses edits disables the check. Without trackProgress the row shows only when the map has a progress entry with a value.`,
		},
		{
			title: `Field map helpers`,
			body: `The card owns the field kinds, so a picker keeps one list. FIELD_KINDS is every kind a map can name, in zone order, and fieldKindItems(words) is that list in a host's words. mapKinds(fields) is the kinds a map shows; no map is the built-in face (title, badge, priority, description, sources, checklist, tags, assignee). mapForKinds(kinds, current) is a map that shows exactly those kinds: entries the current map keeps stay in its order with their key and label, and a new kind is added in FIELD_KINDS order. The board's Fields menu is built on these. An assignee is a name, or { id?, name, src?, description?, href?, target?, interactive?, tooltip? }. The id keeps two people with one name apart. An href makes the person's face a link (ui-avatar href); target opens it elsewhere, and only applies beside href. Without an href, interactive gives the face a press of its own. Every press emits avatar:click, and the router routes an in-app href at the end of the click. A tooltip is its hover words in place of the name. A press on a face, as on any control inside the card, is that control's and never selects the card, alone or in a lane.`,
		},
		{
			title: `Priority`,
			body: `Each rank has its own glyph and tone, so a rank never rests on colour alone. low is arrow-down in muted, medium is equal in info, high is arrow-up in warning, and urgent is octagon-alert in danger. None, and an empty priority, are circle-dashed in muted. Any other value is circle-dot in muted. priorityGlyph(priority) is that pair. priorityChoices(words) names the four ranks in those words, each with its icon and iconTone. priorityPickerItems(words) is none, with value '', then the ranks, and one list is shared while the words hold. On a card that shows a priority and accepts edits, priorityControl() builds a ui-icon-menu with text words.priorityMenu, the rank's glyph, and the rank word as placeholder. The trigger is an icon face. Its accessible name joins text to the picked row's label, or to the placeholder when nothing is picked, as "text: label", and says that once when the two halves are the same string. The tooltip is that same label, and it is empty while the panel is open. A pick emits task-card:edit with field priority, value and prior. A card that refuses edits paints a bare ui-icon, role img, named by priorityName() ("Priority: High"), with the rank word as its tooltip. Empty builds no glyph and no top edge. priorityPick(domEvent, current) is the rank a pick asks for, or '' for none, and null when the pick is the host's own priority or a value no row holds. settlePriorityMenu(domEvent, current) puts the menu back on the host's priority, so a refused edit leaves the menu where it was and a landed edit writes the new rank through the binding. A lane and a row use both.`,
		},
		{
			title: `Notes`,
			body: `The notes tool leads the strip above the title. Its corner shows the count while the card holds notes, and the tooltip names that count. A press emits task-card:notes { id }. The card does not open a sheet. The board does, or with notesSurface event hands the request on in task-board:notes, with this card as its component. The tool reads Notes, and Notes · and the count while the card holds notes. showNotes false builds no tool. boardNotes false builds none too, and the board writes that flag. A card with no notes tool and no tools builds no top strip. A read-only card offers the tool only while it holds notes, and writes none. A disabled card offers none. A card's own lock holds its place and still shows the tool.`,
		},
		{
			title: `Words`,
			body: `Every word the card paints has a key in CARD_WORDS, exported from index.js. strings renames any of them: a key it leaves out keeps its default, and an unknown key or a value that is not a string is ignored. state.words is the merged map the card paints. It is read only, and a card with no override reads CARD_WORDS itself. Replace strings, or change one key inside it; either repaints the card. {0} and {1} are filled in one pass, so a value that holds a slot is never filled again. Due and Start are bare words: the card puts the space after them. The bare glyph's tooltip is the rank word, and the menu's tooltip is the picked label or the placeholder, which is that same word. The menu's name keeps words.priorityMenu as its prefix. A priority that is not a rank keeps its own glyph and its own word; priorityWord(priority, words) is that rule. The field words also name the kinds in the board's Fields menu and the editor's fields, and priorityChoices(words) names the ranks a priority picker offers.

| key | default |
| --- | --- |
| \`editCard\` | Edit card |
| \`deleteCard\` | Delete card |
| \`lockCard\` | Lock card |
| \`selectCard\` | Select {0} |
| \`cardNotes\` | Notes |
| \`cardNotesCount\` | Notes · {0} |
| \`completeCard\` | Complete |
| \`cardTools\` | Card tools |
| \`cardTitle\` | Card title |
| \`cardDescription\` | Card description |
| \`addDescription\` | add description |
| \`addTag\` | Add tag |
| \`priorityMenu\` | Priority |
| \`priorityNone\` | None |
| \`priorityLow\` | Low |
| \`priorityMedium\` | Medium |
| \`priorityHigh\` | High |
| \`priorityUrgent\` | Urgent |
| \`dateDue\` | Due |
| \`dateStart\` | Start |
| \`pointsShort\` | {0} pts |
| \`pointsSpoken\` | {0} points |
| \`checklistSpoken\` | Checklist, {0} of {1} done |
| \`checklistItems\` | Checklist items |
| \`checklistItem\` | Checklist item |
| \`checklistShare\` | {0}% |
| \`addChecklistItem\` | Add item |
| \`attachmentsSpoken\` | {0} attachments |
| \`commentsSpoken\` | {0} comments |
| \`sourceUnavailable\` | Unavailable |
| \`fieldTitle\` | Title |
| \`fieldBadge\` | Badge |
| \`fieldPriority\` | Priority |
| \`fieldDescription\` | Description |
| \`fieldSources\` | Sources |
| \`fieldDate\` | Due date |
| \`fieldChecklist\` | Checklist |
| \`fieldPoints\` | Points |
| \`fieldAttachments\` | Attachments |
| \`fieldComments\` | Comments |
| \`fieldProgress\` | Progress |
| \`fieldTags\` | Tags |
| \`fieldAssignees\` | Assignees |
| \`fieldCreated\` | Created |
| \`createdOn\` | Created {0} |
| \`createdBy\` | By {0} |`,
		},
		{
			title: `Delete`,
			body: `The trash button in the strip at the foot emits task-card:remove with the card id. The card does not remove itself. The board asks in a modal whose Delete answers on a held press while confirmDelete is set, then removes the card through the same gated, undoable path as the Delete key, and moves focus on.`,
		},
		{
			title: `Owner flags`,
			body: `A light row over primitive items cannot use rowState. Tag chips keep the plain value at render, and syncTagRemovable pushes a removable flip from an observer. The meta row is that same form: syncMetaFields replaces the row objects when a shown value changes, and the list patches a same-key row. Checklist rows follow the same replace-and-patch rule in syncChecklistRows.`,
		},
		{
			title: `Escape`,
			body: `A standalone card emits cancelable task-card:key for the arrow keys, Home, End, Space, Enter, Escape, Delete and Backspace. detail.data is id, key, additive and range. The keydown loses its default only when a listener claims that relay. A key that starts on a control stays with that control, so Escape still reaches the layer under a standalone card. A disabled card and a card that is editing emit no key. Inside a column the card emits no key; the column reports it.`,
		},
		{
			title: `Checklist`,
			body: `The checklist is its own zone under the meta row, shown while the face includes the kind and the card holds a checklist. Its bar is checklistPercent from core/board/checklist.js: the done share of the items, or done/total for a counts form, and 100 only when every item is done. The count sits beside the bar, and the spoken line is checklistSpoken. A list of items opens under the bar. Each row is a check, its words and, while some item names its own share, that item's share from checklistShares. A check sends task-card:edit with the flipped list. Add item is a ui-inplace that appends one item the same way. A counts form has no items and no Add item. A card that refuses edits disables the checks and hides Add item. The manual progress row stays the zone below this one.`,
		},
		{
			title: `Sources`,
			body: `Sources are the field kind sources. The zone paints under the description while the face shows the kind and the list has a row: a ui-source-list in the muted tone. Its accessible name is fieldSources, and a source that cannot be followed reads sourceUnavailable. An item or a file opens through the list; the card stops that event and emits task-card:source-open with id, item and index. A press, a click or a double click on the list stays there, so the card does not select, drag or edit. A context menu over the list keeps the browser menu.`,
		},
		{
			title: `Tags and mentions`,
			body: `The title and the description are labelTokens and descriptionTokens, written by syncInlineTokens from inlineTokens in core/format/inlineTokens.js. static styles includes the inlineToken sheet. A #hashtag or an @mention is a button in the sentence. A click emits hashtag:open or mention:open with value, the name without its sigil, and detail.source is the card. The press stays on the token, so the card does not open, select, drag or edit under it, and a second click of a double click emits nothing. Enter and Space on a token stay on the token. A done card strikes its title, and the title's tokens inherit that strike.`,
		},
		{
			title: `Open, edit and select`,
			body: `Each press has its own part of the card. A click on the face emits task-card:activate { id }, the one open event. The words of the title and the description are their editor's: a click there opens nothing, and a double-click there, or F2 on the card, edits that text in place and opens nothing. The words are their runs of text, so a click beside a short title still opens the card; editsFrom(domEvent) names the field a press edits, '' for the face. A card that refuses edits opens from its words too. While selectable is on, a Shift-click on the card emits task-card:select { id, additive: true, range: true }, a range that joins the set, and the strip's select toggle emits task-card:select { id, additive: true, range: false }, which adds or drops the card. A click with Cmd, Ctrl or Alt does nothing, the second click of a double click opens nothing, and a control on the face keeps its own press. The click a drag ends with is swallowed, wherever the pointer comes up, so a drag never opens the card. Inside a ui-task-column the lane reads the click by the same rule, cardClickIntent in core/board/selection.js.`,
		},
		{
			title: `Tool strips`,
			body: `Two strips run the full width of the card. The strip above the title leads with the notes tool, then the app's tools, then select, edit and lock. select shows while selectable is on, a locked card included, and is pressed and checked while the card is selected; its name stays selectCard with the title. edit emits task-card:edit-request with id, and lock emits task-card:lock with id and the next locked value. The strip at the foot leads with the created calendar while the card names a time, and ends with delete. Edit, lock and delete are left unbuilt while the card refuses edits, which is a read-only card and a disabled card. They stay in the layout while they show, so a hover moves nothing. A strip builds no toolbar while it holds no tool. The top strip is built only while it holds the notes tool or a tool. The bottom bar is built only while it holds the calendar or delete. The foot is built only while the card has a tag or a person. Tags off builds no tags row, and a card that refuses edits builds no tag add. A part that goes off keeps its root out of the tree. See Notes and Created.`,
		},
		{
			title: `Created`,
			body: `createdAt is when the card was made, read by core/board/created.js: an ISO time or epoch ms. While it names a time, a calendar tool leads the bottom bar. Its tooltip is createdOn filled with the full date, the medium date and the short time. A press emits task-card:created-info { id }, and the card opens nothing itself: ui-task-board opens its one popover beside the tool. createdAnchor() returns that tool, and null while the date tool is off. The tool is built only while it shows. It reads and writes nothing, so a read-only card shows it. A disabled card and showCreated false leave it out.`,
		},
		{
			title: `Menu`,
			body: `A right-click asks for the card menu: task-card:context-menu { id, clientX, clientY } is cancelable, and the browser's menu stays shut only when a listener takes it. ui-task-board takes it and opens its one menu at the pointer. A right-click that starts in a field or on the sources, or while the page holds selected text, keeps the browser's menu (keepsNativeMenu, core/board/contextMenu.js). A disabled card asks for none. In a board, the ContextMenu key and Shift+F10 on a focused card reach the board through the lane's key relay, and the board opens the same menu under the card.`,
		},
		{
			title: `Selected`,
			body: `A selected card keeps its fill. The face takes the selected ring on its border and on an outline flush around it, and it takes the hover shadow, which is the lift. A grabbed card draws that same ring a gap outside the face. Hover deepens the border and the shadow and does not fill the card.`,
		},
		{
			title: `Print`,
			body: `On paper the title prints whole, where the screen cuts it at two lines. The tool strips, the checklist toggle and add, and the tag add stay on the screen, the card drops its shadow, and it never splits across pages.`,
		},
	],
	related: [
		`ui-task-board`,
		`ui-task-column`,
		`ui-task-edit`,
		`ui-icon-menu`,
		`ui-source-list`,
		`ui-overlay-badge`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `988ecbc79599754eac57c12e61645e5921ba5054e26f24f073707321d15c8a10`,
			'index.css': `54cc8bdfa7b70038b985c87186e862f5f93893c083a9ee23c88652af8f5e1377`,
			'index.js': `07a5e63f93e5bbc0c097b1e1f048da924ef3f186fc0828995f3f6b82753847bd`,
			'manifest.js': `dcf600360398e1d228924c3560452ac53fc9a69344da5c55a8fd3bd7cb6749bf`,
		},
	},
};
export default manifest;
