/**
 * <i0-component name="compare" tag="ui-compare" version="1.1.8">
 *
 * NAME: compare
 * TAG: ui-compare
 * VERSION: 1.1.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A before and after pair. A wipe clips the after image, or a fade
 * blends the two.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-compare
 *   .state.before=${'/images/compare/before.svg'}
 *   .state.after=${'/images/compare/after.svg'}
 *   .state.value=${this.state.split}
 *   @compare:change=${this.handleChange}></ui-compare>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // compare:change detail.data is value.
 * // compare:input detail.data is value, while the handle is moving.
 * static state = {
 *   split: 50,
 * };
 * handleChange(domEvent) {
 *   this.state.split = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * compare:input { value:number }
 * compare:change { value:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { clamp, composeAria, ValueControl } from 'uwc';
const COMPARE_SLIDER_OWNED_ARIA = [
	'orientation',
	'valuemin',
	'valuemax',
	'valuenow',
];
function clampPercent(value) {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? clamp(parsed, 0, 100) : 50;
}
/**
 * `<ui-compare>` — before/after media comparison.
 * State `before` / `after` are image URLs (slots of the same name take any
 * content). Bind through `.state.before` / `.state.after` — not the
 * ChildNode `before()` / `after()` methods.
 */
export class UICompare extends ValueControl {
	static url = import.meta.url;
	static styles = {
		compare: './index.css',
	};
	static state = {
		value: 50,
		// horizontal | vertical — same vocabulary as ui-tabs / ui-splitter
		orientation: 'horizontal',
		// wipe | transparency
		variant: 'wipe',
		before: '',
		after: '',
		get beforeSrc() {
			return this.state.before;
		},
		set beforeSrc(value) {
			this.state.before = value;
		},
		get afterSrc() {
			return this.state.after;
		},
		set afterSrc(value) {
			this.state.after = value;
		},
		beforeAlt: 'Before',
		afterAlt: 'After',
		aria: {},
		slideOnHover: false,
		disabled: false,
		dragging: false,
	};
	dragRect = null;
	/*
	 * THE ONLY WAY TO READ THE VALUE. applyValue() clamps everything it writes,
	 * but a parent binding `.state.value=${150}` writes state directly and never
	 * reaches it — so every READ has to gate too. That gate used to be
	 * hand-rolled at three call sites and forgotten at four more, which is how
	 * aria-valuenow came to announce 150 against its own aria-valuemax of 100.
	 * One accessor means a new read site cannot forget. el.value reads
	 * through readValue.
	 */
	readValue() {
		return clampPercent(this.state.value);
	}
	/**
	 * A write from code is clamped and silent.
	 * @param {*} next - The next position.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.value = clampPercent(next);
	}
	orientationFlag() {
		return this.state.orientation === 'vertical' ? 'vertical' : 'horizontal';
	}
	variantFlag() {
		return this.state.variant === 'transparency' ? 'transparency' : 'wipe';
	}
	isTransparency() {
		return this.state.variant === 'transparency';
	}
	isWipe() {
		return this.state.variant !== 'transparency';
	}
	startArrowName() {
		return this.state.orientation === 'vertical' ? 'chevron-up' : 'chevron-left';
	}
	endArrowName() {
		return this.state.orientation === 'vertical' ? 'chevron-down' : 'chevron-right';
	}
	positionStyle() {
		const value = this.readValue();
		return `--compare-position:${value}%;--compare-opacity:${value / 100}`;
	}
	applyValue(next, live) {
		const value = clampPercent(next);
		if (this.state.value !== value) {
			this.state.value = value;
		}
		if (live) {
			this.emit('compare:input', {
				value,
			});
			return;
		}
		this.emit('compare:change', {
			value,
		});
	}
	valueFromPointer(domEvent) {
		const rect = this.dragRect;
		if (!rect) {
			return this.readValue();
		}
		if (this.state.orientation === 'vertical') {
			const height = rect.height;
			if (height <= 0) {
				return this.readValue();
			}
			return ((domEvent.clientY - rect.top) / height) * 100;
		}
		const width = rect.width;
		if (width <= 0) {
			return this.readValue();
		}
		return ((domEvent.clientX - rect.left) / width) * 100;
	}
	bindRect() {
		const stage = this.refs.stage;
		this.dragRect = stage ? stage.getBoundingClientRect() : null;
	}
	onMount() {
		this.pointerDrag(this.refs.stage, {
			threshold: 0,
			enabled: this.acceptsPress,
			onPress: this.handleStagePress,
			onMove: this.handleStageDrag,
			onEnd: this.handleStageRelease,
		});
	}
	acceptsPress() {
		return this.state.disabled !== true && this.isWipe();
	}
	/*
	 * The press is the wipe's: no text selection and no image drag start under
	 * it, and the handle takes focus, so the keys go on from where the drag left
	 * the divider.
	 */
	handleStagePress(session, domEvent) {
		domEvent.preventDefault();
		this.refs.handle?.focus();
		this.bindRect();
		this.state.dragging = true;
		this.applyValue(this.valueFromPointer(domEvent), true);
	}
	handleStageDrag(session, domEvent) {
		if (this.state.disabled) {
			return;
		}
		this.applyValue(this.valueFromPointer(domEvent), true);
	}
	handleStageRelease() {
		this.dragRect = null;
		this.state.dragging = false;
		this.emit('compare:change', {
			value: this.readValue(),
		});
	}
	// slideOnHover: the divider follows a pointer that holds no press.
	handleStageHover(domEvent) {
		if (!this.state.slideOnHover || this.state.dragging || this.state.disabled || this.isTransparency()) {
			return;
		}
		this.bindRect();
		this.applyValue(this.valueFromPointer(domEvent), true);
	}
	handleKeydown(domEvent) {
		if (this.state.disabled || this.isTransparency()) {
			return;
		}
		const step = domEvent.shiftKey ? 10 : 2;
		const current = this.readValue();
		let next = current;
		switch (domEvent.key) {
			case 'ArrowLeft':
			case 'ArrowUp': {
				next = current - step;
				break;
			}
			case 'ArrowRight':
			case 'ArrowDown': {
				next = current + step;
				break;
			}
			case 'Home': {
				next = 0;
				break;
			}
			case 'End': {
				next = 100;
				break;
			}
			case 'PageDown': {
				next = current - 10;
				break;
			}
			case 'PageUp': {
				next = current + 10;
				break;
			}
			default: {
				return;
			}
		}
		domEvent.preventDefault();
		this.applyValue(next, false);
	}
	handleSliderInput(domEvent) {
		domEvent.stopPropagation();
		this.applyValue(domEvent.currentTarget.value, true);
	}
	handleSliderChange(domEvent) {
		domEvent.stopPropagation();
		this.applyValue(domEvent.currentTarget.value, false);
	}
	handleSliderWheel(domEvent) {
		if (this.state.disabled || this.isWipe()) {
			return;
		}
		const delta = domEvent.deltaY;
		if (!delta) {
			return;
		}
		domEvent.preventDefault();
		const step = domEvent.shiftKey ? 10 : 2;
		const next = this.readValue() + (delta < 0 ? step : -step);
		this.applyValue(next, true);
	}
	/**
	 * The wipe slider name defaults to Compare. Orientation and the value keys stay owned.
	 * @returns {object} Normalized aria suffix map.
	 */
	sliderAria() {
		return composeAria({
			label: 'Compare',
			orientation: this.orientationFlag(),
			valuemin: 0,
			valuemax: 100,
			valuenow: this.readValue(),
		}, this.state.aria, COMPARE_SLIDER_OWNED_ARIA);
	}
	/**
	 * The transparency range takes the same name. The slider value keys stay
	 * owned and absent, so an author cannot paint them onto the native input.
	 * @returns {object} Normalized aria suffix map.
	 */
	rangeAria() {
		return composeAria({
			label: 'Compare',
		}, this.state.aria, COMPARE_SLIDER_OWNED_ARIA);
	}
	render() {
		this.html`
			<div class="compare"
				data-direction="column"
				data-gap="md"
				data-orientation=${this.orientationFlag}
				data-variant=${this.variantFlag}
				?data-disabled=${this.state.disabled}
				?data-dragging=${this.state.dragging}
				?data-hover-slide=${this.state.slideOnHover}
				style=${this.positionStyle}>
				<div class="compare-stage" #stage @pointermove=${this.handleStageHover}>
					<div class="compare-layer compare-before">
						<slot name="before">
							<img class="compare-image" src=${this.state.before} alt=${this.state.beforeAlt} ?hidden=${!this.state.before}>
						</slot>
					</div>
					<div class="compare-layer compare-after">
						<slot name="after">
							<img class="compare-image" src=${this.state.after} alt=${this.state.afterAlt} ?hidden=${!this.state.after}>
						</slot>
					</div>
					<button type="button" class="compare-handle" #handle
						?hidden=${this.isTransparency}
						role="slider"
						aria=${this.sliderAria}
						?disabled=${this.state.disabled}
						@keydown=${this.handleKeydown}>
						<span class="compare-rail" aria-hidden="true"></span>
						<span class="compare-knob" aria-hidden="true">
							<ui-icon .state.name=${this.startArrowName} .state.size=${'xs'}></ui-icon>
							<ui-icon .state.name=${this.endArrowName} .state.size=${'xs'}></ui-icon>
						</span>
					</button>
				</div>
				<label class="compare-slider" ?hidden=${this.isWipe} @wheel.prevent=${this.handleSliderWheel}>
					<input class="compare-range" type="range"
						min="0" max="100" step="1"
						.value=${this.readValue}
						aria=${this.rangeAria}
						?disabled=${this.state.disabled}
						@input=${this.handleSliderInput}
						@change=${this.handleSliderChange}>
				</label>
			</div>
		`;
	}
}
customElements.define('ui-compare', UICompare);
