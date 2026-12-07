/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `statistic-table`,
	tag: `ui-statistic-table`,
	className: `UIStatisticTable`,
	dirName: `statistic-table`,
	version: `1.2.6`,
	description: `ui-statistic-table — A table of statistics whose columns line up across every row. Each row is a ui-statistic-table-row on the table's grid, and a screen reader reads the whole as a table of rows and cells. Rows accept an array of cells, an object with a cells array, or an object keyed by column id.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-statistic-table .state=\${{
    heading: 'Operation stats',
    columns: [
      { id: 'category', label: 'category', width: '2fr' },
      { id: 'count', label: 'count' },
    ],
    items: [
      { key: 'connect', cells: ['connect', 500] },
      { key: 'render', cells: ['render', 320] },
    ],
    density: 'compact',
    icon: 'activity',
  }}></ui-statistic-table>`,
			js: `  import { UIStatisticTable } from './index.js';
  const host = new UIStatisticTable({ heading: 'Operation stats', columns, items });
  document.body.append(host);`,
		},
		{
			title: `Sort`,
			html: `<ui-statistic-table
  .state.heading=\${'VALIDATORS'}
  .state.hint=\${'press a column to sort'}
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.rows}
  .state.sortable=\${true}
  .state.sortKey=\${'stake'}
  .state.sortDirection=\${'desc'}></ui-statistic-table>`,
			js: `static state = {
  columns: [
    {
      id: 'validator',
      label: 'VALIDATOR',
      width: '1.4fr',
    },
    {
      id: 'stake',
      label: 'STAKE',
      width: '1fr',
    },
    {
      id: 'uptime',
      label: 'UPTIME',
      width: '0.9fr',
    },
    {
      id: 'blocks',
      label: 'BLOCKS',
      width: '0.9fr',
    },
  ],
  rows: [
    {
      key: 'atlas',
      validator: 'atlas-01',
      stake: {
        text: '1.24M',
        value: 1240000,
      },
      uptime: {
        text: '99.98%',
        value: 99.98,
      },
      blocks: {
        text: '18,420',
        value: 18420,
      },
    },
    {
      key: 'boreal',
      validator: 'boreal',
      stake: {
        text: '864K',
        value: 864000,
      },
      uptime: {
        text: '99.91%',
        value: 99.91,
      },
      blocks: {
        text: '12,904',
        value: 12904,
      },
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `columns`,
			type: `array`,
			default: `[]`,
			description: `Column descriptors: id, label, width, sortable (a column's own boolean wins), sortAs (auto, text, number or date). A column's key is its id, else its index.`,
			sample: [
				{
					id: `name`,
					label: `Name`,
				},
				{
					id: `count`,
					label: `Count`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The column key. Empty keeps the column place. A row cell is the row value at this id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The header. Empty keeps the id.`,
				},
				{
					name: `width`,
					type: `string`,
					optional: true,
					description: `The column track, such as 1fr. Empty keeps 1fr.`,
				},
				{
					name: `align`,
					type: `string`,
					optional: true,
					description: `start, center or end. Empty keeps start.`,
					values: [
						`start`,
						`center`,
						`end`,
					],
				},
				{
					name: `sortable`,
					type: `boolean`,
					optional: true,
					description: `Whether a press on the header sorts by this column. Empty keeps the table sortable.`,
				},
				{
					name: `sortAs`,
					type: `string`,
					optional: true,
					description: `auto, text, number or date. How the column values are compared.`,
					values: [
						`auto`,
						`text`,
						`number`,
						`date`,
					],
				},
			],
		},
		{
			name: `sortable`,
			type: `boolean`,
			default: `false`,
			description: `Every column title sorts the rows. A column's own sortable wins.`,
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
			description: `The rows come in sorted. A press marks the column and reports statistic-table:sort, and the table keeps the order items gives.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The title. It names the table. Empty leaves the title out.`,
			sample: `Operation stats`,
		},
		{
			name: `hint`,
			type: `string`,
			default: `''`,
			description: `A line under the title. Empty leaves it out.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name at the end of the title. Empty draws none.`,
		},
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `The rows. An entry is a list of cells, { key, cells }, or an object keyed by column id. Empty shows emptyMessage.`,
			sample: [
				{
					key: `connect`,
					cells: [`connect`, `500`],
				},
				{
					key: `render`,
					cells: [`render`, `320`],
				},
				{
					key: `paint`,
					cells: [`paint`, `180`],
				},
			],
		},
		{
			name: `emptyMessage`,
			type: `string`,
			default: `'no rows'`,
			description: `The words when there are no rows.`,
		},
		{
			name: `density`,
			type: `string`,
			default: `'normal'`,
			description: `compact tightens the rows. Empty and any other word are normal.`,
			values: [`normal`, `compact`],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `statistic-table:sort`,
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
			description: `Sorts the rows by one column, or with serverSort marks the column. Returns the direction it set and emits nothing.`,
		},
	],
	sections: [
		{
			title: `Options`,
			body: `density is normal or compact. A row or cell tone paints the bid or ask colour. icon is a Lucide name shown at the top end of the title area ('' for none). emptyMessage shows when there are no rows.`,
		},
		{
			title: `Sort`,
			body: `statistic-table:sort { value, direction } fires before anything changes and is cancelable. preventDefault leaves the header and the rows as they were.`,
		},
	],
	author: `Thomas Marchi`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1e35b909bb535273ad48e1d5d630747bd6e8e1f7130778dc49c112871c1c76ab`,
			'index.css': `d78da7798447900a54638fe52efe9a6bb8cbb467749e6da1a6f285f93cb9587b`,
			'index.js': `415fadeb3bc975c898ed6c5e27e6154eb6c13513135760cb7b336b686993dc03`,
			'manifest.js': `584c17d6800f2e7347c0ee84a97921f75e53013dd177cc7ad4873b55de4ec1a5`,
		},
	},
};
export default manifest;
