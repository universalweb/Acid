/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `date-input`,
	tag: `ui-date-input`,
	className: `UIDateInput`,
	dirName: `date-input`,
	version: `1.0.3`,
	description: `ui-date-input — A date field that uses the browser's own date picker. It is a ui-input preset pinned to native type=date. ISO \`YYYY-MM-DD\`. min/max clamp on commit. Emits date-input:change { value }. A date reports '' for text that is not a real day, as the native date input does.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-date-input
  .state.value=\${this.state.day}
  @date-input:change=\${this.handleDay}></ui-date-input>`,
			js: `// date-input:change detail.data is value.
static state = {
  day: '2026-08-30',
};
handleDay(domEvent) {
  this.state.day = domEvent.detail.data.value;
}`,
		},
		{
			title: `Bounded`,
			html: `<ui-date-input
  .state.name=\${'arrive'}
  .state.value=\${this.state.day}
  .state.min=\${'2026-01-01'}
  .state.max=\${'2026-12-31'}
  @date-input:change=\${this.handleDay}></ui-date-input>`,
			js: `// date-input:change detail.data is value.
// A commit outside min or max is clamped onto that bound.
static state = {
  day: '2026-08-30',
};
handleDay(domEvent) {
  this.state.day = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The date, YYYY-MM-DD. The change event carries the same string. A date reports '' for text that is not a real day, as the native date input does.`,
			sample: `2026-08-30`,
		},
		{
			name: `min`,
			type: `string`,
			default: `''`,
			description: `Inclusive lower bound, YYYY-MM-DD. A commit before it becomes this day.`,
		},
		{
			name: `max`,
			type: `string`,
			default: `''`,
			description: `Inclusive upper bound, YYYY-MM-DD. A commit after it becomes this day.`,
		},
		{
			name: `type`,
			type: `string`,
			default: `'date'`,
			description: `Pinned to the native date input.`,
			values: [`date`],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Name on the native input and on the form value.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `Hint when the field is empty.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The field ignores input.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty date.`,
		},
	],
	slots: [
		{
			name: `leading`,
			description: `Content beside the leading glyph. The cell stays hidden while icon is empty and nothing is assigned.`,
		},
		{
			name: `input`,
			description: `Replaces the shadow face. A light input assigned here is the field the shell reads.`,
		},
		{
			name: `trailing`,
			description: `Content beside the trailing glyph. The cell stays hidden while trailicon is empty and nothing is assigned.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `date-input:input`,
			data: {
				value: `string`,
			},
		},
		{
			name: `date-input:change`,
			data: {
				value: `string`,
			},
		},
		{
			name: `date-input:focus`,
		},
		{
			name: `date-input:blur`,
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends ui-input, so it is a form control. el.value is the date string. The native date input is the validity anchor, and min, max, and required mirror onto the outer form.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `906aed7942b123e7fce69613c6fa197a0765059cb47f0ac3400ab0fb4908e61b`,
			'index.css': `96b6fea4732d164887d795fec9f7de3a3c1867c2d6dd1d982b8fdc579ab7dd90`,
			'index.js': `66dba8ae8afcbb186181c3af77618729b38a4efd7126d12ce8edcfdd74e640b1`,
			'manifest.js': `f375ff9feb65e115549bfd3a0426d07154ee0eee74ea641da5b95eba2e077eab`,
		},
	},
};
export default manifest;
