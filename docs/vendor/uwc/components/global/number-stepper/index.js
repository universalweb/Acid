/**
 * <i0-component name="number-stepper" tag="ui-number-stepper" version="2.0.12">
 *
 * NAME: number-stepper
 * TAG: ui-number-stepper
 * VERSION: 2.0.12
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-number-stepper — a numeric field with step buttons. variant,
 * orientation, glyphs and size change the face. The field is a
 * spinbutton.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-number-stepper
 *   .state.value=${this.state.qty}
 *   .state.min=${this.state.min}
 *   .state.max=${this.state.max}
 *   @number-stepper:change=${this.handleQty}></ui-number-stepper>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // number-stepper:change detail.data is value.
 * static state = {
 *   qty: 1,
 *   min: 0,
 *   max: 10,
 * };
 * handleQty(domEvent) {
 *   this.state.qty = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * number-stepper:change { value:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { composeAria, FormControl } from 'uwc';
// A held button waits this long, then repeats faster each time, down to the floor (ms).
const REPEAT_DELAY = 400;
const REPEAT_FLOOR = 50;
const REPEAT_EASE = 0.78;
// Keys on the field that step the amount, and how many steps each moves.
const STEP_KEYS = new Map([
	['ArrowUp', 1],
	['ArrowDown', -1],
	['PageUp', 10],
	['PageDown', -10],
]);
const VARIANTS = new Set([
	'field',
	'pill',
	'open',
	'spin',
]);
const BUTTON_FACES = new Set([
	'icon',
	'ghost',
	'solid',
	'outline',
]);
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
// The field's own spinbutton values. An author's aria cannot leave them stale.
const VALUE_ARIA = Object.freeze([
	'valuenow',
	'valuemin',
	'valuemax',
	'valuetext',
]);
/**
 * The next of a motion's two names. They alternate, so the same move twice
 * still replays its animation: up-a, then up-b, then up-a.
 * @param {string} current - The name now set.
 * @param {string} way - 'up' or 'down'.
 * @returns {string} The name to set next.
 */
