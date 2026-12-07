/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `range-calendar`,
	tag: `ui-range-calendar`,
	className: `UIRangeCalendar`,
	dirName: `range-calendar`,
	version: `1.1.3`,
	description: `ui-range-calendar — a ui-calendar preset in range mode. Click a start day then an end day; the span between fills. Emits calendar:range-change { from, to }. All grid + nav logic inherited from UICalendar.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-range-calendar
  .state.rangeStart=\${this.state.from}
  .state.rangeEnd=\${this.state.to}
  @calendar:range-change=\${this.handleSpan}></ui-range-calendar>`,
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
			name: `selectMode`,
			type: `string`,
			default: `'range'`,
			description: `single picks value. range picks rangeStart, then rangeEnd, and fills the days between. Any other word picks one day. The preset starts on range.`,
			values: [`single`, `range`],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--calendar-bg`,
			default: `var(--background-panel)`,
			description: `Fill of the month card. The preset uses the calendar sheet.`,
		},
		{
			name: `--calendar-border`,
			default: `var(--border-light-color)`,
			description: `Stroke of the month card.`,
		},
		{
			name: `--calendar-accent`,
			default: `var(--teal)`,
			description: `Tint of the span and of today.`,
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
			name: `calendar:range-change`,
			data: {
				from: `string`,
				to: `string`,
			},
		},
		{
			name: `calendar:change`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `The preset is a form control in range mode. A full span submits the start and then the end under the name. A span with only a start submits nothing, and required then asks for the end, or for both days when the start is empty.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f4e93757ad915609724d06aea931d8f5cd03da42d17bbdd3837c0e5cee53d5be`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `6b01921ced8db4dac92f09a43a1cbde4ab207255547941bd42650a897e1e6c85`,
			'manifest.js': `9d1e0c5a143003f29e79ec7682011b57e9b1c60ece0df6dd12c8d70e8f9e7508`,
		},
	},
};
export default manifest;
