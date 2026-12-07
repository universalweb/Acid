/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `event-calendar`,
	tag: `ui-event-calendar`,
	className: `UIEventCalendar`,
	dirName: `event-calendar`,
	version: `1.0.4`,
	description: `A month grid that draws event chips inside each day. A press picks that day.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-event-calendar
  .state.viewYear=\${2026}
  .state.viewMonth=\${9}
  .state.value=\${this.state.day}
  @calendar:change=\${this.handleChange}></ui-event-calendar>`,
			js: `// calendar:change detail.data is value.
// Month is 0 through 11, so 9 is October. A second press on the picked day clears it.
static state = {
  day: '2026-10-13',
};
handleChange(domEvent) {
  this.state.day = domEvent.detail.data.value;
}`,
		},
		{
			title: `Events`,
			html: `<ui-event-calendar
  .state.viewYear=\${2026}
  .state.viewMonth=\${9}
  .state.showEvents=\${true}
  .state.items=\${this.state.events}></ui-event-calendar>`,
			js: `static state = {
  events: [
    {
      date: '2026-10-13',
      label: 'DAO vote',
      tone: 'accent',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `showEvents`,
			type: `boolean`,
			default: `true`,
			description: `Draws up to three chips inside each day from items.`,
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
					description: `The column, 0 through 6. The calendar writes it.`,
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
					description: `The day, YYYY-MM-DD. The calendar writes it.`,
				},
				{
					name: `day`,
					type: `number`,
					description: `The day of the month.`,
				},
				{
					name: `iso`,
					type: `string`,
					description: `The same day as text.`,
				},
				{
					name: `inMonth`,
					type: `boolean`,
					description: `False on a leading or trailing day from the next month.`,
				},
				{
					name: `isToday`,
					type: `boolean`,
					description: `True on today.`,
				},
				{
					name: `isSelected`,
					type: `boolean`,
					description: `True on the picked day.`,
				},
				{
					name: `isRangeStart`,
					type: `boolean`,
					description: `True on the first day of a range.`,
				},
				{
					name: `isRangeEnd`,
					type: `boolean`,
					description: `True on the last day of a range.`,
				},
				{
					name: `isInRange`,
					type: `boolean`,
					description: `True on a day between the ends.`,
				},
				{
					name: `hasChips`,
					type: `boolean`,
					description: `True when the day has an event chip.`,
				},
				{
					name: `chip0`,
					type: `string`,
					optional: true,
					description: `The first chip words.`,
				},
				{
					name: `chip0Tone`,
					type: `string`,
					optional: true,
					description: `The first chip tone.`,
				},
				{
					name: `chip1`,
					type: `string`,
					optional: true,
					description: `The second chip words.`,
				},
				{
					name: `chip1Tone`,
					type: `string`,
					optional: true,
					description: `The second chip tone.`,
				},
				{
					name: `chip2`,
					type: `string`,
					optional: true,
					description: `The third chip words.`,
				},
				{
					name: `chip2Tone`,
					type: `string`,
					optional: true,
					description: `The third chip tone.`,
				},
				{
					name: `direction`,
					type: `string`,
					description: `How the day cell stacks.`,
				},
				{
					name: `align`,
					type: `string`,
					description: `Cross-axis alignment of the day cell.`,
				},
				{
					name: `justify`,
					type: `string`,
					description: `Main-axis alignment of the day cell.`,
				},
				{
					name: `gap`,
					type: `string|boolean`,
					description: `The gap inside the day cell. False when events are off.`,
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
			body: `The event view stays out of forms. It submits nothing, and a disabled fieldset does not make it inert.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `67dd2bf040cf6f82fde542f0c41d6d6455fbb18dba8adfd9ee21d8cedee61868`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `3f6dd4dd2ab8b67674f3f79d27da6b7ca76c53e09496c51183f2b7373dfa58f0`,
			'manifest.js': `f837960bbac6c670b57d711ba1b890318433ba2a79a83cc970d2b2b23201bc21`,
		},
	},
};
export default manifest;
