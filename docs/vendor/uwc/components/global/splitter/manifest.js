/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `splitter`,
	tag: `ui-splitter`,
	className: `UISplitter`,
	dirName: `splitter`,
	version: `1.0.5`,
	description: `ui-splitter — Panes side by side or stacked, resized by dragging the bars between them. It splits into any number of panes. sizes[] is the pane fractions (sum 1; normalised if not). primarySize is the 2-pane convenience over sizes[0] — writing it moves separator 0 only.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-splitter .state.sizes=\${this.state.sizes}>
  <p slot="start">List</p>
  <p slot="end">Detail</p>
</ui-splitter>`,
			js: `static state = {
  sizes: [0.4, 0.6],
};`,
		},
		{
			title: `A drag that reports the panes`,
			html: `<ui-splitter
  .state.sizes=\${this.state.sizes}
  .state.handle=\${'icon'}
  @splitter:change=\${this.handleChange}>
  <p slot="start">List</p>
  <p slot="end">Detail</p>
</ui-splitter>`,
			js: `// splitter:change detail.data is primarySize, sizes, index.
static state = {
  sizes: [0.4, 0.6],
  primary: 0.4,
};
handleChange(domEvent) {
  this.state.primary = domEvent.detail.data.primarySize;
}`,
		},
	],
	attributes: [
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal lays the panes in a row. vertical stacks them. Any other word lays them in a row.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `sizes`,
			type: `number[]`,
			default: `[0.4, 0.6]`,
			description: `Pane fractions. They are normalised to sum to 1. At least two panes.`,
		},
		{
			name: `primarySize`,
			type: `number`,
			default: `0.4`,
			description: `The first pane's fraction. Writing it moves the first separator only.`,
		},
		{
			name: `minSizes`,
			type: `number[]`,
			default: `[]`,
			description: `A minimum fraction per pane. An empty entry falls through to the two-pane aliases.`,
		},
		{
			name: `maxSizes`,
			type: `number[]`,
			default: `[]`,
			description: `A maximum fraction per pane.`,
		},
		{
			name: `minPrimary`,
			type: `number`,
			default: `0.15`,
			description: `Minimum for the first pane when there are two panes and minSizes has no entry there.`,
		},
		{
			name: `maxPrimary`,
			type: `number`,
			default: `0.85`,
			description: `Maximum for the first pane when there are two panes and maxSizes has no entry there.`,
		},
		{
			name: `minSecondary`,
			type: `number`,
			default: `0`,
			description: `Minimum for the second pane when there are two panes and minSizes has no entry there.`,
		},
		{
			name: `maxSecondary`,
			type: `number`,
			default: `1`,
			description: `Maximum for the second pane when there are two panes and maxSizes has no entry there.`,
		},
		{
			name: `handle`,
			type: `string`,
			default: `''`,
			description: `Empty is a thin gutter. icon is a thicker bar with a grip. Any other word is the thin gutter.`,
			values: [``, `icon`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The separators do not drag.`,
		},
	],
	slots: [
		{
			name: `start`,
			description: `The first pane. The same pane also accepts the slot named 0.`,
		},
		{
			name: `end`,
			description: `The last pane. The same pane also accepts the slot named with its index.`,
		},
		{
			name: `0`,
			description: `Each pane has a slot named with its index. A middle pane has only that name.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `splitter:change`,
			data: {
				primarySize: `number`,
				sizes: `number[]`,
				index: `number`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Per-panel min/max: minSizes[] / maxSizes[]. 2-pane aliases minPrimary / maxPrimary / minSecondary / maxSecondary apply only when there are two panes. Slots: pane 0 also name="start", last pane also name="end", every pane name="\${index}". N-1 separators. handle: '' (default 0.35rem gutter) or 'icon' (thicker bar + ui-icon grip). splitter:change { primarySize, sizes, index } — primarySize stays the existing key; sizes and index are added for N-pane. Quiet at rest: emit only from user commits, never from connect/normalise.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `ef0dfcec43caff3551a1df17bdf9454cd67001f327c18abb7218cfffac14b11c`,
			'index.css': `374f00dd69b75773b9f4740498f379babfe8841aee18b4b7b95402815d2821ee`,
			'index.js': `2febe2f5fc53ed8430310db9740b738afd77be727243d85b42cfc253e671f7d3`,
			'manifest.js': `80c7c61484b5476e1a4da8dbba1d4852e303e6823a1cdc16ed07df604e2ba1f8`,
		},
	},
};
export default manifest;
