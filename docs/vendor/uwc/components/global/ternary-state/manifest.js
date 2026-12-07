/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ternary-state`,
	tag: `ui-ternary-state`,
	className: `UITernaryState`,
	dirName: `ternary-state`,
	version: `2.1.2`,
	description: `A three-way choice between positive, negative and neutral, shown as one segmented control. It is a pick built on ui-tabs (pill, toggleActive). Positive / negative / neutral map to tab ids. There is no separate arbitrary-N ternary tag — ui-tabs already handles arbitrary N.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-ternary-state
    .state.display=\${'icon-label'}
    .state.positiveLabel=\${'Pass'}
    .state.negativeLabel=\${'Fail'}
    .state.neutralLabel=\${'Flag'}
    .state.value=\${this.state.review}
    @ternary-state:change=\${this.handleReview}></ui-ternary-state>`,
			js: `  import { UITernaryState } from './index.js';
  const host = new UITernaryState({
    positiveLabel: 'Pass',
    negativeLabel: 'Fail',
    neutralLabel: 'Flag',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `string`,
			default: `null`,
			description: `Selected plate id, or null when a second press has collapsed the strip. el.value reads and writes it; a write sends no event.`,
			sample: `positive`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `positiveLabel`,
			type: `string`,
			default: `''`,
			description: `Words on the positive plate. Empty keeps positiveValue.`,
			sample: `Pass`,
		},
		{
			name: `negativeLabel`,
			type: `string`,
			default: `''`,
			description: `Words on the negative plate. Empty keeps negativeValue.`,
			sample: `Fail`,
		},
		{
			name: `neutralLabel`,
			type: `string`,
			default: `''`,
			description: `Words on the neutral plate. Empty keeps neutralValue.`,
			sample: `Flag`,
		},
		{
			name: `positiveValue`,
			type: `string`,
			default: `'positive'`,
			description: `The id a positive pick writes. The plate shows it when positiveLabel is empty.`,
		},
		{
			name: `negativeValue`,
			type: `string`,
			default: `'negative'`,
			description: `The id a negative pick writes. The plate shows it when negativeLabel is empty.`,
		},
		{
			name: `neutralValue`,
			type: `string`,
			default: `'neutral'`,
			description: `The id a neutral pick writes. The plate shows it when neutralLabel is empty.`,
		},
		{
			name: `positiveColor`,
			type: `string`,
			default: `''`,
			description: `A CSS colour for the positive plate. Empty keeps the success tone.`,
		},
		{
			name: `negativeColor`,
			type: `string`,
			default: `''`,
			description: `A CSS colour for the negative plate. Empty keeps the danger tone.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
		},
		{
			name: `neutralColor`,
			type: `string`,
			default: `''`,
			description: `A CSS colour for the neutral plate. Empty keeps the warning tone.`,
			values: [
				``,
				`var(--color-success)`,
				`var(--color-danger)`,
				`var(--color-accent)`,
				`oklch(0.78 0.12 230)`,
			],
		},
		{
			name: `display`,
			type: `string`,
			default: `'label'`,
			description: `label shows the words. icon hands each plate to the pill tab's icon circle: the same room round the glyph, and the pill on the picked one is that circle. icon-label shows both. Any other word is label.`,
			values: [
				`label`,
				`icon`,
				`icon-label`,
			],
		},
		{
			name: `colorTarget`,
			type: `string`,
			default: `'fill'`,
			description: `Where a plate colour lands. fill paints the indicator. icon paints the glyph and leaves the indicator. Any other word is fill.`,
			values: [`fill`, `icon`],
		},
		{
			name: `positiveIcon`,
			type: `string`,
			default: `''`,
			description: `Glyph on the positive plate when display is not label. Empty keeps the positive mark.`,
			values: [
				``,
				`check`,
				`x`,
				`minus`,
				`circle`,
			],
			off: [
				{
					when: {
						display: [`label`],
					},
					reason: `Only when the plates show an icon.`,
				},
			],
		},
		{
			name: `negativeIcon`,
			type: `string`,
			default: `''`,
			description: `Glyph on the negative plate when display is not label. Empty keeps the negative mark.`,
			values: [
				``,
				`check`,
				`x`,
				`minus`,
				`circle`,
			],
			off: [
				{
					when: {
						display: [`label`],
					},
					reason: `Only when the plates show an icon.`,
				},
			],
		},
		{
			name: `neutralIcon`,
			type: `string`,
			default: `''`,
			description: `Glyph on the neutral plate when display is not label. Empty keeps the partial mark.`,
			values: [
				``,
				`check`,
				`x`,
				`minus`,
				`circle`,
			],
			off: [
				{
					when: {
						display: [`label`],
					},
					reason: `Only when the plates show an icon.`,
				},
			],
		},
		{
			name: `indicatorMotion`,
			type: `string`,
			default: `'slide'`,
			description: `Handed to the inner ui-tabs. slide moves the pill as one box. stretch leads with the edge the plate travels toward. Any other word is slide. The tone still eases.`,
			values: [`slide`, `stretch`],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named strip publishes the selected plate id, and nothing while value is null.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects a strip with no plate selected.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks every plate. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ternary-state:change`,
			data: {
				value: `string`,
			},
		},
	],
	sections: [
		{
			title: `ui-tabs mapping`,
			body: `There is no separate arbitrary-N ternary tag. \`ui-ternary-state\` is three labeled plates on \`ui-tabs\` (\`variant:'pill'\`, \`toggleActive\`, \`contentMode:'remote'\`). Positive / negative / neutral map to tab ids (override via \`*Value\` keys). For N ≠ 3, use \`ui-tabs\` directly.`,
		},
		{
			title: `CYCLE vs PICK`,
			body: `These controls look similar (a box or a chip that holds a value) and are not the same machine.

- **CYCLE** — one control; click advances an ordered pointer. The other states are hidden. \`ui-checkbox\` (\`cycle: 'binary' | 'tri' | 'quad'\`) is this machine. \`ui-switch\` is a paint/role preset of it. \`ui-tri-state-checkbox\` is a second cycle with a different 3-set (\`null → false → true\`), not \`cycle:'tri'\`.
- **PICK** — N options stay visible; click selects one. \`ui-tabs\` is this machine for arbitrary N. \`ui-ternary-state\` is the 3-key preset on \`ui-tabs\` (pill, \`toggleActive\`). \`ui-radio-group\` / \`ui-toggle-group\` are also pick, with different ARIA hosts.

There is no shared root component. An undocumented equivalence reads as a missing tag — it is not. Anyone wanting "an arbitrary-state component like ternary" wants \`ui-tabs\`.`,
		},
		{
			title: `Form`,
			body: `Extends FormControl. A named strip publishes the selected plate id, and nothing while value is null; required then sets valueMissing. A reset puts back the value it held when it connected. The validity anchor is the active plate's button, else the first plate's.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `d271149307279c33f9f8ce476c459cf55f1309592f8ea0f832dd2df5de28eb72`,
			'index.css': `2abfcad2751bf13c918ef277e929bec73ad29087bc672ad1139e5318d894f3cf`,
			'index.js': `0434cf71e54f8c105d735980eed2760d6d3c605444f45bcbdb6746b804f2827e`,
			'manifest.js': `ec74e384da2ddc27bd2893148899095b07314956707e4add0748eb75ad1daa29`,
		},
	},
};
export default manifest;
