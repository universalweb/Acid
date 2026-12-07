/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `timeline`,
	tag: `ui-timeline`,
	className: `UITimeline`,
	dirName: `timeline`,
	version: `2.4.4`,
	description: `A stream of events on a rail, vertical or horizontal. Each event is a marker (a dot, a disc with its glyph, a number or a ring) beside its time, label, badge and description, on one side of the rail or on alternate sides. An app's own component can draw an event's whole content, its title, its description or its time, for content richer than text. Group rows head the events under them, and a selectable timeline holds a pick. Rows arrive in turn and every change eases. A run of steps toward a goal is ui-stepper.`,
	category: `base>data>metrics`,
	tags: [
		`timeline`,
		`activity`,
		`history`,
		`feed`,
		`events`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-timeline
  .state.items=\${this.state.events}
  @timeline:select=\${this.handleSelect}></ui-timeline>`,
			js: `// timeline:select detail.data is { item, index }.
static state = {
  picked: '',
  events: [
    {
      time: '12:04',
      label: 'Block sealed',
      tone: 'success',
      icon: 'check',
    },
    {
      time: '12:03',
      label: 'Slow finality',
      description: '1.8s',
      tone: 'warning',
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.item.label;
}`,
		},
		{
			title: `Alternate sides`,
			html: `<ui-timeline
  .state.items=\${this.state.events}
  .state.align=\${'alternate'}
  .state.line=\${'gradient'}></ui-timeline>`,
			js: `// The sides take turns and each time sits across the rail. The gradient runs each tone into the next.
static state = {
  events: [
    {
      time: '09:12',
      label: 'Opened',
      tone: 'info',
      icon: 'wallet',
    },
    {
      time: '09:30',
      label: 'Funded',
      tone: 'success',
      icon: 'arrow-down-left',
    },
    {
      time: '10:02',
      label: 'Flagged',
      tone: 'warning',
      icon: 'shield-alert',
    },
  ],
};`,
		},
		{
			title: `Groups and badges`,
			html: `<ui-timeline
  .state.items=\${this.state.feed}
  .state.timePosition=\${'end'}></ui-timeline>`,
			js: `// A { group } row heads the events after it. Its badge sits beside the heading.
static state = {
  feed: [
    {
      id: 'today',
      group: 'Today',
      badge: '1',
    },
    {
      time: '14:20',
      label: 'Merged #482',
      tone: 'success',
      icon: 'git-merge',
      badge: 'main',
    },
    {
      group: 'Yesterday',
    },
    {
      time: '18:42',
      label: 'Released 4.1.0',
      tone: 'accent',
      icon: 'tag',
      badge: 'stable',
    },
  ],
};`,
		},
		{
			title: `Select`,
			html: `<ui-timeline
  .state.items=\${this.state.events}
  .state.selectable=\${true}
  @timeline:select=\${this.handlePick}></ui-timeline>`,
			js: `// timeline:select detail.data is { item, index }. A selectable timeline also holds the pick in selectedId.
static state = {
  picked: '',
  events: [
    {
      id: 'opened',
      time: '09:12',
      label: 'Opened',
      tone: 'info',
    },
    {
      id: 'funded',
      time: '09:30',
      label: 'Funded',
      tone: 'success',
    },
  ],
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.item.label;
}`,
		},
		{
			title: `A time of your own`,
			html: `<ui-timeline
  .state.items=\${this.state.events}
  .state.timeComponent=\${EventTime}
  .state.timePosition=\${'end'}></ui-timeline>`,
			js: `// app owns EventTime, OwnTime. EventTime draws every time, once, in the place timePlace names. The second event's own class wins.
static state = {
  events: [
    {
      id: 'opened',
      time: '09:12',
      label: 'Opened',
    },
    {
      id: 'funded',
      time: '09:30',
      label: 'Funded',
      timeComponent: OwnTime,
    },
  ],
};`,
		},
		{
			title: `Custom content`,
			html: `<ui-timeline
  .state.items=\${this.state.events}
  .state.contentComponent=\${ReviewEvent}></ui-timeline>`,
			js: `// app owns ReviewEvent, DiffStat. Each class mounts with the event's fields as its state.
// ReviewEvent draws every event. r2 names its own description class, so it keeps the built-in title and DiffStat draws the description.
static state = {
  events: [
    {
      id: 'r1',
      time: '11:05',
      label: 'asked for a review',
      author: 'Ada',
    },
    {
      id: 'r2',
      time: '11:40',
      label: 'Approved',
      tone: 'success',
      descriptionComponent: DiffStat,
      added: 120,
      removed: 34,
    },
  ],
};`,
		},
		{
			title: `Across`,
			html: `<ui-timeline
  .state.items=\${this.state.events}
  .state.orientation=\${'horizontal'}
  .state.density=\${'compact'}></ui-timeline>`,
			js: `// One column per event. The strip scrolls sideways, with arrows while it overflows.
static state = {
  events: [
    {
      time: '12:04',
      label: 'Block sealed',
      tone: 'success',
    },
    {
      time: '12:03',
      label: 'Slow finality',
      tone: 'warning',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Events. Each is { id?, time?, label, description?, tone?, icon?, tooltip?, badge? }, plus a class for the content, the label, the description or the time, and any fields of the app's own. An empty tone reads neutral. A row of { group, id?, badge? } heads the events after it.`,
			sample: [
				{
					id: `ship`,
					time: `09:40`,
					label: `Shipped`,
					tone: `success`,
				},
				{
					id: `review`,
					time: `11:10`,
					label: `Reviewed`,
					tone: `info`,
				},
				{
					id: `note`,
					time: `14:00`,
					label: `Noted`,
					tone: `warning`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The event id. A heading with an id keeps its row when events arrive above it.`,
				},
				{
					name: `group`,
					type: `string`,
					optional: true,
					description: `A heading row. The events after it sit under this heading.`,
				},
				{
					name: `time`,
					type: `string`,
					optional: true,
					description: `When the event sits.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The event's words.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The line under the label.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `accent, success, warning, danger, info or neutral. Empty is neutral. Any other word is set on the row and paints no named tone.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The marker glyph. The tooltip falls back to the label.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `The marker's hover words. Empty keeps the label.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A ui-badge after the label, or beside a heading.`,
				},
				{
					name: `marker`,
					type: `string`,
					optional: true,
					description: `This event's marker. It wins over the timeline's. auto is a disc when the event has an icon, and a dot otherwise. Any other word uses the timeline's marker.`,
				},
				{
					name: `spin`,
					type: `boolean`,
					optional: true,
					description: `True turns a disc's glyph.`,
				},
				{
					name: `contentComponent`,
					type: `function`,
					optional: true,
					description: `Draws this event's whole content.`,
				},
				{
					name: `labelComponent`,
					type: `function`,
					optional: true,
					description: `Draws this event's label.`,
				},
				{
					name: `descriptionComponent`,
					type: `function`,
					optional: true,
					description: `Draws this event's description.`,
				},
				{
					name: `timeComponent`,
					type: `function`,
					optional: true,
					description: `Draws this event's time.`,
				},
			],
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'vertical'`,
			description: `horizontal lays one column per event in a sideways scroller. Any other word is vertical.`,
			values: [`vertical`, `horizontal`],
		},
		{
			name: `density`,
			type: `string`,
			default: `'normal'`,
			description: `compact tightens the gaps and the markers. Any other word keeps the normal gaps.`,
			values: [`normal`, `compact`],
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			description: `start sits the events after the rail, end before it. alternate takes turns and puts the time across the rail. Any other word is start.`,
			values: [
				`start`,
				`end`,
				`alternate`,
			],
		},
		{
			name: `marker`,
			type: `string`,
			default: `'auto'`,
			description: `auto is a disc when the event has an icon, and a dot otherwise. icon is a disc for every event. number is the event's place, group rows not counted. Any other word is auto.`,
			values: [
				`auto`,
				`dot`,
				`icon`,
				`number`,
				`ring`,
			],
		},
		{
			name: `line`,
			type: `string`,
			default: `'solid'`,
			description: `dashed, dotted, gradient (each event's tone into the next) or none. Any other word is a solid rail.`,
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
			default: `'above'`,
			description: `above puts the time over the label, end at the end of the label's line, opposite across the rail. align alternate always puts it across the rail. Any other word leaves the time out of those three places.`,
			values: [
				`above`,
				`end`,
				`opposite`,
			],
		},
		{
			name: `timeComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every event's time, mounted once, in the one place timePlace() names. An event's own timeComponent wins. An event drawn by a content component shows no time part. With a time component the row's time words are empty, and the event still counts as timed. A change rebuilds the rows. See Custom content.`,
		},
		{
			name: `selectable`,
			type: `boolean`,
			default: `false`,
			description: `A press, Enter or Space picks an event and holds its key in selectedId. The list becomes a listbox of focusable options, and the picked one washes in its tone.`,
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The picked event's key: its id, else its label and time joined by a middle dot, else its place. A parent may write it.`,
			values: [
				``,
				`ship`,
				`review`,
				`note`,
			],
			off: [
				{
					when: {
						selectable: [false],
					},
					reason: `Only while selectable.`,
				},
			],
		},
		{
			name: `currentId`,
			type: `string`,
			default: `''`,
			description: `The event a run is on: a halo and a wash in its tone, and aria-current. It is not a pick, and selectable may stay off. The key is the event's id, else its label and time.`,
			values: [
				``,
				`ship`,
				`review`,
				`note`,
			],
		},
		{
			name: `contentComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every event's whole content in place of the time beside the label, the label, the badge and the description. It mounts with the event as its state (Custom content). An event it draws shows no time part. The marker and the rail stay the timeline's. A value that is not a registered WebComponent class keeps the built-in words.`,
		},
		{
			name: `labelComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every event's label, its title, in the label's place beside the badge and the time, with the event as its state. It inherits the label's text style. The marker's tooltip still reads the label.`,
		},
		{
			name: `descriptionComponent`,
			type: `function`,
			default: `null`,
			description: `A WebComponent class that draws every event's description, under the timeline's own time, label and badge, with the event as its state. It shows on an event with no description too, and inherits the description's muted text style. It combines with labelComponent.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--timeline-item-gap`,
			default: `var(--space-5)`,
			description: `Space after each event. compact sets --space-3.`,
		},
		{
			name: `--timeline-cell-gap`,
			default: `var(--space-4)`,
			description: `Room between the rail and the words on either side of it. compact sets --space-3.`,
		},
		{
			name: `--timeline-dot-size`,
			default: `0.75rem`,
			description: `Diameter of a dot marker. compact sets 0.625rem.`,
		},
		{
			name: `--timeline-ring-size`,
			default: `0.875rem`,
			description: `Diameter of a ring marker. compact sets 0.75rem.`,
		},
		{
			name: `--timeline-disc-size`,
			default: `1.75rem`,
			description: `Diameter of an icon or number disc. compact sets 1.5rem.`,
		},
		{
			name: `--timeline-halo-size`,
			default: `0.1875rem`,
			description: `The halo round a dot. A picked event's halo is a pixel wider.`,
		},
		{
			name: `--timeline-line-size`,
			default: `2px`,
			description: `Thickness of the rail.`,
		},
		{
			name: `--timeline-line-gap`,
			default: `var(--space-1)`,
			description: `Room between a marker and the rail on either side of it.`,
		},
		{
			name: `--timeline-line-color`,
			default: `color-mix(in oklab, var(--text-main) 14%, transparent)`,
			description: `Colour of the rail. A gradient rail takes the tones instead.`,
		},
		{
			name: `--timeline-min-width`,
			default: `10rem`,
			description: `The narrowest column an event takes in a horizontal timeline.`,
		},
	],
	events: [
		{
			name: `timeline:select`,
			data: {
				item: `object`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `Structure`,
			body: `The list is a grid and every row a subgrid of it, so the rails, the bodies and the times across the rail share one set of tracks: the side before the rail, the rail, and the side after it. A marker's middle meets the middle of its label's line whatever the marker and wherever the time sits. The rows are built from items by the component (state.rows), so a row reads only its own fields; never write rows. The host's data-time equals timePlace(): opposite while align is alternate, otherwise timePosition. A change of timePosition or timeComponent rebuilds the rows, and the time part moves with that place.`,
		},
		{
			title: `Motion`,
			body: `Rows arrive in turn: the marker springs up, the body rises in and the rail draws on to the next event. The first ten rows stagger and the rest come in with the last of them. Every colour eases. Rows are keyed by id, else label and time, so a feed that grows at the top keeps its rows and only the new ones arrive.`,
		},
		{
			title: `Custom content`,
			body: `For content richer than text, an app's own WebComponent class can draw an event's whole content (contentComponent), its label, the event's title (labelComponent), its description (descriptionComponent), or its time (timeComponent). A label, a description and a time class combine; a content class takes the whole body and that event shows no time part. Set one on the timeline for every event, or on an event for that event alone. The event's own class wins: an event that names its own label, description or time class keeps the built-in head even when the timeline sets a contentComponent, and an event's own timeComponent wins over the timeline's. The time class mounts once, in the one place timePlace() names (opposite under align alternate, otherwise timePosition), and it moves when that place changes. With a time component the row's time words are empty while the event still counts as timed. The class mounts with the event's fields as its state, plus id (the event's key), index (its place in items), tone (neutral when it has none), side (start or end, the side it sits on) and selected. A changed event reaches the mounted element, and a new class mounts a new one. The marker, the rail, selection and timeline:select stay the timeline's. A content component starts where the label would, so its first line meets the marker when it is as tall as the label's.`,
		},
		{
			title: `Select`,
			body: `Every press emits timeline:select { item, index } with the source event. selectable also holds the pick: the list is a listbox, each event an option that takes focus and answers Enter and Space, with aria-selected. A selectable event washes under its words on hover and focus, and in its tone while picked, with a wider halo on its marker. A plain timeline is a list of listitems; group rows are presentation.`,
		},
	],
	related: [
		`ui-stepper`,
		`ui-gantt-chart`,
		`ui-changelog-release`,
		`ui-scroll-area`,
		`ui-badge`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e0e4fcb41ed6cc1dc00f4ac039292cbae84554f1c6270769b4059ee3155cc33f`,
			'index.css': `4a030e5cacf03ae29fca2a2b3d5843579aefb3430485b24bda7ad2187fcd97fd`,
			'index.js': `442f0ac72270d037d0bba41ca510a53ad8e5a44660d094657a8b3b7078456345`,
			'manifest.js': `817d18a68616e3ebb2a61f88a26fcecdfeb1d6242b3c10b42554fd631920fabb`,
		},
	},
};
export default manifest;
