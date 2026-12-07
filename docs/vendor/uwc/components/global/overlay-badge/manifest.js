/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `overlay-badge`,
	tag: `ui-overlay-badge`,
	className: `UIOverlayBadge`,
	dirName: `overlay-badge`,
	version: `1.3.2`,
	description: `A badge on the corner of other content, such as an avatar, that grows in and folds away. It positions a composed ui-badge over slotted content. The badge grows in from its corner when it has a label or a dot, and folds away when both are gone. decorative hides it from assistive tech. It places the badge and does not restyle it.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-overlay-badge .state.label=\${this.state.label} .state.tone=\${this.state.tone}
  .state.position=\${this.state.position}>
  <ui-icon .state.name=\${'bell'}></ui-icon>
</ui-overlay-badge>`,
			js: `static state = {
  label: '3',
  tone: 'danger',
  position: 'top-right',
};`,
		},
		{
			title: `Decorative`,
			html: `<ui-overlay-badge .state.label=\${this.state.label} .state.decorative=\${this.state.decorative}
  .state.position=\${this.state.position}>
  <ui-icon .state.name=\${'bell'}></ui-icon>
</ui-overlay-badge>`,
			js: `static state = {
  label: '3',
  decorative: true,
  position: 'top-right',
};`,
		},
	],
	attributes: [
		{
			name: `label`,
			type: `string`,
			default: `''`,
			sample: `3`,
			description: `Forwarded to ui-badge. Empty, and not a dot, folds the badge away.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Forwarded to ui-badge. Neutral follows the theme. A hue is for a count that is itself a warning. Any other word sets no tone.`,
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
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `Forwarded to ui-badge. Any other word sets no size step.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `dot`,
			type: `boolean`,
			default: `false`,
			description: `Forwarded to ui-badge. A dot with no label still shows, as ui-badge's round mark.`,
		},
		{
			name: `surface`,
			type: `string`,
			default: `'contrast'`,
			description: `Forwarded to ui-badge. contrast paints neutral in the theme's own text and page colours, and a hue in its bold step. solid is the tone's see-through tint. glass is the popup glass. opaque is a dark plate. bold is a solid palette fill. Empty is solid. Any other word draws the solid face.`,
			values: [
				`solid`,
				`glass`,
				`opaque`,
				`bold`,
				`contrast`,
			],
		},
		{
			name: `position`,
			type: `string`,
			default: `'top-right'`,
			description: `The corner the badge centres on. It names a screen corner, so right to left the badge stays there. Empty is top-right. Any other word sets the attribute and places no corner.`,
			values: [
				`top-right`,
				`top-left`,
				`bottom-right`,
				`bottom-left`,
			],
		},
		{
			name: `pulseOnChange`,
			type: `boolean`,
			default: `false`,
			description: `Forwarded to ui-badge. A later label change pulses the badge.`,
		},
		{
			name: `decorative`,
			type: `boolean`,
			default: `false`,
			description: `Hides the badge from assistive tech, for a count the content already names. Off, the badge is a live status.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Content the badge overlays (icon, avatar, button).`,
			sample: `<ui-button .state.text=\${'Inbox'}></ui-button>`,
		},
	],
	cssVars: [
		{
			name: `--overlay-badge-offset-block`,
			default: `--overlay-badge-offset`,
			description: `How far the badge sits in from the block edge of its corner. Falls back to --overlay-badge-offset, then 0.`,
		},
		{
			name: `--overlay-badge-offset-inline`,
			default: `--overlay-badge-offset`,
			description: `How far the badge sits in from the inline edge of its corner. Falls back to --overlay-badge-offset, then 0.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Scope`,
			body: `The badge rests folded in its corner. A label or a dot grows it in on the lead clock. Clearing both folds it away on the trail clock, and visibility flips only once that trail has landed. The last label and dot stay painted while it folds, so a cleared count does not empty the pill first and a cleared dot does not turn back into a pill. decorative sets aria-hidden on the badge. Position is one of the four corners, top-right by default. The corners are physical: right to left, the badge stays on the corner it names. --overlay-badge-offset pulls the badge in along both edges. --overlay-badge-offset-block and --overlay-badge-offset-inline set one edge each, and each falls back to --overlay-badge-offset.`,
		},
		{
			title: `Convergence`,
			body: `MUST compose ui-badge. REJECTED: restyling a span as a badge, duplicating badge.css, a second badge renderer. Bindings are .state.key on the child (label/tone/size/dot/surface) — no fabricated render-local state bundle.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `9af2cc78cca8737df5e82b36d24a8591c38ff53f67791752b6add8ad5d400986`,
			'index.css': `700627df91c2e5c9c58acaba8fd9e3d9d1c32a9ffe53f8057a2ed2addf839d74`,
			'index.js': `704a032ba4fb92b880d24e75be339ec3149b29f3fc3ce88d8adf7683ff5b2d35`,
			'manifest.js': `b55d9767bb535dcd285f5c36c51e36ab88296d3f53950e67f31c5b2bb6dfd746`,
		},
	},
};
export default manifest;
