/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `media-stage`,
	tag: `ui-media-stage`,
	className: `UIMediaStage`,
	dirName: `media-stage`,
	version: `1.2.8`,
	description: `ui-media-stage — One image on a stage, with previous and next arrows over its edges and optional copy and dots under it. The copy is a heading, a caption, a subtitle and a description, and the dots are index dots. The owner keeps the collection and the zoom, rotate and flip math; the stage paints one src and reports previous, next, a dot and a press on the image. A drag slides the next or the previous picture in beside the one in view. A picture change plays a panelSwitch transition on two layers. fit contain (the default) centres the image at its natural size; fit cover fills the box.`,
	examples: [
		{
			title: `One image, stepped by its owner`,
			html: `<ui-media-stage
  .state.src=\${this.state.src}
  .state.alt=\${this.state.alt}
  .state.caption=\${this.state.caption}
  @media-stage:prev=\${this.handlePrevious}
  @media-stage:next=\${this.handleNext}></ui-media-stage>`,
			js: `// media-stage:prev and media-stage:next carry no detail.data.
// The owner swaps src. showNextShot and showPreviousShot are the app's own.
static state = {
  src: '/images/dawn.jpg',
  alt: 'Dawn over the ridge',
  caption: 'First light',
  step: 0,
};
handlePrevious(domEvent) {
  this.state.step -= 1;
}
handleNext(domEvent) {
  this.state.step += 1;
}`,
		},
		{
			title: `A cover image with dots`,
			html: `<ui-media-stage
  .state.src=\${this.state.src}
  .state.alt=\${this.state.alt}
  .state.fit=\${'cover'}
  .state.showDots=\${true}
  .state.dotCount=\${this.state.dotCount}
  .state.activeIndex=\${this.state.index}
  @media-stage:dot=\${this.handleDot}></ui-media-stage>`,
			js: `// media-stage:dot detail.data is index.
static state = {
  src: '/images/dawn.jpg',
  alt: 'Dawn over the ridge',
  dotCount: 4,
  index: 0,
};
handleDot(domEvent) {
  this.state.index = domEvent.detail.data.index;
}`,
		},
	],
	attributes: [
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `The image shown.`,
			sample: `/images/mino-viat-gundum.jpg`,
		},
		{
			name: `alt`,
			type: `string`,
			default: `''`,
			description: `Its text alternative.`,
			sample: `Mino the cat in mech armour`,
		},
		{
			name: `fit`,
			type: `string`,
			default: `'contain'`,
			description: `contain: the image at its natural size, centred, never stretched. cover: the image fills the stage's box and is cropped from its centre. Any other value is contain.`,
			values: [`contain`, `cover`],
		},
		{
			name: `showNav`,
			type: `boolean`,
			default: `true`,
			description: `The previous and next arrows.`,
		},
		{
			name: `showDots`,
			type: `boolean`,
			default: `false`,
			description: `The index dots. They show only with two or more.`,
		},
		{
			name: `dotCount`,
			type: `number`,
			default: `0`,
			description: `How many dots.`,
		},
		{
			name: `activeIndex`,
			type: `number`,
			default: `0`,
			description: `The dot drawn as current.`,
		},
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `Copy under the image: its title.`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `Copy under the image: its caption.`,
		},
		{
			name: `subtitle`,
			type: `string`,
			default: `''`,
			description: `Copy under the image: a second line.`,
		},
		{
			name: `description`,
			type: `string`,
			default: `''`,
			description: `Copy under the image: a longer note.`,
		},
		{
			name: `captionAlign`,
			type: `string`,
			default: `'center'`,
			description: `start, center or end: how the copy is aligned. Any other value is center.`,
			values: [
				`start`,
				`center`,
				`end`,
			],
		},
		{
			name: `showHeading`,
			type: `boolean`,
			default: `true`,
			description: `Shows the heading when it has text.`,
		},
		{
			name: `showCaption`,
			type: `boolean`,
			default: `true`,
			description: `Shows the caption when it has text.`,
		},
		{
			name: `showSubtitle`,
			type: `boolean`,
			default: `true`,
			description: `Shows the subtitle when it has text.`,
		},
		{
			name: `showDescription`,
			type: `boolean`,
			default: `true`,
			description: `Shows the description when it has text.`,
		},
		{
			name: `transform`,
			type: `string`,
			default: `''`,
			description: `An inline style for the image, which is how the owner applies zoom, rotate and flip.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `A press on the image reports media-stage:activate, and the pointer shows it can zoom.`,
		},
		{
			name: `overlay`,
			type: `boolean`,
			default: `false`,
			description: `The stage of a fullscreen surface: no backdrop of its own, the image capped by the stage on both axes, light copy.`,
		},
		{
			name: `drag`,
			type: `boolean`,
			default: `true`,
			description: `A drag across the stage steps to the picture on either side, while previousSrc or nextSrc names one. An owner turns it off while its picture is zoomed (zoomAtRest).`,
		},
		{
			name: `previousSrc`,
			type: `string`,
			default: `''`,
			description: `The picture a drag toward the end brings in. Empty holds the drag at that end, where the pull gives like a band. Fetched ahead, so a drag finds it loaded.`,
		},
		{
			name: `nextSrc`,
			type: `string`,
			default: `''`,
			description: `The picture a drag toward the start brings in. Empty holds the drag at that end. Fetched ahead.`,
		},
		{
			name: `transition`,
			type: `string`,
			default: `'glide'`,
			description: `The motion of a picture change: glide, push, dissolve, zoom, stack, flip, wipe, reel, slide, blur, fade or none. Any other word fades.`,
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
			description: `Takes the arriving picture's half from another transition. Empty uses transition. Any other word fades that half.`,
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
			description: `Takes the leaving picture's half from another transition. Empty uses transition. Any other word fades that half.`,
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
	],
	slots: [],
	cssVars: [
		{
			name: `--media-stage-cursor`,
			default: `zoom-in`,
			description: `The cursor over an interactive picture. An owner that takes the press for its own action (a gallery with its lightbox off) sets pointer.`,
		},
		{
			name: `--media-stage-dots-inset`,
			default: `0.7rem`,
			description: `How far the dots sit above the stage's bottom edge. A small stage, such as ui-audio-player's cover, sets a smaller step.`,
		},
		{
			name: `--media-stage-aspect`,
			default: `4 / 3`,
			description: `The ratio of a cover stage whose parent gives it no height. object-fit: cover needs a box the image cannot size.`,
		},
		{
			name: `--media-stage-glass-filter`,
			default: `var(--slight-glass-filter)`,
			description: `The blur behind the stage's tinted ground. An owner whose picture always covers the stage sets none: ui-audio-player does, because a blurred backdrop escapes a rounded clip around the stage as square corners.`,
		},
		{
			name: `--media-navigation-zone`,
			default: `25%`,
			description: `The share of the stage's width each arrow's zone takes. A zone is never wider than half the stage.`,
		},
	],
	events: [
		{
			name: `media-stage:prev`,
		},
		{
			name: `media-stage:next`,
		},
		{
			name: `media-stage:dot`,
		},
		{
			name: `media-stage:activate`,
		},
	],
	sections: [
		{
			title: `Previous and next`,
			body: `Each arrow is a ui-arrow-button at the outer edge of a zone a quarter of the stage wide and as tall as the stage. The whole zone takes a press, so a pointer does not have to find the arrow: a press anywhere in it steps once, and the arrow answers with its hop. The keyboard reaches the arrow itself, which is named Previous or Next.

The arrows lie over an image, so they keep a dark disc and a light chevron in every theme. The disc darkens while a pointer is in the zone.

The two zones never cross: each is at most half the stage. In a zone narrower than the arrow, the arrow is drawn smaller.

The stage does not step anything. It reports media-stage:prev and media-stage:next, and the owner changes src.`,
		},
		{
			title: `Drag`,
			body: `While drag is on and previousSrc or nextSrc names a picture, the picture in view follows a horizontal drag and the one it heads for rides beside it, a stage width away; the page still scrolls under a vertical drag. Toward an end with no picture the pull gives (EDGE_GIVE) and springs home. On release a long enough drag or a fling carries the pair on, on SETTLE_EASE: the picture beside becomes the one in view, its arrow hops, and the stage reports media-stage:prev or media-stage:next, whose picture already shows. A short drag carries the pair home. A picture the owner sends during a drag waits for the release, so a slideshow tick never drops the pair in hand. The figure isolates its layers' stacking, so the arrows stay on top and take a press while a change runs. The cursor is a grab over a draggable picture and grabbing while it moves.`,
		},
		{
			title: `Picture changes`,
			body: `A new src plays the transition on two layers in one cell (PictureSwap): the old picture's leave half and the new one's enter half run at once, the new one held on its first frame until it has decoded. transitionIn and transitionOut each take one half from another transition. A change that nobody can see (a hidden tab, a stage out of view) lands at once.`,
		},
		{
			title: `Events`,
			body: `media-stage:prev and media-stage:next carry no detail. media-stage:dot { index } reports the dot pressed. media-stage:activate reports a press on the image, and only while interactive is on.`,
		},
		{
			title: `Dots`,
			body: `The dots stay off until showDots is on and dotCount is 2 or more. The owner writes activeIndex; the stage draws that dot as current.`,
		},
		{
			title: `A cover stage keeps its own box`,
			body: `With fit cover the stage takes the box its layout gives it, and falls back to --media-stage-aspect where the parent's height is not definite. The image never sizes the stage, so stepping between a square shot and a wide one moves nothing around it.`,
		},
	],
	related: [
		`ui-arrow-button`,
		`ui-gallery`,
		`ui-product-gallery`,
		`ui-media-lightbox`,
		`ui-media-toolbar`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `c1f1b9695c536320578b1fdca615fd02f8b7a5538697830efec1b94ad73b899d`,
			'index.css': `0dcca3201177392b1ffbf2b907fbbd20fff8459670461d860c3244840e05e37e`,
			'index.js': `044447395eec67dbf1597fb864b4e052e203610fd7f2d986e4925564ee1014aa`,
			'manifest.js': `dd7bcec3dc9f4a09a9abf4ae5deb7b137fad2b364d0043d0322e700dea735932`,
		},
	},
};
export default manifest;
