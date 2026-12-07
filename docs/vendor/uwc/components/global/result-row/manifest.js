/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `result-row`,
	tag: `ui-result-row`,
	className: `UIResultRow`,
	dirName: `result-row`,
	version: `1.0.4`,
	description: `ui-result-row — One benchmark result on its own line: the case name, a bar scaled to the largest result, its figure and a verdict. It is the sub-item ui-result-rows paints for each item, with a ui-progress-bar scaled to max and the figure as ui-animated-number with its unit. Tone success (fastest) / danger (slowest) / neutral colours the name, bar and verdict; the bar paints neutral in the accent. A value of zero or less shows a dash. A live update animates the bar and rolls the figure. Below 30rem of its query container it folds onto two lines.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-result-row
    .state.label=\${'wrapCall'}
    .state.value=\${307571501}
    .state.max=\${749425195}
    .state.verdict=\${'2.44× slower'}></ui-result-row>`,
			js: `  import { UIResultRow } from './index.js';
  const host = new UIResultRow({
    label: 'wrapArg',
    value: 749425195,
    tone: 'success',
    verdict: 'fastest',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The row key when a list owns the row.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The case name. Truncated with an ellipsis when it does not fit its track.`,
			sample: `for-loop`,
		},
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `The figure: operations per second, or whatever unit names. Zero, negative or a value that is not a number shows a dash and an empty bar.`,
			sample: 9410,
		},
		{
			name: `max`,
			type: `number`,
			default: `0`,
			description: `The largest value in the row's group. The bar fills value / max. 0 scales the bar to the row's own value, so a lone row is full. ui-result-rows sets it. The row does not.`,
		},
		{
			name: `unit`,
			type: `string`,
			default: `'ops/s'`,
			description: `Shown after the figure. ui-result-rows sets it.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `success is the fastest and danger the slowest. Empty and any other word are neutral. A neutral row's bar paints accent.`,
			values: [
				`success`,
				`danger`,
				`neutral`,
			],
		},
		{
			name: `verdict`,
			type: `string`,
			default: `''`,
			description: `The trailing word, such as fastest or 2.44× slower.`,
			sample: `fastest`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Live updates`,
			body: `Each new value moves the ui-progress-bar fill (0.55s) and rolls the ui-animated-number figure from the number on screen. A tone change eases the name and verdict colours. The row is reused, not re-mounted: assign new state, or pass a new item through ui-result-rows. Reduced motion turns the motion off.`,
		},
		{
			title: `Layout`,
			body: `A data-grid row: name minmax(6rem, 1.4fr), bar minmax(3.75rem, 3fr), figure minmax(19ch, auto), verdict minmax(13ch, auto). The figure and verdict floors fit a ten-digit figure with its unit and a two-digit "N.NN× slower", so the rows of a group share their track widths and the bars line up. Below 30rem of its query container the row folds onto two lines: name and figure, then bar and verdict. Inside ui-result-rows that container is the list.`,
		},
	],
	related: [
		`ui-result-rows`,
		`ui-result-card`,
		`ui-progress-bar`,
		`ui-animated-number`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3b7fab60b4d4a9b71ac0b862e3d64c75a52eae7f6542427b6d040b6f2c8f3bee`,
			'index.css': `2e12257b59278d2912cdb151fa9e12c2f3bb92507a6f5c45950e318462ba89c7`,
			'index.js': `1bc2ce1d91c8672c2da7784784155407b202cb32b322f08450f8b9304c6dbdc4`,
			'manifest.js': `3ad0503e8fdf4b4250989f4b1a76918043e2b18807938b28b285ec5d94144191`,
		},
	},
};
export default manifest;
