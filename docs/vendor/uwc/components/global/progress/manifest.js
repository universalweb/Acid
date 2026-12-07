/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `progress-bar`,
	tag: `ui-progress-bar`,
	className: `UIProgressBar`,
	dirName: `progress-bar`,
	version: `1.1.11`,
	description: `Linear progress bar. Determinate fill, segmented tracks, and indeterminate motion. ProgressLoader contract. With showValue off the bar reserves no room for a readout and draws at its own height. ramp heat warms the fill as the value climbs, and valueTooltip puts the exact percent in the track tooltip. label is the painted caption and the default accessible name, or Progress when the caption is empty. aria.label overrides the name. valuemin, valuemax, valuenow and valuetext stay owned.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-progress-bar .state.value=\${62} .state.label=\${'Upload'}></ui-progress-bar>`,
			js: `  import { UIProgressBar } from './index.js';
  const host = new UIProgressBar({
    value: 62,
    label: 'Upload',
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `The fill, between min and max. A value that is not a number reads as empty. null is indeterminate.`,
			sample: 62,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `The low end of value. A value that is not a number reads as 0.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `The high end of value. A value that is not a number reads as 100. A max that is not above min becomes min plus 1.`,
		},
		{
			name: `indeterminate`,
			type: `boolean`,
			default: `false`,
			description: `The bar sweeps and reports no value. value null does the same.`,
		},
		{
			name: `animated`,
			type: `boolean`,
			default: `true`,
			description: `The fill and an indeterminate sweep move. false paints them still.`,
		},
		{
			name: `running`,
			type: `boolean`,
			default: `true`,
			description: `An indeterminate sweep runs. false holds it.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The fill. Empty is accent. cyan is accent. Any other word is set and paints the default fill, the same cyan.`,
			values: [
				``,
				`primary`,
				`accent`,
				`success`,
				`danger`,
				`warning`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The track height. xs is a hairline. Empty and any other word are md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'solid'`,
			description: `The fill's motion. Empty and any other word are solid.`,
			values: [
				`solid`,
				`striped`,
				`glow`,
				`pulse`,
				`liquid`,
			],
		},
		{
			name: `segmentShape`,
			type: `string`,
			default: `'none'`,
			description: `none is one continuous bar. The other shapes are a row of segments. Empty and any other word are none.`,
			values: [
				`none`,
				`circle`,
				`round`,
				`square`,
				`triangle`,
			],
		},
		{
			name: `segments`,
			type: `number`,
			default: `12`,
			description: `How many segments a shaped track draws. The bar uses 1 to 48.`,
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `true`,
			description: `The percent readout. false reserves no room for it and the bar draws at its own height.`,
		},
		{
			name: `valuePosition`,
			type: `string`,
			default: `'auto'`,
			description: `Where the readout sits. follow rides above the fill. inside-follow rides inside it. Empty and any other word are auto. showValue false reserves no place.`,
			values: [
				`auto`,
				`center`,
				`start`,
				`end`,
				`above`,
				`follow`,
				`inside-follow`,
			],
		},
		{
			name: `trackFit`,
			type: `string`,
			default: `'content'`,
			description: `A shaped track hugs its segments, or fill stretches them. Empty and any other word are content. A continuous bar always fills.`,
			values: [`content`, `fill`],
		},
		{
			name: `label`,
			type: `string`,
			default: ``,
			description: `Painted caption. Also the accessible name when aria.label is empty.`,
			sample: `Upload`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. aria.label overrides the caption name. valuemin, valuemax, valuenow and valuetext stay owned.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The bar name. Empty keeps the caption, or Progress.`,
				},
			],
		},
		{
			name: `ramp`,
			type: `string`,
			default: `''`,
			description: `heat warms the fill as the value climbs: the text colour up to half, then blue, yellow and orange, and red from 90%. The colour eases with the fill. Segments take the same colour. Empty and any other word keep the tone.`,
			values: [``, `heat`],
		},
		{
			name: `tooltip`,
			type: `string|ComponentPartialTemplate|ComponentHTMLTemplate|Element`,
			default: `''`,
			description: `Hover hint on the track. Text, or rich content for a hover card.`,
		},
		{
			name: `valueTooltip`,
			type: `boolean`,
			default: `false`,
			description: `Adds the exact percent, to one decimal, to the track tooltip: 36.4% alone, or Context · 36.4% after tooltip text. Rich content and an indeterminate bar are left as they are. Pair it with showValue false to move the readout off the bar.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--ramp-color-0`,
			description: `With ramp heat: the colour below the first stop. --ramp-color-1 to --ramp-color-4 and --ramp-stop-0 to --ramp-stop-4 move the rest of the ramp. Set them on the bar or an ancestor. The ramp lives in util-surface.css; see docs/library/styles/heat-ramp.md.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Heat ramp`,
			body: `ramp heat sets data-ramp on the bar and the fill ratio as --ramp-level, so the core ramp in util-surface.css computes the fill. The defaults hold the text colour up to 50%, reach blue at 60%, yellow at 70%, orange at 80%, and red at 90%, and stay red to 100%. --ramp-level is a registered number, and the bar transitions it on the fill's own curve, so a jump from 40% to 95% runs through blue, yellow and orange on the way rather than cutting straight to red. Reduced motion drops the transition. The tone is ignored while the ramp is on.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f5d3af627cfb51d845c6fb0e9fe9a2611c197f3dfee5a2abcb77bfbc98edf6e0`,
			'index.css': `b35cce8b9b1540c5c01d7fcc76869ca910ddfef842b0bdd93968dd198bae3a6f`,
			'index.js': `43b432f4f65678033ac4eff1316de5599600e884f89da6f27b298465d8039a20`,
			'manifest.js': `b3336eb0ba6f6040a0dba26c0ad8d9c8b64958fbf8a8510215ebf43434c20651`,
		},
	},
};
export default manifest;
