/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `select`,
	tag: `ui-select`,
	className: `UISelect`,
	dirName: `select`,
	version: `1.2.4`,
	description: `ui-select — A drop-down list for picking one option, on the browser's own select. It is a static preset of ui-menu. The class has no methods. selection single, native, feature select, placeholder empty, text empty. The face is a real select. A pick emits select:select and select:change { value, item }. An item with value '' is an ordinary option. The panel does not open. ui-menu with selection single is the preferred single-choice control, because its rows, icons, search and styling are open to the page, and ui-select is for when the browser's own select is the point, such as the phone's own picker.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-select
  .state.label=\${'Plan'}
  .state.items=\${this.state.items}
  @select:change=\${this.handlePick}></ui-select>`,
			js: `// select:change detail.data is value, item.
// select:select detail.data is value, item, index.
// The face is a real select: selection is single and native is on.
static state = {
  picked: '',
  items: [
    {
      label: 'Solo',
      value: 'solo',
    },
    {
      label: 'Team',
      value: 'team',
    },
  ],
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			description: `The options: { label, value }. An item with value '' is an ordinary option.`,
			sample: [
				{
					label: `Solo`,
					value: `solo`,
				},
				{
					label: `Team`,
					value: `team`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The option name.`,
				},
				{
					name: `value`,
					type: `string`,
					description: `The value a pick writes. An empty value is still an option.`,
				},
			],
		},
		{
			name: `value`,
			type: `any`,
			default: `''`,
			description: `The picked value. It keeps the item's type.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The caption. It names the select.`,
			sample: `Plan`,
		},
		{
			name: `selection`,
			type: `string`,
			default: `'single'`,
			description: `Fixed by the preset. One option.`,
			values: [`single`],
		},
		{
			name: `native`,
			type: `boolean`,
			default: `true`,
			description: `Fixed by the preset. The face is a real select, and the panel does not open.`,
			values: [true],
		},
		{
			name: `feature`,
			type: `string`,
			default: `'select'`,
			description: `Fixed by the preset. Events are select:select and select:change.`,
			values: [`select`],
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `''`,
			description: `The lead option, shown until a value matches. Empty in the preset.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `Empty in the preset, so a select with no caption has no accessible name of its own.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `select:select`,
			data: {
				value: `any`,
				item: `object`,
				index: `number`,
			},
		},
		{
			name: `select:change`,
			data: {
				value: `any`,
				item: `object`,
			},
		},
	],
	sections: [
		{
			title: `Preset`,
			body: `ui-menu with selection single is the preferred single-choice control, because its rows, icons, search and styling are open to the page, and ui-select is for when the browser's own select is the point, such as the phone's own picker. ui-select is ui-menu with static state only. The class adds no methods and no sheet. It inherits the menu sheets. The preset is selection single, native, feature select, placeholder empty, and text empty. The face is a select. There is no trigger button and no panel. Options are the items. An item with value '' is an ordinary option and stays after a pick. With no such item, a disabled lead holds the placeholder and hides once a row matches the value, including 0. A pick emits select:select every time and select:change { value, item } only when the value changed. The value keeps the item's type. A coarse pointer uses the OS picker. A fine pointer keeps the base-select picker. variant, size, disabled, invalid, and fullwidth are the menu's. The compact chip is the menu's compact trigger rule. The select's accessible name is the caption, or the trigger words, and nothing when both are empty. It does not include the value. text and placeholder are empty, so a select with no caption has no aria-label. A caption uses aria-labelledby menu_caption. Host focus lands on the select.`,
		},
	],
	related: [`ui-menu`],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `fd28109f9f14e3b29000e69479e9a5ff7516508f26a946d496a7eaa426840e0d`,
			'index.js': `8660fae81584be6ac28d6dc119b2cce3c5dbcb7a7990378e6d7cff132286a0a9`,
			'manifest.js': `3b3bfb649cdd6bbb23a77c370b48f366b6cec8cc2b18af8b5af94112bd74a7a5`,
		},
	},
};
export default manifest;
