/**
 * <i0-component name="knob" tag="ui-knob" version="2.2.1">
 *
 * NAME: knob
 * TAG: ui-knob
 * VERSION: 2.2.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A round dial you turn by dragging or with the keys to set a number,
 * with its value on the hub and an arc around it. The hub is solid with
 * a triangular pointer moulded onto its edge, the value arc is a thin
 * 270°, and an optional ring of selectable ticks sits around it.
 * Boundary mode pins a mid origin at 12 o'clock. role=slider with
 * arrows, Home/End, PageUp/PageDown.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-knob .state.value=${40} .state.min=${0} .state.max=${100}
 *     .state.step=${1} @knob:change=${this.onLevel}></ui-knob>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIKnob } from './index.js';
 *   const host = new UIKnob({ value: 40, min: 0, max: 100 });
 *   document.body.append(host);
 *   host.stepUp();
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * knob:input { value:number }
 * knob:change { value:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { FormControl } from 'uwc';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { mergeWords } from 'uwc/core/format/text.js';
import { rangeKeyValue } from 'uwc/core/forms/rangeKeys.js';
import {
	clamp,
	isArray,
	isFalse,
	isSame,
	isTrue,
	noValue,
} from 'uwc/core/utilities.js';
// The words the knob paints. A host replaces any of them through words.
const KNOB_WORDS = Object.freeze({
	typeValue: 'Type a value',
});
/**
 * What a typed value keeps: digits, one decimal point, and a minus sign at
 * the start. Anything else a key or a paste brings is dropped.
 * @param {string} text - The field's text.
 * @returns {string} The text with only those characters.
 */
export function numberDraft(text) {
	const source = String(text ?? '');
	let kept = '';
	let pointSeen = false;
	const count = source.length;
	for (let index = 0; index < count; index += 1) {
		const character = source[index];
		if (character >= '0' && character <= '9') {
			kept += character;
		} else if (character === '.' && !pointSeen) {
			pointSeen = true;
			kept += character;
		} else if (character === '-' && kept === '') {
			kept += character;
		}
	}
	return kept;
}
/*
 * Dial geometry — a 270° sweep with a 90° dead gap at the bottom, symmetric
 * about 12 o'clock. Deliberately a module constant and NOT a prop: boundary
 * mode pins the mid origin to top-centre, which only holds while the sweep
 * stays symmetric. Angles are degrees, 0 = 12 o'clock, clockwise positive.
 */
const SWEEP = 270;
const HALF_SWEEP = 135;
// SVG viewBox units. index.css mirrors these as --knob-size ratios for the HTML
// overlay (hub / pointer / ticks) so both layers stay in register.
const CENTER = 50;
const RING_RADIUS = 37;
/*
 * Auto ticks THIN to a stride rather than vanish, so `ticks: true` always paints
 * something even on a 1-step 0..100 dial (101 detents → every 2nd step).
 */
const MAX_AUTO_TICKS = 61;
const MIN_STROKE = 2;
/*
 * Ceiling, not a style preference: the band sits at RING_RADIUS, so a fatter
 * stroke eats inward past the pointer triangle's apex and outward into the tick
 * ring. 10 keeps both clearances.
 */
const MAX_STROKE = 10;
// Decimal ceiling for the step-grid rounding below.
const MAX_PRECISION = 12;
const DEGREES_PER_RADIAN = 180 / Math.PI;
function toFinite(value, fallback) {
	const number = Number(value);
	if (Number.isFinite(number)) {
		return number;
	}
	return fallback;
}
/*
 * Decimal places a number is written with. An exponent form ("1e-7") carries no
 * dot, so reporting 0 there would round the value away — fall back to the cap.
 */
