/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `bar-chart`,
	tag: `ui-bar-chart`,
	className: `UIBarChart`,
	dirName: `bar-chart`,
	version: `1.3.3`,
	description: `A bar chart, vertical or horizontal: grouped, stacked or 100% stacked bars with value labels. Bars come from items or series, can also form grouped stacks (series[].stack), and leave a surface gap between stacked segments.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-bar-chart .state.categories=\${['Q1', 'Q2']}
    .state.series=\${[{ label: 'Direct', values: [34, 20] }, { label: 'Online', values: [28, 24] }]}
    .state.stacked=\${true} .state.stackMode=\${'percent'} .state.showValues=\${true}></ui-bar-chart>`,
			js: `  import { UIBarChart } from './index.js';
  const host = new UIBarChart({ series, categories, stacked: true });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `One bar per item: { id?, label, value, color? }.`,
			sample: [
				{
					label: `Reads`,
					value: 12,
				},
				{
					label: `Writes`,
					value: 7,
				},
			],
		},
		{
			name: `series`,
			type: `array`,
			default: `[]`,
			description: `Several bars per category: { id?, label, values, color?, stack? }.`,
			sample: [
				{
					id: `reads`,
					label: `Reads`,
					values: [
						4,
						7,
						5,
					],
				},
				{
					id: `writes`,
					label: `Writes`,
					values: [
						2,
						3,
						6,
					],
				},
			],
		},
		{
			name: `categories`,
			type: `array`,
			default: `[]`,
			description: `Category labels for series.`,
			sample: [
				`Mon`,
				`Tue`,
				`Wed`,
			],
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'vertical'`,
			description: `horizontal draws the bars in rows. Any other word is vertical.`,
			values: [`vertical`, `horizontal`],
		},
		{
			name: `stacked`,
			type: `boolean`,
			default: `false`,
			description: `Stack series. Series that share a stack key stack together. Distinct keys stand side by side.`,
		},
		{
			name: `stackMode`,
			type: `string`,
			default: `'value'`,
			description: `percent rescales each stack to a 0–100 share. Any other word keeps the values.`,
			values: [`value`, `percent`],
			off: [
				{
					when: {
						stacked: [false],
					},
					reason: `Only while the series are stacked.`,
				},
			],
		},
		{
			name: `showValues`,
			type: `boolean`,
			default: `false`,
			description: `Labels inside stacked segments that fit them, and past the end of a lone bar.`,
		},
		{
			name: `maxBarSize`,
			type: `number`,
			default: `56`,
			description: `The thickest a bar is drawn, in px; a wide plot keeps the rest of each slot as room around a centred bar. 0 fills the slot.`,
		},
		{
			name: `yMin`,
			type: `number`,
			default: `null`,
			description: `Domain floor override (zero stays on the axis). Null, and any value that is not a finite number, leaves that end to the data.`,
		},
		{
			name: `yMax`,
			type: `number`,
			default: `null`,
			description: `Domain ceiling override. Null, and any value that is not a finite number, leaves that end to the data.`,
		},
		{
			name: `plotPad`,
			type: `object`,
			default: `null`,
			description: `{ top, right, bottom, left } plot inset override, in px: the view box is as wide as the plot. Unset, the left side fits the widest value label. Null, and anything other than an object, leaves the inset to the axes.`,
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
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key. Empty is none. A click toggles it, and a parent may set it.`,
			values: [
				``,
				`reads:g-0`,
				`reads:g-1`,
				`reads:g-2`,
				`writes:g-0`,
				`writes:g-1`,
				`writes:g-2`,
			],
		},
		{
			name: `legendSelect`,
			type: `boolean`,
			default: `true`,
			description: `Legend chips select series. A press keeps that series lit and steps the others back. false leaves a plain colour key.`,
		},
		{
			name: `legendSelection`,
			type: `array`,
			default: `[]`,
			description: `The legend's selected ids. Empty is none. A press writes it, and a parent may set it.`,
		},
		{
			name: `crosshair`,
			type: `string`,
			default: `'both'`,
			description: `Hover shows the guides snapped to the nearest bar, with its tooltip. A click selects that bar. Horizontal bars snap along the category rows. none draws no guides. Any other word draws both.`,
			values: [
				`both`,
				`x`,
				`y`,
				`none`,
			],
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The image name is the painted heading, or Bar chart. aria.label overrides it. The heading stays on UIChart label.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The image name. It overrides the heading, or Bar chart.`,
				},
			],
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the bar under the pointer.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `The legend. It stays hidden until series has two rows.`,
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
			description: `Tweens a series change. false paints the next series at once.`,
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
			sample: `Traffic`,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'No data'`,
			description: `Shown when there is nothing to plot.`,
		},
		{
			name: `showGrid`,
			type: `boolean`,
			default: `true`,
			description: `Grid lines in the plot. false hides them.`,
		},
		{
			name: `showXAxis`,
			type: `boolean`,
			default: `true`,
			description: `The category axis. false hides it.`,
		},
		{
			name: `showYAxis`,
			type: `boolean`,
			default: `true`,
			description: `The value axis. false hides it.`,
		},
		{
			name: `showXTicks`,
			type: `boolean`,
			default: `true`,
			description: `Category tick labels. false hides them.`,
		},
		{
			name: `showYTicks`,
			type: `boolean`,
			default: `true`,
			description: `Value tick labels. false hides them.`,
		},
		{
			name: `xLabel`,
			type: `string`,
			default: `''`,
			description: `Title of the category axis. Empty hides it.`,
		},
		{
			name: `yLabel`,
			type: `string`,
			default: `''`,
			description: `Title of the value axis. Empty hides it.`,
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
	cssVars: [
		{
			name: `--chart-stack-aspect-ratio`,
			default: `the view box aspect`,
			description: `Aspect ratio of the plot box. Unset, the box takes the view box aspect (its height follows its width between 200 and 340px), so nothing letterboxes.`,
		},
		{
			name: `--chart-stack-min-block-size`,
			default: `11rem`,
			description: `Minimum block size of the plot box.`,
		},
		{
			name: `--chart-grid-color`,
			default: `text-main at 8%`,
			description: `Grid line ink.`,
		},
		{
			name: `--chart-axis-color`,
			default: `text-main at 24%`,
			description: `Ink of the value baseline (the zero line).`,
		},
		{
			name: `--chart-shell-gap`,
			default: `var(--space-4)`,
			description: `Room between the plot and its legend.`,
		},
	],
	events: [
		{
			name: `bar-chart:select`,
			data: {
				id: `string (the item id, else seriesId:index)`,
				item: `object|null (the item, else the series)`,
				label: `string`,
				value: `number`,
				seriesId: `string`,
				series: `string`,
				index: `number`,
				mark: `'bar'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk to the nearest mark on that side. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off.`,
		},
	],
	related: [`ui-combo-chart`, `ui-mekko-chart`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7cb25d8725b11aa83c7e65069908f8cf8b9757186a150865efe1c9592e12c21c`,
			'index.css': `c97b95a777be836c2c2f91120b09cc6e28942763d6ccc2a653f8f3561fc6b992`,
			'index.js': `24f5372015d0b3d3bb646189d4596b4aec63ca24f88af06ae0738917c84a69e3`,
			'manifest.js': `22f9736f9248be54c644862b139ff18ef7bbb6e0070f7248eec99ba21bfb1e40`,
		},
	},
};
export default manifest;
