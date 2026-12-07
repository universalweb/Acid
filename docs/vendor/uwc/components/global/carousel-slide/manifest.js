/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `carousel-slide`,
	tag: `ui-carousel-slide`,
	className: `UICarouselSlide`,
	dirName: `carousel-slide`,
	version: `1.0.4`,
	description: `One slide of a carousel: an eyebrow, a heading, a description, and an optional image. The carousel holds it and marks the visible slide.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-carousel
  .state.items=\${this.state.slides}
  .state.activeIndex=\${this.state.index}
  @carousel:change=\${this.handleChange}></ui-carousel>`,
			js: `// carousel:change detail.data is index.
// The carousel holds each slide and stamps active.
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
<ui-carousel
  .state.items=\${this.state.slides}
  .state.activeIndex=\${this.state.index}
  @carousel:change=\${this.handleChange}></ui-carousel>`,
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
			name: `id`,
			type: `string`,
			default: `''`,
			description: `Slide id. The carousel uses it to tell slides apart.`,
		},
		{
			name: `eyebrow`,
			type: `string`,
			default: `''`,
			description: `Small line above the heading. Empty hides it.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			sample: `Fast`,
			description: `The slide title. Empty hides it.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			sample: `The quote settles in one step.`,
			description: `The line under the title. Empty hides it.`,
		},
		{
			name: `image`,
			type: `string`,
			default: `''`,
			description: `Image address. Empty keeps the tinted panel. A path the app serves.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'accent'`,
			description: `Tint of the panel behind the picture. Empty and any other word are accent.`,
			values: [
				`accent`,
				`success`,
				`warning`,
				`danger`,
				`info`,
			],
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `The visible slide. The carousel writes it. A page does not bind it on the slide.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [],
	author: `Universal Web`,
	date: `2026-12-01`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2784b2cfbb92a618a73d6e463cfa9aa57df8dc9af9e6642496b424df94a0fd55`,
			'index.css': `bd9f404380fffce1c0b6513aa6e6c5d6bdd8283d5b124281cded0fecf9e1c531`,
			'index.js': `ae7cb655b0e607a5bcdfaebd2c9cd8618b35b3d29e0ce3398a17a281b349c9fd`,
			'manifest.js': `ec08ad84c55ee931d52cbbd9d775116dd51da2f6f1f9dfe6ac25921e857c48a9`,
		},
	},
};
export default manifest;
