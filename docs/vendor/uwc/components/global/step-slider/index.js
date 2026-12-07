/**
 * <i0-component name="step-slider" tag="ui-step-slider" version="1.1.8">
 *
 * NAME: step-slider
 * TAG: ui-step-slider
 * CATEGORY: base>forms>pickers
 * TAGS: slider, discrete, stepped, snap, levels, positions, stops
 * VERSION: 1.1.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-step-slider — a ui-slider over named stops. The thumb snaps to a
 * stop, and the value is that stop's.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-step-slider
 *   .state.items=${this.state.stops}
 *   .state.value=${this.state.speed}
 *   @step-slider:change=${this.handleSpeed}></ui-step-slider>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // step-slider:change detail.data is value, item, index.
 * static state = {
 *   stops: [
 *     { value: 'slow', label: 'Slow' },
 *     { value: 'steady', label: 'Steady' },
 *     { value: 'fast', label: 'Fast' },
 *   ],
 *   speed: 'steady',
 * };
 * handleSpeed(domEvent) {
 *   this.state.speed = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * step-slider:input { value:string, item:object, index:number }
 * step-slider:change { value:string, item:object, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-slider
 * ui-ai-effort-slider
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { componentHTML } from 'uwc';
import {
	isArray, isNumber, isPlainObject, isString,
} from 'uwc/core/utilities.js';
import { UISlider } from 'uwc/slider/index.js';
/**
 * What a stop reports: its value, else its id. A string or a finite number.
 * @param {object} entry - One host row.
 * @returns {string} The value, or '' when the row has none.
 */
function stopValue(entry) {
	const raw = entry.value ?? entry.id;
	if (isString(raw)) {
		return raw;
	}
	if (isNumber(raw) && Number.isFinite(raw)) {
		return String(raw);
	}
	return '';
}
/**
 * The stops from host rows, lowest first. A row with no value, and a second row
 * with a value already taken, are dropped, so each stop has its own key.
 * @param {*} items - Host rows { value | id, label?, icon?, iconBase?, color?, description? }.
 * @returns {object[]} One row per stop.
 */
function stopRows(items) {
	const rows = [];
	if (!isArray(items)) {
		return rows;
	}
	const taken = new Set();
	const count = items.length;
	for (let source = 0; source < count; source += 1) {
		const entry = items[source];
		if (!isPlainObject(entry)) {
			continue;
		}
		const value = stopValue(entry);
		if (!value || taken.has(value)) {
			continue;
		}
		taken.add(value);
		rows.push({
			key: value,
			value,
			label: isString(entry.label) && entry.label ? entry.label : value,
			icon: isString(entry.icon) ? entry.icon : '',
			iconBase: isString(entry.iconBase) ? entry.iconBase : '',
			color: isString(entry.color) ? entry.color : '',
			description: isString(entry.description) ? entry.description : '',
			index: rows.length,
			source,
		});
	}
	return rows;
}
/**
 * The stop that carries a value.
 * @param {object[]} stops - The stops.
 * @param {*} value - A stop value.
 * @returns {number} Its index, or -1.
 */
function stopIndex(stops, value) {
	const wanted = String(value ?? '');
	const count = stops.length;
	for (let index = 0; index < count; index += 1) {
		if (stops[index].value === wanted) {
			return index;
		}
	}
	return -1;
}
/*
 * ui-slider over a list of named stops. The thumb rides the stop index; the
 * model is the picked stop's value. Pointer, keyboard, aria and the form are
 * ui-slider's. This class maps stops to positions and paints the travel.
 */
