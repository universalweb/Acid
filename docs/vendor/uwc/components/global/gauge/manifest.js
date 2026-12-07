/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `gauge`,
	tag: `ui-gauge`,
	className: `UIGauge`,
	dirName: `gauge`,
	version: `1.0.11`,
	description: `ui-gauge — A semicircular dial with its reading under the arch. The readout is centred under the arch by default; below places it after the dial. The arcs carry the built-in tooltip. Distinct from ui-progress-ring. Real SVG template + bound attrs (sparkline pattern) — no ^html string builder. Live: .state.value eases via chartMotion. aria-valuenow stays on the target value (not mid-tween paint).`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-gauge .state.value=\${72} .state.label=\${'CPU'} .state.unit=\${'%'}
    .state.thresholds=\${[{ at: 80, tone: 'danger' }]}></ui-gauge>`,
			js: `  import { UIGauge } from './index.js';
  const host = new UIGauge({ value: 72, label: 'CPU', unit: '%' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `The reading; a change eases the arc to it.`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Range floor.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `Range ceiling.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Caption under the value when showLabel is on. The accessible name defaults to this, or Gauge.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. aria.label overrides the caption name. valuemin, valuemax and valuenow stay owned. Zero is a real reading.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name. It replaces the caption, or Gauge. The value keys stay owned.`,
				},
			],
		},
		{
			name: `unit`,
			type: `string`,
			default: `''`,
			description: `Suffix on the value text.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `The arc tone when no threshold matches. Any other word is accent.`,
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
			name: `thresholds`,
			type: `array`,
			default: `[]`,
			description: `[{ at, tone }]: the highest \`at\` the value reaches picks the tone.`,
		},
		{
			name: `readoutPosition`,
			type: `string`,
			default: `'overlay'`,
			description: `overlay centres the value and the label under the arch. below places them after the dial. Any other word is overlay.`,
			values: [`overlay`, `below`],
		},
		{
			name: `showTip`,
			type: `boolean`,
			default: `true`,
			description: `Hover tooltip on the arcs: label, value, and percent of the range. False leaves it empty, which shows none.`,
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `true`,
			description: `The reading under the arch, or after the dial. false hides it.`,
		},
		{
			name: `showLabel`,
			type: `boolean`,
			default: `true`,
			description: `The caption under the reading. false hides it, and an empty label hides it too.`,
		},
		{
			name: `animate`,
			type: `boolean`,
			default: `true`,
			description: `Tweens a value change. false paints the next reading at once.`,
		},
		{
			name: `motionMs`,
			type: `number`,
			default: `480`,
			description: `Tween length in milliseconds.`,
		},
		{
			name: `selectedId`,
			type: `string`,
			default: `''`,
			description: `'value' while the value arc is selected, '' when none. A click on the arcs toggles it.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `gauge:select`,
			data: {
				id: `'value'`,
				item: `null`,
				label: `string`,
				value: `number (the target, not a mid-tween paint)`,
				min: `number`,
				max: `number`,
				pct: `number (0-100 of the range)`,
				index: `0`,
				mark: `'value'`,
				selected: `boolean`,
			},
		},
	],
	sections: [
		{
			title: `Keyboard`,
			body: `There is no key walk. The gauge is one role="meter" value, and an application role would stop screen readers reading the value.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9afed4ba550ecd3b6710f5f60a987773df2ba8ec98c517b12fe79556f064c75b`,
			'index.css': `9c711737eeae18824d8f6879c3b9f052e402a5d0809b9516ca5757260835792d`,
			'index.js': `13f7bf81f3a87dcbe4460eafbf8aa89ebbbf3c70bc06c76ac35a63e08b21ce6d`,
			'manifest.js': `a854ac94de80a9918d2cb7cf8d89035dc21536dbe7c00389ee351776f577a27c`,
		},
	},
};
export default manifest;
