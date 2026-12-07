/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `status-bar`,
	tag: `ui-status-bar`,
	className: `UIStatusBar`,
	dirName: `status-bar`,
	version: `1.1.2`,
	description: `A bar along the bottom. items draw ui-status-cell rows in the start. The end slot is the trailing region: a ui-status-cell there is a cell on the right, such as a connection light.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-status-bar .state.items=\${this.state.cells}></ui-status-bar>`,
			js: `static state = {
  cells: [
    {
      label: 'Branch',
      value: 'main',
    },
  ],
};`,
		},
		{
			title: `A trailing mark`,
			html: `<ui-status-bar .state.items=\${this.state.cells} .state.dividers=\${false}>
  <span slot="end">Ready</span>
</ui-status-bar>`,
			js: `static state = {
  cells: [
    {
      label: 'Branch',
      value: 'main',
      tone: 'success',
    },
  ],
};`,
		},
		{
			title: `A cell on the right`,
			html: `<ui-status-bar .state.items=\${this.state.cells}>
  <ui-status-cell slot="end"
    .state.icon=\${'wifi'}
    .state.tone=\${'success'}
    .state.glow=\${true}
    .state.tooltip=\${'Connected'}></ui-status-cell>
</ui-status-bar>`,
			js: `static state = {
  cells: [
    {
      id: 'user',
      icon: 'user',
      value: 'admin',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Cells. Each is a ui-status-cell: { id?, label, value, icon?, glow?, tooltip?, valueClass?, tone?, variant?, dot? }. A cell keys by id, else by label, so a glyph-only cell gives an id. An item with hidden is omitted.`,
			sample: [
				{
					id: `branch`,
					label: `Branch`,
					value: `main`,
					tone: `success`,
				},
				{
					id: `user`,
					icon: `user`,
					value: `admin`,
				},
				{
					id: `view`,
					label: `View`,
					value: `home`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The cell key. Empty keys by the label, so a glyph-only cell gives an id.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The cell name. Empty leaves it out.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The cell value. Empty leaves it out.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph when nothing is slotted.`,
				},
				{
					name: `glow`,
					type: `boolean`,
					optional: true,
					description: `True lights the glyph in the tone colour.`,
				},
				{
					name: `tooltip`,
					type: `string`,
					optional: true,
					description: `Hover text. A cell with no label and no value is named by it.`,
				},
				{
					name: `valueClass`,
					type: `string`,
					optional: true,
					description: `A class on the value.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The cell tone.`,
				},
				{
					name: `variant`,
					type: `string`,
					optional: true,
					description: `text colours the value. fill tints the whole cell.`,
				},
				{
					name: `dot`,
					type: `boolean`,
					optional: true,
					description: `True draws a status light before the label.`,
				},
				{
					name: `hidden`,
					type: `boolean`,
					optional: true,
					description: `True leaves the cell out.`,
				},
			],
		},
		{
			name: `dividers`,
			type: `boolean`,
			default: `true`,
			description: `Rules between the cells. false draws them flush.`,
		},
	],
	slots: [
		{
			name: `end`,
			description: `Trailing content at the bar's end. A ui-status-cell here is a cell on the right: the last child draws no divider, and a glyph-only cell with glow is a connection light.`,
		},
	],
	cssVars: [
		{
			name: `--status-bar-bg`,
			default: `var(--background-dark)`,
			description: `The bar fill.`,
		},
		{
			name: `--status-bar-backdrop`,
			default: `blur(0.625rem) saturate(1.2)`,
			description: `Backdrop filter. A solid fill makes it a no-op.`,
		},
		{
			name: `--status-bar-border`,
			default: `var(--dark-divider)`,
			description: `The line along the top edge.`,
		},
		{
			name: `--status-bar-height`,
			default: `2.5rem`,
			description: `The bar's block size.`,
		},
		{
			name: `--status-bar-edge-inline-start`,
			default: `0px`,
			description: `Where the bar's inline start sits. A layout that owns the corners sets it. Standalone chrome keeps 0.`,
		},
		{
			name: `--status-bar-edge-inline-end`,
			default: `0px`,
			description: `Where the bar's inline end sits. A layout that owns the corners sets it. Standalone chrome keeps 0.`,
		},
		{
			name: `--status-bar-edge-block-end`,
			default: `0px`,
			description: `Where the bar sits off the bottom wall. Standalone chrome keeps 0.`,
		},
		{
			name: `--status-bar-radius`,
			default: `0px`,
			description: `Corner radius. Standalone chrome is square. A floating layout sets the bar's radius.`,
		},
		{
			name: `--status-bar-shadow`,
			default: `none`,
			description: `The lift when the bar floats as a panel. Standalone chrome draws none.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Notes`,
			body: `Per-cell \`hidden\` drops a cell reactively (the \`filter\` keep-predicate), and the inter-cell separator is positional CSS (status-cell/index.css) gated by the shared \`dividers\` flag — no per-item enrichment.

The inset moves on \`--duration-slow\` and \`--ease-out\`, the same clock as the rail. \`--status-bar-edge-inline-start\`, \`--status-bar-edge-inline-end\` and \`--status-bar-edge-block-end\` place the bar, and \`--status-bar-radius\` and \`--status-bar-shadow\` float it as a panel. Each falls back to a square bar on the wall.

Cells wider than the bar scroll sideways in \`.status-cells\` (\`overflow-x: auto\`, no scrollbar). The shared adaptive inline fade marks the edge that has more cells beyond it.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a64013551a4f994563f0fd8799186857435e4fbbb5e4ddc63816719a0d001b9a`,
			'index.css': `d8d138561962699ad28ce8ec6605f93456588579e97bccd57119a6538a8755f5`,
			'index.js': `ed8b21c25fef6b14e02e65ea2d0dab13f7b324e5d9d48f0f225c69fbfc74853e`,
			'manifest.js': `e551210501bd37b880883bc1449ce09dd8d86293c428521e8cf4ce35da93e8e4`,
		},
	},
};
export default manifest;
