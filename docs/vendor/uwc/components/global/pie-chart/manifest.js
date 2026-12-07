/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `pie-chart`,
	tag: `ui-pie-chart`,
	className: `UIPieChart`,
	dirName: `pie-chart`,
	version: `1.3.4`,
	description: `Pie and donut chart: slices by value. The donut hole shows the total, or the hovered slice's share and name; thickness sets the ring; items[].children draw outer rings (a sunburst) with labels fitted to each arc. Slice labels and the centre text never draw under the 11px chart floor at the measured width, and a label shows only where its box sits inside its ring.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-pie-chart .state.items=\${[
    { label: 'Americas', children: [{ label: 'USA', value: 42 }, { label: 'Canada', value: 12 }] },
    { label: 'Europe', children: [{ label: 'Germany', value: 18 }] },
  ]} .state.showLabels=\${true} .state.centerLabel=\${'Revenue (M)'}></ui-pie-chart>`,
			js: `  import { UIPieChart } from './index.js';
  const host = new UIPieChart({ items, variant: 'donut', centerLabel: 'Total' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, value, color?, children? }] or numbers; children draw outer rings.`,
			sample: [
				{
					id: `reads`,
					label: `Reads`,
					value: 12,
				},
				{
					id: `writes`,
					label: `Writes`,
					value: 7,
				},
				{
					id: `waits`,
					label: `Waits`,
					value: 4,
				},
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'donut'`,
			description: `donut leaves a hole. Any other word is a pie.`,
			values: [`donut`, `pie`],
		},
		{
			name: `thickness`,
			type: `number`,
			default: `null`,
			description: `Ring width as a share of the radius, above 0 and at most 1. Anything else, including null, sizes it to the ring count.`,
		},
		{
			name: `showLabels`,
			type: `boolean`,
			default: `false`,
			description: `Label each arc whose box sits inside its ring: its name, else its share, set level, along the arc or along the radius. The type never draws under the 11px chart floor at the measured width.`,
		},
		{
			name: `showTotal`,
			type: `boolean`,
			default: `true`,
			description: `Centre text in the donut hole. It never draws under the 11px chart floor at the measured width.`,
		},
		{
			name: `centerValue`,
			type: `string`,
			default: `''`,
			description: `Replaces the total in the centre.`,
		},
		{
			name: `centerLabel`,
			type: `string`,
			default: `''`,
			description: `Caption under the centre value.`,
		},
		{
			name: `legendPosition`,
			type: `string`,
			default: `'left'`,
			description: `A side legend folds under the plot on a narrow viewport when layout is auto. Any other word is bottom.`,
			values: [
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.`,
			values: [
				``,
				`reads`,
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
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the slice under the pointer.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The colour key. A pie shows it from the first slice.`,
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
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `Tone on the chart shell. Any other word, including none, leaves the shell without a named tone.`,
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
	],
	cssVars: [],
	events: [
		{
			name: `pie-chart:select`,
			data: {
				id: `string`,
				item: `object|null`,
				label: `string`,
				value: `number`,
				pct: `number`,
				depth: `number`,
				mark: `'slice'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Labels`,
			body: `Slice labels and the centre text never draw under the 11px chart floor at the measured width. A label shows only where its box sits inside its ring: the name, else the share, set level, then along the arc, then along the radius.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.`,
		},
	],
	related: [`ui-treemap`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2ea55e75e0f9ae46d74dbabfc41fb84aeabfe35cfb88ab6e989ce46c10872d49`,
			'index.css': `b6d1f6ee7d10299be5bb99fc0f04bdc15399750f15a2aecc78eaeb418966f2d4`,
			'index.js': `d1aac895c3ed31fdc78b4c79d8d7410a6e3f5c033a91d8488a6de494ed747c55`,
			'manifest.js': `c4ff8a3e34d9e8a1c5356662af017c759c1d817f50b75bc4e0b023559612f434`,
		},
	},
};
export default manifest;
