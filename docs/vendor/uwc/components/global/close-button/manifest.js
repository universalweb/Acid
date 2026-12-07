/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `close-button`,
	tag: `ui-close-button`,
	className: `UICloseButton`,
	dirName: `close-button`,
	version: `2.0.4`,
	quickDemo: `true`,
	description: `A close button. The name defaults to Close. A press emits close-button:click. stroke is the width of the X, linecap the ends, and hoverVariant is wash or iris. iris is the core iris effect: the iris behavior and the effects.css paint. Under iris the face drops its frost and its wash.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-close-button @close-button:click=\${this.handleClose}></ui-close-button>`,
			js: `// close-button:click has no detail.data.
static state = {
  closed: false,
};
handleClose(domEvent) {
  this.state.closed = true;
}`,
		},
		{
			title: `Iris`,
			html: `<ui-close-button .state.hoverVariant=\${'iris'}></ui-close-button>
<ui-close-button .state.hoverVariant=\${'iris'} style="--iris-fill: var(--color-info)"></ui-close-button>`,
			js: ``,
		},
		{
			title: `A small mark`,
			html: `<ui-close-button
  .state.size=\${'sm'}
  .state.aria=\${this.state.name}
  @close-button:click=\${this.handleClose}></ui-close-button>`,
			js: `// close-button:click has no detail.data.
static state = {
  closed: false,
  name: {
    label: 'Dismiss',
  },
};
handleClose(domEvent) {
  this.state.closed = true;
}`,
		},
	],
	attributes: [
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The name defaults to Close. aria.label replaces it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name. It replaces Close.`,
				},
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The disc. The tap target stays. Empty and any other word are md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `'x'`,
			description: `Glyph name.`,
		},
		{
			name: `stroke`,
			type: `string`,
			default: `''`,
			description: `Stroke width of the X. A positive number writes --icon-stroke-width on the inner ui-icon. '' or 0 keeps the icon's own width (2).`,
		},
		{
			name: `linecap`,
			type: `string`,
			default: `'round'`,
			description: `Written to data-linecap. square and butt cut the arms flat. square also carries each arm half a stroke past its end. Empty and any other word are round.`,
			values: [
				`round`,
				`square`,
				`butt`,
			],
		},
		{
			name: `hoverVariant`,
			type: `string`,
			default: `'wash'`,
			description: `iris grows a circle of fill from where the pointer came in and draws it back toward where it left, clipped to the button. The circle is the theme's accent and the mark takes its ink, the page ground. A touch never opens it. Under iris the face drops its frost and its wash. The open state is gated on :hover as well as the flag, so a button that goes inert under a still pointer drops the circle. Any other word is wash.`,
			values: [`wash`, `iris`],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--close-size`,
			default: `2rem`,
			description: `The disc. A size step reassigns it.`,
		},
		{
			name: `--close-hit-minimum`,
			default: `var(--hit-minimum, max(2.75rem, 44px))`,
			description: `The tap target. It reaches past the disc.`,
		},
		{
			name: `--close-face-fill`,
			default: `color-mix(in oklab, var(--text-main) 8%, transparent)`,
			description: `The disc at rest. A parent whose own box is the control clears it to transparent: the page slide's tab is the button's face, so no disc sits inside it.`,
		},
		{
			name: `--iris-fill`,
			default: `var(--cyan, var(--teal))`,
			description: `Fill of the iris circle.`,
		},
		{
			name: `--iris-ink`,
			default: `var(--background-body)`,
			description: `Ink of the mark while the iris is open.`,
		},
	],
	events: [
		{
			name: `close-button:click`,
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2f8b3e0672771970912a2a7fa00973ebec08e3e6acd133222c4a7663a23d7434`,
			'index.css': `c31289b685c93886e445b5b03e46d90b5bb1c98d0d3e103b41e623e31b2548d9`,
			'index.js': `7c28750bbcb9029f3082a00e769acfb75ce6a7b473aa190f5444ebfb64e4e417`,
			'manifest.js': `974a698cf501c2b49e6c201e14543d388011be0c3c0244cc67a4a57e0baaa9dc`,
		},
	},
};
export default manifest;
