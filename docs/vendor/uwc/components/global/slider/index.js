/**
 * <i0-component name="slider" tag="ui-slider" version="1.3.19">
 *
 * NAME: slider
 * TAG: ui-slider
 * VERSION: 1.3.19
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-slider — A slider with one thumb, or two for a range, with tick
 * marks, a value bubble and a vertical layout. It is themeable and goes
 * beyond the native classless <input type="range">, with the value
 * bubble in the popup glass and the popup ink.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-slider
 *   .state.value=${this.state.level}
 *   .state.min=${this.state.min}
 *   .state.max=${this.state.max}
 *   @slider:change=${this.handleLevel}></ui-slider>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // slider:change detail.data is value. A range emits low, high instead.
 * static state = {
 *   level: 40,
 *   min: 0,
 *   max: 100,
 * };
 * handleLevel(domEvent) {
 *   this.state.level = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * slider:input { value:number, low:number, high:number }
 * slider:change { value:number, low:number, high:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	componentHTML,
	focusControl,
	FormControl,
} from 'uwc';
import { rangeKeyValue } from 'uwc/core/forms/rangeKeys.js';
import { inlineShareAt } from 'uwc/core/gestures/pointerShare.js';
import { clamp, isArray, isFunction } from 'uwc/core/utilities.js';
// Auto tick marks (marks === true) are skipped past this many detents — a tiny
// step over a huge range would stamp thousands of dots; pass an explicit marks
// array when that many are genuinely wanted.
const MAX_AUTO_MARKS = 51;
const DRAG_START_PX = 4;
export class UISlider extends FormControl {
	static url = import.meta.url;
	static styles = {
		slider: './index.css',
	};
	static state = {
		min: 0,
		max: 100,
		step: 1,
		// single-thumb value
		value: 0,
		// range lower / upper thumbs
		low: 0,
		high: 100,
		range: false,
		// 'horizontal' | 'vertical'
		orientation: 'horizontal',
		// false | true (auto at each step) | [{ value, label? }]
		marks: false,
		// 'auto' (hover/focus/drag) | 'always' | 'off' — the value bubble.
		// 'tooltip' names the thumb in a top-layer tooltip, which a clipping box cannot cut.
		showLabel: 'auto',
		valueSuffix: '',
		// (value) => string — overrides default formatting
		formatLabel: null,
		// base aria-label
		label: '',
		// Screen-reader names: aria.label names the thumbs, ahead of label. ui-field writes its label here.
		aria: {},
		// Internal reactive render buffers — NOT public API.
		// markItems: rebuilt from the marks config, bound via list().
		markItems: [],
		// dragging: drives the drag-visual data-attr (bubble in 'auto').
		dragging: false,
	};
	// Per-drag scratch (non-reactive). Active thumb is latched here at the press.
	activeThumb = null;
	dragRect = null;
	/**
	 * Range is the pair. Single is the number.
	 * @returns {number|Array} The model.
	 */
	readValue() {
		if (this.state.range === true) {
			return [
				this.state.low,
				this.state.high,
			];
		}
		return this.state.value;
	}
	/**
	 * A programmatic write snaps to the grid and stays silent.
	 * @param {*} next - The next number, or a low/high pair.
	 * @returns {void}
	 */
	writeValue(next) {
		if (this.state.range === true) {
			const pair = isArray(next) ? next : [];
			let low = this.quantize(Number(pair[0]));
			let high = this.quantize(Number(pair[1]));
			if (low > high) {
				const swap = low;
				low = high;
				high = swap;
			}
			this.state.low = low;
			this.state.high = high;
			return;
		}
		this.state.value = this.quantize(Number(next));
	}
	onConnect() {
		super.onConnect();
		this.reconfigure();
		this.captureResetValue();
		// A grid / mode change re-normalizes the seed and rebuilds marks. PRIMITIVE
		// keys only — never value/low/high (those are written by interaction).
		this.observe([
			'min',
			'max',
			'step',
			'range',
			'marks',
		], this.reconfigure);
		this.observe([
			'low',
			'high',
		], this.syncFormControl);
	}
	reconfigure() {
		this.normalizeSeed();
		this.rebuildMarks();
		this.syncFormControl();
	}
	/*
	 * The state key the single thumb rides. Here the thumb is the model, value.
	 * A subclass whose model is not a number (ui-step-slider picks an item)
	 * keeps the thumb's index under its own key and names it here.
	 */
	singleKey() {
		return 'value';
	}
	// Snap seeded values onto the current grid + clamp the range pair so the first
	// paint is honest regardless of the order props arrived in.
	normalizeSeed() {
		const key = this.singleKey();
		this.state[key] = this.quantize(Number(this.state[key]));
		if (this.state.range) {
			let lo = this.quantize(Number(this.state.low));
			let hi = this.quantize(Number(this.state.high));
			if (lo > hi) {
				const swap = lo;
				lo = hi;
				hi = swap;
			}
			this.state.low = lo;
			this.state.high = hi;
		}
	}
	rebuildMarks() {
		const marks = this.state.marks;
		if (isArray(marks)) {
			this.state.markItems = marks;
			return;
		}
		if (marks !== true) {
			this.state.markItems = [];
			return;
		}
		const min = Number(this.state.min);
		const max = Number(this.state.max);
		const step = Number(this.state.step) || 1;
		const count = Math.floor((max - min) / step);
		if (count < 0 || count + 1 > MAX_AUTO_MARKS) {
			this.state.markItems = [];
			return;
		}
		const items = new Array(count + 1);
		for (let index = 0; index <= count; index += 1) {
			items[index] = {
				value: this.clampRaw(min + (index * step)),
			};
		}
		this.state.markItems = items;
	}
	decimals() {
		const step = String(Number(this.state.step) || 1);
		const dot = step.indexOf('.');
		return dot < 0 ? 0 : step.length - dot - 1;
	}
	clampRaw(value) {
		const next = clamp(value, Number(this.state.min), Number(this.state.max));
		// Kill binary float dust from the step arithmetic (0.1 + 0.2 …).
		return Number(next.toFixed(this.decimals()));
	}
	quantize(value) {
		const raw = Number(value);
		if (Number.isNaN(raw)) {
			return Number(this.state.min);
		}
		const min = Number(this.state.min);
		const step = Number(this.state.step) || 1;
		const steps = Math.round((raw - min) / step);
		return this.clampRaw(min + (steps * step));
	}
	toPercent(value) {
		const min = Number(this.state.min);
		const span = Number(this.state.max) - min;
		if (span <= 0) {
			return 0;
		}
		const ratio = (Number(value) - min) / span;
		return Math.min(100, Math.max(0, ratio * 100));
	}
	thumbValue(which) {
		if (which === 'low') {
			return this.state.low;
		}
		if (which === 'high') {
			return this.state.high;
		}
		return this.state[this.singleKey()];
	}
	// Each thumb's effective bounds — in range mode a thumb is fenced by its
	// neighbor (clamp-don't-swap), and aria-valuemin/max mirror these.
	thumbMin(which) {
		if (which === 'high') {
			return this.state.low;
		}
		return Number(this.state.min);
	}
	thumbMax(which) {
		if (which === 'low') {
			return this.state.high;
		}
		return Number(this.state.max);
	}
	formatValue(value) {
		if (isFunction(this.state.formatLabel)) {
			return this.state.formatLabel(value);
		}
		return `${value}${this.state.valueSuffix}`;
	}
	// Write a thumb, fenced by its neighbor; guarded so an unchanged quantized
	// value doesn't patch-pass for nothing. Emits the live input event on change.
	applyThumb(which, value) {
		let next = value;
		const lo = this.thumbMin(which);
		const hi = this.thumbMax(which);
		if (next < lo) {
			next = lo;
		}
		if (next > hi) {
			next = hi;
		}
		if (this.state[which] === next) {
			return false;
		}
		this.state[which] = next;
		this.emitInput();
		return true;
	}
	nearestThumb(value) {
		const distLow = Math.abs(value - this.state.low);
		const distHigh = Math.abs(value - this.state.high);
		if (distLow < distHigh) {
			return 'low';
		}
		if (distHigh < distLow) {
			return 'high';
		}
		// Tie (incl. stacked thumbs): a press at or below the pair drags low down,
		// otherwise drags high up — the intuitive direction.
		return value <= this.state.low ? 'low' : 'high';
	}
	trackDirection() {
		return this.state.orientation === 'vertical' ? 'column' : 'row';
	}
	trackJustify() {
		return this.state.orientation === 'vertical' ? 'center' : null;
	}
	valueFromPointer(domEvent) {
		const rect = this.dragRect;
		if (!rect) {
			return Number(this.state.min);
		}
		let ratio;
		if (this.state.orientation === 'vertical') {
			// Inverted: the top of a vertical track is the MAX.
			ratio = rect.height > 0 ? 1 - ((domEvent.clientY - rect.top) / rect.height) : 0;
		} else {
			// From the inline start, where the thumbs sit, so a right-to-left track counts from its right edge.
			ratio = inlineShareAt(this.refs.track, domEvent.clientX, rect) ?? 0;
		}
		ratio = Math.min(1, Math.max(0, ratio));
		const min = Number(this.state.min);
		return this.quantize(min + (ratio * (Number(this.state.max) - min)));
	}
	focusActive() {
		const ref = this.activeThumb === 'high' ? this.highBox() : this.refs.thumbmain;
		ref?.focus();
	}
	/*
	 * HTMLElement.focus() on the host does not enter the shadow, so a form
	 * that hands focus back to the slider would land on the host and no thumb
	 * would show it.
	 */
	/**
	 * Move focus to the main thumb.
	 * @param {FocusOptions} [options] - Native focus options.
	 * @returns {void}
	 */
	focus(options) {
		focusControl(this, this.refs.thumbmain, options);
	}
	/*
	 * One drag on the host takes a press on the track, so the press claim, the
	 * selection lock, a lost capture and a blur follow the shared skeleton. A
	 * press jumps the nearest thumb, a move past DRAG_START_PX scrubs it, and
	 * the release commits the change.
	 */
	onMount() {
		this.pointerDrag(this, {
			threshold: DRAG_START_PX,
			enabled: this.acceptsPress,
			onPress: this.handleTrackPress,
			onStart: this.handleTrackDragStart,
			onMove: this.handleTrackMove,
			onEnd: this.handleTrackRelease,
		});
	}
	/**
	 * A press the slider takes: on a surface pressesTrack names, while enabled.
	 * @param {PointerEvent} domEvent - The pointerdown.
	 * @returns {boolean} Whether the drag takes the press.
	 */
	acceptsPress(domEvent) {
		return this.controlDisabled() !== true && this.pressesTrack(domEvent);
	}
	/**
	 * The surfaces a press scrubs from: the track. A subclass adds its own.
	 * @param {PointerEvent} domEvent - The pointerdown.
	 * @returns {boolean} Whether the press landed on one.
	 */
	pressesTrack(domEvent) {
		const track = this.refs.track;
		return Boolean(track) && domEvent.composedPath().includes(track);
	}
	handleTrackPress(session, domEvent) {
		domEvent.preventDefault();
		// Cache the rect ONCE — a slider drag doesn't scroll, so re-measuring per
		// move is pure layout thrash.
		this.dragRect = this.refs.track.getBoundingClientRect();
		const value = this.valueFromPointer(domEvent);
		const which = this.state.range ? this.nearestThumb(value) : this.singleKey();
		this.activeThumb = which;
		this.state.dragging = false;
		this.applyThumb(which, value);
		this.focusActive();
	}
	handleTrackDragStart() {
		this.state.dragging = true;
	}
	handleTrackMove(session, domEvent) {
		this.applyThumb(this.activeThumb, this.valueFromPointer(domEvent));
	}
	// A blur ends the drag here too, and commits what the thumb holds.
	handleTrackRelease() {
		this.activeThumb = null;
		this.dragRect = null;
		this.state.dragging = false;
		this.emitChange();
	}
	handleKeydown(domEvent) {
		if (this.controlDisabled()) {
			return;
		}
		const which = domEvent.currentTarget.dataset.thumb;
		const next = rangeKeyValue(domEvent, this.thumbValue(which), Number(this.state.step) || 1, Number(this.state.min), Number(this.state.max));
		if (next === null) {
			return;
		}
		domEvent.preventDefault();
		if (this.applyThumb(which, this.quantize(next))) {
			this.emitChange();
		}
	}
	payload() {
		if (this.state.range) {
			return {
				low: this.state.low,
				high: this.state.high,
			};
		}
		return {
			value: this.state.value,
		};
	}
	emitInput() {
		this.emit('slider:input', this.payload());
	}
	emitChange() {
		this.emit('slider:change', this.payload());
	}
	// Track CSS vars the thumbs + fill read for position. Bare method ref →
	// reactive computed spot; re-runs when value/low/high change.
	trackVars() {
		if (this.state.range) {
			return `--slider-low:${this.toPercent(this.state.low)}%;--slider-high:${this.toPercent(this.state.high)}%`;
		}
		return `--slider-val:${this.toPercent(this.state[this.singleKey()])}%`;
	}
	// A thumb's name: aria.label (where ui-field writes its label), then label, then Value.
	thumbAria(which) {
		const base = this.state.aria?.label || this.state.label || 'Value';
		if (!this.state.range) {
			return base;
		}
		return `${base} ${which === 'high' ? 'maximum' : 'minimum'}`;
	}
	// The main thumb is the single key in single mode, the `low` thumb in range mode.
	// These no-arg refs keep its bindings reactive without per-render closures.
	mainKey() {
		return this.state.range ? 'low' : this.singleKey();
	}
	mainAria() {
		return this.thumbAria(this.mainKey());
	}
	mainMin() {
		return this.thumbMin(this.mainKey());
	}
	mainMax() {
		return this.thumbMax(this.mainKey());
	}
	mainNow() {
		return this.thumbValue(this.mainKey());
	}
	mainText() {
		return this.formatValue(this.mainNow());
	}
	highAria() {
		return this.thumbAria('high');
	}
	highMin() {
		return this.thumbMin('high');
	}
	highMax() {
		return this.thumbMax('high');
	}
	highText() {
		return this.formatValue(this.state.high);
	}
	// How the thumb shows its value. A subclass may pick a mode for its own face.
	labelMode() {
		return this.state.showLabel;
	}
	// An empty tooltip is none, so only the tooltip mode names the thumb this way.
	mainTooltip() {
		return this.labelMode() === 'tooltip' ? this.mainText() : '';
	}
	highTooltip() {
		return this.labelMode() === 'tooltip' ? this.highText() : '';
	}
	thumbTabindex() {
		return this.controlDisabled() ? -1 : 0;
	}
	// What the main thumb holds besides its bubble: nothing. A subclass may put a glyph in it.
	thumbFace() {
		return '';
	}
	hideHigh() {
		return this.state.range !== true;
	}
	// The upper thumb's node while a range is in, else null: out of the DOM its ref is stale.
	highBox() {
		return this.hideHigh() ? null : this.refs.thumbhigh ?? null;
	}
	// The upper thumb of a range. A single slider leaves it out.
	highThumbPart() {
		if (this.hideHigh()) {
			return '';
		}
		return this.htmlElement`
			<button #thumbhigh class="slider-thumb slider-thumb-high" type="button"
				data-thumb="high" role="slider"
				aria-orientation=${this.state.orientation}
				tabindex=${this.thumbTabindex} ?disabled=${this.controlDisabled}
				aria-label=${this.highAria} aria-valuemin=${this.highMin}
				aria-valuemax=${this.highMax} aria-valuenow=${this.state.high}
				aria-valuetext=${this.highText} tooltip=${this.highTooltip} @keydown=${this.handleKeydown}>
				<span class="slider-bubble">${this.highText}</span>
			</button>
		`;
	}
	markKey(mark) {
		return mark.value;
	}
	markNode(mark) {
		const pos = this.toPercent(mark.value);
		if (mark.label != null) {
			return componentHTML`<span class="slider-mark" style=${`--position:${pos}%`}><span class="slider-mark-label">${mark.label}</span></span>`;
		}
		return componentHTML`<span class="slider-mark" style=${`--position:${pos}%`}></span>`;
	}
	/*
	 * The track, its fill, marks and thumbs. One root, so a subclass places it
	 * inside a face of its own and keeps every binding below.
	 */
	sliderFace() {
		return this.htmlElement`
			<div class="slider" data-orientation=${this.state.orientation}
				?data-range=${this.state.range} ?data-disabled=${this.controlDisabled}
				?data-dragging=${this.state.dragging} data-label=${this.labelMode}>
				<div #track class="slider-track"
					data-direction=${this.trackDirection}
					data-align=${'center'}
					data-justify=${this.trackJustify}
					style=${this.trackVars}>
					<span class="slider-rail"></span>
					<span class="slider-fill"></span>
					${this.list('markItems', this.markNode, this.markKey)}
					<button #thumbmain class="slider-thumb" type="button"
						data-thumb=${this.mainKey} role="slider"
						aria-orientation=${this.state.orientation}
						tabindex=${this.thumbTabindex} ?disabled=${this.controlDisabled}
						aria-label=${this.mainAria} aria-valuemin=${this.mainMin}
						aria-valuemax=${this.mainMax} aria-valuenow=${this.mainNow}
						aria-valuetext=${this.mainText} tooltip=${this.mainTooltip} @keydown=${this.handleKeydown}>
						${this.thumbFace}
						<span class="slider-bubble">${this.mainText}</span>
					</button>
					${this.highThumbPart}
				</div>
			</div>
		`;
	}
	render() {
		this.html`${this.sliderFace()}`;
	}
}
customElements.define('ui-slider', UISlider);
