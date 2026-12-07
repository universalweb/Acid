/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `aura`,
	tag: `ui-aura`,
	className: `UIAura`,
	dirName: `aura`,
	version: `2.0.0`,
	description: `A light on the element it holds: a ring of light that circles its edge (flowingBorder), or a soft light just outside it (glow), each in a style of its own.`,
	category: `base>layout>boxes`,
	tags: [
		`aura`,
		`glow`,
		`beam`,
		`border`,
		`light`,
	],
	examples: [
		{
			title: `Basic`,
			html: `  <ui-aura></ui-aura>`,
			js: `  import { UIAura } from './index.js';
  const host = new UIAura();
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `variant`,
			type: `string`,
			default: `'flowingBorder'`,
			values: [`flowingBorder`, `glow`],
			description: `The light. flowingBorder is a ring of light that circles the edge. glow is a soft light just outside the element. A ring style given here (beam, dual, rainbow, holo, gold or silver) is a flowingBorder in that style. Anything else is flowingBorder.`,
		},
		{
			name: `style`,
			type: `string`,
			default: `''`,
			values: [
				``,
				`beam`,
				`dual`,
				`pair`,
				`rainbow`,
				`holo`,
				`gold`,
				`silver`,
				`soft`,
			],
			description: `The look the variant draws. flowingBorder takes beam (its default, one tail), dual (two tails across from each other), pair, rainbow, holo, gold or silver. glow takes soft (its default, one colour), pair, rainbow, holo, gold or silver. Empty, and a word the variant does not draw, give the variant's default.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `How thick the band is and how far a glow reaches. Anything else is md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `''`,
			description: `A status tone for the light. Empty, and anything else, leaves the light untinted.`,
			values: [
				``,
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`neutral`,
			],
		},
		{
			name: `lit`,
			type: `string`,
			default: `'always'`,
			description: `When the light shows. hover shows it under a pointer or while focus is inside, and off hides it. Anything else is always.`,
			values: [
				`always`,
				`hover`,
				`off`,
			],
		},
		{
			name: `duration`,
			type: `number`,
			default: `0`,
			description: `One turn of the ring, or one orbit of the glow, in milliseconds. 0, and anything that is not a number above 0, keeps the style's own pace.`,
		},
		{
			name: `ring`,
			type: `string`,
			default: `'beam'`,
			values: [
				`beam`,
				`dual`,
				`pair`,
				`rainbow`,
				`holo`,
				`gold`,
				`silver`,
			],
			derived: true,
			description: `The ring style the band last showed. The aura writes it, so a ring fades out in its own style as the variant turns to glow.`,
		},
	],
	slots: [
		{
			name: `(default)`,
			description: `The element the light circles or glows around: a button, a card, any one element.`,
			sample: `<ui-button .state.text=\${'Get started'}></ui-button>`,
		},
	],
	cssVars: [
		{
			name: `--aura-color`,
			description: `One colour for the light. It wins over tone and the theme's colours in the beam, dual and pair rings and the soft and pair glows.`,
		},
		{
			name: `--aura-radius`,
			default: `var(--radius-md, 0.5rem)`,
			description: `The corner the light follows. Match the held element's own.`,
		},
		{
			name: `--aura-size`,
			description: `How thick the ring's band is, over the size step.`,
		},
		{
			name: `--aura-spread`,
			description: `How far the glow reaches, over the size step.`,
		},
		{
			name: `--aura-fill`,
			description: `The ground under the beam, dual and pair tails. Unset, a faint track.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Variants and styles`,
			body: `variant picks the light and style picks its look. Both lights are core recipes any box can carry, data-flow-border and data-glow. The ring sits in a band just outside the element and the glow is drawn past its edge, so the aura takes no room. The glow orbits the element and breathes, and nothing scales. prefers-reduced-motion holds the light still.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-25`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1960fb17384806b0149141ddfb774773cfc0693ba31d8e936a1152a816c7582e`,
			'index.css': `7e02c8d22a280bf4a6af678e659a7f9f812608e0740b9f872bc7d73ff79f946f`,
			'index.js': `792b562f6be8165868eaef751103f8d673805850bfa582ad5dda907126056637`,
			'manifest.js': `02f3abbbbdb5d3ce653f3ecd80d40a8303e32d762a068013f7f9817763817b4b`,
		},
	},
};
export default manifest;
