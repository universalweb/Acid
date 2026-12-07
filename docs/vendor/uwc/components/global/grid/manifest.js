/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `grid`,
	tag: `ui-grid`,
	className: `UIGrid`,
	dirName: `grid`,
	version: `1.1.4`,
	description: `ui-grid — 2-D CSS Grid layout primitive. WHY GRID, NOT FLEXBOX: ui-stack already covers 1-D (row / column) via flex. Flexbox has no 2-D placement and no hole-filling. Grid is the 2-D / app-shell engine (explicit tracks, named \`grid-template-areas\`, item spans). \`flow: dense\` is \`grid-auto-flow: row dense\`.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-grid .state.columns=\${3} .state.gap=\${'md'}>
    <section>A</section>
    <section data-span="2">wide</section>
    <section>C</section>
  </ui-grid>`,
			js: `  import { UIGrid } from './index.js';
  const grid = new UIGrid({ minimumColumnWidth: '15rem', rules: true });
  document.body.append(grid);`,
		},
	],
	attributes: [
		{
			name: `columns`,
			type: `number`,
			default: `0`,
			description: `1–12 ride the generated data-columns rule. 0 is auto-fit at the 14rem floor (or at minimumColumnWidth); above 12 is freeform on --grid-columns.`,
		},
		{
			name: `minimumColumnWidth`,
			type: `string`,
			default: `''`,
			description: `A CSS length. Auto-fit columns no narrower than this; wins over columns.`,
		},
		{
			name: `rows`,
			type: `string`,
			default: `''`,
			description: `Freeform grid-template-rows, written to --grid-rows.`,
		},
		{
			name: `areas`,
			type: `string`,
			default: `''`,
			description: `Freeform grid-template-areas, written to --grid-areas.`,
		},
		{
			name: `gap`,
			type: `string`,
			default: `md`,
			description: `The space between cells. rules forces none whatever this says. Any other word sets no gap.`,
			values: [
				`none`,
				`2xs`,
				`xs`,
				`sm`,
				`md`,
				`base`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `flow`,
			type: `string`,
			default: `row`,
			description: `How the cells fill the tracks. dense and row-dense both pack along the row and backfill holes; that is not masonry packing. Any other word stays on row.`,
			values: [
				`row`,
				`column`,
				`dense`,
				`row-dense`,
				`column-dense`,
			],
		},
		{
			name: `align`,
			type: `string`,
			default: `stretch`,
			description: `align-items. Any other word stretches the items.`,
			values: [
				`start`,
				`center`,
				`end`,
				`stretch`,
				`baseline`,
			],
		},
		{
			name: `justifyItems`,
			type: `string`,
			default: `stretch`,
			description: `justify-items. Any other word sets no alignment, so the items stretch. data-justify on a grid is justify-content.`,
			values: [
				`start`,
				`center`,
				`end`,
				`stretch`,
				`normal`,
			],
		},
		{
			name: `autoRows`,
			type: `string`,
			default: `''`,
			description: `Freeform grid-auto-rows, written to --grid-auto-rows.`,
		},
		{
			name: `rules`,
			type: `boolean`,
			default: `false`,
			description: `One hairline between cells and none around the grid. The cells meet, so the gap is none whatever gap says.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The cells. Each slotted element is one grid item; data-span and data-row-span on it widen it.`,
			sample: `<ui-text .state.text=\${'North'}></ui-text><ui-text .state.text=\${'East'}></ui-text><ui-text .state.text=\${'South'}></ui-text><ui-text .state.text=\${'West'}></ui-text>`,
		},
	],
	cssVars: [
		{
			name: `--grid-rule-color`,
			default: `the surface border colour`,
			description: `The colour of the hairlines that rules draws. Set it on ui-grid or an ancestor.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Rules`,
			body: `rules draws one hairline between cells and none around the grid. Each cell draws its two end edges as borders, so a line is one layer of the colour and two lines never stack where they cross. The grid is one hairline larger than its host on those two sides and the host clips it, so the last column and the last row draw no outer line. A cell that is missing from a short last row draws nothing. Put the grid in a frame that draws the outside, such as a ui-surface with border, padding none and the radius you want: its border and the rules are the same colour. A cell that is a ui-card takes radius none, border false and elevation 0, and fills the height of its row. The host clips while rules is on, so a cell's shadow does not leave the grid.`,
		},
		{
			title: `Notes`,
			body: `That backfills HOLES inside the grid's own row/column tracks. It does NOT pull items up past a row band, so a short card beside a tall one still leaves vertical dead space. Dense is not Pinterest / masonry packing. Native CSS masonry (\`grid-template-rows: masonry\`) is not shipped — do not write against it. Packing without JS is \`ui-masonry\` (CSS multicolumn; column-major on purpose). Full-width breakout: child \`data-span="all"\` → \`grid-column: 1 / -1\`. Item spans 2–6 via \`data-span\` / \`data-row-span\` (cap 6 — no unbounded rules). Every enumerated dim rides as a \`data-*\` ATTRIBUTE. \`.grid\` / \`.gap-*\` / \`.col-span-*\` already exist in \`uwc.util\` and would beat a class token. Gap tokens are the ui-stack scale (\`none|xs|sm|md|lg|xl\`), owned by util-layout.css — not re-declared here.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `754ce0aac050e0c4b5b7407de4bb99d458a4499653bad86bc081cbe17b042b90`,
			'index.css': `83419d308a46b35fe005642bdab46cc51e0830af86eba1c255952f74a94e3c63`,
			'index.js': `ff9bf04069547b65278cd6129602c7fc2f6437fe3ce3dab6d4b060c84dce13d3`,
			'manifest.js': `6297371a1a21a36b88cd54c02e9f3ae92ce130847833213c19dd3b2ade8428b6`,
		},
	},
};
export default manifest;
