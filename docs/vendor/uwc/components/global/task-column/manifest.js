/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `task-column`,
	tag: `ui-task-column`,
	className: `UITaskColumn`,
	dirName: `task-column`,
	version: `2.7.1`,
	description: `A lane on a task board. The face paints, in order, a priority edge, a tool strip (edit at the start, then the notes tool, then pin and lock, and the collapse at the end), the title bar (the count badge on its own line, then the title with the priority glyph as its first character), the lane progress and the meta row (description, sources, tags, people), a card toolbar (add, sort, filter, a lane search, and the cards toggle), the cards, and a delete strip at the foot. Each icon tool has a show flag, and a folded lane keeps only its collapse. showTitle false leaves out the title bar. showFrame false sets data-frameless and drops the border and fill, so the cards are the only frame. cardQuery ANDs with the board's query. The lane asks, and the board writes collapsed, pinned, locked and cardsHidden. A swimlane cell has no delete strip. The archived tool is built only while the board archives and the lane holds archived cards. The head body under the title is built only while the lane is open and it has progress, meta, or the app's content to show. The card window is seeded from a typical card, 272 px, with half a seed of overscan, so it reaches half a card past each edge.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-task-column
  .state.id=\${'todo'}
  .state.label=\${'To do'}
  .state.items=\${this.state.cards}
  .state.collapsed=\${this.state.collapsed}
  @task-column:collapse=\${this.handleCollapse}></ui-task-column>`,
			js: `// task-column:collapse detail.data is id, swimlaneId, collapsed.
// The lane emits the next collapsed, pinned, and locked flags and does not write them.
// The board holds this lane.
static state = {
  collapsed: false,
  cards: [
    {
      id: 'c1',
      label: 'Quote the swap',
      lane: 'todo',
    },
  ],
};
handleCollapse(domEvent) {
  this.state.collapsed = domEvent.detail.data.collapsed;
}`,
		},
		{
			title: `Read only`,
			html: `<ui-task-column
  .state.id=\${'doing'}
  .state.label=\${'Doing'}
  .state.readOnly=\${true}
  .state.items=\${this.state.cards}></ui-task-column>`,
			js: `// Read only hides Add, the edit, pin and lock tools, and the title editor.
// The collapse stays, and it still works.
static state = {
  cards: [
    {
      id: 'c2',
      label: 'Sign the quote',
      lane: 'doing',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `role`,
			type: `string`,
			default: `'list'`,
			description: `Set on the host at connect. The lane is the list of its cards.`,
		},
		{
			name: `aria-label`,
			type: `string`,
			default: `'Lane'`,
			description: `The lane title, else its id, else laneFallback. The class writes it from those.`,
		},
		{
			name: `data-lane`,
			type: `string`,
			default: `''`,
			description: `Lane id. Omitted when the id is empty.`,
		},
		{
			name: `data-swimlane`,
			type: `string`,
			default: `''`,
			description: `Swimlane row id, on every swimlane cell. The unassigned row's cells carry it empty. Omitted on a lane outside any row.`,
		},
		{
			name: `data-locked`,
			type: `boolean`,
			default: `false`,
			description: `Present while the lane is locked.`,
		},
		{
			name: `data-read-only`,
			type: `boolean`,
			default: `false`,
			description: `Present while the lane is read-only.`,
		},
		{
			name: `data-collapsed`,
			type: `boolean`,
			default: `false`,
			description: `Present while the lane is folded. A board row narrows to a rail. A swimlane cell folds in height. On paper only a folded board-row lane lays out as a rail, however narrow an open lane's or a cell's share of the page.`,
		},
		{
			name: `data-cards-hidden`,
			type: `boolean`,
			default: `false`,
			description: `Present while the fold bar has put the cards away. The lane stays open.`,
		},
		{
			name: `data-reorderable`,
			type: `boolean`,
			default: `false`,
			description: `Present while reorderable is set and the lane is not locked, pinned, or read-only. The head is then a button.`,
		},
		{
			name: `data-pinned`,
			type: `boolean`,
			default: `false`,
			description: `Present while the lane is pinned.`,
		},
		{
			name: `data-status`,
			type: `string`,
			default: `''`,
			description: `statusType, when it is set. The host also sets --task-column-status to --task-column-status- plus that word.`,
		},
		{
			name: `data-frameless`,
			type: `boolean`,
			default: `false`,
			description: `Present while showFrame is false. The frame keeps its box and drops its border and fill.`,
		},
		{
			name: `data-wip-warning`,
			type: `boolean`,
			default: `false`,
			description: `Present when a cap is set and the shown count equals it.`,
		},
		{
			name: `data-wip-exceeded`,
			type: `boolean`,
			default: `false`,
			description: `Present when a cap is set and the shown count is past it.`,
		},
		{
			name: `data-editing`,
			type: `boolean`,
			default: `false`,
			description: `Present while the title editor is open.`,
		},
		{
			name: `data-completed`,
			type: `boolean`,
			default: `false`,
			description: `Present while the board tracks progress and the lane rollup is complete.`,
		},
		{
			name: `id`,
			type: `string`,
			default: `''`,
			sample: `todo`,
			description: `Lane id. Events carry it with swimlaneId.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			sample: `Todo`,
			description: `Lane title. Saving the title editor emits task-column:edit with field label.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			sample: `Scoped and ready to start.`,
			description: `Line in the meta row under the title bar. Empty hides that line.`,
		},
		{
			name: `sources`,
			type: `array`,
			default: `null`,
			description: `Sources under the description, shown by ui-source-list. Null or an empty list hides them.`,
		},
		{
			name: `priority`,
			type: `string`,
			default: `''`,
			values: [
				``,
				`none`,
				`low`,
				`medium`,
				`high`,
				`urgent`,
			],
			description: `Lane priority. Empty hides the top edge and the glyph after the title. none draws the no-rank glyph. Any other word draws the neutral mark. With edits the glyph is a ui-icon-menu, and a pick emits task-column:edit with field priority. A locked or read-only lane paints the bare glyph. Either way the tooltip is the rank's word.`,
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `The badge on the lane's head. Empty shows the card count (shown of total under a filter, count and limit under a WIP limit). Any words replace it.`,
		},
		{
			name: `badgeTooltip`,
			type: `string`,
			default: `''`,
			description: `Words on hover for the badge. Empty names the count (words.countTooltip), and for custom badge words shows them only while they are cut.`,
		},
		{
			name: `badgePlacement`,
			type: `string`,
			default: `'above'`,
			values: [`above`, `below`],
			description: `Where the badge sits in the title bar: on its own line above the title, or below it. The cards in the lane take the same placement.`,
		},
		{
			name: `tags`,
			type: `array`,
			default: `[]`,
			description: `Tag labels in the meta row.`,
		},
		{
			name: `assignee`,
			type: `array`,
			default: `[]`,
			description: `People in the meta row, a name or { id?, name, src?, description?, href?, target?, interactive?, tooltip? }, read through assigneeItems. An href makes the face a link (ui-avatar href); target opens it elsewhere, and only applies beside href. Without an href, interactive gives the face a press of its own. Every press emits avatar:click, and the router routes an in-app href at the end of the click.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Cards in the lane. Each object is that card's state.`,
			sample: [
				{
					id: `pump`,
					label: `Wire the circulation pump`,
					priority: `high`,
				},
				{
					id: `filter`,
					label: `Replace the media filter`,
				},
				{
					id: `permit`,
					label: `File the site permit`,
				},
			],
		},
		{
			name: `query`,
			type: `string`,
			default: `''`,
			description: `The board's search. Empty shows every card the tag filter keeps. A card also has to match cardQuery.`,
		},
		{
			name: `cardQuery`,
			type: `string`,
			default: `''`,
			description: `The lane's own search, from the search icon in its card toolbar. Typing emits task-column:search. The board keeps the search by lane slot (lane id and row id) and stamps it when it builds the lane, so a rebuilt lane keeps it. A card shows when it matches this, the board's query and the row's rowQuery. Empty matches every card the other searches keep.`,
		},
		{
			name: `rowQuery`,
			type: `string`,
			default: `''`,
			description: `The row's search, handed down by the swimlane that paints this lane. A card shows when it matches the board's query, this and cardQuery. The board never writes it on a lane. Empty matches every card.`,
		},
		{
			name: `rowTags`,
			type: `array`,
			default: `[]`,
			description: `The row's tag picks, handed down with rowQuery. A card shows when it carries one of them and one of the lane's own picks. No pick keeps every card the searches kept. The board never writes it on a lane.`,
		},
		{
			name: `filterItems`,
			type: `array`,
			default: `[]`,
			description: `Written from the cards' tags. A page does not bind it.`,
			derived: true,
		},
		{
			name: `filterValues`,
			type: `array`,
			default: `[]`,
			description: `Picked tag filter. A pick emits task-column:filter. A pick whose tag no card carries any more leaves, and the lane emits task-column:filter with the picks it kept. The board keeps the picks by lane slot in the same way.`,
		},
		{
			name: `visibleItems`,
			type: `array`,
			default: `[]`,
			description: `Written from items, the search and the tag filter. A page does not bind it.`,
			derived: true,
		},
		{
			name: `collapsed`,
			type: `boolean`,
			default: `false`,
			description: `Folds the lane. The lane emits the next value on task-column:collapse and does not write it.`,
		},
		{
			name: `cardsHidden`,
			type: `boolean`,
			default: `false`,
			description: `Folds the cards under the card toolbar. The lane emits the next value on task-column:cards-toggle and does not write it. Folded cards keep the toggle.`,
		},
		{
			name: `leadToolItems`,
			type: `array`,
			default: `[]`,
			description: `Edit, at the start of the strip above the title bar. syncToolItems writes it. A page does not bind it.`,
			derived: true,
		},
		{
			name: `toolItems`,
			type: `array`,
			default: `[]`,
			description: `Pin and lock, at the strip's end, ahead of the collapse. syncToolItems writes them. A page does not bind it.`,
			derived: true,
		},
		{
			name: `bottomToolItems`,
			type: `array`,
			default: `[]`,
			description: `Delete, alone in the strip that closes the lane. syncToolItems writes it. A page does not bind it.`,
			derived: true,
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `Refuses moves and edits. The lane emits the next value on task-column:lock and does not write it. Edit, pin and delete disable while it is locked. Unlock stays.`,
		},
		{
			name: `readOnly`,
			type: `boolean`,
			default: `false`,
			description: `Hides Add, the edit, pin and lock tools, and the title editor, and marks every card read-only. The collapse stays. The lane search and the tag filter stay: they are a view.`,
		},
		{
			name: `showAdd`,
			type: `boolean`,
			default: `true`,
			description: `The card toolbar's plus. Off hides it. A locked lane, a read-only lane, a folded lane, and folded cards hide it too.`,
		},
		{
			name: `showSort`,
			type: `boolean`,
			default: `true`,
			description: `The card toolbar's sort menu. Off hides it. A locked lane, a read-only lane, a folded lane, and folded cards hide it too.`,
		},
		{
			name: `showFilter`,
			type: `boolean`,
			default: `true`,
			description: `The card toolbar's tag filter. Off hides it. A lane with no tags, a folded lane, and folded cards hide it too. A locked or read-only lane keeps it.`,
		},
		{
			name: `showSearch`,
			type: `boolean`,
			default: `true`,
			description: `The card toolbar's lane search. Off hides it. A folded lane and folded cards hide it too. A read-only lane keeps it.`,
		},
		{
			name: `notes`,
			type: `array`,
			default: `[]`,
			description: `The lane's notes and progress reports. The board keeps the same list on the column descriptor. A press emits task-column:notes. The lane does not write a note. See Notes.`,
		},
		{
			name: `boardNotes`,
			type: `boolean`,
			default: `true`,
			description: `Whether the board keeps notes at all. The board writes it. False leaves out this lane's notes tool and every card's, whatever showNotes says.`,
		},
		{
			name: `showNotes`,
			type: `boolean`,
			default: `true`,
			description: `The notes tool, after edit. Off hides it. A locked or read-only lane keeps it only while the lane holds notes.`,
		},
		{
			name: `showEdit`,
			type: `boolean`,
			default: `true`,
			description: `Edit, at the start of the strip. Off leaves it out of leadToolItems.`,
		},
		{
			name: `showPin`,
			type: `boolean`,
			default: `true`,
			description: `Pin, in the strip's end cluster. Off leaves it out of toolItems.`,
		},
		{
			name: `showLock`,
			type: `boolean`,
			default: `true`,
			description: `Lock, after pin. Off leaves it out of toolItems.`,
		},
		{
			name: `showCollapse`,
			type: `boolean`,
			default: `true`,
			description: `The strip's collapse. Off hides it while the lane is open. A folded lane keeps it, so the lane can open again.`,
		},
		{
			name: `showCardsToggle`,
			type: `boolean`,
			default: `true`,
			description: `The card toolbar's cards toggle. Off hides it while the cards are showing. Folded cards keep it.`,
		},
		{
			name: `showDelete`,
			type: `boolean`,
			default: `true`,
			description: `Delete, at the end of the foot strip. Off leaves it out.`,
		},
		{
			name: `showArchive`,
			type: `boolean`,
			default: `true`,
			description: `Archive, after lock in the strip, while the board archives. Off leaves it out. See Archive.`,
		},
		{
			name: `archivable`,
			type: `boolean`,
			default: `false`,
			description: `Whether the board archives. The board writes it. It lets the strip offer Archive and the card bar list archivedItems. See Archive.`,
		},
		{
			name: `archivedItems`,
			type: `array`,
			default: `[]`,
			description: `The lane's archived cards as { value, label, disabled } rows, written by the board. While it holds any, the card bar shows the archived-cards menu with the count on its corner. See Archive.`,
		},
		{
			name: `createdAt`,
			type: `string|number`,
			default: `''`,
			description: `When the lane was made: an ISO time or epoch ms. ui-task-board stamps it on every lane it adds, and a lane the host hands in keeps its own. Empty names no time, and the lane draws no calendar tool. See Created.`,
		},
		{
			name: `showCreated`,
			type: `boolean`,
			default: `true`,
			description: `The calendar tool at the start of the foot strip. Off leaves it out. See Created.`,
		},
		{
			name: `textDir`,
			type: `string`,
			default: `''`,
			values: [``, `rtl`],
			description: `The board's text direction. Empty inherits the page. rtl turns the title, the description, the menus and the fields right to left, and the strips and the card bar keep their left-to-right order. Any other word inherits, the same as empty. The board writes it, and the lane hands it to every card.`,
		},
		{
			name: `showTitle`,
			type: `boolean`,
			default: `true`,
			description: `The title bar. Off leaves it out. A head with no strip, no title bar and no body is not drawn.`,
		},
		{
			name: `showFrame`,
			type: `boolean`,
			default: `true`,
			description: `The lane's border and fill. Off sets data-frameless, so the cards are the only frame. An empty frameless lane paints .task-column-slot instead of ui-empty-state.`,
		},
		{
			name: `pinned`,
			type: `boolean`,
			default: `false`,
			description: `Keeps the lane at the inline start. The lane emits the next value on task-column:pin and does not write it. A pinned lane is not a reorder grip.`,
		},
		{
			name: `toolsStretch`,
			type: `boolean`,
			default: `false`,
			description: `The tools take the rest of their row.`,
		},
		{
			name: `toolsAlign`,
			type: `string`,
			default: `'end'`,
			values: [
				`start`,
				`center`,
				`end`,
			],
			description: `Where the tools sit. Empty, and any other word, stay at the end.`,
		},
		{
			name: `statusType`,
			type: `string`,
			default: `''`,
			description: `Paints data-status and points --task-column-status at --task-column-status- plus this word. Empty clears both. done marks every card laneDone.`,
		},
		{
			name: `minInlineSize`,
			type: `string`,
			default: `''`,
			description: `Inline min for this lane. Empty keeps the inherited size. A folded board-row lane writes none, so it can narrow to a rail. On paper the lane drops it, so a row of lanes shares the page width.`,
		},
		{
			name: `reorderable`,
			type: `boolean`,
			default: `false`,
			description: `The head and an empty lane are a reorder grip, unless the lane is locked, pinned, or read-only.`,
		},
		{
			name: `wipLimit`,
			type: `number`,
			default: `null`,
			description: `Card cap. Null means no cap. The count paints a warning at the cap and past it.`,
		},
		{
			name: `addPlacement`,
			type: `string`,
			default: `'start'`,
			values: [`start`, `end`],
			description: `Where the card toolbar's plus puts a new card. end appends. Empty, and any other word, insert first.`,
		},
		{
			name: `wipCount`,
			type: `number`,
			default: `null`,
			description: `Column-wide card count for a swimlane cell. ui-task-board stamps it in stampGridWipCounts: every cell of a column gets that column's card total. The badge paints it against wipLimit as count/limit while a cap is set and the lane is not filtering. A filter paints this lane's own shown count instead. The warning and exceeded flags still compare this count to the cap. Null, or a value that is not a finite number of at least 0, counts this lane's own cards.`,
		},
		{
			name: `cardComponent`,
			type: `object`,
			default: `null`,
			description: `Element constructor for each card. Null, or a constructor that is not a custom element, paints ui-task-card.`,
		},
		{
			name: `toolActions`,
			type: `array`,
			default: `[]`,
			description: `The app's icon tools in the strip, before pin and lock. Each item is { id, icon, tooltip, tone?, hoverTone?, pressed?, disabled?, hidden? }. A press emits task-column:action { id, swimlaneId, action }. A viewer's lane keeps them. A collapsed lane shows no tools.`,
		},
		{
			name: `cardToolActions`,
			type: `array`,
			default: `[]`,
			description: `The app's actions for every card in this lane. cardFlags hands each card the list as toolActions.`,
		},
		{
			name: `extraComponent`,
			type: `function`,
			default: `null`,
			description: `The app's element class, mounted under the title with { id, swimlaneId } as its state. A class that is not a registered custom element mounts nothing.`,
		},
		{
			name: `extraRows`,
			type: `array`,
			default: `[]`,
			description: `The one row the head's content zone lists. syncExtraRows writes it from extraComponent. A page does not bind it.`,
			derived: true,
		},
		{
			name: `cardExtraComponent`,
			type: `function`,
			default: `null`,
			description: `The app's element class for every card in this lane. cardFlags hands each card the class as extraComponent.`,
		},
		{
			name: `swimlaneId`,
			type: `string`,
			default: `''`,
			description: `Row id when this lane sits in a swimlane. The board sets it. Empty is the unassigned row when swimlaneCell is set, and a lane outside any row when it is not.`,
		},
		{
			name: `swimlaneCell`,
			type: `boolean`,
			default: `false`,
			description: `The lane is one row's cell of its column. ui-task-swimlane sets it on every lane it paints, through the list's rowState, so it never reaches the board's data. A cell carries data-swimlane (empty for the unassigned row), has no delete strip, since a delete there would take the lane out of every row, and folds in height instead of narrowing to a rail.`,
		},
		{
			name: `trackProgress`,
			type: `boolean`,
			default: `false`,
			description: `The board sets it. The head then shows the lane rollup, and every card gets the complete check.`,
		},
		{
			name: `progress`,
			type: `object`,
			default: `null`,
			description: `The lane rollup { percent, done, total, completed }. The board writes it. Null hides the numbers.`,
		},
		{
			name: `boardFields`,
			type: `array`,
			default: `null`,
			description: `The board's field map. A card with no map of its own paints it. The lane passes it through rowState and never writes it onto the item.`,
		},
		{
			name: `itemLabels`,
			type: `object`,
			default: `null`,
			description: `Card titles by id. The lane's item sources read them, and every card receives the same map.`,
		},
		{
			name: `strings`,
			type: `object`,
			default: `{}`,
			description: `A host's words: COLUMN_WORDS keys for the lane, and CARD_WORDS keys, which the lane hands to every card as a copy. A key it leaves out keeps its default.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The words the lane paints. The getter reads COLUMN_WORDS with strings over it, and writes nothing. A page sets strings. countTooltip ('Cards') is the count badge's tooltip.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--task-column-gap`,
			default: `var(--space-7, 1.5rem)`,
			description: `Gap between the head, the fold and the cards, and between the cards themselves.`,
		},
		{
			name: `--task-column-pad-block`,
			default: `var(--space-6, 1.25rem)`,
			description: `Block padding under the card list.`,
		},
		{
			name: `--task-column-pad-inline`,
			default: `var(--space-7, 1.5rem)`,
			description: `Inline padding of the title bar, the fold bar and the card list.`,
		},
		{
			name: `--task-column-radius`,
			default: `var(--radius-md, 0.5rem)`,
			description: `Frame radius. The head, the strips and the priority edge follow it.`,
		},
		{
			name: `--task-column-bg`,
			default: `color-mix(in oklch, var(--background-panel) 78%, transparent)`,
			description: `Frame background, painted on the layer behind the regions.`,
		},
		{
			name: `--task-column-rule`,
			default: `color-mix(in oklch, var(--text-muted) 16%, transparent)`,
			description: `Hairline the sheet sets on the frame. The frame border and the fold bar read it.`,
		},
		{
			name: `--task-column-edge-size`,
			default: `var(--space-1, 0.125rem)`,
			description: `Thickness of the priority edge. The tools strip adds this much room above its icons.`,
		},
		{
			name: `--task-column-strip-pad-inline`,
			default: `calc(var(--task-column-pad-inline, var(--space-7, 1.5rem)) - var(--space-3, 0.5rem))`,
			description: `Inline padding of the tool strips, half a step inside the title so the icons line up with it.`,
		},
		{
			name: `--task-column-status`,
			default: `transparent`,
			description: `Top border of the frame while data-status is set. The lane points it at --task-column-status- plus statusType.`,
		},
		{
			name: `--task-column-fold-turn`,
			default: `0deg`,
			description: `Resting rotate of the collapse chevron. A collapsed lane adds 180 degrees.`,
		},
		{
			name: `--task-column-slot-size`,
			default: `2.75rem`,
			description: `Block size of a frameless empty lane's .task-column-slot. The slot is invisible at rest, dashed while the pointer is over the lane, and lit while data-insert is set.`,
		},
		{
			name: `--task-column-cards-max`,
			default: `70dvh`,
			description: `The card scroller's block size when the card list is shorter than the room the lane gives it. A taller list raises the cap to the list's content-box height, and the cap never goes under this.`,
		},
	],
	events: [
		{
			name: `task-column:pin`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				pinned: `boolean`,
			},
		},
		{
			name: `task-column:lock`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				locked: `boolean`,
			},
		},
		{
			name: `task-column:remove`,
			data: {
				id: `string`,
				swimlaneId: `string`,
			},
		},
		{
			name: `task-column:header-drag`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				clientX: `number`,
				clientY: `number`,
				pointerId: `number`,
			},
		},
		{
			name: `task-column:header-key`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				key: `string`,
			},
		},
		{
			name: `task-column:collapse`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				collapsed: `boolean`,
			},
		},
		{
			name: `task-column:cards-toggle`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				cardsHidden: `boolean`,
			},
		},
		{
			name: `task-column:add`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				at: `string`,
			},
		},
		{
			name: `task-column:sort`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				cell: `boolean`,
				field: `string`,
				direction: `string`,
			},
		},
		{
			name: `task-column:edit-request`,
			data: {
				id: `string`,
				swimlaneId: `string`,
			},
		},
		{
			name: `task-column:edit`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				field: `string`,
				value: `string`,
				prior: `string`,
			},
		},
		{
			name: `task-column:source-open`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				item: `object`,
				index: `number`,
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
			name: `task-card:key`,
			data: {
				id: `string`,
				key: `string`,
				alt: `boolean`,
				shift: `boolean`,
				additive: `boolean`,
				range: `boolean`,
			},
		},
		{
			name: `task-column:change`,
			data: {
				items: `array`,
				from: `number`,
				to: `number`,
			},
		},
		{
			name: `task-column:drag-move`,
			data: {
				id: `string`,
				clientX: `number`,
				clientY: `number`,
				index: `number`,
				extent: `number`,
				label: `string`,
				width: `number`,
				height: `number`,
				grabOffsetX: `number`,
				grabOffsetY: `number`,
				ended: `boolean`,
				cancelled: `boolean`,
			},
		},
		{
			name: `task-column:drop`,
			data: {
				items: `array`,
				from: `number`,
				to: `number`,
				id: `string`,
				clientX: `number`,
				clientY: `number`,
			},
		},
		{
			name: `task-column:action`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				action: `string`,
			},
		},
		{
			name: `task-column:search`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				query: `string`,
			},
		},
		{
			name: `task-column:notes`,
			data: {
				id: `string`,
				swimlaneId: `string`,
			},
		},
		{
			name: `task-column:filter`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				values: `array`,
			},
		},
		{
			name: `task-column:drag-cancel`,
			data: {
				id: `string`,
				clientX: `number`,
				clientY: `number`,
				index: `number`,
			},
		},
		{
			name: `task-column:context-menu`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				clientX: `number`,
				clientY: `number`,
			},
		},
		{
			name: `task-column:archive`,
			data: {
				id: `string`,
				swimlaneId: `string`,
			},
		},
		{
			name: `task-column:restore`,
			data: {
				id: `string`,
				swimlaneId: `string`,
				value: `string`,
			},
		},
		{
			name: `task-column:created-info`,
			data: {
				id: `string`,
			},
		},
	],
	methods: [
		{
			name: `setHeaderGrabbed`,
			params: [
				{
					name: `on`,
					type: `boolean`,
					description: `Whether the head is grabbed.`,
				},
			],
			returns: `void`,
			description: `Mark the column head grabbed or not: data-grabbed and aria-grabbed. Nothing happens while the head is absent.`,
		},
		{
			name: `setHeaderTabStop`,
			params: [
				{
					name: `on`,
					type: `boolean`,
					description: `Whether the head may be a tab stop.`,
				},
			],
			returns: `void`,
			description: `Remember whether the column head is a tab stop and apply it. The head is a stop only while that is on and the column can reorder.`,
		},
		{
			name: `cardMatchesFilter`,
			params: [
				{
					name: `item`,
					type: `object`,
					description: `Card.`,
				},
			],
			returns: `boolean`,
			description: `Whether the searches and both tag picks keep the card. A pick with no tag keeps every card the searches kept.`,
		},
		{
			name: `isEditing`,
			returns: `boolean`,
			description: `True while the title editor is open.`,
		},
		{
			name: `titleInput`,
			returns: `Element|null`,
			description: `The title field, or null when this column has no editor.`,
		},
		{
			name: `beginEdit`,
			params: [
				{
					name: `field`,
					type: `string`,
					description: `Field to edit. Only label opens an editor.`,
				},
			],
			returns: `boolean`,
			description: `Open the title editor. A locked or read-only column returns false, and so does a field other than label. Returns true after that, including when this column has no editor.`,
		},
		{
			name: `cancelEdit`,
			returns: `void`,
			description: `Close the title editor without saving.`,
		},
		{
			name: `shownIndexOf`,
			params: [
				{
					name: `id`,
					description: `Card identity.`,
				},
			],
			returns: `number`,
			description: `Where the card sits among the cards the lane shows, or -1.`,
		},
		{
			name: `rowById`,
			returns: `Map`,
			description: `The drawn card rows, keyed by card identity.`,
		},
		{
			name: `rowElements`,
			returns: `Array<Element>`,
			description: `The drawn card rows in item order, leaving out the card being dragged.`,
		},
		{
			name: `cardWindow`,
			params: [
				{
					name: `space`,
					type: `object`,
					description: `scrollBox of the scroller the caller measures in.`,
				},
			],
			returns: `{start: number, end: number, mids: Array<number>}`,
			description: `The run of cards the collection has drawn: where it starts and ends among the shown cards, and where each card's centre rests in space, in the current order. A gliding card's box gives its size, never its place. A lane with no card list has an empty run.`,
		},
		{
			name: `drawnPosition`,
			params: [
				{
					name: `index`,
					type: `number`,
					description: `A place among the lane's cards, skipKey's left out.`,
				},
				{
					name: `skipKey`,
					type: `string`,
					description: `The card being moved, or an empty string.`,
				},
			],
			returns: `number`,
			description: `How many drawn card rows come before a place in the lane: where that place falls among the rows the insert mark moves. A card the window has not drawn, or a filter hides, has no row. skipKey's card is neither a place nor a row.`,
		},
		{
			name: `keyAtPlace`,
			params: [
				{
					name: `index`,
					type: `number`,
					description: `A place among the lane's cards, skipKey's left out.`,
				},
				{
					name: `skipKey`,
					type: `string`,
					description: `The card being moved, or an empty string.`,
				},
			],
			returns: `string`,
			description: `The card at a place among the lane's cards, skipKey's left out: the first shown card at or past the place, which a mark there opens above, or the last shown card for a place past them all. An empty string when the lane shows no other card.`,
		},
		{
			name: `revealCard`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `Card id.`,
				},
			],
			returns: `boolean`,
			description: `Draw a card the window has not reached: scroll the card list to it. A drawn card needs nothing here. Returns whether this lane shows the card.`,
		},
		{
			name: `cardScroller`,
			returns: `Element|null`,
			description: `The card list's own scroller, for the edge scroll of a card drag. null while the list has no bounded scroller.`,
		},
	],
	sections: [
		{
			title: `Long lanes`,
			body: `The cards sit in a virtual ui-collection (#cards), seeded from a typical card of 272 px with half a seed of overscan, so the window reaches half a card past each edge. The lane draws only the cards near that view. The card list (\`.task-column-list\`) sets data-cards while the lane is showing cards. The drop gap then pads the collection's part="table", and a capped lane keeps its height. An empty list leaves data-cards off, and the gap pads the list, so the list grows. The card scroller's cap is --task-column-cards-max (70dvh), or the card list's content-box height when that list is taller. A resize watch on the current list node delivers the entries, and the lane takes the entry whose target is that node. Nothing is read when the lane renders. A lane drag reads the run of cards the collection has drawn (cardWindow): cards pass each other by their centres, and a card the window has not drawn is never a slot. drawnPosition counts the drawn rows before a place, which is where an insert mark opens, and keyAtPlace names the shown card a mark at a place opens above. revealCard scrolls the card list to a card it has not drawn. cardScroller is the card list's own scroller, which the board's card drag edge-scrolls. A card that holds focus stays mounted while the list scrolls past it (ui-collection, Focus in a virtual list). task-column:drag-move width and height are the size the drag measured when it took the card (DragReorder grabWidth and grabHeight). refitGrab keeps that size current when the card's rest size changes. Each frame sends the stored size.`,
		},
		{
			title: `Lane sources`,
			body: `Sources sit in the head meta row, under the description and beside the tags and people. The row shows while the lane has a description, a source, a tag, or a person: hideMeta counts the sources with the rest. The list is a ui-source-list in the muted tone, named fieldSources, and a source that cannot be followed reads sourceUnavailable. An item or a file opens through the list. The lane stops that event and emits task-column:source-open with id, swimlaneId, item and index. A press on the list is not a lane grab.`,
		},
		{
			title: `Bare cell`,
			body: `showTitle false leaves out the title bar. showFrame false sets data-frameless: the frame keeps its box and drops its border and fill, so the cards are the only frame. An empty frameless lane paints .task-column-slot and no ui-empty-state. A visually hidden heading still names it. The slot draws nothing at rest, a faint dashed box while the pointer is over the lane, and a lit box while data-insert is set. Its block size is --task-column-slot-size (2.75rem). The whole cell still takes a drop.`,
		},
		{
			title: `Tool strips`,
			body: `The strip above the title bar holds edit at its start, then the app's toolActions, then pin and lock, then the collapse at its end. A press on an app tool emits task-column:action { id, swimlaneId, action }. Edit emits task-column:edit-request. Pin emits task-column:pin with the next pinned value, and lock emits task-column:lock with the next locked value. Archive follows lock while the board archives. The strip at the foot leads with the created calendar while the lane names a time, and ends with delete, which emits task-column:remove. The board confirms that delete and removes the lane with its cards as one undoable step. A locked lane disables edit, pin and delete, and leaves unlock. A viewer's lane keeps the app's tools and drops edit, pin, lock and delete. A collapsed lane shows no tools. The collapse is its own button. A folded lane keeps it even when showCollapse is off, so the lane can open again, and the rest of the strip stays hidden. A swimlane cell has no foot strip, so it has no delete. showEdit, showPin, showLock, showCollapse and showDelete each leave that one tool out.`,
		},
		{
			title: `Card toolbar`,
			body: `The card toolbar sits between the head and the cards: add, sort, the tag filter, a lane search, and the cards toggle. Add emits task-column:add with at from addPlacement. Sort is an icon menu of cardSortItems. The filter is an icon menu of the lane's tags. A pick emits task-column:filter { id, swimlaneId, values }. A pick whose tag no card carries any more leaves, and the lane emits task-column:filter with the picks it kept. The search is a ui-search-input icon face whose field writes cardQuery, and a change emits task-column:search { id, swimlaneId, query }. The lane's shown cards are visibleCards(items, state) from core board/cardFilters.js. A card shows when cardHasText matches the board's query, the row's rowQuery and cardQuery, and cardHasAnyTag matches the lane's filterValues and the row's rowTags. The row hands rowQuery and rowTags through rowState. The board never writes them on a lane. The toggle emits task-column:cards-toggle with the next cardsHidden, and the board writes that flag. While the cards are hidden they are inert. A collapsed lane has no card toolbar. Folded cards hide add, sort, filter and search, and keep the toggle. showAdd, showSort, showFilter, showSearch and showCardsToggle each hide that one tool. The collapse in the tools strip emits task-column:collapse. A folded lane in a board row drops its inline min and narrows to a rail: the collapse tops a bare strip, the count follows, and the title turns on its side. A swimlane cell and a stacked lane keep their width and fold in height. --task-column-fold-turn is the chevron's resting rotate, and a collapsed lane adds 180 degrees.`,
		},
		{
			title: `Priority edge`,
			body: `A priority paints a coloured edge across the top of the frame and repeats as its glyph after the title, so it never rests on colour alone. The ranks and their glyphs are the card's: priorityGlyph, priorityChoices and priorityPickerItems. The glyph is a ui-icon-menu in the title bar. A pick emits task-column:edit with id, swimlaneId, field priority, value and prior. A locked or read-only lane paints the bare glyph. The rank's word is the tooltip either way. Empty hides the edge and the glyph. On a rail the glyph follows the turned title.`,
		},
		{
			title: `cardComponent`,
			body: `cardComponent is the element constructor for each card. Null, or a value that is not a custom element constructor, paints ui-task-card. A constructor that throws TypeError on new falls back to ui-task-card. A card that sets data-drag-handle-only arms a drag only from a press on [data-drag-handle]. A Shift-click on that handle selects the card, a plain one does nothing, and neither also clicks the row. ui-task-card sets no handle, so a press on its title row is the card's own drag and a click on its body opens it.`,
		},
		{
			title: `Card presses`,
			body: `The lane reads every card row's click with cardClickIntent from core/board/selection.js. A click on the face emits task-card:activate { id }, and a click on the words a card edits in place is theirs. While cardsSelectable is on, a Shift-click emits task-card:select { id, additive: true, range: true }. A click with Cmd, Ctrl or Alt does nothing, the second click of a double click opens nothing, and the click a drag ends with is swallowed. A card class without editsFrom opens from its whole face. cardsSelectable reaches every card as selectable, which shows the card's select toggle. The board writes it: on in any selectionMode but none, and off on a read-only board.`,
		},
		{
			title: `Progress`,
			body: `A board that tracks progress stamps trackProgress, progress (the lane rollup { percent, done, total, completed } from core/board/progress.js) and boardFields on every lane. The head then shows a row under the title bar: a success check once every card is done, a slim bar at the lane's percent and done of total. The count stays out of the count badge, which reads count/limit under a WIP limit. Every card gets trackProgress, laneDone (true when statusType is done), boardFields, itemLabels and a copy of strings through rowState, so none of them is written onto an item.`,
		},
		{
			title: `Read-only`,
			body: `state.readOnly comes from the board on every lane. The lane hides Add, the edit, pin and lock tools, and the delete strip, and keeps the app's tools. It refuses beginEdit and arms no card drag. The priority paints as the bare glyph. The collapse stays in the top strip, and the empty-lane hint is dropped. Collapse still works: it is a view, not an edit. Every card gets readOnly through rowState, merged into the row's state and never written onto the item.`,
		},
		{
			title: `Owner flags`,
			body: `cardFlags carries readOnly, trackProgress, laneDone, boardFields, boardNotes, itemLabels, a copy of strings, toolActions and extraComponent to every card through the list rowState. toolActions is cardToolActions, and extraComponent is cardExtraComponent. The merge lands on the row's state and never on the item. A flip re-applies them with reapplyRowState(). Pin and lock are pressed toggles, so their names stay put when the flag flips.`,
		},
		{
			title: `Escape`,
			body: `A key on a card row emits cancelable task-card:key, with id, key, alt, shift, additive and range. A key on the column head emits cancelable task-column:header-key, with id, swimlaneId and key, and only while the lane can reorder and is not editing or holding its place. The keydown loses its default only when a listener claims that relay. A key that starts on a control stays with that control.`,
		},
		{
			title: `Notes`,
			body: `The notes tool sits after edit, with the lane's count on its corner. A press emits task-column:notes { id, swimlaneId }. The lane does not open a sheet. The board does, or with notesSurface event hands the request on in task-board:notes, with this lane as its component. The tool reads Notes, and Notes · and the count while the lane holds notes. showNotes false hides the tool. boardNotes false hides it, and every card's notes tool, and the board writes that flag. A locked lane and a read-only lane offer the tool only while the lane holds notes. A folded lane keeps the collapse and hides the notes tool with the rest of the strip.`,
		},
		{
			title: `Archive`,
			body: `While the board archives (archivable, which the board writes), the strip offers Archive after lock. A press emits task-column:archive { id, swimlaneId }, and the board archives the lane: it leaves the board with its cards and keeps its slot for a restore. A locked or read-only lane disables it, a grid cell has none, and showArchive false leaves it out. The card bar lists the lane's archived cards behind an archive-restore icon with the count on its corner, while archivedItems holds any. The archived tool is built only while the board archives and the lane holds archived cards. A pick emits task-column:restore { id, swimlaneId, value }, value being the card's id, and the board puts the card back in its place and focuses it.`,
		},
		{
			title: `Menu`,
			body: `A right-click on the lane's head, its strips or its empty room asks for the lane menu, and so do the ContextMenu key and Shift+F10 on the head: task-column:context-menu { id, swimlaneId, clientX, clientY } is cancelable, and the browser's menu stays shut only when a listener takes it. A key opens the menu under the head. A card answers its own right-click, so the lane asks only when no card took it. A right-click in a field, on the sources or while the page holds selected text keeps the browser's menu (keepsNativeMenu, core/board/contextMenu.js). ui-task-board takes the request and opens its one menu.`,
		},
		{
			title: `Created`,
			body: `createdAt is when the lane was made, read by core/board/created.js. While it names a time, a calendar tool leads the foot strip, named createdOn with the full date. A press emits task-column:created-info { id }; ui-task-board opens its one popover beside the tool, which createdAnchor() returns (null while the tool is not drawn). The tool is built only while it shows. It reads and writes nothing, so a read-only lane shows it. A folded lane, a grid cell and showCreated false leave it out.`,
		},
		{
			title: `Words`,
			body: `Every word the lane paints has a key in COLUMN_WORDS, exported from index.js. strings renames any of them and carries CARD_WORDS keys on to the cards. Each card gets its own copy, so a word changed inside strings still reaches them. A key strings leaves out keeps its default. {0} is the lane's name: its label, else its id, else columnFallback. The notes tool reads Notes, and its words take the lane's name as {0} and the count as {1}, for a host that wants either. laneFallback names the list when the lane has neither. The priority glyph's tooltip is the rank's word, and those four keys are the card's, so one key renames a rank on the lane and on its cards. A priority that is not a rank keeps its own glyph and paints as written. fieldSources and sourceUnavailable are the card's words too, and the source list reads them.

| key | default |
| --- | --- |
| \`columnFallback\` | column |
| \`laneFallback\` | Lane |
| \`reorderColumn\` | Reorder {0} column |
| \`expandColumn\` | Expand {0} |
| \`collapseColumn\` | Collapse {0} |
| \`columnTools\` | {0} column tools |
| \`pinColumn\` | Pin {0} |
| \`lockColumn\` | Lock {0} |
| \`archiveColumn\` | Archive {0} |
| \`archivedCards\` | Archived cards · {0} |
| \`editColumn\` | Edit {0} |
| \`deleteColumn\` | Delete {0} |
| \`columnNotes\` | Notes |
| \`columnNotesCount\` | Notes · {1} |
| \`noMatchingTasks\` | No matching tasks |
| \`noTasks\` | No tasks |
| \`noCardsMatch\` | No cards match this filter. |
| \`dropCardHere\` | Drop a card here, or add one. |
| \`filterCards\` | Filter cards |
| \`searchLane\` | Search {0} |
| \`cardBarTools\` | {0} card tools |
| \`hideCards\` | Hide cards |
| \`showCards\` | Show cards |
| \`columnTitle\` | Column title |
| \`addTask\` | Add task |
| \`sortLane\` | Sort |
| \`sortTitleAsc\` | Title, A to Z |
| \`sortTitleDesc\` | Title, Z to A |
| \`sortPriorityAsc\` | Priority, low to high |
| \`sortPriorityDesc\` | Priority, high to low |
| \`sortDueAsc\` | Due date, earliest |
| \`sortDueDesc\` | Due date, latest |
| \`sortAssigneeAsc\` | Assignee, A to Z |
| \`sortAssigneeDesc\` | Assignee, Z to A |
| \`sortCreatedAsc\` | Created, oldest |
| \`sortCreatedDesc\` | Created, newest |
| \`shownOfTotal\` | {0} of {1} |
| \`laneProgress\` | Lane progress |
| \`doneOfTotal\` | {0} of {1} done |
| \`fieldSources\` | Sources |
| \`sourceUnavailable\` | Unavailable |
| \`priorityMenu\` | Priority |
| \`priorityNone\` | None |
| \`priorityLow\` | Low |
| \`priorityMedium\` | Medium |
| \`priorityHigh\` | High |
| \`priorityUrgent\` | Urgent |
| \`fieldCreated\` | Created |
| \`createdOn\` | Created {0} |
| \`createdBy\` | By {0} |`,
		},
	],
	related: [
		`ui-task-board`,
		`ui-task-card`,
		`ui-task-swimlane`,
		`ui-icon-menu`,
		`ui-source-list`,
		`ui-overlay-badge`,
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e3674324fcb8cf4b61c887929bfbff0bd340cc522e10b372fcc43579177e667d`,
			'index.css': `c84adbe7ff7b6acc6fb236b027c1febd1faed1842fa87a2fc30aa5ec54db1585`,
			'index.js': `2d39c2be32add819a0a5aa11ac380a5a21b9a0237d69477d5f33c02a2752219e`,
			'manifest.js': `29786597f3e63ca09d534c396fbffa2a608bb9cb54fdf93473e2bd8aea838ba9`,
		},
	},
};
export default manifest;
