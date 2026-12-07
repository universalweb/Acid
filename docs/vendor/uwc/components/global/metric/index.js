/**
 * <i0-component name="metric" tag="ui-metric" version="2.0.5">
 *
 * NAME: metric
 * TAG: ui-metric
 * VERSION: 2.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A labelled figure and its change. variant enclosed is the default: a
 * framed stat, the label over the value, the change as a
 * ui-metric-delta pill, and a slotted chart in a band under the words.
 * open is that stat with no frame. card keeps an accent edge and pins
 * the chart behind the words. tile colours itself from the change. An
 * unknown variant paints as enclosed.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-grid .state.columns=${0} .state.minimumColumnWidth=${'9rem'} .state.gap=${'md'}>
 *     <ui-metric .state.icon=${'coins'} .state.tone=${this.state.supplyTone}
 *       .state.label=${this.state.supplyLabel} .state.value=${this.state.supply}
 *       .state.delta=${this.state.supplyDelta}></ui-metric>
 *     <ui-metric .state.icon=${'timer'} .state.tone=${this.state.latencyTone}
 *       .state.label=${this.state.latencyLabel} .state.value=${this.state.latency}
 *       .state.delta=${this.state.latencyDelta} .state.invertDelta=${true}></ui-metric>
 *   </ui-grid>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   static state = {
 *     supplyLabel: 'Supply',
 *     supply: '1.24B',
 *     supplyDelta: 1.8,
 *     supplyTone: 'accent',
 *     latencyLabel: 'Latency',
 *     latency: '42ms',
 *     latencyDelta: -3.1,
 *     latencyTone: 'warning',
 *   };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-treemap
 * ui-grid
 * ui-metric-delta
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/metric-delta/index.js';
import {
	componentHTML,
	isNumber,
	isSlotFilled,
	isStringEmpty,
	WebComponent,
} from 'uwc';
import {
	divergingFill,
	divergingStrength,
} from 'uwc/charts/chartMath.js';
const STRONG_FILL = 55;
const NUMERIC_TEXT = /[^0-9.+-]/g;
const FACES = new Set([
	'enclosed',
	'open',
	'card',
	'tile',
]);
function numericOf(value) {
	if (isNumber(value)) {
		return value;
	}
	const text = String(value ?? '').replace(NUMERIC_TEXT, '');
	// Number('') is 0, so words with no digit ('soon', '—') would read as a fall to zero.
	if (isStringEmpty(text)) {
		return null;
	}
	const number = Number(text);
	return Number.isFinite(number) ? number : null;
}
/* How a new value settles in: rise or fall with the number, swap when either side is not one. */
function settleMotion(previous, next) {
	if (previous === null || next === null || previous === next) {
		return 'swap';
	}
	return next > previous ? 'rise' : 'fall';
}
export class UIMetric extends WebComponent {
	static url = import.meta.url;
	static styles = {
		metric: './index.css',
	};
	static state = {
		label: '',
		value: '',
		hint: '',
		/* A lucide glyph in the tone. The enclosed and open faces draw it. */
		icon: '',
		/* start (before the label) | end (after the label, whose hint then stacks under it) */
		iconPosition: 'start',
		/* tile (a matte tile in the tone) | none (the glyph alone) */
		iconFrame: 'tile',
		tone: 'accent',
		delta: null,
		deltaSuffix: '%',
		invertDelta: false,
		tooltip: '',
		deltaTooltip: '',
		/* comfortable | compact */
		density: 'comfortable',
		/*
		 * enclosed (a framed stat: the head, the value with a delta pill, the chart in a band under them)
		 * | open (the same stat with no frame) | card (an accent edge, the words over the chart)
		 * | tile (a market block: the fill is the signed delta)
		 */
		variant: 'enclosed',
		/* |delta| that saturates a tile fill. */
		deltaRange: 3,
		/* Wash the card up/down when a numeric value changes. */
		flash: false,
		/* The shown value: one row per change, keyed by it, so each change paints a fresh node. Read only. */
		valueTicks: [],
		/* The wash of the latest flash, keyed the same way. Read only. */
		flashTicks: [],
	};
	lastValue = null;
	tickCount = 0;
	onConnect() {
		super.onConnect();
		this.lastValue = numericOf(this.state.value);
		this.state.valueTicks = [this.valueTick('')];
		this.observe(['density'], this.reflectDensity);
		this.observe(['value'], this.onValueChange);
		this.reflectDensity();
	}
	/* Host decoration: compact spacing keys off :host([data-density]). */
	reflectDensity() {
		this.dataset.density = this.state.density === 'compact' ? 'compact' : 'comfortable';
	}
	valueTick(motion) {
		this.tickCount += 1;
		return {
			id: `tick-${this.tickCount}`,
			text: this.state.value,
			motion,
		};
	}
	/*
	 * A change paints the value on a new keyed node, so its settle plays from
	 * the start on every change. The stat faces settle it in; card and tile swap
	 * it in place.
	 */
	onValueChange() {
		const next = numericOf(this.state.value);
		const previous = this.lastValue;
		this.lastValue = next;
		this.state.valueTicks = [this.valueTick(this.isStatFace() ? settleMotion(previous, next) : '')];
		if (this.state.flash !== true || next === null || previous === null || next === previous) {
			return;
		}
		this.state.flashTicks = [
			{
				id: `flash-${this.tickCount}`,
				tone: next > previous ? 'success' : 'danger',
			},
		];
	}
	valueText(tick) {
		return componentHTML`<span class="metric-value-text truncate" data-motion=${tick.motion}>${tick.text}</span>`;
	}
	flashWash(tick) {
		return componentHTML`<span class="metric-flash animation-fade-out" data-tone=${tick.tone} aria-hidden="true"></span>`;
	}
	/* An unknown variant is the enclosed face. */
	face() {
		return FACES.has(this.state.variant) ? this.state.variant : 'enclosed';
	}
	/* enclosed and open: the stat face. card and tile keep the words over the chart. */
	isStatFace() {
		const face = this.face();
		return face === 'enclosed' || face === 'open';
	}
	isTile() {
		return this.state.variant === 'tile';
	}
	/* A tile, or a stat card too narrow for the value and its pill, puts the pill on the next line. */
	rowWraps() {
		return this.isTile() || this.isStatFace();
	}
	/* Signed strength: positive is GOOD (invertDelta flips which way is good). */
	tileStrength() {
		if (!isNumber(this.state.delta)) {
			return 0;
		}
		const signed = this.state.invertDelta ? -this.state.delta : this.state.delta;
		return divergingStrength(signed, this.state.deltaRange);
	}
	tileStyle() {
		if (this.state.variant !== 'tile') {
			return '';
		}
		const strength = this.tileStrength();
		const ink = Math.abs(strength) >= STRONG_FILL ? 'var(--background-body)' : 'var(--text-main)';
		return `--metric-tile-fill:${divergingFill(strength)};--metric-tile-ink:${ink}`;
	}
	headJustify() {
		return this.state.variant === 'tile' ? 'center' : 'between';
	}
	rowJustify() {
		return this.state.variant === 'tile' ? 'center' : 'start';
	}
	/* The stat face centres its icon tile and its delta pill on the words; card and tile share a baseline. */
	lineAlign() {
		return this.isStatFace() ? 'center' : 'baseline';
	}
	iconHidden() {
		return !this.state.icon || !this.isStatFace();
	}
	/* The side the drawn icon sits on, or none when the face draws no icon. */
	iconSide() {
		if (this.iconHidden()) {
			return 'none';
		}
		return this.state.iconPosition === 'end' ? 'end' : 'start';
	}
	iconAtEnd() {
		return this.iconSide() === 'end';
	}
	iconFrameName() {
		return this.state.iconFrame === 'none' ? 'none' : 'tile';
	}
	iconOrder() {
		return this.iconAtEnd() ? 'last' : 'none';
	}
	/* The label and its hint share a line, or stack when the icon takes the end. */
	wordsDirection() {
		return this.iconAtEnd() ? 'column' : 'row';
	}
	wordsGap() {
		return this.iconAtEnd() ? '2xs' : 'sm';
	}
	/* A stack stretches its lines, so a long label still cuts at the icon. */
	wordsAlign() {
		return this.iconAtEnd() ? 'stretch' : this.lineAlign();
	}
	wordsJustify() {
		return this.iconAtEnd() ? 'start' : this.headJustify();
	}
	hintHidden() {
		return !this.state.hint;
	}
	/* The icon tile is in the DOM only while the face draws it. */
	iconPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`<span class="metric-icon" data-frame=${this.iconFrameName} data-order=${this.iconOrder} aria-hidden="true"><ui-icon .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon></span>`;
	}
	hintPart() {
		if (this.hintHidden()) {
			return '';
		}
		return this.htmlElement`<span class="metric-hint truncate">${this.state.hint}</span>`;
	}
	/* The stat face draws the change as a pill; card and tile as text. */
	deltaVariant() {
		return this.isStatFace() ? 'pill' : 'text';
	}
	/* Host [data-chart] opts the card into fill-available chart layout. */
	syncChartPresence() {
		this.toggleAttribute('data-chart', isSlotFilled(this.refs.chart));
	}
	onMount() {
		this.syncChartPresence();
	}
	render() {
		this.html`
			<div #card class="metric" data-tone=${this.state.tone} data-variant=${this.face} data-icon=${this.iconSide} style=${this.tileStyle} tooltip=${this.state.tooltip}>
				${this.list('flashTicks', this.flashWash)}
				<div class="metric-chrome" data-direction="column">
					<div class="metric-head" data-direction="row" data-align=${this.lineAlign} data-gap="sm">
						${this.iconPart}
						<span class="metric-words" data-direction=${this.wordsDirection} data-align=${this.wordsAlign} data-justify=${this.wordsJustify} data-gap=${this.wordsGap}>
							<span class="metric-label truncate">${this.state.label}</span>
							${this.hintPart}
						</span>
					</div>
					<div class="metric-row" data-direction="row" data-align=${this.lineAlign} data-justify=${this.rowJustify} ?data-wrap=${this.rowWraps} data-gap="sm">
						<span class="metric-value">${this.list('valueTicks', this.valueText)}</span>
						<ui-metric-delta class="metric-delta" .state.delta=${this.state.delta} .state.suffix=${this.state.deltaSuffix} .state.invert=${this.state.invertDelta} .state.variant=${this.deltaVariant} .state.tooltip=${this.state.deltaTooltip}></ui-metric-delta>
					</div>
				</div>
				<div class="metric-chart">
					<slot #chart @slotchange=${this.syncChartPresence}></slot>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-metric', UIMetric);
