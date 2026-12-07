/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `task-notes`,
	tag: `ui-task-notes`,
	className: `UITaskNotes`,
	dirName: `task-notes`,
	version: `1.3.4`,
	description: `One scope's notes and progress reports: a composer for a note or a progress report over a ui-timeline feed, newest first. The feed scrolls under the composer, and an app's own component can draw an entry's title, its text or its writer. A post sends task-notes:submit and clears the draft, and the owner writes the entry and hands the items back. ui-task-board opens it in a sheet, or a dialog, for the board, a lane, a row or a card.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-task-notes
  .state.items=\${this.state.notes}
  @task-notes:submit=\${this.handleSubmit}></ui-task-notes>`,
			js: `// task-notes:submit detail.data is { kind, title, text }: kind is note or progress, and a note's title is ''.
static state = {
  notes: [
    { id: 'n-1', kind: 'progress', author: 'Ada', time: '2026-11-04T08:20:00Z', title: 'Cartridge swapped', text: 'Bled the loop twice.', commits: ['c3e81d5'] },
    { id: 'n-2', kind: 'note', author: 'Ben', time: '2026-11-04T09:10:00Z', text: 'The gasket lands Thursday.' },
  ],
};
handleSubmit(domEvent) {
  const { kind, title, text } = domEvent.detail.data;
  const entry = { id: String(Date.now()), kind, author: 'Ada', time: new Date().toISOString(), title, text };
  this.state.notes = [...this.state.notes, entry];
}`,
		},
		{
			title: `A viewer's feed`,
			html: `<ui-task-notes
  .state.readOnly=\${true}
  .state.items=\${this.state.notes}></ui-task-notes>`,
			js: `// readOnly drops the composer. engram's own field names read the same way: createdAt or at, by, body and ev.
static state = {
  notes: [
    { id: 'n-1', kind: 'progress', author: 'Ada', createdAt: '2026-11-04T08:20:00Z', title: 'Cartridge swapped', body: 'Bled the loop twice.' },
    { id: 'n-2', ev: 'note', by: 'Ben', at: '2026-11-04T09:10:00Z', note: 'The gasket lands Thursday.' },
  ],
};`,
		},
		{
			title: `Undivided, dates across the rail`,
			html: `<ui-task-notes
  .state.readOnly=\${true}
  .state.groupBy=\${'none'}
  .state.timeline=\${this.state.feedLook}
  .state.items=\${this.state.notes}></ui-task-notes>`,
			js: `// groupBy none drops the day headings. timeline is merged into the feed's ui-timeline. An entry's badge and tone replace its kind's.
static state = {
  feedLook: { timePosition: 'opposite', marker: 'dot' },
  notes: [
    { id: 'n-1', kind: 'note', author: 'Ben', time: '2026-11-04T09:10:00Z', text: 'The gasket lands Thursday.', badge: 'Parts', tone: 'warning' },
    { id: 'n-2', kind: 'progress', author: 'Ada', time: '2026-11-03T16:40:00Z', title: 'Pump wired', text: 'Ready for the pressure test.' },
  ],
};`,
		},
		{
			title: `Writers as links`,
			html: `<ui-task-notes
  .state.authorComponent=\${WriterLink}
  .state.items=\${this.state.notes}></ui-task-notes>`,
			js: `// app owns WriterLink. It mounts with label set to the writer's words and entry set to the source entry.
static state = {
  notes: [
    { id: 'n-1', kind: 'note', author: 'Ada', time: '2026-11-04T09:10:00Z', text: 'The gasket lands Thursday.' },
    { id: 'n-2', kind: 'progress', author: 'Ada', time: '2026-11-04T08:20:00Z', title: 'Cartridge swapped', text: 'Bled the loop twice.', commits: ['c3e81d5'] },
  ],
};`,
		},
		{
			title: `Rich titles and text`,
			html: `<ui-task-notes
  .state.titleComponent=\${Author}
  .state.items=\${this.state.notes}></ui-task-notes>`,
			js: `// app owns Author, CommitList. Each mounts with the feed row (label, description, time, badge, tone, id) and the source entry as entry.
// Author draws every entry's title. The report names its own textComponent, which wins over the feed's.
static state = {
  notes: [
    { id: 'n-1', kind: 'note', author: 'Ben', time: '2026-11-04T09:10:00Z', text: 'The gasket lands Thursday.' },
    { id: 'n-2', kind: 'progress', author: 'Ada', time: '2026-11-04T08:20:00Z', title: 'Cartridge swapped', text: 'Bled the loop twice.', textComponent: CommitList, commits: ['c3e81d5'] },
  ],
};`,
		},
		{
			title: `In a board`,
			html: `<ui-task-board
  .state.noteAuthor=\${'Ada'}
  .state.columns=\${this.state.lanes}
  .state.items=\${this.state.jobs}></ui-task-board>`,
			js: `// A notes icon opens ui-task-notes in a sheet, and a post lands in that scope's notes.
static state = {
  lanes: [
    { id: 'todo', label: 'Todo' },
  ],
  jobs: [
    { id: 'pump', label: 'Wire the pump', lane: 'todo', notes: [{ id: 'n-1', kind: 'note', author: 'Ben', time: '2026-11-04T09:10:00Z', text: 'The gasket lands Thursday.' }] },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The scope's entries in any order: { id, kind, author, time, text, title?, commits?, badge?, tone?, titleComponent?, textComponent?, authorComponent? }, plus any fields of the app's own. engram's note or body, createdAt or at, by and ev 'progress' read the same way. The feed shows them newest first, and an entry with no time after the rest. badge replaces the kind's badge, and tone colours the entry's marker and badge. An entry's own titleComponent, textComponent and authorComponent win over the feed's (Rich content, Writers).`,
			sample: [
				{
					id: `board-1`,
					kind: `progress`,
					author: `Ada`,
					time: `2026-11-02T09:00:00Z`,
					title: `North loop back on line`,
					text: `Both pumps run and the loop holds 1.4 bar.`,
					commits: [`a1f9c2e`, `7d04b18`],
				},
				{
					id: `board-2`,
					kind: `note`,
					author: `Ben`,
					time: `2026-11-04T06:00:00Z`,
					text: `Parts for the east riser land Thursday.`,
				},
				{
					id: `riser-1`,
					ev: `progress`,
					by: `Ben`,
					at: `2026-11-04T07:30:00Z`,
					title: `Riser drained`,
					body: `Valves tagged out until the gasket arrives.`,
				},
			],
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
			name: `titleComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every entry's title, for content richer than text: a progress report's title, a note's author. It takes the title's place beside the badge, and the date stays. A note uses authorComponent for that label when the entry names no title class of its own. See Rich content.`,
		},
		{
			name: `textComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every entry's text, a note's text or a progress report's description, under its title. See Rich content.`,
		},
		{
			name: `authorComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every named writer. On a note it draws the label, unless the entry names its own titleComponent. On a progress report, ui-task-note-byline draws the date, the writer and the commits. The class mounts once with label set to the writer's words and entry set to the source entry. An entry's own authorComponent wins. A note with no author draws none. See Writers.`,
		},
		{
			name: `groupBy`,
			type: `string`,
			default: `'day'`,
			values: [`day`, `none`],
			description: `day heads each day's entries with Today, Yesterday or the date, and a badge counting them; entries with no time go under No date. none lists the entries alone. Empty, and any other word, head each day.`,
		},
		{
			name: `timeline`,
			type: `object`,
			default: `{}`,
			description: `How the feed's ui-timeline looks, merged into its state: align, marker, line, timePosition (where the date sits: above, end or opposite) and density.`,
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
			name: `readOnly`,
			type: `boolean`,
			default: `false`,
			description: `A viewer's feed: the composer leaves and every entry still reads. On paper the composer always stays on the screen.`,
		},
		{
			name: `kind`,
			type: `string`,
			default: `'note'`,
			values: [`note`, `progress`],
			description: `What the composer writes: note, text alone, or progress, a title and text. Empty, and any other word, are note.`,
		},
		{
			name: `draftTitle`,
			type: `string`,
			default: `''`,
			description: `The progress report's title being written. A post clears it.`,
		},
		{
			name: `draftText`,
			type: `string`,
			default: `''`,
			description: `The text being written. A post clears it.`,
		},
		{
			name: `strings`,
			type: `object`,
			default: `{}`,
			description: `The host's words by TASK_NOTES_WORDS key: the kind pick, the placeholders, the post labels, the empty feed, the feed's Note, Progress and commit counts, and the day headings (todayGroup, yesterdayGroup, undatedGroup).`,
			fields: [
				{
					name: `noteLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Note.`,
				},
				{
					name: `progressLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Progress.`,
				},
				{
					name: `commitsCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is {0} commits.`,
				},
				{
					name: `commitCount`,
					type: `string`,
					optional: true,
					description: `A host word. The default is 1 commit.`,
				},
				{
					name: `todayGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Today.`,
				},
				{
					name: `yesterdayGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Yesterday.`,
				},
				{
					name: `undatedGroup`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No date.`,
				},
				{
					name: `kindPick`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Kind of entry.`,
				},
				{
					name: `noteKind`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Note.`,
				},
				{
					name: `progressKind`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Progress report.`,
				},
				{
					name: `titlePlaceholder`,
					type: `string`,
					optional: true,
					description: `A host word. The default is What landed.`,
				},
				{
					name: `notePlaceholder`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Write a note.`,
				},
				{
					name: `progressPlaceholder`,
					type: `string`,
					optional: true,
					description: `A host word. The default is What changed, and what comes next.`,
				},
				{
					name: `postNote`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Add note.`,
				},
				{
					name: `postProgress`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Post progress.`,
				},
				{
					name: `postShortcut`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Post.`,
				},
				{
					name: `emptyFeed`,
					type: `string`,
					optional: true,
					description: `A host word. The default is No notes or progress reports yet..`,
				},
				{
					name: `composerLabel`,
					type: `string`,
					optional: true,
					description: `A host word. The default is Write an entry.`,
				},
			],
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The words the feed paints. The getter reads TASK_NOTES_WORDS with strings over it, and writes nothing. A page sets strings.`,
			derived: true,
		},
		{
			name: `feed`,
			type: `array`,
			default: `[]`,
			description: `The timeline rows. syncFeed writes them from items, groupBy and the words. A page does not bind them.`,
			derived: true,
		},
		{
			name: `kindItems`,
			type: `array`,
			default: `[]`,
			description: `The kind pick's rows, note and progress. syncKinds writes them from the words. A page does not bind them.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `task-notes:submit`,
			data: {
				kind: `string`,
				title: `string`,
				text: `string`,
			},
		},
	],
	sections: [
		{
			title: `Writers`,
			body: `authorComponent draws every named writer, such as a link to the writer's page. It mounts once, with label set to the writer's words and entry set to the source entry. A note's label is the entry's own titleComponent, then the entry's own authorComponent, then this class. A note with no author takes none. A progress report keeps its title as words, or as the entry's title class, and its line is the internal ui-task-note-byline: the date, then a spaced middle dot and the writer, then a spaced middle dot and the commit count. The date is drawn only when the entry has one, and the commits only when the report names any, so a line can be the writer alone. The byline mounts the writer class once. Callers set authorComponent. They do not place ui-task-note-byline themselves. ui-task-board forwards notesAuthorComponent here.`,
		},
		{
			title: `Posting`,
			body: `A note needs text, and a progress report a title as well; until then the post button is disabled. Cmd+Enter on Apple and Ctrl+Enter elsewhere post from either field. A post sends task-notes:submit { kind, title, text } with both trimmed and clears the draft. The kind stays, so a run of reports keeps its form. A read-only feed sends nothing.`,
		},
		{
			title: `The feed`,
			body: `The feed is a ui-timeline in a ui-scroll-area under the composer. In a bounded parent, such as ui-drawer's body, the composer keeps its height and the feed scrolls in the rest with faded edges; in a parent that scrolls itself, such as ui-modal's body, the feed grows and the parent scrolls. Each entry is a ui-timeline row. A note reads like a comment: the full date it was written, then who wrote it, then the text. A progress report leads with its title and a Progress badge, with its date, its author and its commit count on the line above, and the commit ids in the marker's tooltip. With authorComponent that line is ui-task-note-byline (Writers). An entry's own badge replaces its kind's, and its tone colours the marker and the badge; without one a progress report is success and a note neutral. With groupBy day, the default, a heading names each day (Today, Yesterday, else the date) and its badge counts that day's entries. core/board/notes.js builds the rows, so a board's strip counts and this feed read entries the same way. syncFeed watches authorComponent and passes it, with ui-task-note-byline, as the feed's parts.`,
		},
		{
			title: `Rich content`,
			body: `For content richer than text, an app's own WebComponent class can draw an entry's title (titleComponent), its text (textComponent) or its writer (authorComponent): markdown, links to its commits, a link to the writer's page, anything a component can paint. Set one for every entry, or on an entry for that entry alone; the entry's own class wins. A title class takes the title's place beside the badge, and the date stays, except a note whose label is the writer class when the entry names no title class of its own (Writers). A text class takes the text's place under the title and inherits its muted style. Each mounts with the feed row as its state, the words the feed would have drawn (label, description, time, badge, tone, id), and with the source entry as entry, so it reads every field the entry holds, its commits and any of the app's own. A writer class mounts with label set to the writer's words and entry set to the source entry. A changed entry reaches the mounted element. The feed's ui-timeline does the mounting (its labelComponent, descriptionComponent and timeComponent), and timeline can still name its contentComponent to draw an entry's whole content, which then shows no time part. ui-task-board passes notesTitleComponent, notesTextComponent and notesAuthorComponent here, and ui-task-scheduler inherits them.`,
		},
	],
	related: [
		`ui-task-board`,
		`ui-task-card`,
		`ui-task-column`,
		`ui-task-swimlane`,
		`ui-timeline`,
		`ui-drawer`,
	],
	author: `Thomas Marchi`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4b6bcd8e4e9b34c12771b4c356331b564f8b79bfc137d5f1737a85f7ae21f676`,
			'index.css': `44ccf82a87e401f3fe43ef79512de1b927cb4c05bae435dca55f03ca3af04bc4`,
			'index.js': `ce74248e02c542272a9ba58def131043bf1f29d5c5732e4ee046555ee8fab2a6`,
			'manifest.js': `523ce6dbf2ae6642b9b6f56abc52f8e45032cd1369e0dde5e0118c6479734d44`,
		},
	},
};
export default manifest;
