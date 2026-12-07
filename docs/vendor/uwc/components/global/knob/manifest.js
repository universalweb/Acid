/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `knob`,
	tag: `ui-knob`,
	className: `UIKnob`,
	dirName: `knob`,
	version: `2.2.1`,
	description: `A round dial you turn by dragging or with the keys to set a number, with its value on the hub and an arc around it. The hub is solid with a triangular pointer moulded onto its edge, the value arc is a thin 270°, and an optional ring of selectable ticks sits around it. Boundary mode pins a mid origin at 12 o'clock. role=slider with arrows, Home/End, PageUp/PageDown.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-knob .state.value=\${40} .state.min=\${0} .state.max=\${100}
    .state.step=\${1} @knob:change=\${this.onLevel}></ui-knob>`,
			js: `  import { UIKnob } from './index.js';
  const host = new UIKnob({ value: 40, min: 0, max: 100 });
  document.body.append(host);
  host.stepUp();`,
		},
		{
			title: `Selectable ticks`,
			html: `  <ui-knob .state.min=\${0} .state.max=\${100} .state.step=\${10}
    .state.ticks=\${true} .state.valueTemplate=\${'{value}%'}></ui-knob>
  <ui-knob .state.ticks=\${[{ value: 0, label: 'Off' }, { value: 50, label: 'Half' }, { value: 100, label: 'Max' }]}></ui-knob>`,
		},
		{
			title: `Boundary mode`,
			html: `  <ui-knob .state.min=\${-50} .state.max=\${50} .state.mid=\${0}
    .state.value=\${-20} .state.step=\${5} .state.ticks=\${true}></ui-knob>`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `Current value. Snapped onto the step grid and clamped at connect.`,
		},
		{
			name: `min`,
			type: `number`,
			default: `0`,
			description: `Lower bound. Sits at the start of the sweep (7 o'clock).`,
		},
		{
			name: `max`,
			type: `number`,
			default: `100`,
			description: `Upper bound. Sits at the end of the sweep (5 o'clock).`,
		},
		{
			name: `mid`,
			type: `number|null`,
			default: `null`,
			description: `Boundary origin. A finite value STRICTLY between min and max turns boundary mode on: the mid pins to 12 o'clock, min takes the left half of the sweep and max the right, and the value arc fills outward from the mid. null / undefined / out of range leaves boundary mode off.`,
		},
		{
			name: `step`,
			type: `number`,
			default: `1`,
			description: `Value grid. Drag, keys, stepUp/stepDown and tick values all snap to it.`,
		},
		{
			name: `ticks`,
			type: `boolean|number|array`,
			default: `false`,
			description: `The selectable tick ring. true = one tick per step, thinned by a whole-step stride once the grid exceeds 61 ticks. A number = that many evenly spaced ticks. An array of { value, label? } = explicit ticks; every value is quantized onto the step grid and deduped, and label rides as the tick's tooltip.`,
			fields: [
				{
					name: `value`,
					type: `number`,
					description: `The tick. It snaps onto the step grid.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The hover text. Empty shows none.`,
				},
			],
		},
		{
			name: `size`,
			type: `number`,
			default: `100`,
			description: `Diameter in CSS px-equivalent, applied as rem. Hub, pointer, ticks and the readout all scale from it.`,
		},
		{
			name: `strokeWidth`,
			type: `number`,
			default: `6`,
			description: `Arc thickness in viewBox units (the dial is a 100-unit box), clamped to 2–10. The ceiling is geometry, not taste: the band is centred on the ring radius, so a fatter stroke eats inward past the pointer triangle's apex and outward into the tick ring.`,
		},
		{
			name: `valueTemplate`,
			type: `string`,
			default: `'{value}'`,
			description: `Hub readout. {value} is replaced. Also drives aria-valuetext.`,
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `true`,
			description: `Paint the readout over the hub.`,
		},
		{
			name: `valueColor`,
			type: `string`,
			default: `''`,
			description: `Optional arc and pointer colour, any CSS colour or token, written through to --visualization. Empty keeps the theme.`,
		},
		{
			name: `rangeColor`,
			type: `string`,
			default: `''`,
			description: `Optional track and tick colour, written through to --knob-track. Empty keeps the theme.`,
		},
		{
			name: `textColor`,
			type: `string`,
			default: `''`,
			description: `Optional readout colour, written through to --knob-text-color. Empty keeps the theme.`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `aria-label on the host slider.`,
			sample: `Volume`,
		},
		{
			name: `labelledBy`,
			type: `string`,
			default: `''`,
			description: `aria-labelledby on the host slider.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Reflected to a host name attribute so an app's own form serialization can find the control. Native form submission is not implemented.`,
		},
		{
			name: `tabindex`,
			type: `number`,
			default: `0`,
			description: `Host tab index. Forced to -1 while disabled.`,
		},
		{
			name: `readonly`,
			type: `boolean`,
			default: `false`,
			description: `Display the value; ignore drag, keys, ticks and the stepper. Stays focusable.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Non-interactive and out of the tab order.`,
		},
		{
			name: `editable`,
			type: `boolean`,
			default: `true`,
			description: `A press on the value in the hub, or Enter on the knob, opens a field that takes a typed number. false keeps the readout still. See Typing a value.`,
		},
		{
			name: `typing`,
			type: `boolean`,
			default: `false`,
			derived: true,
			description: `True while the typed-value field is open. The knob writes it.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `Host words over the defaults, one key at a time.`,
			fields: [
				{
					name: `typeValue`,
					type: `string`,
					optional: true,
					description: `The typed-value field's accessible name. The default is Type a value.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--visualization`,
			description: `Value arc + pointer colour. The shared viz-colour channel (same name ui-progress-ring uses); valueColor writes it inline.`,
		},
		{
			name: `--knob-track`,
			description: `Range arc + resting tick colour; rangeColor writes it inline.`,
		},
		{
			name: `--knob-text-color`,
			description: `Hub readout colour; textColor writes it inline.`,
		},
		{
			name: `--knob-hub-bg`,
			description: `Solid hub fill behind the readout.`,
		},
		{
			name: `--knob-size`,
			description: `Dial diameter, written inline from the size state key. Every overlay ratio below multiplies it.`,
		},
		{
			name: `--knob-angle`,
			description: `Current value as a CSS angle, written inline. Rotates the pointer.`,
		},
		{
			name: `--knob-ring-radius`,
			description: `Arc radius as a ratio of --knob-size (0.37). Mirrors RING_RADIUS in index.js — change one, change both.`,
		},
		{
			name: `--knob-hub-size`,
			description: `Hub diameter as a ratio of --knob-size.`,
		},
		{
			name: `--knob-pointer-length`,
			description: `Pointer triangle height (hub edge to apex) as a ratio of --knob-size.`,
		},
		{
			name: `--knob-pointer-width`,
			description: `Pointer triangle base width as a ratio of --knob-size.`,
		},
		{
			name: `--knob-pointer-inset`,
			description: `How far the triangle's base sinks into the hub edge, as a ratio of --knob-size, so the two read as one moulded piece with no seam. There is deliberately no orbit-radius variable: the offset is derived from hub size, inset and length inside the transform, so retuning the hub cannot detach the pointer.`,
		},
		{
			name: `--knob-tick-radius`,
			description: `Tick ring radius as a ratio of --knob-size.`,
		},
		{
			name: `--knob-tick-length`,
			description: `Tick mark length as a ratio of --knob-size.`,
		},
		{
			name: `--knob-tick-width`,
			description: `Tick mark width as a ratio of --knob-size (floored at 1px).`,
		},
		{
			name: `--knob-tick-hit`,
			description: `Transparent tick hit box as a ratio of --knob-size — sized for a finger while the mark stays hairline.`,
		},
		{
			name: `--knob-origin-length`,
			description: `Boundary-mode origin detent length as a ratio of --knob-size.`,
		},
	],
	events: [
		{
			name: `knob:input`,
			data: {
				value: `number`,
			},
		},
		{
			name: `knob:change`,
			data: {
				value: `number`,
			},
		},
	],
	methods: [
		{
			name: `stepUp`,
			returns: `boolean`,
			description: `Move one step toward the maximum and emit knob:change when the value changes. False when the knob is locked or the value stays.`,
		},
		{
			name: `stepDown`,
			returns: `boolean`,
			description: `Move one step toward the minimum and emit knob:change when the value changes. False when the knob is locked or the value stays.`,
		},
	],
	sections: [
		{
			title: `Form`,
			body: `Extends FormControl. The model is a number and it publishes as a string. Zero is filled. A fieldset disable blocks the drag and the keys.`,
		},
		{
			title: `Not a variant of ui-progress-ring or ui-gauge`,
			body: `ui-progress-ring is display-only (role=progressbar, optional spinner, no pointer or keyboard to SET a value). ui-gauge is a semi-circular chart with eased paint — also display-only. ui-knob is an INPUT: role=slider, aria-valuenow/min/max, drag maps angle to a stepped number, arrows/Home/End/Page and stepUp()/stepDown() mutate value, and every commit emits knob:change. Wrapping either display component would put a progressbar inside a slider and still leave the input contract unsolved.`,
		},
		{
			title: `Geometry`,
			body: `A 270° sweep with a 90° dead gap at the bottom, symmetric about 12 o'clock. The sweep is a module constant, NOT a prop: boundary mode pins the mid origin to top-centre, which only holds while the sweep stays symmetric.

The gap is inert during a drag — a pointer that wanders into it holds the last value instead of snapping min↔max. Only the opening press clamps to the nearer end.

The SVG paints in a 0 0 100 100 viewBox and the HTML overlay (hub, pointer, ticks, origin detent) is positioned from --knob-size by the ratio custom properties above. RING_RADIUS in index.js and --knob-ring-radius in index.css are the same number twice — change one, change both.

The pointer is a CSS clip-path triangle, not a floating bar: its base sinks --knob-pointer-inset into the hub's edge and its apex points out at the arc, so hub and pointer read as one moulded piece the way a hardware knob does. Its orbit radius is derived from the hub size rather than hand-set, so retuning the hub cannot detach it. The arc is deliberately thin (default stroke 6 of 100 units) and capped at 10 — past that the band reaches the apex on the inside and the ticks on the outside.`,
		},
		{
			title: `Boundary mode`,
			body: `Give mid a finite value strictly between min and max and boundary mode turns itself on — there is no separate flag. The mid sits at 12 o'clock, min owns the left half of the sweep, max the right, and the value arc grows out of the top centre in whichever direction the value went. The two halves are equal in SWEEP, not in value: min 0 / max 20 / mid 5 puts 2.5 at -67.5° and 12.5 at +67.5°.

mid is a visual origin, never a bound: aria-valuemin and aria-valuemax keep reporting min and max, Home still goes to min and End to max.`,
		},
		{
			title: `Ticks are selectable`,
			body: `Each tick is a transparent, finger-sized hit box carrying a hairline mark; pressing one commits that exact value and emits knob:change. Tick values are quantized onto the step grid when the ring is built, so a tick can never produce an illegal value, and an array entry that lands on an occupied slot is deduped away.

Ticks are tabindex="-1" and aria-hidden: the host is the single keyboard interface, and 61 unlabeled buttons in front of it would be hostile. An array entry's label rides as the tick's tooltip rather than as inline text, so a dense ring never disturbs the dial's layout.

Ticks are a static scale — they do not repaint per value. The arc, the pointer and the readout carry the live value, which keeps a drag at O(1) DOM writes.`,
		},
		{
			title: `Scope`,
			body: `min, max, step, size, strokeWidth, valueTemplate, showValue, editable, readonly, disabled, name, tabindex, aria-label / aria-labelledby, and the keyboard slider contract.

valueColor / rangeColor / textColor are pass-through custom properties rather than hard-coded fills, so a theme still owns the default. Also: mid boundary mode, the selectable tick ring, stepUp() / stepDown(), and a live knob:input beside the committed knob:change.`,
		},
		{
			title: `Convergence`,
			body: `Reuses the framework's own machinery rather than re-inventing it: this.partial light rows + list('tickItems') for the tick ring (the ui-legend row shape, which is also where the (domEvent, item) handler signature comes from), the built-in tooltip= behavior for tick labels, --visualization as the viz colour channel (ui-progress-ring), and the slider's reconfigure()/normalizeSeed()/render-buffer shape for the tick grid.

REJECTED: importing polarToCartesian from global/charts/chartMath.js — after the ticks and pointer moved to CSS rotation the only polar consumer left is two arc endpoints inside one local arcPath(), which is not worth coupling a form control to the chart module, and chartMath has no analog for the piecewise mid mapping. REJECTED: donutArcPath — it builds a FILLED wedge with butt ends, not a round-capped stroked arc. REJECTED: naming the ring "marks" to match ui-slider — slider marks are decorative, knob ticks are selectable, so only the { value, label? } SHAPE is shared. REJECTED: a per-tick "on/off" fill — a light row only re-runs when its list key is written, so lighting ticks would mean rewriting the whole array on every drag move.`,
		},
		{
			title: `Typing a value`,
			body: `While editable, a press on the readout, or Enter on the knob, swaps in a field holding the value. It keeps only digits, one decimal point and a leading minus, typed or pasted. Enter or leaving the field sets the number on the step grid inside min and max, and emits knob:input and knob:change when the value changes. Escape keeps the old value. Enter and Escape hand focus back to the knob. Keys stay in the field, so the arrows move the caret and not the dial. A readonly or disabled knob, or one with showValue false, opens no field. The numberDraft(text) export of the module is the character filter.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-03`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `de3e7f4d50ba585d362b1cb644c38b823437a42c6aebedeeb4c885c1e9ecff67`,
			'index.css': `a42afa3463f29f299197782b62f45641e7f3a01b82abeeac403606e100190b70`,
			'index.js': `cb7f06cb8d2ddc022d0b5c18df497f6f0214fc39ff24ad75e80f98ae517d01aa`,
			'manifest.js': `36377dd5cde34958341ae8971402230ee290c96b398177c8f30fc3bcbbd745c6`,
		},
	},
};
export default manifest;
