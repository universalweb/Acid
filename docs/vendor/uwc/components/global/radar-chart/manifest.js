/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `radar-chart`,
	tag: `ui-radar-chart`,
	className: `UIRadarChart`,
	dirName: `radar-chart`,
	version: `1.4.3`,
	description: `A spider chart. Each series is a polygon on the same axes, and a point click selects that axis value.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-radar-chart
  .state.categories=\${this.state.axes}
  .state.series=\${this.state.series}
  .state.label=\${'Node health'}></ui-radar-chart>`,
			js: `static state = {
  axes: ['CPU', 'RAM', 'Disk'],
  series: [
    {
      label: 'Node A',
      values: [80, 60, 45],
    },
    {
      label: 'Node B',
      values: [55, 85, 70],
    },
  ],
};`,
		},
		{
			title: `Select`,
			html: `<button type="button" @click=\${this.handleSelect}>Select</button>
<ui-radar-chart
  .state.categories=\${this.state.axes}
  .state.series=\${this.state.series}
  .state.selectedId=\${this.state.selectedId}
  @radar-chart:select=\${this.handleChartSelect}></ui-radar-chart>`,
			js: `// radar-chart:select detail.data is id, item, label, value, seriesId, series, index, mark, selected.
// A point key is the series id, a colon, and the axis index. A series with no id is named by its label.
static state = {
  selectedId: '',
  axes: ['CPU', 'RAM', 'Disk'],
  series: [
    {
      label: 'Node A',
      values: [80, 60, 45],
    },
  ],
};
handleSelect(domEvent) {
  this.state.selectedId = 'Node A:0';
}
handleChartSelect(domEvent) {
  const picked = domEvent.detail.data;
  this.state.selectedId = picked.selected === true ? picked.id : '';
}`,
		},
	],
	attributes: [
		{
			name: `categories`,
			type: `Array<string>`,
			default: `[]`,
			description: `Axis labels, one per spoke.`,
			sample: [
				`Speed`,
				`Cost`,
				`Reach`,
				`Care`,
				`Uptime`,
			],
		},
		{
			name: `series`,
			type: `array`,
			default: `[]`,
			description: `Polygons. Each row is { id?, label, values, color? }. values follow categories. A row with no id is named by its label.`,
			sample: [
				{
					label: `Now`,
					values: [
						8,
						5,
						6,
						7,
						4,
					],
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Series id. Empty keeps the label, then the place.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `Series name.`,
				},
				{
					name: `values`,
					type: `array`,
					description: `Numbers, one per category, in that order.`,
				},
				{
					name: `color`,
					type: `string`,
					optional: true,
					description: `Stroke. Empty keeps the series color.`,
				},
			],
		},
		{
			name: `max`,
			type: `number`,
			default: `null`,
			description: `Outer ring. Null uses the largest value in series.`,
		},
		{
			name: `showLabels`,
			type: `boolean`,
			default: `true`,
			description: `Axis names around the rim.`,
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `Hover text on the polygon and its points.`,
		},
		{
			name: `tipMode`,
			type: `string`,
			default: `'both'`,
			description: `points is a vertex only, series is the path only, both is the path and the point, and none is neither. auto uses the points when the polygon has them. Any other word is auto.`,
			values: [
				`auto`,
				`points`,
				`series`,
				`both`,
				`none`,
			],
		},
		{
			name: `pointMarker`,
			type: `string`,
			default: `'hover'`,
			description: `hover draws a ring under the pointer. always draws a dot on every point. never leaves the hit target only. Any other word is hover.`,
			values: [
				`hover`,
				`always`,
				`never`,
			],
		},
		{
			name: `pointHitRadius`,
			type: `number`,
			default: `9`,
			description: `Point hit radius in px (the view box draws 1:1 with the plot).`,
		},
		{
			name: `pointMarkerRadius`,
			type: `number`,
			default: `3.5`,
			description: `Drawn point radius when pointMarker is always.`,
		},
		{
			name: `showLegend`,
			type: `boolean`,
			default: `true`,
			description: `Legend under the plot. It stays hidden until series has two rows.`,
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
			description: `Heading. Empty hides it. The image name uses it, or Radar chart.`,
			sample: `Coverage`,
		},
		{
			name: `emptyLabel`,
			type: `string`,
			default: `'No data'`,
			description: `Shown when series is empty.`,
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected point's key, series id, a colon, and the axis index. Empty is none. A click toggles it. The parent can set it.`,
			values: [
				``,
				`Now:0`,
				`Now:1`,
				`Now:2`,
				`Now:3`,
				`Now:4`,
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
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The image name is the heading, or Radar chart. aria.label overrides it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The chart name. Empty keeps the heading, or Radar chart.`,
				},
			],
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
			default: `1`,
			description: `Aspect ratio of the plot stack.`,
		},
		{
			name: `--chart-stack-min-block-size`,
			default: `0`,
			description: `Minimum block size of the plot stack.`,
		},
		{
			name: `--radar-ring-shadow`,
			default: `from --background-body`,
			description: `The colour of the shadow each ring plate casts on the one under it. It is black at an alpha that follows the page's lightness: deep on a dark page, light on a light one.`,
		},
	],
	events: [
		{
			name: `radar-chart:select`,
			data: {
				id: `string`,
				item: `object`,
				label: `string`,
				value: `number`,
				seriesId: `string`,
				series: `string`,
				index: `number`,
				mark: `string`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Rings`,
			body: `The web's rings are solid plates stacked from the outer one up. Each is the panel colour lifted a step further toward white, so the web rises toward its centre in terraces in every theme. Each plate has a light rim on its upper edge and casts a close and a soft shadow (--radar-ring-shadow) on the plate under it; a drop shadow takes its shape's own alpha, which is why the plates are opaque. The outer edge keeps the axis colour and frames the web; the inner edges are fainter.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `29bffd92ac2f69873992eeddfffa01b7709511f4d3a2063f54d33ded6200a308`,
			'index.css': `34aa5e535a2056c52c87a1a5ee65f5ee8dc0e486d413a8a484b339dce16d4cf7`,
			'index.js': `d7d1a7934d73d55fcde3985029ab81346edd916fe9fee960f4c3d0cb69321a0e`,
			'manifest.js': `3a307b0b60b72f2d635f05bcbf2b3d80deb5be97a45827c666a82e183886bcc6`,
		},
	},
};
export default manifest;
