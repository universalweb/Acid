/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `calendar`,
	tag: `ui-calendar`,
	className: `UICalendar`,
	dirName: `calendar`,
	version: `1.2.3`,
	description: `A month grid. One day, or a start and an end. The header moves the month.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-calendar
  .state.value=\${this.state.day}
  @calendar:change=\${this.handleDay}></ui-calendar>`,
			js: `// calendar:change detail.data is value.
static state = {
  day: '',
};
handleDay(domEvent) {
  this.state.day = domEvent.detail.data.value;
}`,
		},
		{
			title: `A range`,
			html: `<ui-calendar
  .state.selectMode=\${'range'}
  .state.rangeStart=\${this.state.from}
  .state.rangeEnd=\${this.state.to}
  @calendar:range-change=\${this.handleSpan}></ui-calendar>`,
			js: `// calendar:range-change detail.data is from, to.
static state = {
  from: '',
  to: '',
};
handleSpan(domEvent) {
  this.state.from = domEvent.detail.data.from;
  this.state.to = domEvent.detail.data.to;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked day, YYYY-MM-DD. Empty is none. A second press on that day clears it. selectMode range ignores this key.`,
			sample: `2026-11-21`,
		},
		{
			name: `selectMode`,
			type: `string`,
			default: `'single'`,
			description: `single picks value. range picks rangeStart, then rangeEnd, and fills the days between. Any other word picks one day.`,
			values: [`single`, `range`],
		},
		{
			name: `rangeStart`,
			type: `string`,
			default: `''`,
			description: `First day of a range, YYYY-MM-DD. Empty starts a new span on the next press.`,
			values: [
				``,
				`2026-11-18`,
				`2026-11-21`,
				`2026-11-25`,
			],
			off: [
				{
					when: {
						selectMode: {
							not: [`range`],
						},
					},
					reason: `Only in range mode.`,
				},
			],
		},
		{
			name: `rangeEnd`,
			type: `string`,
			default: `''`,
			description: `Last day of a range, YYYY-MM-DD. Empty means the span is still one day.`,
			values: [
				``,
				`2026-11-21`,
				`2026-11-25`,
				`2026-11-28`,
			],
			off: [
				{
					when: {
						selectMode: {
							not: [`range`],
						},
					},
					reason: `Only in range mode.`,
				},
			],
		},
		{
			name: `viewYear`,
			type: `number`,
			default: `0`,
			sample: 2026,
			description: `Year the grid shows. 0, on connect, becomes the current year.`,
		},
		{
			name: `viewMonth`,
			type: `number`,
			default: `0`,
			sample: 10,
			description: `Month the grid shows, 0 through 11. With viewYear 0, connect sets the current month.`,
		},
		{
			name: `weekStart`,
			type: `number`,
			default: `0`,
			description: `First column. 0 is Sunday. Any integer works.`,
		},
		{
			name: `density`,
			type: `string`,
			default: `'normal'`,
			description: `normal is the full grid. compact tightens the gap and the type. Any other word is the full grid.`,
			values: [`normal`, `compact`],
		},
		{
			name: `showEvents`,
			type: `boolean`,
			default: `false`,
			description: `Draws up to three chips inside each day from items.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Event chips: { date, label, tone }. date is YYYY-MM-DD. Read when showEvents is on.`,
			sample: [
				{
					date: `2026-11-21`,
					label: `Review`,
					tone: `accent`,
				},
				{
					date: `2026-11-18`,
					label: `Ship`,
					tone: `success`,
				},
				{
					date: `2026-11-25`,
					label: `Retro`,
					tone: `info`,
				},
			],
			fields: [
				{
					name: `date`,
					type: `string`,
					description: `The day, YYYY-MM-DD. A chip shows on that day when showEvents is on.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The chip words. Empty draws a chip with no words.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `accent, success, warning, danger, or info. Empty is accent. Any other word is kept as the tone token.`,
				},
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. One day submits its ISO date. A full range submits the start, then the end.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `Empty fails with Please select a date. A range with no start asks for both days. A range with only a start asks for the end.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The grid ignores presses. A disabled fieldset does the same. The month face dims and is inert, and nothing submits.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--calendar-bg`,
			default: `var(--background-panel)`,
			description: `Fill of the month card.`,
		},
		{
			name: `--calendar-border`,
			default: `var(--border-light-color)`,
			description: `Stroke of the month card.`,
		},
		{
			name: `--calendar-accent`,
			default: `var(--teal)`,
			description: `Tint of the picked day, the range, and today.`,
		},
		{
			name: `--calendar-cell-hover-bg`,
			default: `var(--surface-tint)`,
			description: `Fill of a day under the pointer.`,
		},
		{
			name: `--calendar-focus-ring`,
			default: `var(--calendar-accent, var(--teal))`,
			description: `Outline of a focused day.`,
		},
	],
	events: [
		{
			name: `calendar:change`,
			data: {
				value: `string`,
			},
		},
		{
			name: `calendar:range-change`,
			data: {
				from: `string`,
				to: `string`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `One base owns the grid math, month navigation, and selection; config flips it between modes, so ui-range-calendar / ui-event-calendar / ui-mini-calendar are thin presets over the same engine. • selectMode 'single' → pick one day (emits calendar:change). • selectMode 'range' → pick start → end, the span fills (emits calendar:range-change). • showEvents → render event chips inside day cells. • density 'compact' → tight mini layout. Weekday labels + day cells render via \`list()\` light html rows (auto-escaped chip labels; no escapeText / \`^html\` string builder). Grid rebuilds into \`state.days\` / \`state.weekdays\` at observe-time.`,
		},
		{
			title: `Form`,
			body: `The calendar is a form control. valueAsDate is the picked day at UTC midnight. name submits the picked day. In range mode a full span submits two entries under the name, the start and then the end, and a span with only a start submits nothing. required fails on an empty day with Please select a date, on a range with no start with Please select a start and an end date, and on a range with only a start with Please select an end date. The check focuses the day grid. disabled blocks the grid, and a disabled fieldset does the same: the month face dims and is inert, and nothing submits. The value is the ISO day, or in range mode the pair of days, with an empty string for a day not picked. A write keeps only real days, cuts a longer ISO string to its day, puts a range in order, and shows that month, the start's month for a range. An empty write leaves the view. It sends no calendar:change and no calendar:range-change. Text that is not a day clears the pick. A range write that is not a list clears the span, and a list with one day keeps that day as the start. Reset puts back the days from when the element connected and shows their month. The event view stays out of forms: it submits nothing, and a disabled fieldset does not make it inert. The day grid is out of the tab order, so a failed check focuses it and the next Tab reaches the first day.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4d9c419459eb97bd62b752858277c14e70e2167a35ae8e7d7a1267ca605b3b6e`,
			'index.css': `04fd8a93f888413c379cf77cf7cfc2fd1d39b4dd36654c41ce088ac4d632c970`,
			'index.js': `57af2d9c086ad4fb6eb99da55fdc9e6aa68984f1aceba7e76903a31e86d21f84`,
			'manifest.js': `09ce134abfe8b92088b3bd3deb12f96bfe98ce817f6f487440b9f54242009d17`,
		},
	},
};
export default manifest;
