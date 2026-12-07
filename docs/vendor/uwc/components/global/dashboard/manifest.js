/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `dashboard`,
	tag: `ui-dashboard`,
	className: `UIDashboard`,
	dirName: `dashboard`,
	version: `1.0.5`,
	description: `Panels the user drags between resizable columns. The panels stay the page's own children, so a move never rebuilds one.`,
	category: `layout`,
	examples: [
		{
			title: `Two columns`,
			html: `<ui-dashboard .state.columns=\${this.state.columns}>
  <ui-panel slot="sales" .state.heading=\${'Sales'} .state.movable=\${true}></ui-panel>
  <ui-panel slot="costs" .state.heading=\${'Costs'} .state.dragHandle=\${true}></ui-panel>
</ui-dashboard>`,
			js: `// dashboard:change detail.data is columns, panel, column.
// A move names the panel. A resize names the column and leaves panel empty.
static state = {
  columns: [
    {
      id: 'main',
      panels: ['sales'],
      resize: 'end',
    },
    {
      id: 'side',
      panels: ['costs'],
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
			description: `The layout, in order: { id, panels, resize?, size? }. panels is the panel ids top to bottom. A panel no column names goes to the end of the last column. A move rewrites panels in place. A resize writes size. An empty list is one column, column-1.`,
			sample: [
				{
					id: `main`,
					panels: [`sales`],
					resize: `end`,
				},
				{
					id: `side`,
					panels: [`costs`],
				},
				{
					id: `notes`,
					panels: [`notes`],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The column. Its section slot uses this name.`,
				},
				{
					name: `panels`,
					type: `array`,
					description: `Panel ids, top to bottom. A panel no column names goes to the end of the last column.`,
				},
				{
					name: `resize`,
					type: `string`,
					optional: true,
					description: `Which edge of the column drags. Empty does not resize.`,
				},
				{
					name: `size`,
					type: `number`,
					optional: true,
					description: `The column size. A resize writes it.`,
				},
			],
		},
		{
			name: `structure`,
			type: `string`,
			default: `''`,
			description: `A layout-vocabulary structure for the row. Empty takes halves, thirds or fourths for two, three or four columns, and equal shares past that. Any other word is set on the row.`,
			values: [
				``,
				`halves`,
				`thirds`,
				`fourths`,
				`rule-of-thirds`,
				`rule-of-thirds-reverse`,
				`golden`,
				`golden-reverse`,
				`golden-center`,
				`golden-cascade`,
				`golden-cascade-reverse`,
			],
		},
		{
			name: `words`,
			type: `object`,
			default: `grabbed, aimed, dropped, cancelled`,
			description: `What a keyboard move says. {0} is the panel. aimed fills column, column count, position and position count. cancelled is the board move's cancelled sentence unless this replaces it.`,
			fields: [
				{
					name: `grabbed`,
					type: `string`,
					description: `Said when a panel is grabbed. {0} is the panel.`,
				},
				{
					name: `aimed`,
					type: `string`,
					description: `Said as the panel moves. {0} is the column, {1} the column count, {2} the position, {3} the position count.`,
				},
				{
					name: `dropped`,
					type: `string`,
					description: `Said when the panel is dropped. {0} is the panel, {1} the column, {2} the position.`,
				},
				{
					name: `cancelled`,
					type: `string`,
					description: `Said when the move is cancelled.`,
				},
			],
		},
	],
	slots: [
		{
			name: `panel id`,
			description: `Each child ui-panel sets slot to its id. The dashboard's cell of that name takes it, and the cell's slot is the column the panel is in. The panel stays the page's child.`,
		},
	],
	cssVars: [
		{
			name: `--dashboard-gap`,
			default: `var(--space-4)`,
			description: `The room between the columns and between the panels of a column.`,
		},
		{
			name: `--dashboard-drop-size`,
			default: `8rem`,
			description: `How tall an empty column is while a panel is moving, so the column can still take the pointer.`,
		},
	],
	events: [
		{
			name: `dashboard:change`,
			data: {
				columns: `array`,
				panel: `string`,
				column: `string`,
			},
		},
		{
			name: `dashboard-columns:resize`,
			data: {
				id: `string`,
				size: `number`,
			},
		},
	],
	sections: [
		{
			title: `Columns`,
			body: `ui-dashboard-columns is the row ui-dashboard draws. Its columns are { id, resize, size, empty } and its structure is the row's. Each column is a ui-section with a slot of the column's id, so a cell that names that slot lands there. A section resize emits dashboard-columns:resize { id, size }. ui-dashboard hears it, writes that size onto its column, and emits dashboard:change with panel '' and that column. A page can use the columns on their own.`,
		},
		{
			title: `Moves`,
			body: `A panel with movable asks from its title bar, and one with dragHandle asks from the grip. The ask is panel:grab, after the press has travelled, so a click never lifts the panel. A keyboard grab is panel:grab { keyboard: true }. The arrow keys, Home and End emit panel:move-key. Space or Enter drops the panel and Escape puts it back. A finished move emits dashboard:change with the panel's id and the column it landed in. The panels are never rebuilt.`,
		},
	],
	related: [
		`ui-panel`,
		`ui-section`,
		`ui-collection`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2d239d63c6ab631c7c59d833624e28ca928035ea02fa68ca1759308435d106e7`,
			'index.css': `1261ae0527e1b83947adc9f65de21e497e3131b90b95ccb9fb7d0d970d8a7509`,
			'index.js': `7bbdd051ba24c031bcb7e5266e11982bb0916027b416e5f492db51a83c27f27c`,
			'manifest.js': `02ea875f653467a3b068ab30bfb04dcdc2c3c4deb7dfbacde2ca7204cb96ed78`,
		},
	},
};
export default manifest;
