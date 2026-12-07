/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `treemap`,
	tag: `ui-treemap`,
	className: `UITreemap`,
	dirName: `treemap`,
	version: `1.4.2`,
	description: `A treemap: nested items sized by value, grouped under headers and coloured by category or by change. It is squarified, the headers are strips, and a signed change colours on a diverging scale, as in a market-overview map. A tile's name and its second line show only at 11px or more. Live updates tween every tile to its new place. A header selects its whole group. With detailOnSelect, that group docks at the top left and the rest of the map is its summary. showExpand adds an expand button that fills the map with that group.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-treemap .state.items=\${[
    { label: 'Technology', children: [
      { id: 'MSFT', label: 'MSFT', value: 3930, delta: 1.9 },
      { id: 'AAPL', label: 'AAPL', value: 3420, delta: -0.4 },
    ] },
    { id: 'XOM', label: 'XOM', value: 480, delta: 2.1 },
  ]} .state.colorMode=\${'diverging'} .state.deltaRange=\${3}></ui-treemap>`,
			js: `  import { UITreemap } from './index.js';
  const host = new UITreemap({ items, colorMode: 'diverging', deltaRange: 3 });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, value?, delta?, color?, children? }] — a parent sums its children; its delta is their value-weighted mean.`,
			sample: [
				{
					id: `reads`,
					label: `Reads`,
					children: [
						{
							id: `seq`,
							label: `Seq`,
							value: 8,
							delta: 1.2,
						},
						{
							id: `rand`,
							label: `Rand`,
							value: 4,
							delta: -0.4,
						},
					],
				},
				{
					id: `writes`,
					label: `Writes`,
					value: 7,
					delta: 0.6,
				},
				{
					id: `waits`,
					label: `Waits`,
					value: 4,
					delta: -1.1,
				},
			],
		},
		{
			name: `colorMode`,
			type: `string`,
			default: `'category'`,
			description: `category colours each top-level group from the palette. diverging paints a signed delta from fall to rise. sequential paints delta from low to high. Any other word is category.`,
			sample: `diverging`,
			values: [
				`category`,
				`diverging`,
				`sequential`,
			],
		},
		{
			name: `deltaRange`,
			type: `number`,
			default: `3`,
			description: `The |delta| that saturates a diverging fill.`,
		},
		{
			name: `deltaSuffix`,
			type: `string`,
			default: `'%'`,
			description: `Unit printed after a delta.`,
		},
		{
			name: `showValues`,
			type: `boolean`,
			default: `true`,
			description: `Second line under each tile name: the signed delta, or the value in category mode.`,
		},
		{
			name: `showScale`,
			type: `boolean`,
			default: `true`,
			description: `Nine-step colour scale under a diverging or sequential map.`,
		},
		{
			name: `aspectRatio`,
			type: `number`,
			default: `16 / 9`,
			description: `Width over height of the map.`,
		},
		{
			name: `detailOnSelect`,
			type: `boolean`,
			default: `false`,
			description: `A selected group docks at the top left. The rest of the map opens a summary of that group, and the detail slot adds to it.`,
		},
		{
			name: `showExpand`,
			type: `boolean`,
			default: `false`,
			description: `An expand button on each group. The button fills the map with that group. A second press restores the overview.`,
			sample: true,
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected tile or section, '' when none. A click toggles it.`,
			values: [
				``,
				`reads`,
				`seq`,
				`rand`,
				`writes`,
				`waits`,
			],
		},
		{
			name: `legendSelect`,
			type: `boolean`,
			default: `true`,
			description: `Legend chips select series: a press keeps that series lit and steps the others back, more presses add or take out series, and Clear empties the selection. false leaves a plain colour key.`,
		},
		{
			name: `legendSelection`,
			type: `array`,
			default: `[]`,
			description: `The legend's selected ids, [] for none. A press writes it, legend:change bubbles out of the chart, and setting it highlights series from outside.`,
		},
		{
			name: `expandedId`,
			type: `string`,
			default: `''`,
			description: `The group that fills the map. Empty is the overview. The expand button writes it, and a parent may set it.`,
			off: [
				{
					when: {
						showExpand: [false],
					},
					reason: `Only while groups can expand.`,
				},
			],
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the tile under the pointer.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The colour key. It stays hidden until there are two legend rows, and a diverging or sequential map draws a scale instead.`,
			off: [
				{
					when: {
						colorMode: [`diverging`, `sequential`],
					},
					reason: `A diverging or sequential map draws a scale.`,
				},
			],
		},
		{
			name: `legendPosition`,
			type: `string`,
			default: `'bottom'`,
			description: `A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `legendOrientation`,
			type: `string`,
			default: `'auto'`,
			description: `auto is vertical beside the plot and horizontal above or below it. Any other word is auto.`,
			values: [
				`auto`,
				`horizontal`,
				`vertical`,
			],
		},
		{
			name: `layout`,
			type: `string`,
			default: `'auto'`,
			description: `auto folds a left or right legend under the plot on a narrow viewport. fixed keeps legendPosition. Any other word is auto.`,
			values: [`auto`, `fixed`],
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
	slots: [
		{
			name: `legend-actions`,
			description: `Controls for the legend toolbar, after its Clear button.`,
		},
		{
			name: `detail`,
			description: `Extra content in the summary that opens beside a docked group.`,
		},
	],
	cssVars: [
		{
			name: `--chart-positive`,
			default: `var(--color-success)`,
			description: `Diverging end for a rise.`,
		},
		{
			name: `--chart-negative`,
			default: `var(--color-danger)`,
			description: `Diverging end for a fall.`,
		},
	],
	events: [
		{
			name: `treemap:select`,
			data: {
				id: `string`,
				item: `object`,
				label: `string`,
				value: `number`,
				delta: `number|null`,
				mark: `'tile'|'section'`,
				selected: `boolean`,
			},
		},
		{
			name: `treemap:hover`,
			data: {
				id: `string`,
				item: `object`,
				label: `string`,
				value: `number`,
				delta: `number|null`,
			},
		},
	],
	sections: [
		{
			title: `Section`,
			body: `A header strip selects the whole group. With detailOnSelect the group eases to the top left, about a third of the width, and the rest of the map is a glass summary of that group: its total and one row per child. The detail slot adds whatever else belongs with that summary. A second click on the header restores the map. A block click does not dock; it raises that block. showExpand draws an expand button on each group, including a small one. The button eases that group out to fill the map, the same geometry tween as the dock, and a second press brings the overview back.`,
		},
		{
			title: `Labels`,
			body: `A tile's name and its second line show only at 11px or more. A line that would set smaller stays hidden.`,
		},
		{
			title: `Corners`,
			body: `Every tile and every group frame takes a slight corner, rx 5px. A viewBox unit is close to a pixel in a typical map, so the corner reads as about 5px on screen and the gaps between blocks stay crisp.`,
		},
		{
			title: `Colour vision`,
			body: `Red and green separate only at the CVD floor (deutan ΔE 6.5), which is legal with a second encoding: every labelled tile prints its signed change, and the scale is labelled. Swap --chart-positive / --chart-negative for a blue/orange pair where colour alone must carry it.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The order is the outline: a section comes before its tiles.`,
		},
	],
	related: [
		`ui-metric`,
		`ui-pie-chart`,
		`ui-sankey-chart`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `585a49689289136acac87d4a425b0c205215e9f94235c1512b6e8b2e731f335e`,
			'index.css': `f50400b51669864062d1e3747e72e2ba87ecaad8eead23b5748694ee07eea365`,
			'index.js': `c6a1c55ca14c91bad3d8a639928d62bac96c8fe9393887618ba230ecd4ca4e4c`,
			'manifest.js': `d3630bc797fd7b321ad36153a03e0f21d4fa5006bc7f6d49821ec388e1229498`,
		},
	},
};
export default manifest;
