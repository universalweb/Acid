/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `combobox`,
	tag: `ui-combobox`,
	className: `UICombobox`,
	dirName: `combobox`,
	version: `1.3.5`,
	description: `ui-combobox — A text field that filters a list of options as you type, and picks one. It is a static preset of ui-menu. The class has no methods. selection single, editable, feature combobox, forceSelection, showClear, fullwidth, filterUsesEmptyMessage, closeOnLeave false, open false, text empty, placeholder Search…, emptyMessage No results. filterFields are label and value. An exact label match picks that option and emits combobox:change { value, item }. An emptied input commits '' and emits { value: '', item: null } even with forceSelection. Any other draft reverts. The clear button shows after a pick and clears the value. combobox:input fires while typing. clearItems() is inherited and sets items to []. Rows are ui-menu-item.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-combobox
  .state.items=\${this.state.items}
  .state.placeholder=\${'Search'}
  @combobox:change=\${this.handlePick}></ui-combobox>`,
			js: `// combobox:change detail.data is value, item. An emptied field sends value '' and item null.
// combobox:input detail.data is value, and it fires while typing.
static state = {
  items: [
    {
      value: 'fast',
      label: 'Fast',
    },
    {
      value: 'final',
      label: 'Final',
    },
  ],
  picked: '',
};
handlePick(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Options. Each is { value, label }. Rows are ui-menu-item.`,
			sample: [
				{
					value: `fast`,
					label: `Fast`,
				},
				{
					value: `final`,
					label: `Final`,
				},
			],
			fields: [
				{
					name: `value`,
					type: `string`,
					description: `The option value. A pick writes it on the combobox.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words in the list. An exact match picks the option.`,
				},
			],
		},
		{
			name: `placeholder`,
			type: `string`,
			default: `'Search…'`,
			description: `The empty field's placeholder.`,
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The picked option's value. An emptied field commits ''.`,
			sample: `fast`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The text in the field.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No results.'`,
			description: `Painted when the filter matches nothing.`,
		},
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `Whether the list is open. The popover writes it back.`,
		},
	],
	slots: [
		{
			name: `trigger`,
			description: `Replaces the field face. Inherited from ui-menu.`,
		},
		{
			name: `default`,
			description: `Text inside the face label.`,
		},
		{
			name: `value`,
			description: `Replaces the painted value in the face.`,
		},
		{
			name: `header`,
			description: `Content above the option list.`,
		},
		{
			name: `empty`,
			description: `Replaces the empty message.`,
		},
		{
			name: `footer`,
			description: `Content below the option list.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `combobox:change`,
			data: {
				value: `string`,
				item: `object or null`,
			},
		},
		{
			name: `combobox:input`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `Preset`,
			body: `ui-combobox is ui-menu with static state only. The class adds no methods. The preset is selection single, editable, feature combobox, placeholder Search…, text empty, emptyMessage No results, forceSelection, showClear, fullwidth, filterUsesEmptyMessage, closeOnLeave false, and open false. filterFields are label and value, so a token in either field matches. The face input is the query. There is no panel search. Rows are ui-menu-item. Focus stays in the input. The cursor row is data-roving, because aria-activedescendant cannot cross the item shadow. A draft that exactly matches one option label picks that option. An emptied input, including whitespace, commits value '' and emits combobox:change { value: '', item: null } even with forceSelection. Any other draft reverts the face to the committed label and does not change value. showClear draws the clear button after a pick. Clearing writes value '' and does not open the panel. fullwidth stretches the host, the face, the control and the entry.

open mirrors the panel. Setting it true calls show(); false calls hide(). The popover writes it back on toggle. A disabled control forces open false. closeOnLeave is false, so a forced-open panel stays when the pointer is elsewhere. Outside pointerdown and Escape still close, because the panel is the menu's popover. Escape restores the committed label.

clearItems() is inherited. It sets items to []. An empty list, including a null list stored as [], closes the panel. A filter miss stays open and paints emptyMessage, because filterUsesEmptyMessage is set. A pick emits combobox:change { value, item }. Typing emits combobox:input { value }.

Bare strings are not normalised. Pass { value, label }. query and filtered are gone. The draft is entry. The keep-test reads filterValue.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4c5c8c013ed8e24981f6044652b1cd91f3eb1916176a72e39af0299436cca980`,
			'index.js': `1b6d0cd763f48367a4f0f591f07ee977f3d630cf6909a20dde48100bbd8acb35`,
			'manifest.js': `08f35e36f8dd4df4f6c9d78a744ce6c8cc8e178395fd784498ee666bce4382dd`,
		},
	},
};
export default manifest;
