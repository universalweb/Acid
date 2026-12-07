/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `mini-calendar`,
	tag: `ui-mini-calendar`,
	className: `UIMiniCalendar`,
	dirName: `mini-calendar`,
	version: `1.1.3`,
	description: `A compact month grid. A press picks that day, and a second press on the same day clears it.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-mini-calendar
  .state.viewYear=\${2026}
  .state.viewMonth=\${9}
  .state.value=\${this.state.day}
  @calendar:change=\${this.handleChange}></ui-mini-calendar>`,
			js: `// calendar:change detail.data is value.
// Month is 0 through 11, so 9 is October.
static state = {
  day: '2026-10-13',
};
handleChange(domEvent) {
  this.state.day = domEvent.detail.data.value;
}`,
		},
		{
			title: `A range`,
			html: `<ui-mini-calendar
  .state.viewYear=\${2026}
  .state.viewMonth=\${9}
  .state.selectMode=\${'range'}
  .state.rangeStart=\${this.state.from}
  .state.rangeEnd=\${this.state.to}
  @calendar:range-change=\${this.handleSpan}></ui-mini-calendar>`,
			js: `// calendar:range-change detail.data is from, to.
static state = {
  from: '2026-10-13',
  to: '2026-10-15',
};
handleSpan(domEvent) {
  this.state.from = domEvent.detail.data.from;
  this.state.to = domEvent.detail.data.to;
}`,
		},
	],
	attributes: [
		{
			name: `density`,
			type: `string`,
			default: `'compact'`,
			description: `compact is this preset's default. normal is the full grid. Any other word is the full grid.`,
			values: [`normal`, `compact`],
		},
		{
			name: `weekdays`,
			type: `array`,
			default: `[]`,
			description: `Written for the weekday row. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `number`,
					description: `The column index.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The short weekday name.`,
				},
			],
		},
		{
			name: `days`,
			type: `array`,
			default: `[]`,
			description: `Written for the day cells. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The day, YYYY-MM-DD.`,
				},
				{
					name: `day`,
					type: `number`,
					description: `The day of the month.`,
				},
				{
					name: `iso`,
					type: `string`,
					description: `The day, YYYY-MM-DD.`,
				},
				{
					name: `inMonth`,
					type: `boolean`,
					description: `The day is in the month on show.`,
				},
				{
					name: `isToday`,
					type: `boolean`,
					description: `The day is today.`,
				},
				{
					name: `isSelected`,
					type: `boolean`,
					description: `The day is the selected one.`,
				},
				{
					name: `isRangeStart`,
					type: `boolean`,
					description: `The day starts a range.`,
				},
				{
					name: `isRangeEnd`,
					type: `boolean`,
					description: `The day ends a range.`,
				},
				{
					name: `isInRange`,
					type: `boolean`,
					description: `The day sits inside a range.`,
				},
				{
					name: `chip0`,
					type: `string`,
					description: `The first event chip.`,
				},
				{
					name: `chip0Tone`,
					type: `string`,
					description: `The first chip tone.`,
				},
				{
					name: `chip1`,
					type: `string`,
					description: `The second event chip.`,
				},
				{
					name: `chip1Tone`,
					type: `string`,
					description: `The second chip tone.`,
				},
				{
					name: `chip2`,
					type: `string`,
					description: `The third event chip.`,
				},
				{
					name: `chip2Tone`,
					type: `string`,
					description: `The third chip tone.`,
				},
				{
					name: `hasChips`,
					type: `boolean`,
					description: `The day has an event chip.`,
				},
				{
					name: `direction`,
					type: `string`,
					description: `The cell flow.`,
				},
				{
					name: `align`,
					type: `string`,
					description: `The cell alignment.`,
				},
				{
					name: `justify`,
					type: `string`,
					description: `The cell justification.`,
				},
				{
					name: `gap`,
					type: `string|boolean`,
					description: `The cell gap. False draws none.`,
				},
			],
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
			title: `Form`,
			body: `The compact grid is a form control, the same as ui-calendar.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `cb5660aeabd05b97cf4500e0831035dbe61732be52574cc87bf7a4e9a2d5d631`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `579c8069ebb377a5a160a54774440faf11fd7db3eb8143f9ba02885b94370040`,
			'manifest.js': `f35b61e95b45d009507cb9a92c4a9d3a7611b9e95127cf91be42788177579ea2`,
		},
	},
};
export default manifest;
