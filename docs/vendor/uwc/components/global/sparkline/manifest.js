/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `sparkline`,
	tag: `ui-sparkline`,
	className: `UISparkline`,
	dirName: `sparkline`,
	version: `1.3.2`,
	description: `ui-sparkline — A tiny trend line that sits in a line of text or a table cell. It is hand-rolled in SVG (zero-dep, no build). Feed it a number series; it draws a line, optionally filled into an area. Stretches to its box via preserveAspectRatio="none" + non-scaling-stroke (crisp 1.5px line at any width). A hover anywhere snaps the guides to the nearest value, and a click selects it. crosshair none leaves a chart behind other content to its own dots. The KPI-card gateway.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-sparkline .state.values=\${[4, 7, 5, 9, 8, 12]} .state.variant=\${'area'}
    .state.aria=\${{ label: 'Weekly sales' }}></ui-sparkline>`,
			js: `  import { UISparkline } from './index.js';
  const host = new UISparkline({ values: [4, 7, 5, 9, 8, 12], aria: { label: 'Weekly sales' } });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `values`,
			type: `array`,
			default: `[]`,
			description: `The number series. A non-number reads as 0.`,
			sample: [
				4,
				7,
				5,
				9,
				8,
				12,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'line'`,
			description: `area fills under the line. Any other word draws the line only.`,
			values: [`line`, `area`],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The line colour. Any other word, including none, paints accent.`,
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
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. An empty aria leaves the chart unnamed. aria.label names it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The chart name. Empty leaves the chart unnamed.`,
				},
			],
		},
		{
			name: `showTips`,
			type: `boolean`,
			default: `true`,
			description: `A tooltip on each point. Points stay clickable either way.`,
		},
		{
			name: `crosshair`,
			type: `string`,
			default: `'both'`,
			description: `A hover snaps to the nearest value and shows its guides and tooltip. A click selects that value. none leaves each value to its own dot. Any other word draws both guides. The guides glide from one key to the next.`,
			values: [
				`both`,
				`x`,
				`y`,
				`none`,
			],
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected point's key (p and its index). Empty is none. A click selects the snapped value and a second click clears it.`,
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
			name: `--spark-color`,
			default: `the tone's colour`,
			description: `Draws the whole sparkline in a colour of the host's own, and wins over tone. A Metro tile's trend sets its hue here.`,
		},
		{
			name: `--spark-area-mix`,
			default: `18%`,
			description: `How much of the colour the area under the line takes.`,
		},
	],
	events: [
		{
			name: `sparkline:select`,
			data: {
				id: `string (the point's index)`,
				item: `* (the caller's value)`,
				label: `string (index + 1)`,
				value: `number`,
				index: `number`,
				mark: `'point'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `Points are this.partial HTML dots (not SVG circles — preserveAspectRatio none would squash them) with framework tooltip=.

\`crosshair\` is \`both\`, \`x\`, \`y\` or \`none\`. A hover anywhere over the line snaps to the nearest value, with its tooltip, and a click selects it. \`sparkline:select\` carries \`id\`, \`item\`, \`label\`, \`value\`, \`index\`, \`mark\` \`'point'\` and \`selected\`. \`static crosshairFit\` is \`'none'\`: the line stretches to its box, and the guides stretch with it. A chart behind other content, including a metric card, sets \`crosshair\` to \`'none'\`.`,
		},
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is the crosshair while the crosshair is on, and a dashed ring when it is off. The reading adds the mark's place, as in "12.4, 1 of 3".`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `afc98b5febc2fa1233706574d238d21c2474abb00b12c32ef64d037a49acf580`,
			'index.css': `8344539b808dd264872f08e948a279811d87de7923dd164fc2acfb3d3530b6e5`,
			'index.js': `e7484d25afe6047215725a5fa05d877c3ac73920dd653613993362c3c716a99f`,
			'manifest.js': `6b96bbf613fb37325a1639eb1cd5e7ffe0b9925655f759b7adbe78ec4d63af26`,
		},
	},
};
export default manifest;
