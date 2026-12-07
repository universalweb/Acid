/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `surface`,
	tag: `ui-surface`,
	className: `UISurface`,
	dirName: `surface`,
	version: `1.6.2`,
	description: `ui-surface — padded, toned frame. Layout vocabulary declared on the host (data-direction, data-gap, data-row-gap, data-column-gap, data-align, data-justify, data-wrap, data-grid) is mirrored onto the inner frame, which is the box that lays out the default slot.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-surface .state.tone=\${this.state.tone} .state.padding=\${'md'}>
  <p>A panel.</p>
</ui-surface>`,
			js: `static state = {
  tone: 'panel',
};`,
		},
		{
			title: `A column of children`,
			html: `<ui-surface data-direction="column" data-gap="md" .state.tone=\${'subtle'} .state.border=\${true}>
  <p>Title</p>
  <p>Body</p>
</ui-surface>`,
			js: ``,
		},
		{
			title: `An edge`,
			html: `<ui-surface .state.edge=\${this.state.edge} .state.tone=\${'panel'} .state.padding=\${'md'} .state.radius=\${'md'} .state.border=\${true}>
  <p>A panel.</p>
</ui-surface>`,
			js: `// A tone bar along the top. It follows the frame's radius.
static state = {
  edge: 'accent',
};`,
		},
		{
			title: `An edge on the start side`,
			html: `<ui-surface .state.edge=\${'info'} .state.edgeSide=\${'start'} .state.border=\${true}>
  <p>A note with a bar down its start side.</p>
</ui-surface>`,
			js: ``,
		},
		{
			title: `A flowing border`,
			html: `<ui-surface .state.flowBorder=\${'hover'} .state.border=\${true}>
  <p>Point at the frame, or tab into it, and a ring of light turns around it.</p>
</ui-surface>`,
			js: ``,
		},
		{
			title: `A hover border`,
			html: `<ui-surface .state.hoverBorder=\${true} .state.border=\${true}>
  <p>Point at the frame, or tab into it, and its border takes the theme's hover colour.</p>
</ui-surface>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `tone`,
			type: `string`,
			default: `'panel'`,
			description: `ink is the near-black panel with light text in a dark theme, and the dark panel with light text in a light one. inverse stays the light panel. Any other word sets the attribute and paints no fill.`,
			values: [
				`transparent`,
				`neutral`,
				`subtle`,
				`panel`,
				`popup`,
				`inverse`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
				`ink`,
			],
		},
		{
			name: `fill`,
			type: `string`,
			default: `'wash'`,
			description: `wash is the tone mixed into the panel. solid paints accent at full strength. Any other word is wash.`,
			values: [`wash`, `solid`],
		},
		{
			name: `padding`,
			type: `string`,
			default: `'md'`,
			description: `The frame's padding. Any other word sets no step.`,
			values: [
				`none`,
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `'md'`,
			description: `The frame's corner. full is a pill. Any other word sets no step.`,
			values: [
				`none`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
				`full`,
			],
		},
		{
			name: `elevation`,
			type: `string`,
			default: `'0'`,
			description: `The frame's shadow. 0 is none. Any other word sets no step.`,
			values: [
				`0`,
				`1`,
				`2`,
				`3`,
			],
		},
		{
			name: `border`,
			type: `boolean`,
			default: `false`,
			description: `A hairline around the frame.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `The pointer cursor, and a lift of the shadow while the pointer is over the frame.`,
		},
		{
			name: `edge`,
			type: `string`,
			default: `''`,
			description: `A tone for the bar along one side of the frame. While it is set, the frame's first child is a ui-surface-edge and the frame is positioned, so the bar follows the radius. Empty paints no bar. Any other word is set on the bar.`,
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
			name: `edgeSide`,
			type: `string`,
			default: `'top'`,
			description: `The side the edge bar runs along. start and end follow the writing direction. Any other word sets no side.`,
			values: [
				`top`,
				`bottom`,
				`start`,
				`end`,
			],
		},
		{
			name: `flowBorder`,
			type: `string`,
			default: `''`,
			description: `The flowing border on the frame: hover, always or auto, and beam for one bright tail, as in 'always beam'. Empty draws none.`,
		},
		{
			name: `hoverBorder`,
			type: `boolean`,
			default: `false`,
			description: `The border takes the theme's hover colour while the pointer is over the frame or focus is inside it. It needs border. A flowing border that lights on hover or always takes its place.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `The content inside the frame. data-direction, data-gap and the other layout attributes on the host are copied onto the frame, which lays this slot out.`,
		},
	],
	cssVars: [
		{
			name: `--surface-fill`,
			default: `(set per tone)`,
			description: `Published, not read from outside: each tone sets it on the frame to its own fill, and it inherits into the slotted content. A floating child paints the colour it sits on with var(--surface-fill, var(--background-body)), as ui-panel's open header does. tone transparent publishes nothing, so the fill from further out passes through.`,
		},
		{
			name: `--surface-ink`,
			default: `(set on ink and on a solid accent)`,
			description: `Published, not read from outside: the text colour that reads on a full-strength fill. It is the frame's own colour and it inherits into the slotted content. The theme text tokens are left alone, so a control inside that paints its own field keeps its theme pair: the content sets --text-main to this on the copy it owns, as ui-price-plan does.`,
		},
		{
			name: `--surface-ink-muted`,
			default: `(set on ink and on a solid accent)`,
			description: `The secondary text colour on the same fills, for the copy the content sets --text-muted on.`,
		},
		{
			name: `--surface-hover-border`,
			default: `var(--panel-hover-border)`,
			description: `The hover border's colour, set on the surface or any ancestor. The default is the theme's frame hover colour, --panel-hover-border, which every theme sets.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Edge`,
			body: `edge is a tone: accent, success, warning, danger, info or neutral. While it is set, the frame's first child is a ui-surface-edge on that tone and the frame is position: relative, so the bar is clipped to the frame's radius. edgeSide puts the bar on the top (the default), bottom, start or end. An empty edge leaves the frame as it was. part name: edge.`,
		},
		{
			title: `Flowing border`,
			body: `flowBorder puts the core flowing border (effects.css) on the frame as data-flow-border: a ring of light that turns around it. The frame becomes the ring's positioned box, and the ring is its ::after. hover and always also make the frame its own stacking context, so the ring stays inside it; auto leaves the stacking alone, so a theme that keeps it off changes nothing.

- hover shows the ring while the pointer is over the surface or focus is inside its content.
- always keeps it turning.
- auto does what hover does when the theme sets --flow-border-auto.
- beam swaps the two-tone ring for one bright tail.

On a bordered frame the ring sits inside the 1px border and takes the border's inner corner, so the two never leave a gap; a --flow-border-radius on the surface or above it still wins. Colours, width and speed are the module's tokens on the surface or any ancestor: --flow-border-from, --flow-border-to, --flow-border-stops, --flow-border-width and --flow-border-speed. A component that composes a surface passes the key through its surface state: ui-panel has its own flowBorder, and ui-card takes surfaceState.flowBorder.`,
		},
		{
			title: `Hover border`,
			body: `hoverBorder puts the core hairline hover (effects.css) on a bordered frame as data-hover="hairline": the border takes --hover-hairline-color under the pointer, and the frame sets that token from --surface-hover-border, then the theme's --panel-hover-border. Focus inside the frame lights it too, as it does the flowing border, so the keys see what the pointer sees. The frame eases border-color. A frame without border has nothing to light. A flowing border that lights on hover or always is the frame's hover already, so the border stays put and the edge is drawn once; auto and beam alone leave it on. A component that composes a surface passes the key through: ui-panel, ui-card and ui-profile-card have their own hoverBorder, and a linked card turns it on in the link colour. ui-section takes it as a surface does.`,
		},
		{
			title: `Methods`,
			body: `frameRadius() returns the frame's top-left corner radius as the browser resolved it, such as 8px. A caller that clips the surface rounds its clip with it, so the frame keeps its corners: ui-panel's maximize morph does.`,
		},
	],
	related: [`ui-surface-edge`, `ui-card`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `f1703dbe34a657dc6fe34806f9d84c3b35db16da0a57fa17e1dcc67ec53bdae8`,
			'index.css': `af1aeadd145426e4538e40390fa1e4231ec8fbdb9c00945215d88ac2edf1b565`,
			'index.js': `6a35972fe2d0d6405b424c435ab42ee3661d7cf567329043e7deaad19671dc66`,
			'manifest.js': `d3f5e868c6c743c81cbdeaacb281b3960d88c054074493a9ee8481c5cd1235bb`,
		},
	},
};
export default manifest;
