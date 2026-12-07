/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `tree-table`,
	tag: `ui-tree-table`,
	className: `UITreeTable`,
	dirName: `tree-table`,
	version: `1.3.7`,
	description: `A table of nested rows. The name column indents with the branch, and the other columns sit beside it. A press anywhere on a branch row opens or closes it. The arrow keys move between the rows and open or close a branch.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-tree-table
  .state.items=\${this.state.nodes}
  .state.columns=\${this.state.columns}
  .state.expandDepth=\${1}
  .state.value=\${this.state.picked}
  @tree-table:select=\${this.handleSelect}></ui-tree-table>`,
			js: `// tree-table:select detail.data is value, id, item.
// The table writes value. The handler writes the parent's key. The table holds each row.
static state = {
  picked: '',
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'size',
      label: 'Size',
      align: 'end',
    },
    {
      key: 'kind',
      label: 'Kind',
    },
  ],
  nodes: [
    {
      id: 'src',
      label: 'src',
      icon: 'folder',
      size: '12kb',
      kind: 'Folder',
      children: [
        {
          id: 'app',
          label: 'app.js',
          icon: 'file',
          size: '12kb',
          kind: 'js',
        },
      ],
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Select`,
			html: `<button type="button" @click=\${this.handlePick}>Select app.js</button>
<ui-tree-table
  .state.items=\${this.state.nodes}
  .state.columns=\${this.state.columns}
  .state.value=\${this.state.picked}
  @tree-table:select=\${this.handleSelect}></ui-tree-table>`,
			js: `// tree-table:select detail.data is value, id, item.
static state = {
  picked: '',
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'size',
      label: 'Size',
      align: 'end',
    },
  ],
  nodes: [
    {
      id: 'src',
      label: 'src',
      children: [
        {
          id: 'app',
          label: 'app.js',
          size: '12kb',
        },
      ],
    },
  ],
};
handlePick() {
  this.state.picked = 'app';
}
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.value;
}`,
		},
		{
			title: `Columns`,
			html: `<ui-tree-table
  .state.items=\${this.state.files}
  .state.columns=\${this.state.columns}
  .state.sortable=\${true}></ui-tree-table>`,
			js: `static state = {
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'modified',
      label: 'Modified',
      sortAs: 'date',
    },
    {
      key: 'bytes',
      label: 'Size',
      align: 'end',
    },
    {
      key: 'kind',
      label: 'Kind',
    },
  ],
  files: [
    {
      id: 'src',
      label: 'src',
      icon: 'folder',
      bytes: 29594,
      modified: '2026-11-10T09:24',
      kind: 'Folder',
      children: [
        {
          id: 'app',
          label: 'app.js',
          icon: 'brand-javascript',
          bytes: 12595,
          modified: '2026-11-10T09:24',
          kind: 'JavaScript',
        },
      ],
    },
  ],
};`,
		},
		{
			title: `Sort`,
			html: `<ui-tree-table
  .state.items=\${this.state.files}
  .state.columns=\${this.state.columns}
  .state.sortable=\${true}
  .state.sortKey=\${'bytes'}
  .state.sortDirection=\${'desc'}
  @tree-table:sort=\${this.handleSort}></ui-tree-table>`,
			js: `// tree-table:sort detail.data is value, direction.
static state = {
  sortedBy: 'bytes desc',
  columns: [
    {
      key: 'label',
      label: 'Name',
    },
    {
      key: 'bytes',
      label: 'Size',
      align: 'end',
    },
    {
      key: 'kind',
      label: 'Kind',
      sortable: false,
    },
  ],
};
handleSort(domEvent) {
  const data = domEvent.detail.data;
  this.state.sortedBy = \`\${data.value} \${data.direction}\`;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Nodes. Each is { id, label, icon?, value?, children?, disabled? } plus one field per extra column. value falls back to id. A new array keeps the open branches. Nodes the table never held open to expandDepth. The table keeps which branches are open and does not write that onto the item.`,
			sample: [
				{
					id: `root`,
					label: `Root`,
					bytes: 12,
					kind: `folder`,
					children: [
						{
							id: `leaf`,
							label: `Leaf`,
							bytes: 4,
							kind: `file`,
							children: [
								{
									id: `note`,
									label: `Note`,
									bytes: 1,
									kind: `file`,
								},
							],
						},
						{
							id: `branch`,
							label: `Branch`,
							bytes: 8,
							kind: `folder`,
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
					description: `The name cell. value falls back to id.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row icon. It is not its own column.`,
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
					description: `The child nodes.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `True blocks the row.`,
				},
			],
		},
		{
			name: `columns`,
			type: `array`,
			default: `[]`,
			description: `Columns. Each is { key, label, align, width, sortable, sortAs (auto, text, number or date), renderCell }. key label is the name column. key icon is the row icon and is not its own column. A column's own sortable wins. renderCell returns the cell's text, or a component class is mounted in the cell.`,
			sample: [
				{
					key: `label`,
					label: `Name`,
				},
				{
					key: `bytes`,
					label: `Size`,
					align: `end`,
					sortAs: `number`,
				},
				{
					key: `kind`,
					label: `Kind`,
				},
			],
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `The node field. key label is the name column. key icon is the row icon and is not its own column.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The header words. Empty on the name column keeps Name.`,
				},
				{
					name: `align`,
					type: `string`,
					optional: true,
					description: `start, center or end. Empty keeps start. Any other word is set as given.`,
				},
				{
					name: `width`,
					type: `string`,
					optional: true,
					description: `The column's track. Empty keeps the name track or the cell track.`,
				},
				{
					name: `sortable`,
					type: `boolean`,
					optional: true,
					description: `A column's own sortable wins over the table's.`,
				},
				{
					name: `sortAs`,
					type: `string`,
					optional: true,
					description: `auto, text, number or date. The rows sort by the field, never by the words. Any other word is auto.`,
					values: [
						`auto`,
						`text`,
						`number`,
						`date`,
					],
				},
				{
					name: `renderCell`,
					type: `function`,
					optional: true,
					description: `Returns the cell's text. A component class is mounted in the cell.`,
				},
			],
		},
		{
			name: `sortable`,
			type: `boolean`,
			default: `false`,
			description: `Every column title sorts the rows. A column's own sortable wins. A header press sorts siblings within each branch, and open branches stay open.`,
		},
		{
			name: `sortKey`,
			type: `string`,
			default: `''`,
			description: `The column the rows are sorted by. Empty keeps the order the rows came in.`,
		},
		{
			name: `sortDirection`,
			type: `string`,
			default: `'asc'`,
			description: `asc or desc. Any other word is asc.`,
			values: [`asc`, `desc`],
		},
		{
			name: `serverSort`,
			type: `boolean`,
			default: `false`,
			description: `The rows come in sorted. A press marks the column and reports tree-table:sort, and the table keeps the order items gives.`,
		},
		{
			name: `rows`,
			type: `array`,
			default: `[]`,
			description: `Written from the open branches, with cells attached. A page does not bind it.`,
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
					description: `The name.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The row icon.`,
				},
				{
					name: `depth`,
					type: `number`,
					description: `How deep the node sits.`,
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
				{
					name: `cells`,
					type: `array`,
					optional: true,
					description: `The cells the table attached. Each is id, key, text and align.`,
				},
			],
		},
		{
			name: `value`,
			type: `string`,
			default: `''`,
			description: `The selected value. A press writes it and emits tree-table:select.`,
		},
		{
			name: `branchPress`,
			type: `string`,
			default: `'both'`,
			description: `What a press anywhere on a branch row does, on any cell. both opens or closes the row and selects it. toggle opens or closes it only. select selects it only, and the caret opens it. A press on a leaf selects it. Any other word is both.`,
			values: [
				`both`,
				`toggle`,
				`select`,
			],
		},
		{
			name: `expandDepth`,
			type: `number`,
			default: `1`,
			description: `How many levels start open. A change opens the tree again to that depth.`,
		},
		{
			name: `activeIndex`,
			type: `string`,
			default: `''`,
			description: `The table writes it. An empty id becomes the first enabled row, and a focus move writes the row id.`,
			derived: true,
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'No rows.'`,
			description: `Shown when no row is visible.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--tree-table-cols`,
			default: `minmax(12rem, 1.6fr) minmax(5rem, 1fr)`,
			description: `Written from the columns as the grid tracks. A page does not set it.`,
		},
	],
	events: [
		{
			name: `tree-table:select`,
			data: {
				value: `string`,
				id: `string`,
				item: `object`,
			},
		},
		{
			name: `tree-table:toggle`,
			data: {
				id: `string`,
				expanded: `boolean`,
			},
		},
		{
			name: `tree-table:sort`,
			data: {
				value: `string`,
				direction: `string`,
			},
		},
	],
	methods: [
		{
			name: `sortBy`,
			params: [
				{
					name: `key`,
					type: `string`,
					description: `The column key. An empty key keeps the order the rows came in.`,
				},
				{
					name: `direction`,
					type: `string`,
					optional: true,
					description: `asc or desc. With none, the sorted column turns and any other sorts ascending.`,
				},
			],
			returns: `string`,
			description: `Sorts the siblings within each branch by one column, or with serverSort marks the column. Returns the direction it set and emits nothing.`,
		},
		{
			name: `activateRow`,
			params: [
				{
					name: `id`,
					type: `string`,
					description: `The row's id.`,
				},
			],
			description: `Selects the row and emits tree-table:select. A press, Enter and Space land here. A disabled row is never selected.`,
		},
	],
	sections: [
		{
			title: `Hover`,
			body: `One glide pill marks the row under the pointer, else the row the keys reached, and fills the row band end to end, as ui-table's does (HoverPill, core/table/row-pill.css). The rows paint no hover or focus wash of their own. The keys' row adds a cyan bar along the pill's start edge, on a selected row too. A press deepens the pill, and when a branch opens or closes or the rows sort, the pill follows its row to its new place.`,
		},
		{
			title: `Pressing a row`,
			body: `A press anywhere on a row is the row's press: its caret's cell, its words, another column or the space between them. A branch opens or closes and the row is selected, as branchPress says. The caret opens or closes its row without selecting it. A disabled row takes no press.`,
		},
		{
			title: `Sort`,
			body: `A header press sorts siblings within each branch, and open branches stay open. tree-table:sort { value, direction } fires before anything changes and is cancelable. preventDefault leaves the header and the rows as they were. serverSort keeps the order items gives.`,
		},
		{
			title: `Keys`,
			body: `The keys come from TreeKeys (uwc/tree/keys.js), which extends RowKeys (uwc/core/dom/rowKeys.js) and adds Right and Left. Up and Down step through the enabled rows and stop at the ends. Home and End go to the first and last enabled row. Right opens a closed branch, and on an open branch moves to its first child. Left closes an open branch, and otherwise moves to the parent. Enter and Space call activateRow, which selects the row and emits tree-table:select. A disabled row is never activated. A key typed into a control inside the tree, such as the filter box, stays that control's. Only the row in activeIndex is focused, so it is the one tab stop. The box around the rows is tabindex -1, and a focus that lands on that box moves to the active row.`,
		},
	],
	author: `Thomas Marchi`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7ba8bd743e754cf09e2f8c94a8c2b0b46943fff5b818610cd8a739132946f156`,
			'index.css': `55b7c6e4c37979420a16185afaa73f9dee92193cb8322ad87187c6835630a402`,
			'index.js': `9660846660d3f6db8d38f8d3c3ce92c2fbee5559806b86dc8ac2e48a9c5f1882`,
			'manifest.js': `4f6d72fb4ea0b82c486075c90be041dbf70a7c1e26feb0af6926fcfe0ca1f101`,
		},
	},
};
export default manifest;