function nextMark(current, way) {
	return current === `${way}-a` ? `${way}-b` : `${way}-a`;
}
export class UINumberStepper extends FormControl {
	static url = import.meta.url;
	static styles = {
		numberStepper: './index.css',
	};
	static state = {
		value: 0,
		min: null,
		max: null,
		step: 1,
		precision: 0,
		suffix: '',
		aria: {},
		// field, pill, open or spin.
		variant: 'field',
		// horizontal or vertical.
		orientation: 'horizontal',
		// The button face on pill and open: icon, ghost, solid or outline. Empty is the variant's own.
		buttonVariant: '',
		buttonTone: 'neutral',
		// math (minus, plus) or arrows. Empty is the variant's own: arrows on spin, math elsewhere.
		glyphs: '',
		size: 'md',
		// A held button keeps stepping, faster as it goes.
		repeat: true,
		// The motion now playing on the amount: a roll after a step, a bump at a limit.
		roll: '',
		bump: '',
	};
	// The way a held button steps, 0 while none is held, and the wait before its next step.
	repeatDirection = 0;
	repeatDelay = REPEAT_DELAY;
	repeatTimer = null;
	get display() {
		return this.formatAmount(this.state.value);
	}
	/**
	 * An amount as the field shows it, at the control's precision.
	 * @param {*} amount - Any amount; NaN shows as 0.
	 * @returns {string} The amount's text.
	 */
	formatAmount(amount) {
		const precision = Number(this.state.precision) || 0;
		const value = Number(amount);
		return (Number.isNaN(value) ? 0 : value).toFixed(precision);
	}
	/*
	 * The widest amount the field shows: the value, min and max. The field is
	 * that wide from the start, so it does not widen when 9 steps to 10.
	 */
	valueChars() {
		let chars = this.display.length;
		if (this.state.min != null) {
			chars = Math.max(chars, this.formatAmount(this.state.min).length);
		}
		if (this.state.max != null) {
			chars = Math.max(chars, this.formatAmount(this.state.max).length);
		}
		return chars;
	}
	valueStyle() {
		return `--number-stepper-chars:${this.valueChars()}`;
	}
	clamp(value) {
		let next = Number(value);
		if (Number.isNaN(next)) {
			next = 0;
		}
		if (this.state.min != null && next < this.state.min) {
			next = Number(this.state.min);
		}
		if (this.state.max != null && next > this.state.max) {
			next = Number(this.state.max);
		}
		return Number(next.toFixed(Number(this.state.precision) || 0));
	}
	/**
	 * A programmatic write clamps and stays silent.
	 * @param {*} next - The next value.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.value = this.clamp(next);
	}
	/**
	 * The text field. The bubble focuses it.
	 * @returns {HTMLInputElement|null} The field.
	 */
	validityAnchor() {
		return this.refs.input ?? null;
	}
	/**
	 * The field is a text field of the form, as a native number input is.
	 * @returns {boolean} True: the stepper's field takes typed amounts.
	 */
	blocksImplicitSubmission() {
		return this.isFormControl() === true;
	}
	/**
	 * Commit an amount: clamp it, write it, and emit number-stepper:change.
	 * @param {*} value - The amount asked for.
	 * @returns {boolean} Whether the amount changed.
	 */
	setValue(value) {
		const next = this.clamp(value);
		if (next !== this.state.value) {
			this.state.value = next;
			this.emit('number-stepper:change', {
				value: next,
			});
			return true;
		}
		if (this.refs.input) {
			// No state change (e.g. typed an out-of-range value that clamped back) —
			// re-render won't fire, so snap the field to canonical display by hand.
			this.refs.input.value = this.display;
		}
		return false;
	}
	/**
	 * Move the amount by whole steps.
	 * @param {number} direction - 1 up, -1 down.
	 * @param {number} [count] - How many steps.
	 * @returns {boolean} Whether the amount changed.
	 */
	stepBy(direction, count = 1) {
		const step = Number(this.state.step) || 1;
		return this.setValue((Number(this.state.value) || 0) + (direction * step * count));
	}
	/*
	 * A step the reader asked for. The new amount rolls in from the side it
	 * moved toward; at a limit the amount nudges that way instead. A write
	 * from code never moves.
	 */
	stepFromUser(direction, count) {
		if (this.controlDisabled()) {
			return false;
		}
		const way = direction > 0 ? 'up' : 'down';
		if (this.stepBy(direction, count) === true) {
			this.assignState({
				roll: nextMark(this.state.roll, way),
				bump: '',
			});
			return true;
		}
		this.assignState({
			roll: '',
			bump: nextMark(this.state.bump, way),
		});
		return false;
	}
	handleDecDown(domEvent) {
		this.pressStep(domEvent, -1);
	}
	handleIncDown(domEvent) {
		this.pressStep(domEvent, 1);
	}
	/*
	 * A press steps at once. Held, it repeats after REPEAT_DELAY and speeds up
	 * each step, so a long run is quick and one press is still exact.
	 */
	pressStep(domEvent, direction) {
		if (domEvent.button !== 0 || this.stepFromUser(direction) !== true || this.state.repeat !== true) {
			return;
		}
		this.repeatDirection = direction;
		this.repeatDelay = REPEAT_DELAY;
		this.repeatTimer ??= this.createTimeout(this.onRepeatTick, REPEAT_DELAY);
		this.repeatTimer.run(this.onRepeatTick, REPEAT_DELAY);
	}
	// The timer calls this with the stepper as its first argument.
	onRepeatTick(component, timer) {
		component.repeatStep(timer);
	}
	repeatStep(timer) {
		if (this.repeatDirection === 0 || this.stepFromUser(this.repeatDirection) !== true) {
			this.repeatDirection = 0;
			return;
		}
		this.repeatDelay = Math.max(REPEAT_FLOOR, Math.round(this.repeatDelay * REPEAT_EASE));
		timer.run(this.onRepeatTick, this.repeatDelay);
	}
	// A release, a pointer that slides off or a cancelled touch ends the run.
	handleRepeatEnd() {
		this.repeatDirection = 0;
		this.repeatTimer?.clear();
	}
	// A long touch would open the context menu over a run that is still going.
	handleButtonMenu(domEvent) {
		if (this.repeatDirection !== 0) {
			domEvent.preventDefault();
		}
	}
	/*
	 * A pointer press already stepped on pointerdown. A click with no press
	 * behind it (detail 0: a screen reader's activate, element.click()) steps here.
	 */
	handleDecClick(domEvent) {
		if (domEvent.detail === 0) {
			this.stepFromUser(-1);
		}
	}
	handleIncClick(domEvent) {
		if (domEvent.detail === 0) {
			this.stepFromUser(1);
		}
	}
	handleInput(domEvent) {
		this.setValue(domEvent.target.value);
	}
	/*
	 * The field is the spinbutton. Up and Down step, Page Up and Page Down
	 * step ten, Home and End go to min and max when there are any. A typed
	 * amount commits before a key steps from it.
	 */
	handleKey(domEvent) {
		// Enter submits the form, as in a native number field.
		if (domEvent.key === 'Enter') {
			this.submitOnEnter(domEvent);
			return;
		}
		const steps = STEP_KEYS.get(domEvent.key);
		const bound = this.keyBound(domEvent.key);
		if (steps === undefined && bound === null) {
			return;
		}
		domEvent.preventDefault();
		if (domEvent.target.value !== this.display) {
			this.setValue(domEvent.target.value);
		}
		if (steps !== undefined) {
			this.stepFromUser(Math.sign(steps), Math.abs(steps));
			return;
		}
		// End always pushes up and Home down, so End at max nudges up.
		const current = Number(this.state.value) || 0;
		this.stepFromUser(domEvent.key === 'End' ? 1 : -1, Math.abs(bound - current) / (Number(this.state.step) || 1));
	}
	// The limit Home or End goes to, or null for any other key or an open side.
	keyBound(key) {
		if (key === 'Home' && this.state.min != null) {
			return Number(this.state.min);
		}
		if (key === 'End' && this.state.max != null) {
			return Number(this.state.max);
		}
		return null;
	}
	atMin() {
		const value = Number(this.state.value) || 0;
		return this.state.min != null && value <= Number(this.state.min);
	}
	atMax() {
		const value = Number(this.state.value) || 0;
		return this.state.max != null && value >= Number(this.state.max);
	}
	decDisabled() {
		return this.controlDisabled() || this.atMin();
	}
	incDisabled() {
		return this.controlDisabled() || this.atMax();
	}
	/**
	 * The field is the spinbutton. Its name defaults to Value, and its value,
	 * limits and spoken text are the stepper's own. Decrease and Increase stay
	 * on the step buttons.
	 * @returns {object} Normalized aria suffix map.
	 */
	inputAria() {
		return composeAria({
			label: 'Value',
			valuenow: this.display,
			valuemin: this.state.min ?? null,
			valuemax: this.state.max ?? null,
			valuetext: this.valueText(),
		}, this.state.aria, VALUE_ARIA);
	}
	valueText() {
		return this.state.suffix ? `${this.display} ${this.state.suffix}` : this.display;
	}
	variantName() {
		return VARIANTS.has(this.state.variant) ? this.state.variant : 'field';
	}
	orientationName() {
		return this.state.orientation === 'vertical' ? 'vertical' : 'horizontal';
	}
	sizeName() {
		return SIZES.has(this.state.size) ? this.state.size : 'md';
	}
	/*
	 * Which way the two buttons sit apart. Spin stacks them beside the amount,
	 * so a horizontal spin puts them one over the other.
	 */
	buttonAxis() {
		const vertical = this.orientationName() === 'vertical';
		if (this.variantName() === 'spin') {
			return vertical ? 'inline' : 'block';
		}
		return vertical ? 'block' : 'inline';
	}
	glyphMode() {
		const glyphs = this.state.glyphs;
		if (glyphs === 'math' || glyphs === 'arrows') {
			return glyphs;
		}
		return this.variantName() === 'spin' ? 'arrows' : 'math';
	}
	// Arrows point the way the buttons sit apart.
	decIcon() {
		if (this.glyphMode() === 'math') {
			return 'minus';
		}
		return this.buttonAxis() === 'block' ? 'chevron-down' : 'chevron-left';
	}
	incIcon() {
		if (this.glyphMode() === 'math') {
			return 'plus';
		}
		return this.buttonAxis() === 'block' ? 'chevron-up' : 'chevron-right';
	}
	// Open stands its amount larger, so its glyphs go up a step to match.
	glyphSize() {
		const variant = this.variantName();
		if (variant === 'spin') {
			return 'xs';
		}
		if (variant === 'open') {
			return this.sizeName() === 'lg' ? 'lg' : 'md';
		}
		return this.sizeName() === 'lg' ? 'md' : 'sm';
	}
	/*
	 * Pill and open draw each button as a face of its own, from the house
	 * button look. Field and spin draw them as segments of the frame.
	 */
	hasFaces() {
		const variant = this.variantName();
		return variant === 'pill' || variant === 'open';
	}
	buttonFace() {
		if (!this.hasFaces()) {
			return null;
		}
		if (BUTTON_FACES.has(this.state.buttonVariant)) {
			return this.state.buttonVariant;
		}
		return this.variantName() === 'pill' ? 'solid' : 'icon';
	}
	buttonToneName() {
		if (!this.hasFaces()) {
			return null;
		}
		return this.state.buttonTone || 'neutral';
	}
	buttonSize() {
		return this.hasFaces() ? this.sizeName() : null;
	}
	// The suffix is in the DOM only while there is one.
	suffixPart() {
		if (!this.state.suffix) {
			return '';
		}
		return this.htmlElement`<span class="number-stepper-suffix">${this.state.suffix}</span>`;
	}
	/*
	 * One template for every variant. The frame is a grid, and each variant
	 * and orientation names its areas in the sheet, so the DOM order stays
	 * decrease, amount, increase. The buttons are out of the tab order: the
	 * field is the spinbutton and takes the keys.
	 */
	render() {
		this.html`
			<div class="number-stepper" data-grid
				data-stepper=${this.variantName}
				data-orientation=${this.orientationName}
				data-axis=${this.buttonAxis}
				data-size=${this.sizeName}
				?data-disabled=${this.controlDisabled}>
				<button class="number-stepper-button number-stepper-dec" data-direction="row" data-align="center" data-justify="center" part="dec" type="button" tabindex="-1" aria-label="Decrease"
					data-variant=${this.buttonFace}
					data-tone=${this.buttonToneName}
					data-size=${this.buttonSize}
					?data-iconic=${this.hasFaces}
					?disabled=${this.decDisabled}
					@pointerdown=${this.handleDecDown}
					@pointerup=${this.handleRepeatEnd}
					@pointerleave=${this.handleRepeatEnd}
					@pointercancel=${this.handleRepeatEnd}
					@contextmenu=${this.handleButtonMenu}
					@click=${this.handleDecClick}>
					<ui-icon class="number-stepper-glyph" .state.name=${this.decIcon} .state.size=${this.glyphSize}></ui-icon>
				</button>
				<label class="number-stepper-value" data-direction="row" data-align="center" data-justify="center" data-gap="2xs"
					style=${this.valueStyle}
					data-roll=${this.state.roll}
					data-bump=${this.state.bump}>
					<input #input class="number-stepper-input" type="text" dir="auto" inputmode="decimal" role="spinbutton" autocomplete="off"
						name=${this.state.name}
						.value=${this.display}
						?disabled=${this.controlDisabled}
						aria=${this.inputAria}
						@keydown=${this.handleKey}
						@change=${this.handleInput}>
					${this.suffixPart}
				</label>
				<button class="number-stepper-button number-stepper-inc" data-direction="row" data-align="center" data-justify="center" part="inc" type="button" tabindex="-1" aria-label="Increase"
					data-variant=${this.buttonFace}
					data-tone=${this.buttonToneName}
					data-size=${this.buttonSize}
					?data-iconic=${this.hasFaces}
					?disabled=${this.incDisabled}
					@pointerdown=${this.handleIncDown}
					@pointerup=${this.handleRepeatEnd}
					@pointerleave=${this.handleRepeatEnd}
					@pointercancel=${this.handleRepeatEnd}
					@contextmenu=${this.handleButtonMenu}
					@click=${this.handleIncClick}>
					<ui-icon class="number-stepper-glyph" .state.name=${this.incIcon} .state.size=${this.glyphSize}></ui-icon>
				</button>
			</div>
		`;
	}
}
customElements.define('ui-number-stepper', UINumberStepper);
