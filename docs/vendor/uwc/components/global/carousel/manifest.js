/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `carousel`,
	tag: `ui-carousel`,
	className: `UICarousel`,
	dirName: `carousel`,
	version: `1.2.9`,
	description: `ui-carousel — one slide at a time from a list, stepped by its arrows, its dots, a drag, the arrow keys or a timer. transition picks how the active slide shows: slide moves one track sideways, fade stacks the slides and cross-fades them, and any other panelSwitch transition, glide by default, stacks them and swaps them. The base of ui-feature-carousel and ui-loading-carousel.`,
	examples: [
		{
			title: `Arrows and dots`,
			html: `<ui-carousel
  .state.items=\${this.state.slides}
  .state.arrows=\${true}
  @carousel:change=\${this.handleSlideChange}></ui-carousel>`,
			js: `// carousel:change detail.data is index.
static state = {
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'Loads before you look.',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'Settles in one step.',
    },
  ],
  index: 0,
};
handleSlideChange(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
		{
			title: `Autoplay with progress bars, square arrows shown under a pointer`,
			html: `<ui-carousel
  .state.items=\${this.state.slides}
  .state.arrows=\${true}
  .state.autoplay=\${true}
  .state.interval=\${4500}
  .state.indicators=\${'progress'}
  .state.arrowShape=\${'square'}
  .state.arrowReveal=\${true}></ui-carousel>`,
			js: `static state = {
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'Loads before you look.',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'Settles in one step.',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			sample: [
				{
					id: `fast`,
					heading: `Fast`,
					description: `The quote settles in one step.`,
				},
				{
					id: `clear`,
					heading: `Clear`,
					description: `The type stays one face.`,
				},
				{
					id: `still`,
					heading: `Still`,
					description: `The frame holds while it loads.`,
				},
			],
			description: `The slides, in order. Each is a ui-carousel-slide: { id, eyebrow?, heading?, description?, image?, tone? }. The array is never written to, so two carousels can share one.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `Keys the slide and the dot.`,
				},
				{
					name: `eyebrow`,
					type: `string`,
					optional: true,
					description: `A short line above the heading.`,
				},
				{
					name: `heading`,
					type: `string`,
					optional: true,
					description: `The slide title.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `The line under the title.`,
				},
				{
					name: `image`,
					type: `string`,
					optional: true,
					description: `A picture address. Empty shows the plain media block.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The slide tone. Empty is accent.`,
				},
			],
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The slide shown.`,
		},
		{
			name: `transition`,
			type: `string`,
			default: `'glide'`,
			description: `slide is one track that moves sideways and follows a drag. fade stacks the slides and cross-fades them. glide, push, dissolve, zoom, stack, flip, wipe, reel, blur and none stack the slides, play that motion, and follow a drag as slide does. Any other word stacks them and fades.`,
			values: [
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `transitionIn`,
			type: `string`,
			default: `''`,
			description: `The enter half the arriving slide plays, in the stacked layout. Empty takes transition's own half. Any other word fades that half.`,
			values: [
				``,
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `transitionOut`,
			type: `string`,
			default: `''`,
			description: `The leave half the slide going plays, in the stacked layout. Empty takes transition's own half. Any other word fades that half.`,
			values: [
				``,
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `indicators`,
			type: `string`,
			default: `'dots'`,
			description: `dots draws pips. progress draws bars, and the active one fills over the autoplay interval. none hides the row. Any other word shows the row with neither paint.`,
			values: [
				`dots`,
				`progress`,
				`none`,
			],
		},
		{
			name: `indicatorPlacement`,
			type: `string`,
			default: `'below'`,
			description: `below sets the row under the slides. overlay floats it over the foot of the slides. Any other word is below.`,
			values: [`below`, `overlay`],
		},
		{
			name: `arrows`,
			type: `boolean`,
			default: `false`,
			description: `The previous and next arrows over the media.`,
		},
		{
			name: `arrowShape`,
			type: `string`,
			default: `'circle'`,
			description: `The shape of an arrow's disc. Any other word is circle.`,
			values: [
				`circle`,
				`rounded`,
				`square`,
			],
		},
		{
			name: `arrowReveal`,
			type: `boolean`,
			default: `false`,
			description: `Hides the arrows until the carousel is under a pointer or holds focus. A hidden arrow takes no press.`,
		},
		{
			name: `loop`,
			type: `boolean`,
			default: `true`,
			description: `A step past the last slide lands on the first, and back. Off, the carousel has two ends: a step stops there and the arrow that would leave is disabled.`,
		},
		{
			name: `autoplay`,
			type: `boolean`,
			default: `false`,
			description: `Steps on a timer. It pauses under a pointer and during a drag, and starts over after a step made by hand. A parent writes it to pause or resume: off stops the timer, on starts it over. Slides that arrive after the mount start it.`,
		},
		{
			name: `interval`,
			type: `number`,
			default: `4000`,
			description: `Milliseconds between autoplay steps. A change starts the timer over at the new pace.`,
		},
		{
			name: `advanceOnClick`,
			type: `boolean`,
			default: `false`,
			description: `A press on a slide steps to the next.`,
		},
		{
			name: `drag`,
			type: `boolean`,
			default: `true`,
			description: `A sideways drag or swipe steps. In slide mode the track follows the finger. A stacked transition pulls the neighbour into the frame, and a release rides that pull home. goTo(index, false) lands with no transition, for a drag that has already carried the slides.`,
		},
		{
			name: `wheel`,
			type: `boolean`,
			default: `true`,
			description: `A horizontal wheel or a trackpad swipe follows like a drag and steps once per gesture. A vertical wheel stays the page's. The gesture settles 140ms after the wheel goes quiet.`,
		},
		{
			name: `keyboard`,
			type: `boolean`,
			default: `true`,
			description: `Left and Right step, Home and End jump, while the carousel holds focus.`,
		},
		{
			name: `fill`,
			type: `boolean`,
			default: `false`,
			description: `The carousel takes its host's box, so the host needs a height: an absolute layer, a sized cell. The viewport takes what the dots leave and every slide fills it. A hero's backdrop set is a fill carousel.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `The screen-reader name of the slides. Empty keeps Carousel.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The slides' name. Empty keeps Carousel.`,
				},
			],
		},
		{
			name: `dots`,
			type: `array`,
			default: `[]`,
			derived: true,
			description: `Rebuilt from the slides and the visible index for the indicator row. none clears it. A page does not bind it.`,
			fields: [
				{
					name: `id`,
					type: `number`,
					description: `The slide place.`,
				},
				{
					name: `on`,
					type: `boolean`,
					description: `True on the visible slide.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--carousel-navigation-hit`,
			default: `var(--hit-minimum)`,
			description: `The size of an arrow, which is its press target.`,
		},
		{
			name: `--carousel-arrow-bg`,
			default: `transparent`,
			description: `The fill of an arrow's disc. Clear by default, so it never obscures the media.`,
		},
		{
			name: `--carousel-arrow-hover-bg`,
			default: `var(--teal) at 32%`,
			description: `The fill of the disc under a pointer.`,
		},
		{
			name: `--carousel-arrow-color`,
			default: `oklch(1 0 0 / 0.92)`,
			description: `The chevron. Light by default, because the stage is dark.`,
		},
		{
			name: `--carousel-arrow-radius`,
			default: `50%`,
			description: `The corner radius of the disc. arrowShape sets it.`,
		},
		{
			name: `--carousel-viewport-bg`,
			default: `var(--background-dark)`,
			description: `The stage behind the slides.`,
		},
		{
			name: `--carousel-carousel-dot-color`,
			default: `var(--surface-tint-heavy)`,
			description: `A dot or a progress bar at rest.`,
		},
		{
			name: `--carousel-carousel-dot-active`,
			default: `var(--teal)`,
			description: `The active dot, and the fill of the active progress bar.`,
		},
		{
			name: `--carousel-fade-scale`,
			default: `0.96`,
			description: `The scale a fading slide leaves and enters at. 1 keeps a full-bleed set edge to edge through the dissolve.`,
		},
		{
			name: `--carousel-fade-duration`,
			default: `var(--duration-base)`,
			description: `How long a fade takes. A backdrop dissolves slower than a card.`,
		},
		{
			name: `--carousel-fade-ease`,
			default: `var(--ease-out)`,
			description: `The curve of a fade's opacity. A slow full-bleed dissolve reads better on var(--ease-in-out).`,
		},
	],
	events: [
		{
			name: `carousel:change`,
		},
	],
	methods: [
		{
			name: `goTo`,
			params: [
				{
					name: `index`,
					type: `number`,
					description: `The slide index. It wraps when the carousel loops, and it holds at the ends when it does not.`,
				},
				{
					name: `play`,
					type: `boolean`,
					optional: true,
					description: `False lands with no transition. Omit it to play the change.`,
				},
			],
			returns: `void`,
			description: `Show the slide at that index. An empty carousel does nothing, and the index it is already showing does nothing. It emits carousel:change.`,
		},
	],
	sections: [
		{
			title: `Stepping`,
			body: `Every way of stepping ends in one place: the arrows, the dots, a drag or swipe, the arrow keys, a press on a slide (advanceOnClick) and the autoplay timer. carousel:change { index } reports the slide landed on, after wrap or clamp, and only when the slide changed.

With loop on, a step past either end wraps. With loop off, it stops, and the drag meets resistance past the end.

\`wheel\` (default true) treats a horizontal wheel or a trackpad swipe as that drag: the slides follow it, and it steps once when the gesture settles. A vertical wheel is left to the page.

A stacked transition has no track beside the slide, so a drag pulls the neighbour it heads toward into the frame. A release rides that pull on or back. \`goTo(index, false)\` lands on the index with no transition, because the drag has already carried the slides there.

The keys belong to the carousel that holds focus, so two carousels on a page never both answer one press.`,
		},
		{
			title: `The arrows`,
			body: `Each arrow is a ui-arrow-button over an edge of the media, named Previous slide and Next slide. A press steps. An arrow key steps the same list, and the matching arrow answers it with its hop; an autoplay step is not answered, so nothing moves on the arrows while the carousel plays.

At an end of a carousel that does not loop, the arrow that would leave is disabled.

The disc is clear by default and the chevron is light with a drop shadow, so the arrows read over any frame without covering it. arrowShape picks circle, rounded or square. arrowReveal hides them until the carousel is under a pointer or holds focus.

Each arrow sits in a cell with a part: prev and next. Restyle from outside by setting the custom properties above on the part.`,
		},
		{
			title: `Indicators and autoplay`,
			body: `dots draws one pip per slide and widens the active one. progress draws bars, and the active bar fills over the autoplay interval. A press on either goes to that slide. none draws neither.

Autoplay pauses while a pointer is over the carousel and during a drag, and its interval starts over after a step made by hand. Reduced motion keeps the steps and drops the easing.`,
		},
	],
	related: [
		`ui-carousel-slide`,
		`ui-feature-carousel`,
		`ui-loading-carousel`,
		`ui-arrow-button`,
		`ui-media-stage`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `a17ad9a58f29ad3ddf7ad9942cd35bef30a13484def1f8a682e12daf142b37f4`,
			'index.css': `99c0d9b48b94a986fb3169ed09c830c1bee2a060885379dfbc9c5d943445462a`,
			'index.js': `6143b85d3404cd027811b5717e519b3b5607154ddba7c350f96ecf003832b580`,
			'manifest.js': `4c321f664b68f4d5b5c4ab89914630a45f697b488c2709864a27de953d6a9b98`,
		},
	},
};
export default manifest;
