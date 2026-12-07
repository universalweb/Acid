/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `table-row`,
	tag: `ui-table-row`,
	className: `UITableRow`,
	dirName: `table-row`,
	version: `1.1.3`,
	description: `One body row of a table. The table holds it and fills index and cells. press() emits table-row:click, the same press a click makes. ui-table writes pressable and focused. A body row is exposed as a row of cells to assistive tech.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-table
  .state.heading=\${'Context'}
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.rows}></ui-table>`,
			js: `// The table holds each row and fills index and cells. Each cell is a table cell.
static state = {
  columns: [
    {
      key: 'label',
      label: 'Part',
    },
    {
      key: 'tokens',
      label: 'Tokens',
      align: 'end',
    },
  ],
  rows: [
    {
      id: 'system',
      label: 'System prompt',
      tokens: '3.1K',
    },
    {
      id: 'notes',
      label: 'Notes',
      tokens: '12K',
    },
  ],
};`,
		},
		{
			title: `A press`,
			html: `<ui-table
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.rows}
  @table:row-click=\${this.handleRow}></ui-table>`,
			js: `// table:row-click detail.data is item, index.
// The row emits table-row:click with the same fields. The table forwards it.
static state = {
  picked: '',
  columns: [
    {
      key: 'label',
      label: 'Part',
    },
  ],
  rows: [
    {
      id: 'system',
      label: 'System prompt',
    },
    {
      id: 'notes',
      label: 'Notes',
    },
  ],
};
handleRow(domEvent) {
  this.state.picked = domEvent.detail.data.item.id;
}`,
		},
	],
	attributes: [
		{
			name: `index`,
			type: `number`,
			default: `0`,
			description: `The row's place in the table's items. The table writes it. The click carries it.`,
		},
		{
			name: `cells`,
			type: `array`,
			default: `[]`,
			description: `Cell bags. Each is { key, text, align, icon?, iconTone? }. The table builds them from columns. The row draws one table cell per bag.`,
			sample: [
				{
					key: `name`,
					text: `Ada`,
				},
				{
					key: `role`,
					text: `Lead`,
				},
				{
					key: `score`,
					text: `12`,
					align: `end`,
				},
			],
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `The column key. The row keys the cell by it.`,
				},
				{
					name: `text`,
					type: `string`,
					description: `The words in the cell.`,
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
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name painted before the text.`,
				},
				{
					name: `iconTone`,
					type: `string`,
					optional: true,
					description: `The icon's ui-icon tone.`,
				},
			],
		},
		{
			name: `pressable`,
			type: `boolean`,
			default: `false`,
			description: `Written by ui-table, not by an author. Gives the row the pointer cursor and a tabindex: 0 while the row holds the table's tab stop, -1 on the rest.`,
		},
		{
			name: `focused`,
			type: `boolean`,
			default: `false`,
			description: `Written by ui-table, not by an author. The row holds the table's one tab stop.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--table-cell-pad-block`,
			default: `0.65rem`,
			description: `Block padding of a cell. The table's density sets this on the frame, and the row reads it.`,
		},
		{
			name: `--table-cell-pad-inline`,
			default: `0.85rem`,
			description: `Inline padding of a cell. The table's density sets this on the frame, and the row reads it.`,
		},
	],
	events: [
		{
			name: `table-row:click`,
			data: {
				index: `number`,
				item: `object`,
			},
		},
	],
	methods: [
		{
			name: `press`,
			description: `Emits table-row:click { index, item }, the same press a click makes. ui-table calls it on Enter and Space.`,
		},
	],
	sections: [
		{
			title: `Press`,
			body: `table-row:click { index, item } is the row's press. index is the row's place in the table's items. A press or a key on a control inside a cell stays that control's: a link with an href, a button, a field, a summary, a label, an interactive role, or a tabindex of 0 or more. A drag that selected text is not a press.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `00b0395e39436af4c9e9051cf391d36555bc8afa9cf710d4b4159c9819ca6ee1`,
			'index.css': `889ec057f7cb6bbd9e69f0c71a305da303d730d31b3cdb53d89a804d39868582`,
			'index.js': `04c589b384f6ad0a31757c894a930bc4ba7d252e6549e33e7a21c385f437b3a5`,
			'manifest.js': `ebbd6fcc8f6216c089d68dc6662a085b064a74c863e65d12588c0781ef5b6e96`,
		},
	},
};
export default manifest;
