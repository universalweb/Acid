/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `funnel-chart`,
	tag: `ui-funnel-chart`,
	className: `UIFunnelChart`,
	dirName: `funnel-chart`,
	version: `1.1.2`,
	description: `Funnel: stages as centred bars scaled to the widest stage; tapered necks carry the step conversion at 11px, and each stage reports its share of the first.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-funnel-chart .state.items=\${[
    { label: 'Visits', value: 12400 },
    { label: 'Add to cart', value: 2600 },
    { label: 'Purchase', value: 820 },
  ]}></ui-funnel-chart>`,
			js: `  import { UIFunnelChart } from './index.js';
  const host = new UIFunnelChart({ items });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `[{ id?, label, value }] — stages in order.`,
			sample: [
				{
					id: `see`,
					label: `Seen`,
					value: 1200,
				},
				{
					id: `try`,
					label: `Tried`,
					value: 640,
				},
				{
					id: `keep`,
					label: `Kept`,
					value: 210,
				},
			],
		},
		{
			name: `showConversion`,
			type: `boolean`,
			default: `true`,
			description: `Share of the first stage beside each bar and the step conversion on each neck. The step label is 11px.`,
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on the stage under the pointer.`,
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
				`see`,
				`try`,
				`keep`,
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
	cssVars: [],
	events: [
		{
			name: `funnel-chart:select`,
			data: {
				id: `string`,
				item: `object`,
				label: `string`,
				value: `number`,
				index: `number`,
				mark: `'stage'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `One-svg family`,
			body: `One-svg family with \`ui-bullet-chart\`, \`ui-waterfall-chart\`, \`ui-mekko-chart\`.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks in reading order: Left and Up step back, Right and Down step on, and the walk does not wrap. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The role and the label sit on the plot, not the shell.`,
		},
	],
	related: [`ui-bar-chart`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7a9b0781f64023c5a2d4a3ac04cd44ed496bbeeb3d3152850c4899544522c738`,
			'index.css': `6c5287afe5a68dda5c0ec91cb156caac9875c8c2c928e3b114f27cc679911c38`,
			'index.js': `77f94371069739d2d42188ec9a99f7a3fe38c9eaeb79ee6f9d692717fc4d30a5`,
			'manifest.js': `be7f2c55a118919b6d8c64510c749aa95db5239a66587e752416a93bbd945d64`,
		},
	},
};
export default manifest;
