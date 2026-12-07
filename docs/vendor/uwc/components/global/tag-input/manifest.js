/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tag-input`,
	tag: `ui-tag-input`,
	className: `UITagInput`,
	dirName: `tag-input`,
	version: `1.1.5`,
	description: `ui-tag-input — a token / tag entry field (filter chips, recipient lists, label sets). A flex-wrap field of removable <ui-chip>s followed by a growing text input.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-tag-input
  .state.values=\${this.state.tags}
  .state.placeholder=\${'Add a tag'}
  @tag-input:change=\${this.handleTags}></ui-tag-input>`,
			js: `// tag-input:change detail.data is values.
// values is the seed, read on connect. A later write does not change the chips.
// The event does not write state.values.
static state = {
  tags: [
    'solo',
  ],
  picked: [],
};
handleTags(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}`,
		},
		{
			title: `A limit`,
			html: `<ui-tag-input
  .state.values=\${this.state.tags}
  .state.max=\${this.state.max}
  .state.placeholder=\${'Add a tag'}
  @tag-input:change=\${this.handleTags}></ui-tag-input>`,
			js: `// tag-input:change detail.data is values.
// values is the seed, read on connect. A later write does not change the chips.
static state = {
  tags: [],
  max: 3,
  picked: [],
};
handleTags(domEvent) {
  this.state.picked = domEvent.detail.data.values;
}`,
		},
	],
	attributes: [
		{
			name: `values`,
			type: `array`,
			default: `[]`,
			description: `Seed tags, strings or { label, value }. Read on connect into the chips. A later write does not change the chips. tag-input:change does not write this key.`,
			sample: [`Design`, `Review`],
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words the chip shows. A string tag is that string. An object falls back to value.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The tag identity. An object falls back to label. A string tag is that string.`,
				},
			],
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Add tag…'`,
			description: `Hint in the text box.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `0`,
			description: `Most tags. 0 does not cap.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Chip and field size. sm and lg are the sized steps. md is the resting size. Any other word is drawn at that resting size.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Chip tone: neutral, success, warning, danger, info or accent. Any other word sets no named fill.`,
			values: [
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
		{
			name: `removable`,
			type: `boolean`,
			default: `true`,
			description: `Each chip can be removed.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The field and the chips ignore input.`,
		},
		{
			name: `allowDuplicates`,
			type: `boolean`,
			default: `false`,
			description: `The same text can be added twice.`,
		},
		{
			name: `delimiter`,
			type: `string`,
			default: `','`,
			description: `Typing this character commits the box. Any other character commits the same way.`,
			values: [
				`,`,
				` `,
				`;`,
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. The submitted value is the tag strings.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty set.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--tag-input-border`,
			default: `var(--border-light-color, var(--dark-divider))`,
			description: `Stroke of the field.`,
		},
		{
			name: `--tag-input-bg`,
			default: `var(--background-dark)`,
			description: `Fill of the field.`,
		},
	],
	events: [
		{
			name: `tag-input:add`,
			data: {
				value: `string`,
			},
		},
		{
			name: `tag-input:remove`,
			data: {
				value: `string`,
			},
		},
		{
			name: `tag-input:change`,
			data: {
				values: `array`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. readValue is the tag strings. A named control publishes one FormData entry per tag. writeValue replaces the chips and emits nothing. An empty set is not filled.`,
		},
		{
			title: `Notes`,
			body: `Type + Enter (or the delimiter key) commits a tag; Backspace on an empty input removes the last; pasting delimited text splits into many; the ✕ on a chip removes that chip, even when another chip has the same text. A ✕ that held focus hands it to the remove of the chip now in its place, else the one before it, else the text field (FocusAfterRemove, core/dom/focus.js).`,
		},
		{
			title: `Motion`,
			body: `Chips arrive with spring-in and leave with zoom-out, on the list's motion, one clock of 300ms. The text field is not a chip: a change holds where it sat and flies it from there on that clock, once per frame. The field is a wrapping row packed from its start, so its height glides when a tag opens or closes a line. Focus rides the stretch clocks: the rest rim takes the trail clock and the focused rim the lead clock. While duplicates are refused, the tag already there nods, a hop and a settle, and nothing is added.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `14d84c4581fa93e5bf5e5a23312da7b1b15356ecb1294910f299f23aa41621ce`,
			'index.css': `f6f935325c800f47a77e28520ab604f8aebdfb3edb21980a7ef5b77d887ff8bb`,
			'index.js': `260b8436dfcff6c4edacae4e3672694b5e09bc666b0d0042a86ff5bd3e3f9e6b`,
			'manifest.js': `3eab1c3b57b3977a8ed52bbc5fc995e1d32fdbab95dfcf15b09371939618659f`,
		},
	},
};
export default manifest;