function decimalsOf(value) {
	const text = String(value);
	if (text.includes('e')) {
		return MAX_PRECISION;
	}
	const dot = text.indexOf('.');
	if (dot < 0) {
		return 0;
	}
	return Math.min(text.length - dot - 1, MAX_PRECISION);
}
export function quantize(value, min, max, step) {
	const spanMin = toFinite(min, 0);
	const spanMax = toFinite(max, 100);
	const spanStep = toFinite(step, 1) || 1;
	const clamped = clamp(toFinite(value, spanMin), spanMin, spanMax);
	const steps = Math.round((clamped - spanMin) / spanStep);
	const snapped = clamp(spanMin + (steps * spanStep), spanMin, spanMax);
	/*
	 * Kill binary float dust from the step arithmetic (0.1 + 0.2 …) — the hub
	 * readout is the loudest element on the dial, so 0.30000000000000004 would
	 * be right there. Same mechanic as ui-slider's clampRaw, with the precision
	 * read off the grid itself. min is in the max() because a fractional min on
	 * an integer step (min 0.5, step 1) still needs its own decimal kept.
	 */
	const precision = Math.max(decimalsOf(spanStep), decimalsOf(spanMin));
	return Number(snapped.toFixed(precision));
}
/*
 * A mid only becomes a boundary origin while it sits STRICTLY inside the span —
 * that strictness is also what keeps both side divisions away from zero.
 */
export function boundaryMid(min, max, mid) {
	const midOrigin = Number(mid);
	if (!Number.isFinite(midOrigin) || midOrigin <= min || midOrigin >= max) {
		return null;
	}
	return midOrigin;
}
function dialAngle(current, min, max, midOrigin) {
	if (noValue(midOrigin)) {
		const span = max - min;
		if (span <= 0) {
			return -HALF_SWEEP;
		}
		return -HALF_SWEEP + (((current - min) / span) * SWEEP);
	}
	if (current <= midOrigin) {
		return -HALF_SWEEP * ((midOrigin - current) / (midOrigin - min));
	}
	return HALF_SWEEP * ((current - midOrigin) / (max - midOrigin));
}
/* Value → dial angle. Boundary mode maps each side onto its own half sweep. */
export function angleForValue(value, min, max, mid) {
	const midOrigin = boundaryMid(min, max, mid);
	const current = clamp(toFinite(value, min), min, max);
	const angle = dialAngle(current, min, max, midOrigin);
	// Exactly at the mid the boundary branch yields -0, which would print as
	// `-0deg` and read as a sign flip in the arc sweep. Fold it to a plain zero.
	return isSame(angle, -0) ? 0 : angle;
}
/* Dial angle → value. Angles outside the sweep clamp to the nearer end. */
export function valueForAngle(angle, min, max, mid) {
	const midOrigin = boundaryMid(min, max, mid);
	const bounded = clamp(toFinite(angle, 0), -HALF_SWEEP, HALF_SWEEP);
	if (noValue(midOrigin)) {
		return min + (((bounded + HALF_SWEEP) / SWEEP) * (max - min));
	}
	if (bounded < 0) {
		return midOrigin + ((bounded / HALF_SWEEP) * (midOrigin - min));
	}
	return midOrigin + ((bounded / HALF_SWEEP) * (max - midOrigin));
}
/* Signed pointer angle from the box centre — 0 = 12 o'clock, clockwise positive. */
export function pointerAngle(clientX, clientY, rect) {
	const deltaX = clientX - (rect.left + (rect.width / 2));
	const deltaY = clientY - (rect.top + (rect.height / 2));
	return Math.atan2(deltaX, -deltaY) * DEGREES_PER_RADIAN;
}
/* The bottom gap. A drag that wanders in there holds the last value. */
export function inDeadZone(angle) {
	return Math.abs(angle) > HALF_SWEEP;
}
export function valueFromAngle(clientX, clientY, rect, min, max, step, mid) {
	const spanMin = toFinite(min, 0);
	const spanMax = toFinite(max, 100);
	const angle = pointerAngle(clientX, clientY, rect);
	return quantize(valueForAngle(angle, spanMin, spanMax, mid), spanMin, spanMax, step);
}
function polarPoint(radius, angleDegrees) {
	const radians = (angleDegrees - 90) / DEGREES_PER_RADIAN;
	return {
		x: CENTER + (radius * Math.cos(radians)),
		y: CENTER + (radius * Math.sin(radians)),
	};
}
/*
 * Stroked arc between two angles. Both flags come off the SIGNED sweep —
 * boundary mode runs endAngle < startAngle for every below-mid value.
 */
