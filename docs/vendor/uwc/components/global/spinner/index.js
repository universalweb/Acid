/**
 * <i0-component name="spinner" tag="ui-spinner" version="1.0.3">
 *
 * NAME: spinner
 * TAG: ui-spinner
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-spinner — loading indicator. Indeterminate ring (or bars) by
 * default; a finite value paints a determinate arc (progressbar). Size,
 * stroke, speed, tone, optional label.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-spinner .state.label=${'Loading'}></ui-spinner>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { clamp, isNumber, isString } from 'uwc/core/utilities.js';
const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SIZES = new Set([
	'sm',
	'md',
	'lg',
	'xl',
]);
const SPEEDS = new Set([
	'slow',
	'md',
	'fast',
]);
const STROKES = new Set([
	'sm',
	'md',
	'lg',
]);
export class UISpinner extends WebComponent {
	static url = import.meta.url;
	static styles = {
		spinner: './index.css',
	};
	static state = {
		label: '',
		size: 'md',
		variant: 'ring',
		value: null,
		min: 0,
		max: 100,
		stroke: 'md',
		speed: 'md',
		tone: '',
	};
	isDeterminate() {
		const value = this.state.value;
		return isNumber(value) && Number.isFinite(value);
	}
	rangeMin() {
		const min = this.state.min;
		return isNumber(min) && Number.isFinite(min) ? min : 0;
	}
	rangeMax() {
		const max = this.state.max;
		const min = this.rangeMin();
		if (isNumber(max) && Number.isFinite(max) && max > min) {
			return max;
		}
		return min + 100;
	}
	clampedValue() {
		return clamp(this.state.value, this.rangeMin(), this.rangeMax());
	}
	sizeToken() {
		const size = this.state.size;
		return SIZES.has(size) ? size : 'md';
	}
	speedToken() {
		const speed = this.state.speed;
		return SPEEDS.has(speed) ? speed : 'md';
	}
	strokeToken() {
		const stroke = this.state.stroke;
		if (STROKES.has(stroke)) {
			return stroke;
		}
		return 'md';
	}
	strokeStyle() {
		const stroke = this.state.stroke;
		if (isNumber(stroke) && Number.isFinite(stroke) && stroke > 0) {
			return `--spinner-stroke:${stroke}`;
		}
		return '';
	}
	paintVariant() {
		if (this.isDeterminate()) {
			return 'ring';
		}
		return this.state.variant === 'bars' ? 'bars' : 'ring';
	}
	paintMode() {
		return this.isDeterminate() ? 'determinate' : 'indeterminate';
	}
	statusRole() {
		return this.isDeterminate() ? 'progressbar' : 'status';
	}
	statusLabel() {
		const label = this.state.label;
		if (isString(label) && label !== '') {
			return label;
		}
		return 'Loading';
	}
	valueNow() {
		if (!this.isDeterminate()) {
			return '';
		}
		return String(this.clampedValue());
	}
	valueMin() {
		if (!this.isDeterminate()) {
			return '';
		}
		return String(this.rangeMin());
	}
	valueMax() {
		if (!this.isDeterminate()) {
			return '';
		}
		return String(this.rangeMax());
	}
	arcDash() {
		if (!this.isDeterminate()) {
			return '';
		}
		const span = this.rangeMax() - this.rangeMin();
		const ratio = span === 0 ? 0 : (this.clampedValue() - this.rangeMin()) / span;
		const dash = clamp(ratio, 0, 1) * RING_CIRCUMFERENCE;
		return `${dash} ${RING_CIRCUMFERENCE}`;
	}
	livePolite() {
		return this.isDeterminate() ? 'off' : 'polite';
	}
	hideLabel() {
		return !this.state.label;
	}
	labelPart() {
		if (this.hideLabel()) {
			return '';
		}
		return this.htmlElement`<span class="spinner-label">${this.state.label}</span>`;
	}
	render() {
		this.html`
			<div
				class="spinner"
				data-direction="row"
				data-inline
				data-align="center"
				data-gap="sm"
				style=${this.strokeStyle}
				data-size=${this.sizeToken}
				data-variant=${this.paintVariant}
				data-mode=${this.paintMode}
				data-speed=${this.speedToken}
				data-stroke=${this.strokeToken}
				data-tone=${this.state.tone}
				role=${this.statusRole}
				aria-live=${this.livePolite}
				aria-label=${this.statusLabel}
				aria-valuenow=${this.valueNow}
				aria-valuemin=${this.valueMin}
				aria-valuemax=${this.valueMax}>
				<svg class="spinner-svg" viewBox="0 0 50 50" aria-hidden="true">
					<circle class="spinner-track" cx="25" cy="25" r="20" fill="none"></circle>
					<circle class="spinner-arc" cx="25" cy="25" r="20" fill="none"
						stroke-dasharray=${this.arcDash}></circle>
				</svg>
				${this.labelPart}
			</div>
		`;
	}
}
customElements.define('ui-spinner', UISpinner);
