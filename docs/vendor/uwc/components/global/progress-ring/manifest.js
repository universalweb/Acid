/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `progress-ring`,
	tag: `ui-progress-ring`,
	className: `UIProgressRing`,
	dirName: `progress-ring`,
	version: `1.2.7`,
	description: `A circular progress ring, with an optional readout beside it. It is the circular ProgressLoader. Determinate arc, dashed/dots units, glow/spin/pulse, or an inline readout with the ring beside the number. The accessible name defaults to Progress. aria.label overrides it. valuemin, valuemax, valuenow and valuetext stay owned. label is not a state key.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-progress-ring .state.value=\${72}></ui-progress-ring>`,
			js: `  import { UIProgressRing } from './index.js';
  const host = new UIProgressRing({
    value: 72,
  });
  document.body.append(host);`,
		},
		{
			title: `Small inline`,
			html: `  <ui-progress-ring .state.value=\${50} .state.size=\${'sm'} .state.inline=\${true}></ui-progress-ring>`,
			js: `  import { UIProgressRing } from './index.js';
  const host = new UIProgressRing({
    value: 50,
    size: 'sm',
    inline: true,
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `Determinate progress on the min..max scale.`,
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
			description: `The ring sweeps and reports no value. value null does the same. The centre readout is left out.`,
		},
		{
			name: `animated`,
			type: `boolean`,
			default: `true`,
			description: `The sweep moves. false paints it still.`,
		},
		{
			name: `running`,
			type: `boolean`,
			default: `true`,
			description: `An indeterminate sweep runs. false holds it.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The box. sm is sized so 100% fits inside the hole. Empty and any other word are md. --ring-size overrides the box.`,
			values: [
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The arc. cyan is accent. current takes the surrounding text colour for the arc and track. Empty and any other word are accent. A met threshold wins over tone.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
				`primary`,
				`current`,
			],
		},
		{
			name: `inline`,
			type: `boolean`,
			default: `false`,
			description: `Place the ring beside the percentage on one line, size-matched to the text (50% ○). Same boolean as ui-field / ui-stack. CSS hook is data-ring-inline, not data-inline.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'solid'`,
			description: `solid is one arc. dashed and dots are a ring of marks. glow, spin and pulse are motion on the arc. Empty and any other word are solid.`,
			values: [
				`solid`,
				`dashed`,
				`dots`,
				`glow`,
				`spin`,
				`pulse`,
			],
		},
		{
			name: `thickness`,
			type: `number`,
			default: `8`,
			description: `Stroke width in SVG user units.`,
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `true`,
			description: `Centre (or inline) percentage readout. Left out while indeterminate.`,
		},
		{
			name: `thresholds`,
			type: `array`,
			default: `[]`,
			description: `Tone steps. Each is { at, tone }. The highest at the value has reached wins over tone. A rule with no tone cannot win. Ignored while indeterminate.`,
			fields: [
				{
					name: `at`,
					type: `number`,
					description: `The value this tone starts at.`,
				},
				{
					name: `tone`,
					type: `string`,
					description: `The tone from here. Empty cannot win.`,
				},
			],
		},
		{
			name: `unitCount`,
			type: `number`,
			default: `0`,
			description: `How many dashes or dots that face draws. 0 uses 24 dashes or 18 dots. A finite count of 4 or more clamps to 4–48. Below 4 uses the face's own count.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The name defaults to Progress. aria.label overrides it. valuemin, valuemax, valuenow and valuetext stay owned.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The ring name. Empty keeps Progress.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Optional centre content. Hidden overlay when inline is false; sits with the readout when inline is true.`,
		},
	],
	cssVars: [
		{
			name: `--ring-size`,
			description: `Override the size-token box. Ignored when inline — the ring is 1lh.`,
		},
	],
	events: [
		{
			name: `progress-loader:change`,
		},
	],
	sections: [
		{
			title: `Inline layout`,
			body: `state.inline (boolean, default false) — the house idiom shared with ui-field and ui-stack. When true the percentage sits in flow and the ring stands beside it at 1lh, reading 50% then the ring. The CSS flag is data-ring-inline so it cannot collide with layout-vocab data-inline. Size tokens no longer force a square. Most useful at size sm, valid at every size.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b24159f3683ee41c72441a687160e4675735472161ce8cb60c32ae75b9065559`,
			'index.css': `3ae9fdfb923caaa333c83ad6269dd6e0f6317eeffc48aced312348ba75f8550b`,
			'index.js': `9b5f04dc6494cb1de68d656d5f541e345ddcda2c38ebfa2fb564f619b2264b5f`,
			'manifest.js': `19de24af862a5e838be541b0a118fa2297699d67e4a713ce31033cb30b13a559`,
		},
	},
};
export default manifest;
