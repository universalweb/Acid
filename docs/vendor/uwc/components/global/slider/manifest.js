/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `slider`,
	tag: `ui-slider`,
	className: `UISlider`,
	dirName: `slider`,
	version: `1.3.19`,
	description: `ui-slider — A slider with one thumb, or two for a range, with tick marks, a value bubble and a vertical layout. It is themeable and goes beyond the native classless <input type="range">, with the value bubble in the popup glass and the popup ink.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-slider
  .state.value=\${this.state.level}
  .state.min=\${this.state.min}
  .state.max=\${this.state.max}
  @slider:change=\${this.handleLevel}></ui-slider>`,
			js: `// slider:change detail.data is value. A range emits low, high instead.
static state = {
  level: 40,
  min: 0,
  max: 100,
};
handleLevel(domEvent) {
  this.state.level = domEvent.detail.data.value;
}`,
		},
		{
			title: `A range`,
			html: `<ui-slider
  .state.range=\${true}
  .state.low=\${this.state.low}
  .state.high=\${this.state.high}
  .state.showLabel=\${'always'}
  @slider:change=\${this.handleSpan}></ui-slider>`,
			js: `// slider:change detail.data is low, high.
static state = {
  low: 20,
  high: 70,
};
handleSpan(domEvent) {
  this.state.low = domEvent.detail.data.low;
  this.state.high = domEvent.detail.data.high;
}`,
		},
		{
			title: `A clipping row`,
			html: `<ui-slider
  .state.value=\${this.state.level}
  .state.showLabel=\${'tooltip'}
  @slider:change=\${this.handleLevel}></ui-slider>`,
			js: `// slider:change detail.data is value. The thumb names it in a tooltip.
static state = {
  level: 40,
};
handleLevel(domEvent) {
  this.state.level = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `The single thumb. Ignored while range is on.`,
		},
		{
			name: `low`,
			type: `number`,
			default: `0`,
			description: `The lower thumb of a range.`,
		},
		{
			name: `high`,
			type: `number`,
			default: `100`,
			description: `The upper thumb of a range.`,
		},
		{
			name: `range`,
			type: `boolean`,
			default: `false`,
			description: `Off is one thumb. On is a low and high pair.`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Start of the track.`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `End of the track.`,
		},
		{
			name: `step`,
			type: `number`,
			default: `1`,
			description: `Grid the thumbs snap to.`,
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal or vertical. Any other word is horizontal. Inside an app's dir="rtl" a horizontal track runs from the right: the thumbs, the ticks and a press all count from that edge, and Right and Up still raise the value.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The thumbs ignore input.`,
		},
		{
			name: `marks`,
			type: `boolean|array`,
			default: `false`,
			description: `false draws no ticks. true draws one at each step. An array is { value, label? }. A tick is a light core in a dark hairline ring, so it reads on the fill, on the bare rail and in every theme. The rail reaches half its thickness past the first and last positions, so a tick at either end sits inside the bar's round end. The fill starts where the rail does.`,
			fields: [
				{
					name: `value`,
					type: `number`,
					description: `Where the tick sits, on the same scale as the thumb.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Words under the tick. Empty draws the tick alone.`,
				},
			],
		},
		{
			name: `showLabel`,
			type: `string`,
			default: `'auto'`,
			description: `auto shows the bubble on hover, focus, and drag. always keeps it. off hides it. tooltip names the thumb's value in a top-layer tooltip and draws no bubble, for a slider in a row that clips. Any other word leaves the bubble hidden.`,
			values: [
				`auto`,
				`always`,
				`off`,
				`tooltip`,
			],
		},
		{
			name: `valueSuffix`,
			type: `string`,
			default: `''`,
			description: `Text after the bubble number.`,
		},
		{
			name: `formatLabel`,
			type: `function|null`,
			default: `null`,
			description: `The app's own (value) => string. null uses the number plus valueSuffix.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `Accessible name of the thumb. aria.label wins over it, since ui-field writes its label there; with neither the name is Value. A range adds minimum to the low thumb's name and maximum to the high one's.`,
			sample: `Level`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `The slider's screen-reader names. aria.label names the thumbs, ahead of label. A slider in a ui-field is named by the field's label, which the field writes here.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The thumbs' accessible name. A range adds minimum to the low thumb's name and maximum to the high one's.`,
				},
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A range publishes the pair.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty value.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--slider-track-size`,
			default: `0.375rem`,
			description: `Thickness of the track.`,
		},
		{
			name: `--slider-thumb-size`,
			default: `1.125rem`,
			description: `Box of a thumb.`,
		},
		{
			name: `--slider-radius`,
			default: `999px`,
			description: `Corner of the track and the thumb.`,
		},
		{
			name: `--slider-fill`,
			default: `var(--teal)`,
			description: `Color of the filled span and the thumb stroke.`,
		},
		{
			name: `--slider-track-color`,
			default: `var(--border-light-color, var(--dark-divider))`,
			description: `Color of the unfilled track. It is see-through in every theme, and what shows through it takes the glass blur.`,
		},
		{
			name: `--slider-glass-filter`,
			default: `blur(3px)`,
			description: `The backdrop filter on the rail, so what shows through the unfilled track is slightly blurred. styles/variables.css sets it from --slight-glass-filter; none turns it off. Reduced motion drops it, as with the house glass.`,
		},
		{
			name: `--slider-thumb-color`,
			default: `oklch(1 0 0)`,
			description: `Fill of a thumb.`,
		},
		{
			name: `--slider-thumb-border`,
			default: `var(--slider-fill)`,
			description: `Stroke of a thumb.`,
		},
		{
			name: `--slider-tick-color`,
			default: `oklch(1 0 0 / 0.92)`,
			description: `The core of a tick.`,
		},
		{
			name: `--slider-tick-ring`,
			default: `oklch(0 0 0 / 0.5)`,
			description: `The hairline ring round a tick's core, so a light core still shows on a light fill or rail.`,
		},
		{
			name: `--slider-tick-size`,
			default: `max(0.1875rem, calc(var(--slider-track-size) - 0.125rem))`,
			description: `A tick across, ring included: a pixel clear of each rail edge, never under 0.1875rem.`,
		},
		{
			name: `--slider-length`,
			default: `12rem`,
			description: `Length of a vertical track.`,
		},
		{
			name: `--slider-bubble-bg`,
			default: `var(--popup-glass-bg, var(--popup-bg))`,
			description: `Fill of the value bubble. The default is the popup glass, and the bubble also takes the popup glass blur, so it matches every other popup.`,
		},
		{
			name: `--slider-bubble-color`,
			default: `var(--popup-text)`,
			description: `Text of the value bubble. The default is the popup ink, so the number reads on the glass in every theme.`,
		},
	],
	events: [
		{
			name: `slider:input`,
			data: {
				value: `number`,
				low: `number`,
				high: `number`,
			},
		},
		{
			name: `slider:change`,
			data: {
				value: `number`,
				low: `number`,
				high: `number`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. Single publishes the number as a string. Zero is filled. A range publishes low and high as two entries under the name. Reset restores that pair. There is no host low or high accessor.`,
		},
		{
			title: `Subclassing`,
			body: `singleKey() is the state key the single thumb rides. The default is value. A subclass whose model is not a number keeps the thumb's index on its own key and returns that name. sliderFace() is the face root, built with htmlElement: the track, the fill, the marks and the thumbs. render() places it, so a subclass places that same root inside a face of its own. labelMode() is the resolved label mode. The default is showLabel. thumbFace() is what the main thumb holds besides its bubble: nothing by default. ui-step-slider's knob puts its icon there.`,
		},
		{
			title: `Notes`,
			body: `The track is the pointer surface AND the positioning context; thumbs are real focusable role="slider" buttons (full keyboard: arrows / Page / Home / End), positioned by CSS custom props the render publishes (--slider-val for single, --slider-low/--slider-high for range).

focus(options) moves focus to the main thumb. Focus on the host does not enter its shadow root, so a form or a list that hands focus back to the slider would land on the host, where no thumb shows it.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-04`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3fb0d3f5a764165890a399dc15f30f5a2e21cb961c984a6b69e688d1556c716f`,
			'index.css': `93131ebdbfc4dc5831ac323388d3f0823079b8a6158a3368d90d8d7993c4df6e`,
			'index.js': `4dfba3c8db1aab7c1de3afebe0d21e14b68222b8fd5899268206d94ce0a65cd6`,
			'manifest.js': `c068d892143d4b2fc00214b8c80e9a52aa8b0940b443c3367c73e91c04ff2eb3`,
		},
	},
};
export default manifest;
