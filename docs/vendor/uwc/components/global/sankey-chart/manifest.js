/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `sankey-chart`,
	tag: `ui-sankey-chart`,
	className: `UISankeyChart`,
	dirName: `sankey-chart`,
	version: `1.3.3`,
	description: `Sankey diagram: nodes in columns by longest path, flows as ribbons sized by value. Every node name sits on a dark plate with light ink, and each node bar is the flat, square head of its ribbons. Hovering a node lights it, its flows, the nodes they reach and their labels; layout changes tween geometry by id, so reordered nodes glide.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-sankey-chart
  .state.links=\${this.state.links}
  @sankey-chart:select=\${this.handleSelect}></ui-sankey-chart>`,
			js: `// sankey-chart:select detail.data is { id, label, value, mark, selected, ... }.
static state = {
  picked: '',
  links: [
    {
      source: 'salary',
      target: 'budget',
      value: 4800,
    },
    {
      source: 'budget',
      target: 'housing',
      value: 1900,
    },
    {
      source: 'budget',
      target: 'savings',
      value: 1200,
    },
  ],
};
handleSelect(domEvent) {
  this.state.picked = domEvent.detail.data.label;
}`,
		},
	],
	attributes: [
		{
			name: `nodes`,
			type: `array`,
			default: `[]`,
			description: `[{ id, label?, color? }] — optional; a node named only by a link is created from it.`,
			sample: [
				{
					id: `ada`,
					label: `Ada`,
				},
				{
					id: `bea`,
					label: `Bea`,
				},
				{
					id: `cal`,
					label: `Cal`,
				},
			],
		},
		{
			name: `links`,
			type: `array`,
			default: `[]`,
			description: `[{ source, target, value }] — parallel links merge; self and non-positive links drop.`,
			sample: [
				{
					source: `ada`,
					target: `bea`,
					value: 8,
				},
				{
					source: `ada`,
					target: `cal`,
					value: 5,
				},
				{
					source: `bea`,
					target: `cal`,
					value: 3,
				},
			],
		},
		{
			name: `nodeWidth`,
			type: `number`,
			default: `14`,
			description: `Node bar width (viewBox units). 0 and a value that is not a number use 14.`,
		},
		{
			name: `nodePadding`,
			type: `number`,
			default: `14`,
			description: `Gap between nodes in a column. 0 and a value that is not a number use 14.`,
		},
		{
			name: `showValues`,
			type: `boolean`,
			default: `true`,
			description: `Node throughput beside each label.`,
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.`,
			values: [
				``,
				`node:ada`,
				`node:bea`,
				`node:cal`,
				`link:ada->bea`,
				`link:ada->cal`,
				`link:bea->cal`,
			],
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the node under the pointer.`,
		},
		{
			name: `animate`,
			type: `boolean`,
			default: `true`,
			description: `Tweens a data change. false paints the next frame at once.`,
		},
		{
			name: `motionMs`,
			type: `number`,
			default: `480`,
			description: `Tween length in milliseconds.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Heading. Empty hides it.`,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'No data'`,
			description: `Shown when there is nothing to plot.`,
		},
		{
			name: `keyboard`,
			type: `boolean`,
			default: `true`,
			description: `false leaves the plot an image (role img) with no Tab stop.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `sankey-chart:select`,
			data: {
				id: `string`,
				label: `string`,
				value: `number`,
				source: `string (link)`,
				target: `string (link)`,
				inValue: `number (node)`,
				outValue: `number (node)`,
				index: `number`,
				mark: `'node'|'link'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Layout`,
			body: `Relaxation aims each node at the top that lets its ribbons run level from where they leave or enter the neighbour; right-half nodes label to their left. Ribbons blend from the source colour to the target colour.`,
		},
		{
			title: `Labels`,
			body: `Every name, with its value when showValues is on, sits on one plate: the tooltip's flat black with a light hairline, 4px corners, and the same room on both sides of its text, because the chart measures each label in its own font before it sizes the plate. The plate is dark in every theme, so its ink is a fixed light, the value a step dimmer than the name. A plate stays inside the view; one that would reach a bar in the next column drops its value first, then shortens the name. Two plates that face each other across a gap share it: both stay whole when they fit; otherwise the right-hand plate drops its value first, then the left-hand one, and only then do the names shorten. The plate takes no pointer, so the ribbon under a name still answers a hover or a click.`,
		},
		{
			title: `Node bars`,
			body: `A bar is the flat head of its ribbons: square, in their colour, a step brighter (0.86 against the ribbons' 0.62) so each column still reads, with no bevel, stroke or shadow. A hover lights a node, its flows, the nodes they reach and their labels, and the rest step back, so a lit bar and its ribbons show no seam.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The role and the label sit on the plot, not the shell.`,
		},
	],
	related: [`ui-treemap`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `aead347a90e467a301910f0c111d0ce100bf25dc84e68cb290b5306bd40c3076`,
			'index.css': `47d1fd012876bf805b2607bf1da7b6a3c1df6b5b8c82ca38090252be8bea04a5`,
			'index.js': `27092c95f6eb521150f487d0399ba1ce78d643c56c327843702597568c150c4f`,
			'manifest.js': `de29d0dcd017f51e2866f232779816d1f6e04a03428f29ff61011ac7a23ef8b1`,
		},
	},
};
export default manifest;
