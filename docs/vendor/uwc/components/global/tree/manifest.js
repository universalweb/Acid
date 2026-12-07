/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tree`,
	tag: `ui-tree`,
	className: `UITree`,
	dirName: `tree`,
	version: `1.3.1`,
	description: `A list of nested items. A row selects one value, or several, and a press anywhere on a branch row opens or closes it. Only open branches are drawn. The arrow keys move between the rows and open or close a branch. A named tree submits value under single, and one entry per values item under multiple.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-tree
  .state.items=\${this.state.nodes}
  .state.expandDepth=\${1}
  .state.value=\${this.state.picked}
  @tree:change=\${this.handleChange}></ui-tree>`,
			js: `// tree:change detail.data is value, values.
// tree:select detail.data is value, id, item, selected.
// The tree writes value. The handler writes the parent's key. The tree holds each node.
static state = {
  picked: '',
  nodes: [
    {
      id: 'ada',
      label: 'Ada',
      icon: 'file',
    },
    {
      id: 'team',
      label: 'Team',
      icon: 'folder',
      children: [
        {
          id: 'bea',
          label: 'Bea',
          icon: 'file',
        },
      ],
    },
  ],
};
handleChange(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Select`,
			html: `<button type="button" @click=\${this.handleSelect}>Select Ada</button>
<ui-tree
  .state.items=\${this.state.nodes}
  .state.value=\${this.state.picked}
  @tree:change=\${this.handleChange}></ui-tree>`,
			js: `// tree:change detail.data is value, values.
static state = {
  picked: '',
  nodes: [
    {
      id: 'ada',
      label: 'Ada',
    },
    {
      id: 'bea',
      label: 'Bea',
    },
  ],
};
handleSelect() {
  this.state.picked = 'ada';
}
handleChange(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Nodes. Each is { id, label, icon?, value?, children?, disabled? }. value falls back to id. The tree keeps which branches are open and does not write that onto the item.`,
			sample: [
				{
					id: `root`,
					label: `Root`,
					children: [
						{
							id: `leaf`,
							label: `Leaf`,
							children: [
								{
									id: `twig`,
									label: `Twig`,
								},
							],
						},
						{
							id: `branch`,
							label: `Branch`,
						},
					],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The node id. Empty keeps value.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The words. Empty keeps value, then id.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The selection value. Empty keeps id.`,
				},
				{
					name: `children`,
					type: `array`,
					optional: true,
					description: `The child nodes. None makes a leaf.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `True blocks the node.`,
				},
			],
		},
		{
			name: `rows`,
			type: `array`,
			default: `[]`,
			description: `Written from the open branches by flattenTree. options.order { key, direction, kind } sorts each level among its siblings. A page does not bind it.`,
			derived: true,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The node id.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The selection value.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The words.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The icon.`,
				},
				{
					name: `depth`,
					type: `number`,
					description: `How deep the node sits. The root is 0.`,
				},
				{
					name: `expandable`,
					type: `boolean`,
					description: `True when the node has children.`,
				},
				{
					name: `expanded`,
					type: `boolean`,
					description: `True when those children are on show.`,
				},
				{
					name: `selected`,
					type: `boolean`,
					description: `True when the node is selected.`,
				},
				{
					name: `focused`,
					type: `boolean`,
					description: `True on the row that holds the focus.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					description: `True blocks the row.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The selected value when multiple is off. A click writes it and emits tree:change.`,
		},
		{
			name: `values`,
			type: `Array<string>`,
			default: `[]`,
			description: `The selected values when multiple is on. A click writes the next list and emits tree:change.`,
		},
		{
			name: `multiple`,
			type: `boolean`,
			default: `false`,
			description: `Off selects one value. On toggles values.`,
		},
		{
			name: `branchPress`,
			type: `string`,
			default: `'both'`,
			description: `What a press anywhere on a branch row does. both opens or closes the row and selects it. toggle opens or closes it only. select selects it only, and the ui-disclosure-arrow caret and the arrow keys open it. A press on a leaf selects it, and under a filter, which shows every branch with a match open, a press selects a branch too. Any other word is both.`,
			values: [
				`both`,
				`toggle`,
				`select`,
			],
		},
		{
			name: `filter`,
			type: `string`,
			default: `''`,
			description: `Seeds the search. The box writes this and emits nothing, so a parent key bound here does not hear typing.`,
		},
		{
			name: `expandDepth`,
			type: `number`,
			default: `1`,
			description: `How many levels start open. Changing it rebuilds which branches are open.`,
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `The tree writes it. An empty id becomes the first enabled row, and a focus move writes the row id.`,
			derived: true,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks the control. It ignores select, toggle, and keys. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No items.'`,
			description: `Shown when no row is visible.`,
		},
		{
			name: `showFilter`,
			type: `boolean`,
			default: `false`,
			description: `Shows the search box.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named tree submits the pick, and nothing while it is empty.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects a tree with nothing picked. An empty value, or an empty values list, counts as empty.`,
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
			name: `--tree-root-padding`,
			default: `0.2rem`,
			description: `Padding inside the tree frame.`,
		},
		{
			name: `--tree-root-border`,
			default: `1px solid color-mix(in oklch, var(--text-muted) 18%, transparent)`,
			description: `Border of the tree frame.`,
		},
		{
			name: `--tree-root-background`,
			default: `var(--background-panel, transparent)`,
			description: `Fill of the tree frame.`,
		},
	],
	events: [
		{
			name: `tree:select`,
			data: {
				value: `string`,
				id: `string`,
				item: `object`,
				selected: `boolean`,
			},
		},
		{
			name: `tree:change`,
			data: {
				value: `any`,
				values: `array`,
			},
		},
		{
			name: `tree:toggle`,
			data: {
				id: `string`,
				expanded: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Row contract`,
			body: `ui-tree-node and ui-tree-table-row extend TreeRow, exported from this module. It owns a row's indent, caret, leaf and icon readings and its select and toggle events, named by eventPrefix(): tree-node:select, tree-table-row:toggle. The caret is a ui-disclosure-arrow. TreeRow owns focused, tabIndex() and focusFace() (the #face box). Only the focused row is tabindex 0.`,
		},
		{
			title: `Pressing a row`,
			body: `A press anywhere on a row is the row's press: its icon, its words or the space after them. The pressed row takes the focus; a branch opens or closes and the row is selected, as branchPress says. The ui-disclosure-arrow caret opens or closes its row without selecting it. In multiple mode a press on a branch under both opens it and adds it to values, so a page that wants a folder opened without adding it uses the caret or toggle.`,
		},
		{
			title: `Keys`,
			body: `The keys come from TreeKeys (uwc/tree/keys.js), which extends RowKeys (uwc/core/dom/rowKeys.js) and adds Right and Left. Up and Down step through the enabled rows and stop at the ends. Home and End go to the first and last enabled row. Right opens a closed branch, and on an open branch moves to its first child. Left closes an open branch, and otherwise moves to the parent. Enter and Space call activateRow. A key typed into a control inside the tree, such as the filter box, stays that control's. Only the row in activeIndex is focused, so it is the one tab stop. The box around the rows is tabindex -1, and a focus that lands on that box moves to the active row.`,
		},
	],
	author: `Thomas Marchi`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1699b19a202ebc0477660a3a203bf73fb519d6a172d2aa69d24fa774f447e37f`,
			'index.css': `cd252f6373579d835da87b050eeff6e7581ee91dfa3c978790aa61aedcb33c7e`,
			'index.js': `9452a5420e53beb28ae185b2d0f912596ef96869c87cae7a109a8e3be24a2e5d`,
			'manifest.js': `0d3bce9f674d424c7625813c958cf33d9c84f73b332bc46b940d4d78701d1c6d`,
		},
	},
};
export default manifest;
