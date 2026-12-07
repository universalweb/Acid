/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `filter-bar`,
	tag: `ui-filter-bar`,
	className: `UIFilterBar`,
	dirName: `filter-bar`,
	version: `2.2.6`,
	description: `ui-filter-bar — A bar of filter controls that narrows a list to what matches. It is a composition shell that turns descriptor filters into a composite criteria object for ui-collection.filterArg. Layout + composite state only. Each descriptor mounts a shipped control.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-filter-bar
  .state.filters=\${this.state.filters}
  @filter-bar:change=\${this.handleFilters}></ui-filter-bar>`,
			js: `// filter-bar:change detail.data is value, the criteria keyed by each filter.
static state = {
  filters: [
    {
      key: 'q',
      type: 'search',
      label: 'Search',
    },
    {
      key: 'tags',
      type: 'multi-select',
      label: 'Tags',
      options: [
        {
          value: 'layout',
          label: 'Layout',
        },
        {
          value: 'forms',
          label: 'Forms',
        },
      ],
      value: [],
      matchToggle: true,
    },
  ],
  value: {},
};
handleFilters(domEvent) {
  this.state.value = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `filters`,
			type: `array`,
			default: `[]`,
			description: `Descriptors, one ui-filter-bar-item each: { key, label, type, options, value, … }.`,
			sample: [
				{
					key: `status`,
					label: `Status`,
					type: `select`,
				},
				{
					key: `owner`,
					label: `Owner`,
					type: `search`,
				},
			],
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `The criterion key. The bar keys its value by it.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The control label.`,
				},
				{
					name: `type`,
					type: `string`,
					optional: true,
					description: `The control kind the item ships. select, combobox, toggle, date-range or multi-select. Empty and any other word is search.`,
					values: [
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
					optional: true,
					description: `Choices for a pick. Each option belongs to the item.`,
				},
				{
					name: `value`,
					type: `string|array|object`,
					optional: true,
					description: `The filter value. A multi-value kind keeps the selected values here, apart from match.`,
				},
				{
					name: `match`,
					type: `string`,
					optional: true,
					description: `any or all, for a multi-value kind. The bar writes it from the criterion.`,
				},
				{
					name: `showLabel`,
					type: `boolean`,
					optional: true,
					description: `The label sits beside the control. The bar widens the gap when a filter sets it.`,
				},
				{
					name: `selectAll`,
					type: `boolean`,
					optional: true,
					description: `Wins over the select all set on the bar.`,
				},
				{
					name: `clearable`,
					type: `boolean`,
					optional: true,
					description: `Wins over the clear set on the bar.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `This filter does not answer.`,
				},
			],
		},
		{
			name: `value`,
			type: `Record<string, unknown>`,
			default: `{}`,
			description: `The criteria, keyed by filter. Each value is what that filter's kind holds. On connect it seeds the live criteria. el.value then reads each live criterion, plus a descriptor's own value for a filter that has not changed. A write replaces them and emits no filter-bar:change. A filter the write leaves out goes empty.`,
		},
		{
			name: `collapsible`,
			type: `boolean`,
			default: `false`,
			description: `Hides the extra filters behind More.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Control size forwarded to every item. Empty is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `selectAll`,
			type: `boolean`,
			default: `true`,
			description: `Select all on every multi-value filter: a multiple toggle strip's lead rail, and a multi-select's first panel row, which reads Clear all once every option is picked. A descriptor's own selectAll wins.`,
		},
		{
			name: `clearable`,
			type: `boolean`,
			default: `true`,
			description: `Each filter's own clear: a multiple toggle strip's trail rail, and the clear segment at the end of a select, a combobox or a multi-select. A descriptor's own clearable wins.`,
		},
		{
			name: `clearAll`,
			type: `boolean`,
			default: `true`,
			description: `A Clear all button ends the bar. It is disabled until a filter holds a value, and a press empties every filter in one filter-bar:change.`,
		},
		{
			name: `clearAllText`,
			type: `string`,
			default: `'Clear all'`,
			description: `The words on the Clear all button.`,
		},
		{
			name: `filtered`,
			type: `boolean`,
			default: `false`,
			description: `Written from the filters. True while any filter holds a value. Clear all is disabled while it is false. A page does not bind it.`,
			derived: true,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The form name. A named bar submits one entry under it, the criteria as JSON text.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects a bar with no filter set.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables every filter and Clear all. A disabled bar submits nothing.`,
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
	cssVars: [],
	events: [
		{
			name: `filter-bar:change`,
			data: {
				value: `object`,
			},
		},
	],
	sections: [
		{
			title: `Criteria`,
			body: `filter-bar:change carries one criteria object keyed by descriptor key, ready for ui-collection.filterArg. search, select, combobox and a single toggle report a string. date-range reports { from, to }. A multi-select, or a toggle with multiple, reports { values, match } (match is any or all; see ui-filter-bar-item). The bar writes a multi-value criterion back onto its descriptor as value (the array) and match, so the control keeps its selection; a value seed is split the same way.`,
		},
		{
			title: `In a form`,
			body: `A named bar submits one entry under its name, the criteria as JSON text. It submits nothing while no filter holds a value. A reset and a restore write that same text back and emit no filter-bar:change, so a consumer listens for the form's reset to re-filter its list. A string that is not JSON empties every filter. disabled, or a disabled fieldset, disables every row and turns Clear all off. Enter in the search field does not submit the form.`,
		},
		{
			title: `Layout`,
			body: `Flow is the only layout: one wrapping row. A filter's floor is 12rem, or the width of a narrower bar. A select is as wide as its words. A multi-select takes the room that is left and may shrink below that floor. A toggle strip starts from the width its options need, so a short strip beside it never starves it, and on a line too narrow for both it shrinks and scrolls its options. A wide filter takes a whole line. A filter that shows its label (showLabel) widens the gap between filters from xs to md, so the next label never runs into a control. Equal cells are ui-filter-grid, and labelled toggle strips are ui-filter-toggle-bar.`,
		},
		{
			title: `Notes`,
			body: `Selection chrome lives ON the control: a toggle strip paints its own pressed options and its Select all and clear rails, a multi-select its Select all row and chip clear, and a select or a combobox its clear segment. selectAll and clearable turn them on for every filter; a descriptor that sets one keeps its own. The bar adds one Clear all at its end, as the task board's clear does: it is always there, disabled until a filter holds a value (filtered), so it never leaves an empty cell or line and nothing shifts when it wakes. In ui-filter-grid it hugs its words at the start of its cell. A press sets every filter to its empty value (no picks with its match mode kept, a range with no ends, or '') and reports them in one filter-bar:change. A single toggle strip empties to '', which picks none of its options. collapsible hides extras behind More in a container of 40rem or less; without it every filter stays in view and wraps.`,
		},
	],
	related: [`ui-filter-grid`, `ui-filter-toggle-bar`],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7f3cf5abf8e7cc4086fad994c00d3f0ed5392a88d28f1a88eaccf39e5114d730`,
			'index.css': `76de478035efa82a0b485d5e50b9765fc1f369439c5648125a907c4e4fbb77db`,
			'index.js': `f5b7d9a70b24a953af4aeb94b736b856cccd2ab68275e857ffac65dab64d2013`,
			'manifest.js': `a98b1909c9b68352b283a1192c6907a8b2cc62019499695500c95eea8fbc9960`,
		},
	},
};
export default manifest;
