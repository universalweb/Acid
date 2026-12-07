/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `feature-carousel`,
	tag: `ui-feature-carousel`,
	className: `UIFeatureCarousel`,
	dirName: `feature-carousel`,
	version: `1.0.3`,
	description: `A feature carousel. Slides cross-fade, dots show the place, and it advances on its own.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-feature-carousel
  .state.items=\${this.state.slides}
  .state.activeIndex=\${this.state.index}
  @carousel:change=\${this.handleChange}></ui-feature-carousel>`,
			js: `// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'The quote settles in one step.',
      tone: 'accent',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'The day picker keeps its month.',
      tone: 'info',
    },
  ],
};
handleChange(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
		{
			title: `Show the second`,
			html: `<button type="button" @click=\${this.handleShow}>Show the second</button>
<ui-feature-carousel
  .state.items=\${this.state.slides}
  .state.activeIndex=\${this.state.index}
  @carousel:change=\${this.handleChange}></ui-feature-carousel>`,
			js: `// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'New',
      heading: 'Fast',
      description: 'The quote settles in one step.',
      tone: 'accent',
    },
    {
      id: 'final',
      eyebrow: 'New',
      heading: 'Final',
      description: 'The day picker keeps its month.',
      tone: 'info',
    },
  ],
};
handleShow() {
  this.state.index = 1;
}
handleChange(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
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
			description: `Slides. Each is { id?, eyebrow?, heading?, description?, image?, tone? }. The carousel draws one slide per item.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `Keys the slide. Two slides need different ids.`,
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
					description: `The picture.`,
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
			name: `transition`,
			type: `string`,
			default: `'fade'`,
			description: `This preset starts on fade, a cross-fade. slide is one track. glide, push, dissolve, zoom, stack, flip, wipe, reel, blur and none stack the slides and play that motion. Any other word stacks them and fades.`,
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
			name: `autoplay`,
			type: `boolean`,
			default: `true`,
			description: `Advances on its own when there are two or more slides.`,
		},
		{
			name: `interval`,
			type: `number`,
			default: `3000`,
			description: `Milliseconds between advances.`,
		},
		{
			name: `advanceOnClick`,
			type: `boolean`,
			default: `true`,
			description: `A click on the slide advances.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--carousel-navigation-hit`,
			default: `var(--hit-minimum, max(2.75rem, 44px))`,
			description: `Size of an arrow hit target.`,
		},
		{
			name: `--carousel-viewport-bg`,
			default: `var(--background-dark)`,
			description: `Fill behind the slides.`,
		},
		{
			name: `--carousel-arrow-bg`,
			default: `transparent`,
			description: `Fill of an arrow.`,
		},
		{
			name: `--carousel-arrow-color`,
			default: `oklch(1 0 0 / 0.92)`,
			description: `Color of an arrow.`,
		},
		{
			name: `--carousel-arrow-hover-bg`,
			default: `color-mix(in oklab, var(--teal) 32%, transparent)`,
			description: `Fill of an arrow on hover.`,
		},
		{
			name: `--carousel-arrow-radius`,
			default: `50%`,
			description: `Corner of an arrow. rounded and square set their own.`,
		},
		{
			name: `--carousel-carousel-dot-color`,
			default: `var(--surface-tint-heavy)`,
			description: `Fill of an idle dot.`,
		},
		{
			name: `--carousel-carousel-dot-active`,
			default: `var(--teal)`,
			description: `Fill of the current dot.`,
		},
	],
	events: [
		{
			name: `carousel:change`,
			data: {
				index: `number`,
			},
		},
	],
	sections: [],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `243c17a612058a247b5332025812de1cbcb37e7936b61572c80008613638c7e9`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `21cdffd29c74e49c35011316f9c63a025867df181770438e06758ee41bb03dd4`,
			'manifest.js': `3f2a459db22fb462b67f4adb45d98487dd2a4fc3221b916c66d236b886b16de6`,
		},
	},
};
export default manifest;
