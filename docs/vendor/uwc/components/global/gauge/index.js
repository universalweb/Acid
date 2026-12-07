/**
 * <i0-component name="gauge" tag="ui-gauge" version="1.0.11">
 *
 * NAME: gauge
 * TAG: ui-gauge
 * VERSION: 1.0.11
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-gauge — A semicircular dial with its reading under the arch. The
 * readout is centred under the arch by default; below places it after
 * the dial. The arcs carry the built-in tooltip. Distinct from
 * ui-progress-ring. Real SVG template + bound attrs (sparkline pattern)
 * — no ^html string builder. Live: .state.value eases via chartMotion.
 * aria-valuenow stays on the target value (not mid-tween paint).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-gauge .state.value=${72} .state.label=${'CPU'} .state.unit=${'%'}
 *     .state.thresholds=${[{ at: 80, tone: 'danger' }]}></ui-gauge>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIGauge } from './index.js';
 *   const host = new UIGauge({ value: 72, label: 'CPU', unit: '%' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * gauge:select { id:'value', item:null, label:string, value:number (the target, not a mid-tween paint), min:number, max:number, pct:number (0-100 of the range), index:0, mark:'value', selected }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { composeAria, WebComponent } from 'uwc';
const GAUGE_OWNED_ARIA = [
	'valuemin',
	'valuemax',
	'valuenow',
];
import {
	CHART_TONES,
	clamp,
	donutArcPath,
	formatTick,
} from 'uwc/charts/chartMath.js';
import {
	bumpPaint,
	cancelChartMotion,
	DEFAULT_MOTION_MS,
	goChartMotion,
	lerpNumber,
} from 'uwc/charts/chartMotion.js';
import { toggleChartSelection } from 'uwc/charts/chartSelect.js';
import { joinTip } from 'uwc/charts/chartTip.js';
const VIEW_W = 200;
const VIEW_H = 120;
const CX = 100;
const CY = 100;
const OUTER = 78;
const INNER = 58;
const START = 270;
const SWEEP = 180;
export class UIGauge extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chartLayout: '../charts/chart-layout.css',
		chartSelect: '../charts/chart-select.css',
		gauge: './index.css',
	};
	static selectEvent = 'gauge:select';
	static state = {
		aria: {},
		value: 0,
		min: 0,
		max: 100,
		label: '',
		unit: '',
		tone: 'accent',
		thresholds: [],
		showValue: true,
		showLabel: true,
		readoutPosition: 'overlay',
		showTip: true,
		/* 'value' while the value arc is selected, '' = none. */
		selectedId: '',
		animate: true,
		motionMs: DEFAULT_MOTION_MS,
		paintGen: 0,
		motion: false,
	};
	_paintValue = null;
	onConnect() {
		this._paintValue = Number(this.state.value) || 0;
		this.observe(['value'], this.onValueTarget);
	}
	onDisconnect() {
		cancelChartMotion(this);
	}
	onValueTarget() {
		const target = Number(this.state.value) || 0;
		const from = this._paintValue == null ? target : this._paintValue;
		goChartMotion(this, {
			from,
			to: target,
			lerp: lerpNumber,
			apply: this.applyPaintValue,
			duration: this.state.motionMs,
			animate: this.state.animate !== false,
		});
	}
	applyPaintValue(mid) {
		this._paintValue = mid;
		bumpPaint(this);
	}
	paintValue() {
		const paintGen = this.state.paintGen;
		if (paintGen < 0) {
			return 0;
		}
		return this._paintValue == null ? (Number(this.state.value) || 0) : this._paintValue;
	}
	rangeMin() {
		return Number(this.state.min) || 0;
	}
	rangeMax() {
		return Number(this.state.max) || 100;
	}
	ratioOf(value) {
		const min = this.rangeMin();
		return clamp((value - min) / (this.rangeMax() - min || 1), 0, 1);
	}
	get ratio() {
		return this.ratioOf(this.paintValue());
	}
	effectiveTone() {
		const thresholds = this.state.thresholds;
		const value = Number(this.state.value);
		if (Array.isArray(thresholds) && thresholds.length > 0) {
			let chosen = '';
			let best = -Infinity;
			const count = thresholds.length;
			for (let index = 0; index < count; index += 1) {
				const rule = thresholds[index] || {};
				if (value >= rule.at && rule.at > best) {
					best = rule.at;
					chosen = rule.tone;
				}
			}
			if (chosen) {
				return chosen;
			}
		}
		return CHART_TONES.has(this.state.tone) ? this.state.tone : 'accent';
	}
	trackPath() {
		const paintGen = this.state.paintGen;
		if (paintGen < 0) {
			return '';
		}
		return donutArcPath(CX, CY, INNER, OUTER, START, START + SWEEP);
	}
	valuePath() {
		const paintGen = this.state.paintGen;
		if (paintGen < 0 || this.ratio <= 0) {
			return '';
		}
		const end = START + (this.ratio * SWEEP);
		return donutArcPath(CX, CY, INNER, OUTER, START, end);
	}
	displayValue() {
		const text = formatTick(this.paintValue());
		const unit = String(this.state.unit || '');
		return unit ? `${text}${unit}` : text;
	}
	tipText() {
		const pct = Math.round(this.ratio * 100);
		return joinTip([
			this.state.label,
			this.displayValue(),
			`${pct}% of range`,
		]);
	}
	hideValue() {
		return this.state.showValue !== true;
	}
	hideLabel() {
		return this.state.showLabel !== true || !String(this.state.label || '').trim();
	}
	readoutPosition() {
		return this.state.readoutPosition === 'below' ? 'below' : 'overlay';
	}
	/* Empty when tips are off: the tooltip behaviour shows nothing. */
	arcTooltip() {
		if (this.state.showTip === false) {
			return '';
		}
		return this.tipText();
	}
	/* The payload reads the target value, never a mid-tween paint. */
	handleValueClick() {
		const value = Number(this.state.value) || 0;
		toggleChartSelection(this, 'value', {
			id: 'value',
			item: null,
			label: this.state.label,
			value,
			min: this.rangeMin(),
			max: this.rangeMax(),
			pct: Math.round(this.ratioOf(value) * 100),
			index: 0,
			mark: 'value',
		});
	}
	/**
	 * The meter name is the caption, or Gauge. The value keys stay owned. Zero is a real reading.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		return composeAria({
			label: this.state.label || 'Gauge',
			valuemin: this.state.min,
			valuemax: this.state.max,
			valuenow: this.state.value,
		}, this.state.aria, GAUGE_OWNED_ARIA);
	}
	render() {
		this.html`
			<div class="gauge chart-select-scope" data-tone=${this.effectiveTone} data-readout=${this.readoutPosition}
				role="meter"
				aria=${this.ariaAttributes}>
				<div #plot class="chart-plot" ?data-motion=${this.state.motion}>
					<svg class="gauge-svg" viewBox="0 0 200 120" role="presentation">
						<g class="gauge-arcs" tooltip=${this.arcTooltip} @click=${this.handleValueClick}>
							<path class="gauge-track" d=${this.trackPath}></path>
							<path class="gauge-value" d=${this.valuePath}
								data-mark="fill" ?data-selected=${this.state.selectedId === 'value'}></path>
						</g>
					</svg>
				</div>
				<div class="gauge-readout" data-grid data-justify-items="center" data-gap="2xs">
					${this.valuePart}
					${this.labelPart}
				</div>
			</div>
		`;
	}
	// The reading is in the DOM only while showValue is on. It reads state alone; the text updates through displayValue's own spot.
	valuePart() {
		if (this.hideValue()) {
			return '';
		}
		return this.htmlElement`<span class="gauge-value-text">${this.displayValue}</span>`;
	}
	// The caption is in the DOM only while showLabel is on and the label has words.
	labelPart() {
		if (this.hideLabel()) {
			return '';
		}
		return this.htmlElement`<span class="gauge-label">${this.state.label}</span>`;
	}
}
customElements.define('ui-gauge', UIGauge);
