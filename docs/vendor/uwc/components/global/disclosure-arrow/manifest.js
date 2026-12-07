/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `disclosure-arrow`,
	tag: `ui-disclosure-arrow`,
	className: `UIDisclosureArrow`,
	dirName: `disclosure-arrow`,
	version: `1.0.3`,
	quickDemo: `true`,
	description: `ui-disclosure-arrow — disclosure caret for trees and expandable rows. A chevron that points to the inline end while closed and turns a quarter to point down when expanded. It turns with rotate, not a path morph, so every current engine animates it.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-button .state.variant=\${'ghost'} .state.tone=\${'muted'} .state.size=\${'sm'}
    .state.aria=\${this.caretAria} @button:click=\${this.toggle}>
    <ui-disclosure-arrow slot="lead" .state.expanded=\${this.state.open}></ui-disclosure-arrow>
  </ui-button>
  <!-- caretAria() returns { label: this.state.open ? 'Collapse' : 'Expand' } -->`,
			js: `  import { UIDisclosureArrow } from './index.js';
  const arrow = new UIDisclosureArrow({ expanded: true });
  document.body.append(arrow);`,
		},
	],
	attributes: [
		{
			name: `expanded`,
			type: `boolean`,
			default: `false`,
			description: `Turns the chevron a quarter to point down. Mirrored to the host's data-expanded.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `ui-icon size of the chevron. Empty is sm. Any other word is set on the icon and draws no step.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Turn`,
			body: `The chevron turns with rotate over --duration-base on --ease-in-out, so it animates in every current engine. ui-invert-arrow morphs its path through the CSS d property instead, which Safari ignores. Under prefers-reduced-motion the turn is instant. Right to left, the closed chevron points left and the turn runs the other way, still ending down.`,
		},
		{
			title: `Use`,
			body: `The arrow is decorative: put it inside the control that toggles, and name that control (Expand or Collapse plus the item). It has no events; the owner writes expanded.`,
		},
	],
	related: [
		`ui-invert-arrow`,
		`ui-plus-minus`,
		`ui-json-row`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e76321cfa738aa51e2b3b4e79d8a98dddc6edfdfc9d17fafd4264254997954d3`,
			'index.css': `5496fddffa71656eef536bc5bef7504bba45623270f6aff6e04287407be2472b`,
			'index.js': `bbfc0f7105a10365b1eae14202998a98af288ef4428d6e27c2a6c75ee6b6219f`,
			'manifest.js': `590ccb63f06cefe4797d0a62ba14b33210304deffba614fadc7ad388fdc78fd9`,
		},
	},
};
export default manifest;