export function arcPath(radius, startAngle, endAngle) {
	const sweep = endAngle - startAngle;
	if (Math.abs(sweep) < 0.01) {
		return '';
	}
	const start = polarPoint(radius, startAngle);
	const end = polarPoint(radius, endAngle);
	const largeArc = Math.abs(sweep) > 180 ? 1 : 0;
	const sweepFlag = sweep > 0 ? 1 : 0;
	return `M ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${radius} ${radius} 0 ${largeArc} ${sweepFlag} ${end.x.toFixed(3)} ${end.y.toFixed(3)}`;
}
const RANGE_PATH = arcPath(RING_RADIUS, -HALF_SWEEP, HALF_SWEEP);
export class UIKnob extends FormControl {
	static url = import.meta.url;
	static styles = {
		knob: './index.css',
	};
	static defaultWords = KNOB_WORDS;
	static state = {
		value: 0,
		min: 0,
		max: 100,
		// Boundary origin. Finite and STRICTLY between min/max turns boundary mode on.
		mid: null,
		step: 1,
		size: 100,
		strokeWidth: 6,
		valueTemplate: '{value}',
		showValue: true,
		readonly: false,
		// false | true (one per step, thinned) | number (evenly spaced) | [{ value, label? }]
		ticks: false,
		// Optional colour pass-through — a token or any CSS colour; '' keeps the theme.
		valueColor: '',
		rangeColor: '',
		textColor: '',
		label: '',
		labelledBy: '',
		tabindex: 0,
		/*
		 * A press on the value in the hub, or Enter on the knob, opens a field
		 * that takes a typed number. Enter or leaving the field sets it on the
		 * step grid; Escape keeps the value it had. false keeps the readout
		 * still.
		 */
		editable: true,
		// True while the typed-value field is open. The knob writes it.
		typing: false,
		// The host's words over KNOB_WORDS, one key at a time.
		words: {},
		// Internal reactive render buffer — NOT public API. Rebuilt by reconfigure().
		tickItems: [],
	};
	// Per-drag scratch (non-reactive).
	dragging = false;
	dragStartValue = 0;
	dragRect = null;
	get spanMin() {
		return toFinite(this.state.min, 0);
	}
	get spanMax() {
		const max = toFinite(this.state.max, 100);
		const min = this.spanMin;
		return max > min ? max : min + 1;
	}
	get spanStep() {
		const step = Math.abs(toFinite(this.state.step, 1));
		return step > 0 ? step : 1;
	}
	get midValue() {
		return boundaryMid(this.spanMin, this.spanMax, this.state.mid);
	}
	get boundaryMode() {
		return !noValue(this.midValue);
	}
	get strokeSize() {
		return clamp(toFinite(this.state.strokeWidth, 6), MIN_STROKE, MAX_STROKE);
	}
	get sizeRem() {
		return `${toFinite(this.state.size, 100) / 16}rem`;
	}
	get displayValue() {
		const template = this.state.valueTemplate || '{value}';
		return template.replace('{value}', String(this.state.value));
	}
	get hideValue() {
		return isFalse(this.state.showValue);
	}
	get locked() {
		return this.controlDisabled() === true || isTrue(this.state.readonly);
	}
	/**
	 * A programmatic write snaps to the grid and stays silent.
	 * @param {*} next - The next value.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.value = quantize(next, this.spanMin, this.spanMax, this.spanStep);
	}
	onConnect() {
		super.onConnect();
		this.setAttribute('role', 'slider');
		this.on('keydown', this.handleKeydown);
		// Grid / mode changes re-snap the seed and rebuild the tick ring. PRIMITIVE
		// keys only — never value, which interaction owns.
		this.observe([
			'min',
			'max',
			'mid',
			'step',
			'ticks',
		], this.reconfigure);
		this.observe([
			'value',
			'disabled',
			'formDisabled',
			'readonly',
			'label',
			'labelledBy',
			'name',
			'tabindex',
		], this.syncHost);
		this.reconfigure();
		this.captureResetValue();
	}
	reconfigure() {
		this.state.value = quantize(this.state.value, this.spanMin, this.spanMax, this.spanStep);
		this.state.tickItems = this.buildTicks();
		this.syncHost();
	}
	reflectAttribute(attributeName, value) {
		if (noValue(value) || value === '') {
			this.removeAttribute(attributeName);
			return;
		}
		this.setAttribute(attributeName, String(value));
	}
	syncHost() {
		const disabled = this.controlDisabled();
		const readonly = isTrue(this.state.readonly);
		this.tabIndex = disabled ? -1 : toFinite(this.state.tabindex, 0);
		this.toggleAttribute('data-disabled', disabled);
		this.toggleAttribute('data-readonly', readonly);
		// mid is a visual origin, never a bound — aria still reports the real span.
		this.setAttribute('aria-valuemin', String(this.spanMin));
		this.setAttribute('aria-valuemax', String(this.spanMax));
		this.setAttribute('aria-valuenow', String(this.state.value));
		this.setAttribute('aria-valuetext', this.displayValue);
		this.setAttribute('aria-disabled', disabled ? 'true' : 'false');
		this.setAttribute('aria-readonly', readonly ? 'true' : 'false');
		this.reflectAttribute('aria-label', this.state.label);
		this.reflectAttribute('aria-labelledby', this.state.labelledBy);
		this.reflectAttribute('name', this.state.name);
	}
	/*
	 * Tick values are QUANTIZED onto the step grid at build time — selecting a
	 * tick must always yield a legal value — then deduped, so an off-grid request
	 * collapses onto its neighbour instead of minting a rogue value.
	 */
	normalizeTicks(entries) {
		const min = this.spanMin;
		const max = this.spanMax;
		const step = this.spanStep;
		const mid = this.state.mid;
		const seen = new Set();
		const items = [];
		const entryCount = entries.length;
		for (let index = 0; index < entryCount; index += 1) {
			const entry = entries[index];
			const value = quantize(toFinite(entry?.value, min), min, max, step);
			if (!seen.has(value)) {
				seen.add(value);
				items.push({
					id: String(value),
					value,
					label: noValue(entry?.label) ? '' : String(entry.label),
					angle: Number(angleForValue(value, min, max, mid).toFixed(3)),
				});
			}
		}
		return items;
	}
	evenTicks(requested) {
		const min = this.spanMin;
		const tickCount = Math.min(Math.floor(requested), MAX_AUTO_TICKS);
		const gap = (this.spanMax - min) / (tickCount - 1);
		const entries = new Array(tickCount);
		for (let index = 0; index < tickCount; index += 1) {
			entries[index] = {
				value: min + (index * gap),
			};
		}
		return entries;
	}
	stepTicks() {
		const min = this.spanMin;
		const step = this.spanStep;
		const detents = Math.floor((this.spanMax - min) / step) + 1;
		const stride = Math.ceil(detents / MAX_AUTO_TICKS);
		const tickCount = Math.floor((detents - 1) / stride) + 1;
		const entries = new Array(tickCount);
		for (let index = 0; index < tickCount; index += 1) {
			entries[index] = {
				value: min + (index * stride * step),
			};
		}
		return entries;
	}
	buildTicks() {
		const config = this.state.ticks;
		if (isArray(config)) {
			return this.normalizeTicks(config);
		}
		if (Number.isFinite(config) && config >= 2) {
			return this.normalizeTicks(this.evenTicks(config));
		}
		if (!isTrue(config)) {
			return [];
		}
		return this.normalizeTicks(this.stepTicks());
	}
	applyValue(next) {
		const value = quantize(next, this.spanMin, this.spanMax, this.spanStep);
		if (value === this.state.value) {
			return false;
		}
		this.state.value = value;
		this.emit('knob:input', {
			value,
		});
		return true;
	}
	emitChange() {
		this.emit('knob:change', {
			value: this.state.value,
		});
	}
	commit(next) {
		if (!this.applyValue(next)) {
			return false;
		}
		this.emitChange();
		return true;
	}
	stepBy(count) {
		if (this.locked) {
			return false;
		}
		return this.commit(toFinite(this.state.value, this.spanMin) + (count * this.spanStep));
	}
	stepUp() {
		return this.stepBy(1);
	}
	stepDown() {
		return this.stepBy(-1);
	}
	applyPointer(domEvent, allowClamp) {
		const rect = this.dragRect;
		if (!rect) {
			return;
		}
		const angle = pointerAngle(domEvent.clientX, domEvent.clientY, rect);
		// Mid-drag the bottom gap is inert; only the opening press clamps to the
		// nearer end, otherwise crossing the bottom would snap min↔max.
		if (!allowClamp && inDeadZone(angle)) {
			return;
		}
		const min = this.spanMin;
		const max = this.spanMax;
		this.applyValue(quantize(valueForAngle(angle, min, max, this.state.mid), min, max, this.spanStep));
	}
	/*
	 * One drag on the dial, so the press claim, the selection lock, a lost
	 * capture and a blur follow the shared skeleton. The press turns the dial
	 * to it, every move turns it on (threshold 0), and the release commits a
	 * changed value. A tick or an editable readout stops its own press first.
	 */
	onMount() {
		this.pointerDrag(this.refs.knob, {
			threshold: 0,
			enabled: this.acceptsPress,
			onPress: this.handleDialPress,
			onMove: this.handleDialMove,
			onEnd: this.handleDialRelease,
		});
	}
	/**
	 * A press the dial takes: any, while the knob is not locked.
	 * @returns {boolean} Whether the drag takes the press.
	 */
	acceptsPress() {
		return this.locked !== true;
	}
	handleDialPress(session, domEvent) {
		domEvent.preventDefault();
		// Cache the rect ONCE — a knob drag does not scroll, so re-measuring per
		// move is pure layout thrash.
		this.dragRect = this.refs.knob.getBoundingClientRect();
		this.dragging = true;
		this.dragStartValue = this.state.value;
		this.applyPointer(domEvent, true);
		this.focus();
	}
	handleDialMove(session, domEvent) {
		this.applyPointer(domEvent, false);
	}
	// A blur ends the turn here too, and commits a changed value.
	handleDialRelease() {
		this.dragging = false;
		this.dragRect = null;
		if (this.state.value !== this.dragStartValue) {
			this.emitChange();
		}
	}
	handleKeydown(domEvent) {
		if (this.locked) {
			return;
		}
		if (domEvent.key === 'Enter' && this.typeable()) {
			domEvent.preventDefault();
			this.openTyping();
			return;
		}
		const next = rangeKeyValue(domEvent, toFinite(this.state.value, this.spanMin), this.spanStep, this.spanMin, this.spanMax);
		if (next === null) {
			return;
		}
		domEvent.preventDefault();
		this.commit(next);
	}
	// A tick press is a discrete selection: stop the event before the dial's own
	// pointerdown re-reads it as an angle and overwrites the exact tick value.
	handleTickDown(domEvent, item) {
		domEvent.stopPropagation();
		if (this.locked) {
			return;
		}
		domEvent.preventDefault();
		this.commit(item.value);
		this.focus();
	}
	tickNode(item) {
		return this.partial`
			<button type="button" class="knob-tick" tabindex="-1" aria-hidden="true"
				style=${`--knob-tick-angle:${item.angle}deg`}
				tooltip=${item.label}
				@pointerdown=${this.handleTickDown}></button>`;
	}
	hideTicks() {
		return this.state.tickItems.length === 0;
	}
	currentAngle() {
		return angleForValue(this.state.value, this.spanMin, this.spanMax, this.state.mid);
	}
	// Boundary mode grows the arc out of the top-centre origin; otherwise it grows
	// from the start of the sweep.
	originAngle() {
		return this.boundaryMode ? 0 : -HALF_SWEEP;
	}
	valuePath() {
		return arcPath(RING_RADIUS, this.originAngle(), this.currentAngle());
	}
	knobVars() {
		const parts = [
			`--knob-size:${this.sizeRem}`,
			`--knob-angle:${this.currentAngle().toFixed(3)}deg`,
		];
		if (this.state.valueColor) {
			parts.push(`--visualization:${this.state.valueColor}`);
		}
		if (this.state.rangeColor) {
			parts.push(`--knob-track:${this.state.rangeColor}`);
		}
		if (this.state.textColor) {
			parts.push(`--knob-text-color:${this.state.textColor}`);
		}
		return parts.join(';');
	}
	render() {
		this.html`
			<div #knob class="knob" style=${this.knobVars} ?data-boundary=${this.boundaryMode}>
				<svg class="knob-svg" viewBox="0 0 100 100" aria-hidden="true">
					<path class="knob-range" d=${RANGE_PATH} stroke-width=${this.strokeSize}></path>
					<path class="knob-value" d=${this.valuePath} stroke-width=${this.strokeSize}></path>
				</svg>
				${this.ticksPart}
				<span class="knob-origin" aria-hidden="true"></span>
				<span class="knob-hub" aria-hidden="true"></span>
				<span class="knob-pointer" aria-hidden="true"></span>
				${this.valuePart}
			</div>
		`;
	}
	// The tick ring is in the DOM only while the dial has ticks.
	ticksPart() {
		if (this.hideTicks()) {
			return '';
		}
		return this.htmlElement`
			<div class="knob-ticks">${this.list('tickItems', this.tickNode)}</div>
		`;
	}
	// The readout is in the DOM only while showValue is on.
	valuePart() {
		if (this.hideValue) {
			return '';
		}
		return this.htmlElement`
			<span class="knob-text">${this.readoutPart}</span>
		`;
	}
	// The value on the hub, or while a value is typed, the field that takes it.
	readoutPart() {
		if (this.state.typing === true) {
			return this.htmlElement`
				<input #entry class="knob-entry" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" spellcheck="false"
					aria-label=${this.typeWord}
					.value=${this.entryText}
					@input=${this.handleEntryInput}
					@keydown=${this.handleEntryKey}
					@blur=${this.handleEntryBlur}
					@pointerdown=${stopEvent}>
			`;
		}
		return this.htmlElement`
			<span class="knob-readout" ?data-editable=${this.typeable} @pointerdown=${this.handleReadoutDown}>${this.displayValue}</span>
		`;
	}
	typeWord() {
		return mergeWords(this.constructor.defaultWords, this.state.words).typeValue;
	}
	// A value can be typed while the readout shows and the knob takes input.
	typeable() {
		return this.state.editable !== false && !this.locked && !this.hideValue;
	}
	// The field opens on the value the knob holds.
	entryText() {
		return String(this.state.value);
	}
	/*
	 * A press on an editable readout types a value instead of turning the dial,
	 * so the dial's own pointerdown never reads it as an angle.
	 */
	handleReadoutDown(domEvent) {
		if (!this.typeable()) {
			return;
		}
		domEvent.stopPropagation();
		domEvent.preventDefault();
		this.openTyping();
	}
	async openTyping() {
		if (!this.typeable() || this.state.typing === true) {
			return;
		}
		this.state.typing = true;
		await this.nextFrame();
		const entry = this.refs.entry;
		entry?.focus();
		entry?.select();
	}
	// A key or a paste that brings anything but a number is dropped at once.
	handleEntryInput(domEvent) {
		const field = domEvent.target;
		const kept = numberDraft(field.value);
		if (kept !== field.value) {
			field.value = kept;
		}
	}
	/*
	 * Every key stays in the field, so the arrows move the caret and not the
	 * dial. Enter sets the typed value and Escape keeps the old one; both hand
	 * focus back to the knob.
	 */
	handleEntryKey(domEvent) {
		domEvent.stopPropagation();
		if (domEvent.key === 'Enter') {
			domEvent.preventDefault();
			this.finishTyping(true, true);
			return;
		}
		if (domEvent.key === 'Escape') {
			domEvent.preventDefault();
			this.finishTyping(false, true);
		}
	}
	// Leaving the field sets the typed value and leaves focus where it went.
	handleEntryBlur() {
		this.finishTyping(true, false);
	}
	/**
	 * Close the field. A kept number goes through commit, so it lands on the
	 * step grid inside min and max and emits like a turn of the dial.
	 * @param {boolean} keep - True to set the typed value.
	 * @param {boolean} refocus - True to hand focus back to the knob.
	 * @returns {void}
	 */
	finishTyping(keep, refocus) {
		if (this.state.typing !== true) {
			return;
		}
		const typed = Number.parseFloat(this.refs.entry?.value ?? '');
		this.state.typing = false;
		if (keep && Number.isFinite(typed)) {
			this.commit(typed);
		}
		if (refocus) {
			this.focus();
		}
	}
}
customElements.define('ui-knob', UIKnob);