export class UIStepSlider extends UISlider {
	static url = import.meta.url;
	static styles = {
		stepSlider: './index.css',
	};
	static state = {
		/*
		 * [{ value | id, label?, icon?, iconBase?, color?, description? }], lowest
		 * first. iconBase is ui-icon's base, drawn faint under the icon, for a
		 * glyph that is a part of a whole: a wifi with one arc over the full wifi.
		 * A level name such as wifi-level-2 brings its own.
		 */
		items: [],
		// The picked stop's value. A value no stop carries snaps to the first stop.
		value: '',
		// The thumb's stop index. A drag, a key or a value write moves it.
		position: 0,
		// One step per stop. Written from items; a page does not set them.
		min: 0,
		max: 0,
		step: 1,
		marks: true,
		// The fill, thumb and icon take the stop's colour, else the heat ramp at its level.
		colorShift: false,
		// xs is the mini slider for a toolbar. sm and md fill their row.
		size: 'md',
		/*
		 * track is a thin track beside the icon. unibody is one body: the icon
		 * in a round pod and the track a stem grown out of it, with the level
		 * flowing from the pod to the thumb. knob puts the icon in the thumb: a
		 * round knob of the level's colour that carries it from stop to stop.
		 */
		shape: 'track',
		/*
		 * unibody and knob: the round ground the icon sits on, inside a ring of
		 * the level's colour, so the icon keeps one colour as the level changes.
		 * shade is a dark see-through disc, the level darkened under a white
		 * icon, so the shape stays one piece; solid is a surface disc with an ink
		 * that reads on it; none sets the icon on the level's colour.
		 */
		iconDisc: 'shade',
		// The picked stop's icon before the track. unibody always shows it in the pod, and knob in the thumb.
		showIcon: false,
		// The picked stop's label after the track. The longest label keeps its room.
		showValue: false,
		// Every stop's label under the track, centred on its stop.
		showLabels: false,
		// Event prefix: <feature>:input and <feature>:change.
		feature: 'step-slider',
		// Internal render buffers, not public API: the stops, and the way the thumb last moved.
		stops: [],
		travel: 'end',
	};
	singleKey() {
		return 'position';
	}
	onConnect() {
		super.onConnect();
		this.observe('items', this.syncStops);
		this.observe('value', this.syncPosition);
		this.syncStops();
		this.captureResetValue();
	}
	/**
	 * Rebuild the stops and the grid from items, then place the thumb.
	 * @returns {void}
	 */
	syncStops() {
		const stops = stopRows(this.state.items);
		this.assignState({
			stops,
			min: 0,
			max: Math.max(0, stops.length - 1),
			step: 1,
		});
		this.placeThumb(stops);
	}
	/*
	 * A value write reads the stops from items, not the stops buffer: a host
	 * that writes value and new items in one tick may land the value first.
	 */
	syncPosition() {
		this.placeThumb(stopRows(this.state.items));
	}
	/**
	 * Put the thumb on the stop that carries value. A value no stop carries is
	 * written to the fallback stop's, with no event, as ui-slider snaps a seed.
	 * @param {object[]} stops - The stops built from the current items.
	 * @returns {void}
	 */
	placeThumb(stops) {
		if (stops.length === 0) {
			return;
		}
		const index = stopIndex(stops, this.state.value);
		if (index >= 0) {
			this.moveTo(index);
			return;
		}
		const fallback = this.fallbackStop(this.state.value, stops);
		const landing = stops[fallback] ? fallback : 0;
		this.state.value = stops[landing].value;
		this.moveTo(landing);
	}
	/**
	 * The stop a value no stop carries lands on: the first. A preset that knows
	 * how its values relate picks the nearest instead.
	 * @param {string} value - The value no stop carries.
	 * @param {object[]} stops - The stops built from the current items.
	 * @returns {number} A stop index.
	 */
	fallbackStop(value, stops) {
		return 0;
	}
	/**
	 * Move the thumb to a stop. The way it moves picks which edge leads.
	 * @param {number} index - The stop index.
	 * @returns {void}
	 */
	moveTo(index) {
		const current = this.state.position;
		if (index === current) {
			return;
		}
		this.assignState({
			travel: index > current ? 'end' : 'start',
			position: index,
		});
	}
	/**
	 * A drag or a key moves the thumb through ui-slider. The travel is written
	 * first, so the edges pick their clocks in the same frame as the move.
	 * @param {string} which - The thumb key.
	 * @param {number} value - The stop index.
	 * @returns {boolean} Whether the thumb moved.
	 */
	applyThumb(which, value) {
		const current = this.state.position;
		if (value !== current) {
			this.state.travel = value > current ? 'end' : 'start';
		}
		return super.applyThumb(which, value);
	}
	/**
	 * A programmatic write picks a stop by value. No input or change event.
	 * @param {*} next - A stop value.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.value = String(next ?? '');
	}
	/*
	 * A toolbar clips, so the mini slider names its stop in a top-layer tooltip
	 * unless the page picked a mode of its own.
	 */
	labelMode() {
		if (this.state.size === 'xs' && this.state.showLabel === 'auto') {
			return 'tooltip';
		}
		return this.state.showLabel;
	}
	// The stop's label is the bubble and aria-valuetext.
	formatValue(index) {
		return this.state.stops[Number(index)]?.label ?? '';
	}
	// The edges ride custom properties on the face, so the track keeps no style of its own.
	trackVars() {
		return '';
	}
	/**
	 * The picked stop's value follows the thumb, then the live event goes out.
	 * @returns {void}
	 */
	emitInput() {
		const row = this.state.stops[this.state.position];
		if (row && row.value !== this.state.value) {
			this.state.value = row.value;
		}
		this.emit(`${this.state.feature}:input`, this.payload());
	}
	emitChange() {
		this.emit(`${this.state.feature}:change`, this.payload());
	}
	payload() {
		const index = this.state.position;
		const row = this.state.stops[index];
		return {
			value: this.state.value,
			item: row ? this.state.items[row.source] : null,
			index,
		};
	}
	activeIcon() {
		return this.state.stops[this.state.position]?.icon ?? '';
	}
	unibody() {
		return this.state.shape === 'unibody';
	}
	knob() {
		return this.state.shape === 'knob';
	}
	shapeAttr() {
		if (this.unibody()) {
			return 'unibody';
		}
		return this.knob() ? 'knob' : 'track';
	}
	activeIconBase() {
		return this.state.stops[this.state.position]?.iconBase ?? '';
	}
	// The pod's icon, hidden and not removed (motion): the spring swap needs the icon mounted and shown. The knob carries the icon in the thumb, so its pod stays empty.
	hideIcon() {
		if (!this.activeIcon() || this.knob()) {
			return true;
		}
		return this.state.showIcon !== true && !this.unibody();
	}
	// The unibody's pod stays when the stop has no icon: it is the body's head. The pod stays in the DOM (motion) so its icon stays mounted for the spring swap.
	hidePod() {
		return !this.unibody() && this.hideIcon();
	}
	hideValue() {
		return this.state.showValue !== true;
	}
	hideLabels() {
		return this.state.showLabels !== true;
	}
	valuePart() {
		if (this.hideValue()) {
			return '';
		}
		return this.htmlElement`
			<span class="step-slider-value" data-grid data-column-start="3" data-row-start="1" aria-hidden="true">
				${this.list('stops', this.valueCell)}
			</span>
		`;
	}
	labelsPart() {
		if (this.hideLabels()) {
			return '';
		}
		return this.htmlElement`
			<div #labels class="step-slider-labels" data-grid data-column-start="2" data-row-start="2" aria-hidden="true">
				${this.list('stops', this.labelCell)}
			</div>
		`;
	}
	/**
	 * A label is centred on its stop, so a press on one scrubs as a press on the track does.
	 * @param {PointerEvent} domEvent - The pointerdown.
	 * @returns {boolean} Whether the press landed on the track or a label.
	 */
	pressesTrack(domEvent) {
		if (super.pressesTrack(domEvent)) {
			return true;
		}
		const labels = this.refs.labels;
		return Boolean(labels) && domEvent.composedPath().includes(labels);
	}
	// The disc is the icon's ground, so it shows only in a unibody pod or a knob that holds an icon.
	iconDiscAttr() {
		const disc = this.state.iconDisc;
		if (this.shapeAttr() === 'track' || !this.activeIcon()) {
			return null;
		}
		if (disc === 'solid' || disc === 'shade') {
			return disc;
		}
		return null;
	}
	/*
	 * The knob carries the picked stop's icon in the thumb. The icon is built
	 * the first time the shape is knob. A stop with no icon hides it (motion:
	 * the spring swap needs the icon mounted and shown).
	 */
	thumbFace() {
		if (!this.knob()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="step-slider-knob-icon" aria-hidden="true" ?hidden=${this.hideKnobIcon} .state.name=${this.activeIcon} .state.base=${this.activeIconBase} .state.swap=${'spring'} .state.size=${this.state.size}></ui-icon>`;
	}
	hideKnobIcon() {
		return !this.activeIcon();
	}
	/*
	 * The edges, the level and the colour the face eases between stops. A stop
	 * with its own colour writes it. Without one the heat ramp gives it.
	 */
	stepVars() {
		const position = this.state.position;
		const count = this.state.stops.length;
		const percent = this.toPercent(position);
		const level = count > 1 ? position / (count - 1) : 0;
		const color = this.state.stops[position]?.color;
		const vars = `--step-slider-start:${percent}%;--step-slider-end:${percent}%;--step-slider-level:${position};--step-slider-count:${Math.max(1, count)};--ramp-level:${level}`;
		if (color) {
			return `${vars};--step-slider-color:${color}`;
		}
		return vars;
	}
	rampAttr() {
		return this.state.colorShift === true ? 'heat' : null;
	}
	labelCell(row) {
		return componentHTML`<span class="step-slider-label" style=${`--step-slider-index:${row.index}`}>${row.label}</span>`;
	}
	valueCell(row) {
		return componentHTML`<span class="step-slider-value-text" style=${`--step-slider-index:${row.index}`}>${row.label}</span>`;
	}
	/*
	 * Two rows: the icon, the track and the value share the track's line, and
	 * the labels sit under the track alone. Each label is centred on its stop,
	 * so a press on a label goes to the slider's own press and picks that stop.
	 */
	render() {
		this.html`
			<div class="step-slider"
				data-grid
				data-row-gap="xs"
				data-align="center"
				data-size=${this.state.size}
				data-shape=${this.shapeAttr}
				data-icon-disc=${this.iconDiscAttr}
				data-travel=${this.state.travel}
				data-ramp=${this.rampAttr}
				?data-color-shift=${this.state.colorShift === true}
				?data-labels=${this.state.showLabels === true}
				?data-disabled=${this.controlDisabled}
				style=${this.stepVars}>
				<span class="step-slider-pod" data-column-start="1" data-row-start="1" aria-hidden="true" ?hidden=${this.hidePod}>
					<ui-icon class="step-slider-icon" ?hidden=${this.hideIcon} .state.name=${this.activeIcon} .state.base=${this.activeIconBase} .state.swap=${'spring'} .state.size=${this.state.size}></ui-icon>
				</span>
				<div class="step-slider-track" data-column-start="2" data-row-start="1">
					${this.sliderFace()}
				</div>
				${this.valuePart}
				${this.labelsPart}
			</div>
		`;
	}
}
customElements.define('ui-step-slider', UIStepSlider);
