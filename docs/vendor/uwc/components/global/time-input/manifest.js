/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `time-input`,
	tag: `ui-time-input`,
	className: `UITimeInput`,
	dirName: `time-input`,
	version: `1.0.3`,
	description: `ui-time-input — A time field that uses the browser's own time picker. It is a ui-input preset pinned to native type=time. Canonical \`HH:MM\` 24h. \`step\` is the native seconds grid (HTML). Commit snaps onto that grid via core snapTo and clamps to min/max.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-time-input
  .state.value=\${this.state.clock}
  @time-input:change=\${this.handleClock}></ui-time-input>`,
			js: `// time-input:change detail.data is value.
static state = {
  clock: '09:30',
};
handleClock(domEvent) {
  this.state.clock = domEvent.detail.data.value;
}`,
		},
		{
			title: `Bounded`,
			html: `<ui-time-input
  .state.value=\${this.state.clock}
  .state.min=\${'09:00'}
  .state.max=\${'17:00'}
  .state.step=\${'300'}
  @time-input:change=\${this.handleClock}></ui-time-input>`,
			js: `// time-input:change detail.data is value.
// step is seconds. A commit is snapped onto that grid inside min and max.
static state = {
  clock: '09:30',
};
handleClock(domEvent) {
  this.state.clock = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The time, HH:MM. The change event carries the same string.`,
			sample: `09:30`,
		},
		{
			name: `min`,
			type: `string`,
			default: `''`,
			description: `Earliest time. A commit before it moves up.`,
		},
		{
			name: `max`,
			type: `string`,
			default: `''`,
			description: `Latest time. A commit after it moves down.`,
		},
		{
			name: `step`,
			type: `string`,
			default: `''`,
			description: `Grid in seconds. 60 is a minute, 300 is five minutes, 900 is fifteen. Empty leaves the native step. Any other number of seconds works.`,
			values: [
				``,
				`60`,
				`300`,
				`900`,
			],
		},
		{
			name: `type`,
			type: `string`,
			default: `'time'`,
			description: `Pinned to the native time input.`,
			values: [`time`],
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
			description: `The form rejects an empty time.`,
		},
	],
	slots: [
		{
			name: `leading`,
			description: `Content beside the leading glyph.`,
		},
		{
			name: `input`,
			description: `Replaces the shadow face.`,
		},
		{
			name: `trailing`,
			description: `Content beside the trailing glyph.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `time-input:input`,
			data: {
				value: `string`,
			},
		},
		{
			name: `time-input:change`,
			data: {
				value: `string`,
			},
		},
		{
			name: `time-input:focus`,
		},
		{
			name: `time-input:blur`,
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends ui-input, so it is a form control. el.value is the time string. The native time input is the validity anchor, and min, max, step, and required mirror onto the outer form.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `60de5ab27e69c4402ef7cfee4b5c09aae8f551a442cadbc9284e3f84fc75e387`,
			'index.css': `92cf01c81b069e917b07da3944250d2762c196e4754b6897f2ca8bc6ae6366bf`,
			'index.js': `e07b4aa8def7eeabf4a6d7996db1e2a4dc70cf1133239b8bfe182673734626ee`,
			'manifest.js': `aa8314e9892e54e00358546566583c0d985c6eccfa24cdfacba56f0c114d6bb7`,
		},
	},
};
export default manifest;
