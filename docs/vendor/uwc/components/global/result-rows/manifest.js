/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `result-rows`,
	tag: `ui-result-rows`,
	className: `UIResultRows`,
	dirName: `result-rows`,
	version: `1.0.3`,
	description: `ui-result-rows — Benchmark results compared one per line, each bar scaled to the largest result. Each line is one ui-result-row per item, like the jsperf results list. Each item is { id, label, value, tone, verdict }; every bar scales to the largest value in the list. Tone success (fastest) / danger (slowest) / neutral. Assign a new items array to update live: rows are keyed by id and reused, so bars animate and figures roll, and a row whose item did not change still rescales when a new fastest arrives.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-result-rows .state.items=\${[
    { id: 'for', label: 'for-loop', value: 9410, tone: 'success', verdict: 'fastest' },
    { id: 'map', label: 'map', value: 6120, verdict: '1.54× slower' },
    { id: 'forEach', label: 'forEach', value: 4100, tone: 'danger', verdict: '2.30× slower' },
  ]}></ui-result-rows>`,
			js: `  import { UIResultRows } from './index.js';
  const host = new UIResultRows({
    items: [
      { id: 'for', label: 'for-loop', value: 9410, tone: 'success', verdict: 'fastest' },
      { id: 'map', label: 'map', value: 6120, verdict: '1.54× slower' },
    ],
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Results, one ui-result-row each: { id, label, value, tone, verdict }. Keyed by id, else by position. Replace the array to update. A write into an item in place is not seen. The list gives each row max, the largest value here.`,
			sample: [
				{
					id: `for`,
					label: `for-loop`,
					value: 9410,
					tone: `success`,
					verdict: `fastest`,
				},
				{
					id: `map`,
					label: `map`,
					value: 6120,
					verdict: `1.54× slower`,
				},
			],
		},
		{
			name: `unit`,
			type: `string`,
			default: `'ops/s'`,
			description: `Shown after every figure.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Scaling`,
			body: `The list's rowState gives every row max (the largest value in items) and the list's unit, and items or unit changing re-applies it to every mounted row. A row whose item object did not change is not patched by the list, so without that its bar would keep the old scale when another row becomes the fastest.`,
		},
		{
			title: `Layout`,
			body: `The list is a column with the static-list gap (sm), and it is the inline-size container its rows query: below 30rem each row folds onto two lines. A size container takes its width from its parent and has none of its own, so inside a shrink-to-fit parent (an inline-flex row, a fit-content box) give it a width.`,
		},
	],
	related: [`ui-result-row`, `ui-result-card`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `fc06c81b6141a27456ba31ad96702da0e26d78e3b1e1a3330a04fcd679bc6301`,
			'index.css': `a0f2e83e7eff84d3cee1e5b51013492ca566eb6c01af25d604329504074b70d7`,
			'index.js': `ec8346fa7629cbfa814f70642eeea2d89f3f9281ee6ab2c7d1fb388cbde3994b`,
			'manifest.js': `9db6075da12607e7980b6519124493be6302cb3016ec0520d6105530771385bf`,
		},
	},
};
export default manifest;
