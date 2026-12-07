/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `bubble-chart`,
	tag: `ui-bubble-chart`,
	className: `UIBubbleChart`,
	dirName: `bubble-chart`,
	version: `1.2.1`,
	description: `A bubble chart: points on two measures, with a third measure in each bubble's size. It builds on ui-scatter-chart points: bubble area follows size (square-root radius), with see-through fills and labels inside bubbles that fit them. Hover shows X and Y guide lines snapped to the nearest point, with its tooltip; a click anywhere in the plot selects that point. The guides glide from one key to the next, and the layer fades in and out.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-bubble-chart .state.series=\${[
    { label: 'Asia', points: [{ label: 'India', x: 2.5, y: 70, size: 1430 }, { label: 'Japan', x: 34, y: 84, size: 124 }] },
  ]} .state.sizeLabel=\${'population (M)'}></ui-bubble-chart>`,
			js: `  import { UIBubbleChart } from './index.js';
  const host = new UIBubbleChart({ series, sizeLabel: 'population (M)' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `minBubbleRadius`,
			type: `number`,
			default: `5`,
			description: `Smallest radius, so a tiny size stays visible.`,
		},
		{
			name: `maxBubbleRadius`,
			type: `number`,
			default: `28`,
			description: `Radius of the largest size.`,
		},
		{
			name: `showLabels`,
			type: `boolean`,
			default: `true`,
			description: `Point labels inside bubbles that fit them.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `bubble-chart:select`,
			data: {
				id: `string (the point's id, else seriesId:index)`,
				item: `object`,
				seriesId: `string`,
				series: `string`,
				label: `string`,
				x: `number`,
				y: `number`,
				size: `number|null`,
				index: `number`,
				mark: `'point'`,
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
	related: [`ui-scatter-chart`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9816453372a523d544b2d108a9f2c3a4ba3440bcf1f1e68c7bc757877351ea52`,
			'index.css': `3dc2b7be70d84b3dafddf26e172fe8e0509fa79bb0177c874ae3571d33451761`,
			'index.js': `67b0f4585fb76d2ef52837b16f0ebeea9015995c595948e58e03ac680cc005cb`,
			'manifest.js': `78fd7c5d88ce3e00ba0dda2af48e769c0a6ee48e73a9abd8973a03c585790d34`,
		},
	},
};
export default manifest;
