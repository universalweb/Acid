/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `spark-track`,
	tag: `ui-spark-track`,
	className: `UISparkTrack`,
	dirName: `spark-track`,
	version: `1.1.3`,
	description: `ui-spark-track — A heat strip with one cell per timing sample, coloured from slowest to fastest. It mirrors jsperf's \`.tp-spark-track\`. Each cell is one timing sample in run order; colour mixes danger→success by rank in the series. Not a polyline (ui-sparkline) and not a tab strip (ui-tracker).`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-spark-track .state.label=\${'Runs'} .state.scaleLabel=\${'ms'}
    .state.values=\${[12.4, 11.8, 13.1, 12.0, 11.6]}></ui-spark-track>`,
			js: `  import { UISparkTrack } from './index.js';
  const host = new UISparkTrack({ label: 'Runs', values: [12.4, 11.8, 13.1] });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `values`,
			type: `array`,
			default: `[]`,
			description: `The samples in run order; a non-number paints as the lowest rank.`,
			sample: [
				12.4,
				11.8,
				13.1,
				12,
				11.6,
			],
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Leading caption. The accessible name defaults to this, or sample track.`,
			sample: `Runs`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. aria.label overrides the caption name.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The track name. Empty keeps the caption, or sample track.`,
				},
			],
		},
		{
			name: `scaleLabel`,
			type: `string`,
			default: `''`,
			description: `Trailing caption, such as the unit.`,
			sample: `ms`,
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `The selected cell's key (c<index>), '' when none. A click on a cell toggles it.`,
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
			name: `spark-track:select`,
			data: {
				id: `string (the sample's index)`,
				item: `* (the caller's value)`,
				label: `string (index + 1)`,
				value: `number|null`,
				index: `number`,
				mark: `'cell'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Keyboard`,
			body: `The plot is one Tab stop. The arrows walk the marks: Left and Right move along a series, and Up and Down move to the mark above or below at that place. Home and End go to the first and last mark. Enter or Space selects or clears the mark under the cursor and sends the same select event as a press. Escape or leaving the plot puts the cursor away. A live region reads the mark, and it names the mark with tooltips off too. The cursor is a dashed ring. The reading adds the mark's place, as in "12.4, 1 of 3".`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `847af9e4b6bc6fba5c18248bcd374c9da70fe6e30d291a47db003ba4b386b5d9`,
			'index.css': `18c765bb9ea6e36490c79a8a43b08c53ce5d422d6a5c8c02a5a042f93decb6a8`,
			'index.js': `c78a5f10bf82cde7f1ce3a43e0584a9e577911e58ebb25a6178c221681871e20`,
			'manifest.js': `2fd3ce32bb54c9fb8e87aa5debcef10ea70b23d4da14f3e023d9b1c8b3c93cf9`,
		},
	},
};
export default manifest;
