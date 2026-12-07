/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `table-cell`,
	tag: `ui-table-cell`,
	className: `UITableCell`,
	dirName: `table-cell`,
	version: `1.1.3`,
	description: `One cell of a table row. The row holds it. It paints text, or an icon and the text.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-table
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.rows}></ui-table>`,
			js: `// The table holds each row. The row holds each cell and stamps text from the column key.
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
  ],
};`,
		},
		{
			title: `An icon`,
			html: `<ui-table
  .state.columns=\${this.state.columns}
  .state.items=\${this.state.rows}></ui-table>`,
			js: `// iconKey names the row field for the icon. iconToneKey names the icon tone.
static state = {
  columns: [
    {
      key: 'label',
      label: 'Part',
      iconKey: 'mark',
      iconToneKey: 'markTone',
    },
  ],
  rows: [
    {
      id: 'system',
      label: 'System prompt',
      mark: 'check',
      markTone: 'success',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `key`,
			type: `string`,
			default: `''`,
			description: `The column key. The row uses it to tell cells apart. The cell does not paint it.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The words in the cell. The table stamps this from the column key.`,
			sample: `Ada`,
		},
		{
			name: `align`,
			type: `string`,
			default: `'start'`,
			description: `start, center, or end. Any other word lines up at the start. The table stamps this from the column.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `value`,
			type: `any`,
			default: `null`,
			description: `The raw column value. The table writes it for a function hook. The cell does not read it.`,
		},
		{
			name: `item`,
			type: `Record<string, unknown>`,
			default: `null`,
			description: `The source row, handed over unchanged by the table for a function hook. The cell does not read it.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `Tone on the cell, from the tone map: accent, success, warning, danger, info or neutral. Any other word, including none, leaves the cell without a named tone. The table does not stamp it.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `An icon name painted before the text. The table fills it from the column's iconKey. Empty paints text only.`,
		},
		{
			name: `iconTone`,
			type: `string`,
			default: `''`,
			description: `The icon's tone: default, muted, subtle, success, warning, danger, info or accent. Any other word leaves the icon without a named tone. Empty leaves the icon's own default. The table fills it from the column's iconToneKey.`,
			values: [
				`default`,
				`muted`,
				`subtle`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
		{
			name: `renderCell`,
			type: `class`,
			default: `null`,
			description: `A component class. The cell lists inner with it. A function hook is the table's own and never reaches this key.`,
		},
		{
			name: `inner`,
			type: `array`,
			default: `[]`,
			description: `Rows for renderCell. The table stamps one bag when renderCell is a class. A page does not bind it.`,
			fields: [
				{
					name: `key`,
					type: `string`,
					description: `The column key.`,
				},
				{
					name: `text`,
					type: `string`,
					description: `The cell words.`,
				},
				{
					name: `align`,
					type: `string`,
					description: `start, center or end.`,
					values: [
						`start`,
						`center`,
						`end`,
					],
				},
				{
					name: `value`,
					type: `any`,
					description: `The row field before it was turned into text.`,
				},
				{
					name: `item`,
					type: `object`,
					description: `The source row.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `Light-DOM host (useShadow=false) so the <td> is a light child of this element, which itself sits in ui-table-row's shadow. display:contents is set by table-row.css (.table-row > ui-table-cell) — a document-scoped light-DOM sheet cannot pierce the row shadow to reach this host. Function / default path: flatten already stamped \`text\` (auto-escaped). Class path: list('inner', Class) inside the <td> — collection renderRow duality. No nested html\`\` in a light row.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b697dd1c06b32fd55ccd4a2cdfa7add73a0b50bc152151a1e9dd10d6ae879bf9`,
			'index.css': `413949c6dc27396926de40e91fda5a4086206f87b231a25ad4dc01bf4b73c9cc`,
			'index.js': `431ed6759a87c906cca588f01ca0140f33a1b3abedb0cccfc10d49ba2af9d109`,
			'manifest.js': `8f93f4a191fb62d9656e67fa20a361a85aebdb4aa6e53b09b27a728c1fdfea11`,
		},
	},
};
export default manifest;
