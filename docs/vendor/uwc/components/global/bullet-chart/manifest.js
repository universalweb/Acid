/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `bullet-chart`,
	tag: `ui-bullet-chart`,
	className: `UIBulletChart`,
	dirName: `bullet-chart`,
	version: `1.1.3`,
	description: `Bullet graph: one row per measure — the value as a bar over qualitative ranges (poor → good), a target tick, and its own scale and value label.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-bullet-chart .state.items=\${[
    { label: 'Revenue', sublabel: 'YTD, $k', value: 270, target: 250, ranges: [150, 225, 300], unit: 'k' },
    { label: 'Profit', sublabel: 'margin', value: 22.5, target: 26, ranges: [20, 25, 30], unit: '%' },
  ]}></ui-bullet-chart>`,
			js: `  import { UIBulletChart } from './index.js';
  const host = new UIBulletChart({ items });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, sublabel?, value, target?, ranges?, min?, max?, unit?, color? }] — ranges are ascending thresholds; the band always spans the whole scale.`,
			sample: [
				{
					id: `speed`,
					label: `Speed`,
					value: 72,
					target: 80,
					ranges: [
						50,
						75,
						100,
					],
				},
				{
					id: `care`,
					label: `Care`,
					value: 64,
					target: 70,
					ranges: [
						40,
						70,
						100,
					],
				},
				{
					id: `reach`,
					label: `Reach`,
					value: 41,
					target: 60,
					ranges: [
						30,
						55,
						100,
					],
				},
			],
		},
		{
			name: `showValues`,
			type: `boolean`,
			default: `true`,
			description: `Value at the end of each row.`,
		},
		{
			name: `showTicks`,
			type: `boolean`,
			default: `true`,
			description: `Scale ticks under each band.`,
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the measure under the pointer.`,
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
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected mark's key, '' when none. A click on a mark toggles it; set it to select a mark from outside.`,
			values: [
				``,
				`speed`,
				`care`,
				`reach`,
			],
		},
		{
			name: `keyboard`,
			type: `boolean`,
			default: `true`,
			description: `false leaves the plot an image (role img) with no Tab stop.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--chart-bullet-target`,
			default: `var(--text-main)`,
			description: `Target tick colour.`,
		},
	],
	events: [
		{
			name: `bullet-chart:select`,
			data: {
				id: `string`,
				item: `object`,
				label: `string`,
				value: `number`,
				target: `number|null`,
				index: `number`,
				mark: `'measure'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `One-svg family`,
			body: `One-svg family with \`ui-waterfall-chart\`, \`ui-funnel-chart\`, \`ui-mekko-chart\`.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The role and the label sit on the plot, not the shell.`,
		},
	],
	related: [`ui-meter-group`, `ui-progress-bar`],
	author: `Universal Web`,
	date: `2026-11-25`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7e1fdfd6f923b440ad90068fa5417e8d8d1a306d18bca12d43092e5239de0725`,
			'index.css': `911d7c6b66ff99de5c5a75e3ec2c9ad1486217d93e8953c4bf94f1de3db0a6b6`,
			'index.js': `4260765efbad58b3de5938929511411ce1e9dab0c2b07d4dece177989160817e`,
			'manifest.js': `92937783158df866750773952054dbec67ffe28b81c74c2c3ebc11ea268d02f4`,
		},
	},
};
export default manifest;
