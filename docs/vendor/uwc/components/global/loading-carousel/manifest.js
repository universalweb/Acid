/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `loading-carousel`,
	tag: `ui-loading-carousel`,
	className: `UILoadingCarousel`,
	dirName: `loading-carousel`,
	version: `1.0.3`,
	description: `Tips that slide on their own. Bars fill across each wait, and arrows step between them.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-loading-carousel
  .state.items=\${this.state.slides}
  .state.activeIndex=\${this.state.index}
  @carousel:change=\${this.handleChange}></ui-loading-carousel>`,
			js: `// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'While you wait',
      heading: 'Fast',
      description: 'The quote settles in one step.',
    },
    {
      id: 'final',
      eyebrow: 'While you wait',
      heading: 'Final',
      description: 'The day picker keeps its month.',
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
<ui-loading-carousel
  .state.items=\${this.state.slides}
  .state.activeIndex=\${this.state.index}
  @carousel:change=\${this.handleChange}></ui-loading-carousel>`,
			js: `// carousel:change detail.data is index.
static state = {
  index: 0,
  slides: [
    {
      id: 'fast',
      eyebrow: 'While you wait',
      heading: 'Fast',
      description: 'The quote settles in one step.',
    },
    {
      id: 'final',
      eyebrow: 'While you wait',
      heading: 'Final',
      description: 'The day picker keeps its month.',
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
					optional: true,
					description: `Keys the slide and the bar.`,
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
			name: `transition`,
			type: `string`,
			default: `'slide'`,
			description: `This preset starts on slide, one track. fade stacks and cross-fades. glide, push, dissolve, zoom, stack, flip, wipe, reel, blur and none stack the slides and play that motion. Any other word stacks them and fades.`,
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
			name: `indicators`,
			type: `string`,
			default: `'progress'`,
			description: `progress draws bars that fill across the interval. dots draws pips. none hides the row. Any other word shows the row with neither paint.`,
			values: [
				`dots`,
				`progress`,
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
			default: `4500`,
			description: `Milliseconds between advances. The bar fill uses the same wait.`,
		},
		{
			name: `arrows`,
			type: `boolean`,
			default: `true`,
			description: `Shows the previous and next arrows.`,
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
			description: `Fill of an idle bar.`,
		},
		{
			name: `--carousel-carousel-dot-active`,
			default: `var(--teal)`,
			description: `Fill of the current bar.`,
		},
		{
			name: `--carousel-interval`,
			default: `4500ms`,
			description: `Written from interval. A page sets interval.`,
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
			'README.md': `97c220f220a2d5f08580367056717f0b3612eafcef4067da54f118b5949770e4`,
			'index.css': `46b9dd2b0ba88d13233b3feb743eeb243fcd52ea62b81b82b50c27646ed5762f`,
			'index.js': `1bf5511caf495631cfbcea99c01a51a87f142125dfba096d24c791f7caa78a9a`,
			'manifest.js': `b5c581009d482708ec537f9d5d2ab73be4536f3d66589745f3a1de9b75915865`,
		},
	},
};
export default manifest;
