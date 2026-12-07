/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `filter-grid`,
	tag: `ui-filter-grid`,
	className: `UIFilterGrid`,
	dirName: `filter-grid`,
	version: `1.1.1`,
	description: `ui-filter-grid — ui-filter-bar laid out as a grid. Every filter is a cell of equal width, filled by its control, so a line of filters ends on one edge. A wide filter takes its own line. The descriptors, the value and the events are the bar's. It joins forms like ui-filter-bar.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-filter-grid
  .state.minimumColumnWidth=\${this.state.minimumColumnWidth}
  .state.columns=\${this.state.columns}
  .state.filters=\${this.state.filters}
  @filter-bar:change=\${this.handleFilters}></ui-filter-grid>`,
			js: `// filter-bar:change detail.data is value, the criteria keyed by each filter.
static state = {
  minimumColumnWidth: '12rem',
  columns: 0,
  filters: [
    {
      key: 'q',
      type: 'search',
      label: 'Search',
      wide: true,
    },
    {
      key: 'status',
      type: 'select',
      label: 'Status',
    },
  ],
};
handleFilters(domEvent) {
  this.state.value = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `minimumColumnWidth`,
			type: `string`,
			default: `'12rem'`,
			description: `The narrowest a column may be. Empty is 12rem. Any other length works. Filters that do not fit go to the next line at the same width.`,
			values: [
				`8rem`,
				`12rem`,
				`16rem`,
			],
		},
		{
			name: `columns`,
			type: `number`,
			default: `0`,
			description: `0 fits as many columns as the width holds. A number caps them, and never above the cell count.`,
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
			title: `Grid`,
			body: `The row is a grid. Each cell is filled by its control. minimumColumnWidth is written as --filter-bar-column, and the cell count, capped by columns, as --filter-bar-cells, so a line that holds every cell ends flush. A descriptor with wide true spans the line. columns 0 means as many as fit.`,
		},
	],
	related: [`ui-filter-bar`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `fb13bbd6373ac1b71cfbea866f12f307d53c5fa9cd5193b8c07d5eedb12f1e07`,
			'index.css': `d66c29585c9ae9af54f8959b403ac8062a425bc639a3c7af2781a8b170d5a8d5`,
			'index.js': `48405411b22fa53b2b9c9f61a3fdaea3a8ac45cfb9709838756f04de75ac89bf`,
			'manifest.js': `c369b939664dffe68e48a3332078a3358b9aaa995b964f8716c82db6417a0770`,
		},
	},
};
export default manifest;
