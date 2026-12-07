/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `number-stepper`,
	tag: `ui-number-stepper`,
	className: `UINumberStepper`,
	dirName: `number-stepper`,
	version: `2.0.12`,
	description: `ui-number-stepper — a numeric field with step buttons. variant, orientation, glyphs and size change the face. The field is a spinbutton.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-number-stepper
  .state.value=\${this.state.qty}
  .state.min=\${this.state.min}
  .state.max=\${this.state.max}
  @number-stepper:change=\${this.handleQty}></ui-number-stepper>`,
			js: `// number-stepper:change detail.data is value.
static state = {
  qty: 1,
  min: 0,
  max: 10,
};
handleQty(domEvent) {
  this.state.qty = domEvent.detail.data.value;
}`,
		},
		{
			title: `A step`,
			html: `<ui-number-stepper
  .state.value=\${this.state.scale}
  .state.step=\${this.state.step}
  .state.precision=\${this.state.precision}
  .state.suffix=\${'×'}
  @number-stepper:change=\${this.handleScale}></ui-number-stepper>`,
			js: `// number-stepper:change detail.data is value.
static state = {
  scale: 1.5,
  step: 0.5,
  precision: 1,
};
handleScale(domEvent) {
  this.state.scale = domEvent.detail.data.value;
}`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			sample: 2,
			description: `The amount. A step or a commit clamps it to min, max, and precision, then emits number-stepper:change.`,
		},
		{
			name: `min`,
			type: `number|null`,
			default: `null`,
			description: `Lowest amount. null does not clamp the low side.`,
		},
		{
			name: `max`,
			type: `number|null`,
			default: `null`,
			description: `Highest amount. null does not clamp the high side.`,
		},
		{
			name: `step`,
			type: `number`,
			default: `1`,
			description: `How far − and + move the amount.`,
		},
		{
			name: `precision`,
			type: `number`,
			default: `0`,
			description: `Digits after the decimal. The field shows the clamped amount at this precision.`,
		},
		{
			name: `suffix`,
			type: `string`,
			default: `''`,
			description: `Text after the amount. Empty leaves it out.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The field and both buttons ignore input.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named control publishes the amount as a string. Zero still submits.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an empty amount.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. The input name defaults to Value. aria.label overrides it. The field is a spinbutton: aria-valuenow, aria-valuemin, aria-valuemax and aria-valuetext are the stepper's own. Decrease and Increase stay on the step buttons.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The input name. Empty keeps Value.`,
				},
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'field'`,
			description: `field is the bordered amount. pill and open use button faces. spin is the arrows-only face. Anything else is field.`,
			values: [
				`field`,
				`pill`,
				`open`,
				`spin`,
			],
		},
		{
			name: `orientation`,
			type: `string`,
			default: `'horizontal'`,
			description: `horizontal or vertical. Anything else is horizontal. Every variant takes both.`,
			values: [`horizontal`, `vertical`],
		},
		{
			name: `buttonVariant`,
			type: `string`,
			default: `''`,
			description: `The button face on pill and open. Empty, and any other word, is the variant's own: solid on pill, icon on open. Field and spin draw their own segments and ignore it.`,
			values: [
				``,
				`icon`,
				`ghost`,
				`solid`,
				`outline`,
			],
		},
		{
			name: `buttonTone`,
			type: `string`,
			default: `'neutral'`,
			description: `Tone of the pill and open step buttons. Empty is neutral. Field and spin ignore it.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
			],
		},
		{
			name: `glyphs`,
			type: `string`,
			default: `''`,
			description: `math is minus and plus. arrows point the way the buttons sit. Empty, and any other word, is the variant's own: arrows on spin, math elsewhere.`,
			values: [
				``,
				`math`,
				`arrows`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Anything else is md. sm reads --control-size-sm. A coarse pointer raises the control scale.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `repeat`,
			type: `boolean`,
			default: `true`,
			description: `A held button keeps stepping, faster as the hold goes on.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--stepper-hit`,
			default: `var(--hit-minimum, max(2.75rem, 44px))`,
			description: `Minimum box of each step button.`,
		},
	],
	events: [
		{
			name: `number-stepper:change`,
			data: {
				value: `number`,
			},
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. The model is a number. A named control publishes it as a string. Zero is filled. The text field is the validity anchor, and it is disabled when the control or its fieldset is. Enter in the field submits the form, as from a native number field: it clicks the form's first submit button, or, with none, submits a form that holds no other text field. A keydown listener that calls preventDefault stops it.`,
		},
		{
			title: `Face`,
			body: `variant is field, pill, open or spin, and orientation is horizontal or vertical on every one. buttonVariant and buttonTone paint the pill and open buttons. glyphs is math or arrows. size is xs, sm, md or lg. sm reads --control-size-sm, and a coarse pointer raises the control scale. A held button repeats while repeat is on. The field is a spinbutton: Up and Down step, and Page Up and Page Down take a larger step.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3312859de7ff2987155a6f0c257e19bb2bb051d6d1c089712aaea465058f9968`,
			'index.css': `9f2a8a2c0a4871265735a0fbf661d2cf7938200b13785b93d6bff3f0e8b78ffc`,
			'index.js': `933cca9f1ff53add68d903639664a7db76f5f3a926f9380d4337742238b69de9`,
			'manifest.js': `8468e33b51b92788db71e4766aca62803866632598c620a7ce2d9c4cfb7afb78`,
		},
	},
};
export default manifest;
