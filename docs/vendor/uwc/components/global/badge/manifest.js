/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `badge`,
	tag: `ui-badge`,
	className: `UIBadge`,
	dirName: `badge`,
	version: `1.4.0`,
	description: `A short status or count label. Tone, size, and surface set the face. A dot is a mark beside the label. A long label is cut with an ellipsis, so the badge never grows past its box, and while it is cut its tooltip holds the whole label; a tooltip of its own says more and always shows. It does not animate unless asked: intro plays a core intro once, and pulseOnChange pulses a changed label.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-badge .state.label=\${'New'} .state.tone=\${'info'}></ui-badge>`,
			js: ``,
		},
		{
			title: `A count`,
			html: `<ui-badge
  .state.dot=\${true}
  .state.label=\${'3'}
  .state.size=\${'sm'}
  .state.tone=\${'danger'}></ui-badge>`,
			js: ``,
		},
		{
			title: `A live count that springs in and pulses`,
			html: `<ui-badge
  .state.label=\${'12'}
  .state.tone=\${'info'}
  .state.intro=\${'spring-in'}
  .state.pulseOnChange=\${true}></ui-badge>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `dot`,
			type: `boolean`,
			default: `false`,
			description: `Draws a mark beside the label. With no label the badge is the mark itself: a round dot one em across, filled in its tone.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The text. A label wider than the badge's box ends in an ellipsis and never grows the box; hovering a cut label shows the whole text.`,
			sample: `New`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Words on hover that say more than the label, always shown. Empty makes the badge repeat its label on hover, and only while the label is cut.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Any other word sets no size step.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Any other word sets no tone.`,
			values: [
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
		},
		{
			name: `surface`,
			type: `string`,
			default: `'solid'`,
			description: `solid is the tone's see-through tint. glass is the popup glass with a shadow. opaque is a dark grey plate that reads over any fill (a hue that changes under it, a tint, a photo): nothing shows through, so it takes no blur. The plate is a picture ground (data-picture-ground): its neutral ink is light and a tone takes its picture step in every theme, and a tone keeps its rim. bold is a solid fill in a palette hue, written in the palette's one dark ink, the face of a launcher tile: a tone picks its palette step, and neutral or any other tone takes a light grey. contrast is bold whose neutral follows the theme: the theme's text colour as the fill and its page colour as the ink, so a light theme gets a dark plate and a dark theme a light one. A hue keeps its bold step. Empty is solid. Any other word draws the solid face.`,
			values: [
				`solid`,
				`glass`,
				`opaque`,
				`bold`,
				`contrast`,
			],
		},
		{
			name: `intro`,
			type: `string`,
			default: `''`,
			description: `A core intro animation, named without its animation- prefix, played once on first paint. spring-in is the badge's springy pop. Empty plays none. Any other animation- name works.`,
			values: [
				``,
				`spring-in`,
				`pop-in`,
				`fade-in`,
				`zoom-in`,
			],
		},
		{
			name: `pulseOnChange`,
			type: `boolean`,
			default: `false`,
			description: `A later change of a label that was not empty pulses the badge once.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--badge-neutral-bg`,
			default: `color-mix(in oklab, var(--text-main) 8%, transparent)`,
			description: `Fill of the neutral tone.`,
		},
		{
			name: `--badge-neutral-border`,
			default: `color-mix(in oklab, var(--text-main) 15%, transparent)`,
			description: `Border of the neutral tone.`,
		},
		{
			name: `--badge-neutral-text`,
			default: `currentColor`,
			description: `Text of the neutral tone.`,
		},
		{
			name: `--badge-opaque-bg`,
			default: `oklch(0.23 0 0)`,
			description: `The plate of surface opaque.`,
		},
		{
			name: `--badge-opaque-border`,
			default: `oklch(0.34 0 0)`,
			description: `The rim of a neutral opaque badge. A tone keeps its own rim.`,
		},
		{
			name: `--badge-opaque-text`,
			default: `var(--text-main)`,
			description: `The ink of a neutral opaque badge. Unset, it is the picture ground's light ink, because it cannot borrow the colour under it.`,
		},
		{
			name: `--badge-bold-fill`,
			default: `the tone's palette step`,
			description: `The fill of surface bold. An owner hands its own hue down through it, as a launcher tile does.`,
		},
		{
			name: `--badge-bold-ink`,
			default: `oklch(0.2 0.02 250)`,
			description: `The ink of surface bold. Every palette step shares one lightness, so this one ink reads on each.`,
		},
		{
			name: `--badge-contrast-fill`,
			default: `var(--text-main)`,
			description: `The fill of a neutral contrast badge: the theme's text colour.`,
		},
		{
			name: `--badge-contrast-ink`,
			default: `var(--background-body)`,
			description: `The ink of a neutral contrast badge: the theme's page colour.`,
		},
		{
			name: `--badge-glass-filter`,
			default: `blur(3px)`,
			description: `The backdrop filter on the face. Every tone is a see-through tint, so what shows through it is slightly blurred. styles/variables.css sets it from --slight-glass-filter; a heavier blur frosts it more (a mark over a still sets blur(0.5rem)), and none turns it off. The glass surface keeps the popup frost. Reduced motion leaves the frost.`,
		},
	],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-24`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `706234b02bb0be5225d086917b4a2adf56542afb8a1979872d2b8aae30d5b9f8`,
			'index.css': `4e5ec56ead24a9a18abcb8907487efaabd9e3f052350f1ae93f3692071418a1f`,
			'index.js': `da18e8d1325ade2fe2ef5af5cd09345f6b7374a5ad1aff6f12d196fb8a965873`,
			'manifest.js': `e5afc2b8ae5521f565b65c138f07b2ff79b3d08e9e5111c8210a6337a45ed0b9`,
		},
	},
};
export default manifest;
