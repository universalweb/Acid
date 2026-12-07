/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `filter-bar-item`,
	tag: `ui-filter-bar-item`,
	className: `UIFilterBarItem`,
	dirName: `filter-bar-item`,
	version: `1.7.2`,
	description: `ui-filter-bar-item — one filter-bar descriptor row. Delegates to a shipped control by \`type\` (search / select / combobox / toggle / date-range / multi-select). Select type mounts ui-menu and prepends an ordinary item { label: allText, value: '' } (default All) so the blank row stays after a pick. An empty allText prepends nothing. The row field stays label.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-filter-bar-item
  .state.key=\${'status'}
  .state.type=\${'select'}
  .state.label=\${'Status'}
  .state.options=\${this.state.options}
  @filter-bar-item:change=\${this.handleFilter}></ui-filter-bar-item>`,
			js: `// filter-bar-item:change detail.data is key, value.
// A multi-select value is { values, match }. A range value is { from, to }.
static state = {
  options: [
    {
      value: 'open',
      label: 'Open',
    },
    {
      value: 'closed',
      label: 'Closed',
    },
  ],
  picked: '',
};
handleFilter(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `key`,
			type: `string`,
			default: `''`,
			description: `The criterion key. The change event carries it, and the bar keys its value by it.`,
			sample: `q`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The control's name. A select uses it as its text. With showLabel it paints beside the control.`,
			sample: `Search`,
		},
		{
			name: `type`,
			type: `string`,
			default: `'search'`,
			description: `The control. search, select, combobox, toggle, date-range or multi-select. Any other word is a search.`,
			values: [
				`search`,
				`select`,
				`combobox`,
				`toggle`,
				`date-range`,
				`multi-select`,
			],
		},
		{
			name: `options`,
			type: `array`,
			default: `[]`,
			description: `Choices for a select, a combobox, a toggle or a multi-select. Each is { value, label? }.`,
			sample: [
				{
					value: `layout`,
					label: `Layout`,
				},
				{
					value: `forms`,
					label: `Forms`,
				},
				{
					value: `data`,
					label: `Data`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The choice value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The choice words. Empty uses the value.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The control's value. A search, a select, a combobox or a single toggle holds a string. A multiple toggle or a multi-select holds an array. A date range holds { from, to }.`,
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `Shown while the value is empty. Empty uses the label.`,
			sample: `Find`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Forwarded to the control. Empty is md. xs, sm, md and lg are the usual steps. Any other word is passed on.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `extra`,
			type: `boolean`,
			default: `false`,
			description: `The filter sits in the bar's extra row. Reflects as data-extra.`,
		},
		{
			name: `multiple`,
			type: `boolean`,
			default: `false`,
			description: `Toggle only. The strip holds several choices, and value is the array.`,
		},
		{
			name: `overflow`,
			type: `string`,
			default: `'auto'`,
			description: `Toggle only, forwarded to the group. auto and scroll scroll the middle strip. wrap lets the choices wrap. Any other word is auto. Empty is auto.`,
			values: [
				`auto`,
				`scroll`,
				`wrap`,
			],
		},
		{
			name: `filterable`,
			type: `boolean | null`,
			default: `null`,
			description: `null is the control's own default: a select draws no panel search and a multi-select draws one. An explicit boolean wins.`,
		},
		{
			name: `native`,
			type: `boolean`,
			default: `false`,
			description: `Select only. True draws the menu's native face.`,
		},
		{
			name: `allText`,
			type: `string`,
			default: `'All'`,
			description: `Words of the blank select row. Empty prepends nothing. The item record still uses label.`,
		},
		{
			name: `match`,
			type: `'any' | 'all'`,
			default: `'any'`,
			description: `Multi-value kinds only. any keeps a row that holds at least one selected value; all keeps only a row that holds every one. Anything but all is any.`,
			values: [`any`, `all`],
		},
		{
			name: `matchToggle`,
			type: `boolean`,
			default: `false`,
			description: `Multi-value kinds only. Shows an Any/All toggle beside the control so the user picks the match.`,
		},
		{
			name: `matchLabel`,
			type: `string`,
			default: `'Match'`,
			description: `Accessible name of the Any/All toggle.`,
		},
		{
			name: `matchAnyText`,
			type: `string`,
			default: `'Any'`,
			description: `Words of the any option.`,
		},
		{
			name: `matchAllText`,
			type: `string`,
			default: `'All'`,
			description: `Words of the all option.`,
		},
		{
			name: `selectAll`,
			type: `boolean`,
			default: `true`,
			description: `Select all: a multiple toggle strip's lead rail, and a multi-select's first panel row (showToggleAll), which reads Clear all once every option is picked. A single strip, a select and a combobox have none. ui-filter-bar passes its own default.`,
		},
		{
			name: `clearable`,
			type: `boolean`,
			default: `true`,
			description: `The filter's own clear: a multiple toggle strip's trail rail, and the clear segment (showClear) at the end of a select, a combobox or a multi-select. ui-filter-bar passes its own default.`,
		},
		{
			name: `wide`,
			type: `boolean`,
			default: `false`,
			description: `The filter takes a whole line of the bar. Reflects as data-wide.`,
		},
		{
			name: `fill`,
			type: `boolean`,
			default: `false`,
			description: `The control spans the item instead of hugging its words. ui-filter-grid sets it. A descriptor does not. Reflects as data-fill.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the row's control: search, select, combobox, toggle, multi-select, the match toggle, and both date inputs. The bar sets it for every row while the bar or its fieldset is disabled. A descriptor's own disabled still applies while the bar is enabled.`,
		},
		{
			name: `showLabel`,
			type: `boolean`,
			default: `false`,
			description: `The label shows beside the control as an overline. ui-filter-toggle-bar sets it. With no label, nothing is painted.`,
		},
		{
			name: `maxSelectedLabels`,
			type: `string | number | null`,
			default: `'auto'`,
			description: `multi-select only, forwarded to ui-multi-select. auto, the default, shows the chips while they fit on one line and selectedItemsText once two or more would wrap. A number collapses past that count. null always shows the chips. 0 collapses any pick.`,
		},
		{
			name: `selectedItemsText`,
			type: `string`,
			default: `'{0} items selected'`,
			description: `multi-select only, forwarded to ui-multi-select. The face text once auto wraps two or more chips, or the picks pass a numeric maxSelectedLabels. {0} is the number picked.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `filter-bar-item:change`,
			data: {
				key: `string`,
				value: `string|object`,
			},
		},
	],
	sections: [
		{
			title: `Match`,
			body: `A multi-value filter (type multi-select, or toggle with multiple) reports { values, match }: the selected array and the match mode. The shape never changes with matchToggle or match. The Any/All toggle re-reports the current selection with the new mode. A keep-predicate tests a row with matchSelection(row.field, arg[key]) from webcomponent; an empty selection keeps every row.`,
		},
		{
			title: `Notes`,
			body: `Select forwards selection single, feature filter-select, text from the descriptor label, placeholder from placeholder or label, size, disabled, and native. filterable null is the control default: a select has no panel search and a multi-select does. An explicit boolean wins. The filter reads label and value. filter-select stays on the row; the bar hears filter-bar-item:change { key, value }. Toggle descriptors forward selectAll / clearable / overflow onto ui-toggle-group. A select and a combobox take clearable as showClear. Multi-select mounts ui-multi-select, takes selectAll as showToggleAll and clearable as showClear, and reports through the same handleValue multi path.`,
		},
		{
			title: `Filling a cell`,
			body: `With fill the control is as wide as the item. ui-filter-grid sets fill. A select turns on ui-menu's fullwidth and puts its caret at the end of the cell. The two dates of a date-range share the item evenly. Without fill a control keeps the width its words need.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `88dd639ede852c4e6da30b52f2b0df5ed7451714bd3944de187da97b02e91472`,
			'index.css': `a5fd7599814b79adfb6209cbbf081e8b51b0c9932959e38b095e1d5508e1c159`,
			'index.js': `5f38d36cd972dffc41cf5f1dcd9bacb1a0942630d40a76724c0947ef5c211179`,
			'manifest.js': `4617c8303687db61c4c0007b4fb0a68a1b7598cd08c695e360e67a18b19bb081`,
		},
	},
};
export default manifest;
