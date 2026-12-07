/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `arrow-button`,
	tag: `ui-arrow-button`,
	className: `UIArrowButton`,
	dirName: `arrow-button`,
	version: `1.1.5`,
	quickDemo: `true`,
	description: `ui-arrow-button — steps back or forward, and the chevron leans, presses in, and hops while the disc stays still. A press sends arrow-button:step; launch() plays the same answer for a step made another way. Everything else is ui-icon-button.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-arrow-button .state.direction=\${'start'} .state.tooltip=\${'Previous'}
    @arrow-button:step=\${this.handlePrevious}></ui-arrow-button>
  <ui-arrow-button .state.direction=\${'end'} .state.tooltip=\${'Next'}
    @arrow-button:step=\${this.handleNext}></ui-arrow-button>`,
			js: `  import { UIArrowButton } from './index.js';
  const next = new UIArrowButton({ direction: 'end', tooltip: 'Next' });
  next.addEventListener('arrow-button:step', (domEvent) => {
    console.log(domEvent.detail.data.direction);
  });
  document.body.append(next);
  // A step made by a key or a timer: the button answers it too.
  next.launch();`,
		},
	],
	attributes: [
		{
			name: `direction`,
			type: `string`,
			default: `'end'`,
			description: `The way a press steps. It picks the chevron and the way the chevron leans and hops. start and end follow the writing direction, so they mirror where text runs right to left. The host reflects data-direction. Any other word is end.`,
			values: [
				`up`,
				`down`,
				`start`,
				`end`,
			],
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `The chevron for the direction. The direction sets it. A page does not bind it.`,
			derived: true,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `The hover text, which is also the button's name. Without one the direction names it: Up, Down, Previous or Next.`,
		},
		{
			name: `circle`,
			type: `boolean`,
			default: `true`,
			description: `A round face. false is the rounded square of ui-icon-button; the ring follows the shape.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `No press, no step event and no hover or press motion. The host reflects data-disabled.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--arrow-button-disc`,
			default: `transparent`,
			description: `A fill behind the button, on the host. An arrow that floats over content sets a tint here so it reads on any picture. A change of tint eases.`,
		},
		{
			name: `--arrow-button-radius`,
			default: `var(--radius-pill) when circle, else var(--radius-md)`,
			description: `The radius of the host, which the disc and the ring follow.`,
		},
		{
			name: `--arrow-button-glass`,
			default: `var(--slight-glass-filter)`,
			description: `The disc's frost. none for a clear disc, or the blur alone draws a soft patch over what is behind it.`,
		},
	],
	events: [
		{
			name: `arrow-button:step`,
		},
	],
	methods: [
		{
			name: `launch`,
			returns: `void`,
			description: `Play the hop and the ring for a step made another way. Reduced motion plays neither.`,
		},
	],
	sections: [
		{
			title: `Step`,
			body: `A press sends arrow-button:step { direction } and plays the answer: the chevron hops the way it steps and a ring leaves the button. Only the chevron moves, so the disc behind it (--arrow-button-disc) stays where it is. The button steps nothing itself. Its owner does the step (the next clip, the next pane) and disables the arrow at an end. disabled and loading send no event.`,
		},
		{
			title: `Routing a step`,
			body: `An owner with handlePrev and handleNext routes the step through routeArrowStep(owner, domEvent), exported from this module. It stops arrow-button:step at the owner and calls handlePrev for start and handleNext otherwise; the owner reports the step in its own words. ui-carousel and ui-media-stage route their arrows this way.`,
		},
		{
			title: `launch()`,
			body: `A step is not always a press. An arrow key, a swipe or a clip that ended steps the same list, and the arrow should answer it. The owner calls launch() on the arrow for that way, and the hop and the ring play as they do for a press. Reduced motion plays neither.`,
		},
		{
			title: `Motion`,
			body: `Under a pointer that hovers the chevron grows and leans the way it steps. A press pushes the chevron further and shrinks it; the face and the disc keep their size and place. The hop of a step adds to that lean, on the chevron alone. A tap does not leave the hover on. Every motion stays inside the button's box: the chevron moves through the ui-icon-button glyph tokens, and the ring is an outline, which is paint only. So an arrow that sits flush against the edge of a scroll container never widens it.`,
		},
		{
			title: `Look`,
			body: `size, variant, tone and the other paint keys are ui-icon-button's. The default is a ghost circle. solid with size lg is the round arrow that sits beside media; circle false with size xs is the small square arrow of a toolbar.`,
		},
		{
			title: `In an owner's sheet`,
			body: `An owner never styles the arrow's host: a transition set on it from outside would replace the ease of its disc. Place the arrow with grid or flex alignment, never translate, scale or transform on its host (the hop and the press animate those). The owner wraps the arrow in a cell, places and hides the cell, and sets custom properties on it. Over an image the cell sets --arrow-button-disc to a dark oklch tint and --text-main to a light ink, so the ghost arrow reads in every theme (ui-media-stage sets --arrow-button-disc to oklch(0 0 0 / 0.45) and --text-main to oklch(1 0 0)). An owner whose hit target is wider than the arrow takes the press on that target, skips a press that came through the arrow (domEvent.composedPath().includes(arrow)), and calls launch(), so the arrow answers a press it did not take.`,
		},
	],
	related: [
		`ui-icon-button`,
		`ui-scroll-area`,
		`ui-video-short`,
		`ui-media-stage`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `b0da1ec9fa72d5727616359941bbd55d2ec4a2548cda600df0132c511787b968`,
			'index.css': `18fa15a7887311176724c77f6d1771660ca049c457295de064847aecfbcfe049`,
			'index.js': `d8da9ab9cce53a36c93c17dc07caf5f415ab9399828a6f22a083038b45396e22`,
			'manifest.js': `920d2fb9515b693d8af3cd4a4f84b6f12a431e116e5bd378348b3602fc11ca98`,
		},
	},
};
export default manifest;
