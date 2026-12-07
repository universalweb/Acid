/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `masonry`,
	tag: `ui-masonry`,
	className: `UIMasonry`,
	dirName: `masonry`,
	version: `1.1.2`,
	description: `ui-masonry — Items of uneven height packed into columns, like a pinboard. It packs its slotted children. engine columns (the default) is native CSS multicolumn: items run down a column, then the next, and a child with data-span all breaks across. engine packed is the reading-order packer ui-collection uses: each child goes to the shortest column. A long list still belongs on ui-collection, which mounts only the cards near the view.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-masonry .state.columns=\${this.state.columns} .state.gap=\${'md'}>
  <p>One</p>
  <p>Two</p>
  <p>Three</p>
</ui-masonry>`,
			js: `static state = {
  columns: 3,
};`,
		},
		{
			title: `A minimum column width`,
			html: `<ui-masonry .state.minimumColumnWidth=\${'10rem'} .state.gap=\${'md'}>
  <p>One</p>
  <p>Two</p>
</ui-masonry>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `columns`,
			type: `number`,
			default: `3`,
			description: `Column count when minimumColumnWidth is empty.`,
		},
		{
			name: `minimumColumnWidth`,
			type: `string`,
			default: `''`,
			description: `A CSS length. Columns no narrower than this; wins over columns (--masonry-column-width).`,
		},
		{
			name: `gap`,
			type: `string`,
			default: `1rem`,
			description: `A gap token (none, 2xs, xs, sm, md, base, lg, xl) or any CSS length. Empty is 1rem. Lands on the host as --masonry-gap.`,
		},
		{
			name: `engine`,
			type: `string`,
			default: `columns`,
			description: `columns is native CSS multicolumn. packed places each child on the shortest column, the same packer ui-collection uses. Any other word is columns.`,
			values: [`columns`, `packed`],
		},
	],
	slots: [
		{
			name: `default`,
			description: `The children packed down the columns. A child with data-span="all" spans every column.`,
			sample: `<ui-text .state.text=\${'Short'}></ui-text><ui-text .state.text=\${'A taller note that runs longer'}></ui-text><ui-text .state.text=\${'Mid'}></ui-text><ui-text .state.text=\${'One more line of copy'}></ui-text>`,
		},
	],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `engine columns is the zero-JS path. Multicol fills COLUMN-MAJOR (top-of-col-1 → bottom-of-col-1 → top-of-col-2). Visual order is not left-to-right reading order. Correct for galleries / pin boards / mixed-height dashboards. Strict row-major 2-D placement is \`ui-grid\`. \`grid-auto-flow: dense\` is NOT this: dense backfills holes inside grid tracks, it does not pull items up past a row band. Native \`grid-template-rows: masonry\` is not shipped; this primitive does not depend on it and must not auto-flip when it lands (that would invert reading order). Full-width breakout: child \`data-span="all"\` → \`column-span: all\`. Gap accepts the ui-stack token scale (\`md\`) or a CSS length (\`1rem\`).`,
		},
		{
			title: `Reading order`,
			body: `engine packed uses the same packer as ui-collection layout masonry (\`packMasonry\` in core/layout/masonry.js). Each slotted child goes to the shortest column, and a tie goes to the column at the inline start, so the children read across. The component measures them and writes position, inline-size and the insets. data-span all stays on the columns engine. A long list still belongs on ui-collection, which keeps only the cards near the view mounted.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `eefe69aae3205b5f9fe98772e01d8441f9474d9d0fd5521ce96d82173cbb6e9d`,
			'index.css': `bdca16d72ba5c7a0f37a27dd826472c29ab7dfbef33a2a2b66d53eacbb8c6b2b`,
			'index.js': `da4ecc8f59422adb7841c741bcbab698a85bbe63db7cc7e892e99870e4f26087`,
			'manifest.js': `41e5e2082b282d8ca047a4266411ada24b7f4b4c010bf7d64d6143e99c7423a9`,
		},
	},
};
export default manifest;
