/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `time-ago`,
	tag: `ui-time-ago`,
	className: `UITimeAgo`,
	dirName: `time-ago`,
	version: `1.0.2`,
	description: `How long ago an instant was, or how long until it comes, in words that keep themselves current: 5 months ago, in 3 days. The phrase names the largest whole unit on the local calendar, and the exact date and time show in a tooltip.`,
	category: `base>data>metrics`,
	tags: [
		`relative time`,
		`timestamp`,
		`ago`,
		`date`,
		`live`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-time-ago .state.time=\${this.state.updatedAt}></ui-time-ago>`,
			js: `static state = {
  updatedAt: '2026-06-15T09:30:00Z',
};`,
		},
		{
			title: `A prefix and a pinned now`,
			html: `<ui-time-ago
  .state.time=\${'2026-06-15T09:30:00Z'}
  .state.now=\${'2026-11-15T12:00:00Z'}
  .state.prefix=\${'Edited'}></ui-time-ago>`,
			js: ``,
		},
		{
			title: `Short words in a byline`,
			html: `<div data-direction="row" data-wrap data-align="baseline" data-gap="xs">
  <span>Ada Lovelace</span>
  <ui-time-ago
    .state.time=\${'2026-11-14T08:00:00Z'}
    .state.now=\${'2026-11-15T12:00:00Z'}
    .state.style=\${'short'}></ui-time-ago>
</div>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `time`,
			type: `number | Date | string`,
			default: `0`,
			description: `The instant: epoch milliseconds, a Date or a date string. 0, or a string that does not parse, shows nothing.`,
			sample: `2026-06-15T09:30:00Z`,
		},
		{
			name: `now`,
			type: `number | Date | string`,
			default: `0`,
			description: `The instant the words count from, in the same forms as time. 0 counts from the clock and keeps the words current. Any other value pins them, so a test, a print or a past report reads the same each time.`,
		},
		{
			name: `prefix`,
			type: `string`,
			default: `''`,
			description: `Words before the phrase: Updated, Edited. Empty shows the phrase alone.`,
		},
		{
			name: `style`,
			type: `string`,
			default: `'long'`,
			description: `long is 5 months ago, short is 5 mo. ago, narrow is 5mo ago, in the runtime locale. Any other word is long.`,
			values: [
				`long`,
				`short`,
				`narrow`,
			],
		},
		{
			name: `clock`,
			type: `number`,
			default: `0`,
			description: `Written by the component each time the words can change, and read by the words while now is 0. A host leaves it alone.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Units`,
			body: `The phrase names the largest whole unit: years, months, weeks, days, hours or minutes. Within a minute either way it reads now. Units are counted on the local calendar, so a month is a calendar month and a day is a day on the wall clock, across a clock change too. A month counts once its day of the month comes round: January 31 to February 28 is 4 weeks. A unit is cut, never rounded up: 1 hour 59 minutes is 1 hour ago. The number is always written, so a day back reads 1 day ago, never yesterday, because a count of whole days does not say which calendar day it was. An instant ahead reads in 3 days.`,
		},
		{
			title: `Live words`,
			body: `While now is 0 the component reads the words again when they can next change: on the next whole minute while they count minutes, then on the next whole hour, where a day, a month or a year also turns. One timer does it, and a disconnected element keeps none. New words fade up into place on the core animation-fade-in-up class. The tooltip is the exact local date and time as written (formatLocaleStamp), and the time element carries the instant in its datetime attribute.`,
		},
		{
			title: `Engines`,
			body: `The counting is core/time/since.js. Temporal counts the units where the browser has it. Elsewhere the framework fetches its Date reading of the same rules (core/time/sinceCalendar.js) once, before the first paint. If that fetch fails, the words are the exact date and time.`,
		},
	],
	related: [
		`ui-timeline`,
		`ui-comment`,
		`ui-notification-item`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `95f9f0821f9924c47e0e199007414587b0477543765ee3acae95ec6d7222fa87`,
			'index.css': `e66c75a1c38e0065f5f5c7576293b96496c2628a4b1aed8acc5c72e5657b7485`,
			'index.js': `f693877beaba310c3e5c7bb2fb4e6f0a30a582912f2744db8a4b5853261e8ad9`,
			'manifest.js': `98fcd862b6faf3f2d291ff38381ce62b86688ec1016fb3270ff476a340950666`,
		},
	},
};
export default manifest;
