/**
 * <i0-component name="progress-bar" tag="ui-progress-bar" version="1.1.11">
 *
 * NAME: progress-bar
 * TAG: ui-progress-bar
 * VERSION: 1.1.11
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Linear progress bar. Determinate fill, segmented tracks, and
 * indeterminate motion. ProgressLoader contract. With showValue off the
 * bar reserves no room for a readout and draws at its own height. ramp
 * heat warms the fill as the value climbs, and valueTooltip puts the
 * exact percent in the track tooltip. label is the painted caption and
 * the default accessible name, or Progress when the caption is empty.
 * aria.label overrides the name. valuemin, valuemax, valuenow and
 * valuetext stay owned.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-progress-bar .state.value=${62} .state.label=${'Upload'}></ui-progress-bar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIProgressBar } from './index.js';
 *   const host = new UIProgressBar({
 *     value: 62,
 *     label: 'Upload',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { componentHTML, composeAria, ProgressLoader } from 'uwc';
import { isString } from 'uwc/core/utilities.js';
const SHAPES = new Set([
	'none',
	'circle',
	'round',
	'square',
	'triangle',
]);
const VARIANTS = new Set([
	'solid',
	'striped',
	'glow',
	'pulse',
	'liquid',
]);
const SIZES = new Set([
	'xs',
	'sm',
	'md',
	'lg',
]);
const PROGRESS_OWNED_ARIA = [
	'valuemin',
	'valuemax',
	'valuenow',
	'valuetext',
];
const VALUE_POSITIONS = new Set([
	'auto',
	'center',
	'start',
	'end',
	'above',
	'follow',
	'inside-follow',
]);
// The value tooltip reads one decimal, finer than the rounded readout.
const EXACT_PERCENT = new Intl.NumberFormat(undefined, {
	style: 'percent',
	maximumFractionDigits: 1,
});
function normalizeShape(shape) {
	return SHAPES.has(shape) ? shape : 'none';
}
function normalizeVariant(variant) {
	return VARIANTS.has(variant) ? variant : 'solid';
}
function normalizeSize(size) {
	return SIZES.has(size) ? size : 'md';
}
function normalizeValuePosition(position) {
	if (VALUE_POSITIONS.has(position)) {
		return position;
	}
	return 'auto';
}
export class UIProgressBar extends ProgressLoader {
	static url = import.meta.url;
	static styles = {
		progressBar: './index.css',
	};
	static state = {
		tone: 'accent',
		// xs (a 3px hairline, the boot line) | sm | md | lg
		size: 'md',
		// solid | striped | glow | pulse | liquid
		variant: 'solid',
		// none | circle | round | square | triangle
		segmentShape: 'none',
		segments: 12,
		label: '',
		aria: {},
		// Percent readout. Default on — hide with false.
		showValue: true,
		// auto | center | start | end | above | follow | inside-follow.
		// follow        = glass badge + caret riding the live fill end, ABOVE the bar.
		// inside-follow = the readout rides that same fill end from INSIDE the bar.
		valuePosition: 'auto',
		// Hover hint on the track (core tooltip= behavior).
		tooltip: '',
		// Adds the exact percent to the track tooltip, after the tooltip text.
		valueTooltip: false,
		// '' keeps the tone. heat warms the fill with the value (the util-surface ramp).
		ramp: '',
		// Segmented track width: content = hug segments · fill = stretch full host.
		// Solid bars always fill. Default content so short segment rows don't span 100%.
		trackFit: 'content',
		// Built by paintSegments — flat light rows, not a child CE.
		segmentItems: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'value',
			'min',
			'max',
			'indeterminate',
			'segments',
			'segmentShape',
		], this.paintSegments);
		this.paintSegments();
	}
	range() {
		return this.loaderRange();
	}
	ratio() {
		return this.loaderRatio();
	}
	percentLabel() {
		return `${Math.round(this.ratio() * 100)}%`;
	}
	/*
	 * The track's --progress-ratio places the bar's leading edge and the value
	 * that follows it, so the two read one number.
	 */
	ratioVarStyle() {
		if (this.isIndeterminate()) {
			return '';
		}
		return `--progress-ratio:${(this.ratio() * 100).toFixed(2)}%`;
	}
	rampFlag() {
		return this.state.ramp === 'heat' ? 'heat' : null;
	}
	// The ramp level is the fill ratio. An indeterminate bar has none.
	rampStyle() {
		if (this.rampFlag() === null || this.isIndeterminate()) {
			return '';
		}
		return `--ramp-level:${this.ratio().toFixed(4)}`;
	}
	/*
	 * The track tooltip: the tooltip text, then the exact percent when
	 * valueTooltip is on. Rich content stays as it is.
	 */
	trackTooltip() {
		const text = this.state.tooltip;
		if (this.state.valueTooltip !== true || this.isIndeterminate() || !isString(text)) {
			return text;
		}
		const exact = EXACT_PERCENT.format(this.ratio());
		return text ? `${text} · ${exact}` : exact;
	}
	paintSegments() {
		const shape = normalizeShape(this.state.segmentShape);
		if (shape === 'none') {
			if (this.state.segmentItems.length > 0) {
				this.state.segmentItems = [];
			}
			return;
		}
		const count = Math.max(1, Math.min(48, Math.round(Number(this.state.segments) || 12)));
		const indeterminate = this.isIndeterminate();
		const filled = indeterminate ? 0 : this.ratio() * count;
		const items = [];
		for (let index = 0; index < count; index += 1) {
			const level = filled - index;
			let fill = 'empty';
			if (!indeterminate) {
				if (level >= 1) {
					fill = 'full';
				} else if (level > 0) {
					fill = 'partial';
				}
			}
			items.push({
				id: index,
				fill,
				delay: index,
			});
		}
		this.state.segmentItems = items;
	}
	/* Light row — plain values only. */
	segmentCell(item) {
		return componentHTML`
			<span
				class="progress-seg"
				data-fill=${item?.fill || 'empty'}
				style=${`--progress-i:${item?.delay ?? 0}`}
				aria-hidden="true"></span>`;
	}
	resolvedPosition() {
		return normalizeValuePosition(this.state.valuePosition);
	}
	/*
	 * The position the layout reserves room for. Every position takes room: a
	 * floating badge pads the top and an inside one thickens the track. A bar
	 * with showValue off takes 'none' and draws at its own height. An enabled
	 * readout keeps its room while indeterminate hides it, so the bar does not
	 * jump when the value arrives.
	 */
	positionFlag() {
		return this.state.showValue === true ? this.resolvedPosition() : 'none';
	}
	showValueReadout() {
		return this.state.showValue === true && !this.isIndeterminate();
	}
	showLabelRow() {
		return Boolean(this.state.label);
	}
	showHeadValue() {
		return this.showValueReadout() && this.resolvedPosition() === 'above' && Boolean(this.state.label);
	}
	showTrackValue() {
		return this.showValueReadout() && !this.showHeadValue();
	}
	labelRowHidden() {
		return !this.showLabelRow();
	}
	headValueHidden() {
		return !this.showHeadValue();
	}
	trackValueHidden() {
		return !this.showTrackValue();
	}
	/*
	 * A FLOATING readout hovers outside the track, so it needs a real surface
	 * behind it and takes the house `.glass` utility. An INSIDE one sits on the
	 * fill and keeps its own scrim instead — glass over a tone-driven bar would
	 * blur the bar itself and lose the contrast the scrim exists to guarantee.
	 */
	floatsAboveTrack() {
		const position = this.resolvedPosition();
		return position === 'above' || position === 'auto' || position === 'follow';
	}
	trackValueClass() {
		return this.floatsAboveTrack() ? 'progress-value glass' : 'progress-value';
	}
	segmentsHidden() {
		return !this.useSegments();
	}
	useSegments() {
		return normalizeShape(this.state.segmentShape) !== 'none';
	}
	trackFitFlag() {
		// Solid continuous bar always fills the row; segments honor trackFit.
		if (!this.useSegments()) {
			return 'fill';
		}
		return this.state.trackFit === 'fill' ? 'fill' : 'content';
	}
	progressMin() {
		return this.range().min;
	}
	progressMax() {
		return this.range().max;
	}
	progressNow() {
		if (this.isIndeterminate()) {
			return false;
		}
		return Math.round(this.ratio() * 100);
	}
	progressValueText() {
		if (this.isIndeterminate()) {
			return 'Loading';
		}
		return this.percentLabel();
	}
	/**
	 * Caption, or Progress when the caption is empty. The value keys stay owned.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		const now = this.progressNow();
		return composeAria({
			label: this.state.label || 'Progress',
			valuemin: this.progressMin(),
			valuemax: this.progressMax(),
			valuenow: now === false ? undefined : now,
			valuetext: this.progressValueText(),
		}, this.state.aria, PROGRESS_OWNED_ARIA);
	}
	// The label row exists with a caption, so the label inside it needs no hide of its own.
	headPart() {
		if (this.labelRowHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="progress-head" data-direction="row" data-align="baseline" data-justify="between" data-gap="md">
				<span class="progress-label">${this.state.label}</span>
				${this.headValuePart}
			</div>`;
	}
	headValuePart() {
		if (this.headValueHidden()) {
			return '';
		}
		return this.htmlElement`<span class="progress-value progress-value-head">${this.percentLabel}</span>`;
	}
	fillPart() {
		if (this.useSegments()) {
			return '';
		}
		return this.htmlElement`
			<div class="progress-fill">
				<div class="progress-bar"></div>
			</div>`;
	}
	segsPart() {
		if (this.segmentsHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="progress-segs" data-direction="row" data-align="center">
				${this.list('segmentItems', this.segmentCell)}
			</div>`;
	}
	trackValuePart() {
		if (this.trackValueHidden()) {
			return '';
		}
		return this.htmlElement`<span class=${this.trackValueClass}>${this.percentLabel}</span>`;
	}
	render() {
		this.html`
			<div
				class="progress"
				data-direction="column"
				data-gap="sm"
				data-size=${normalizeSize(this.state.size)}
				data-tone=${this.state.tone || 'accent'}
				data-variant=${normalizeVariant(this.state.variant)}
				data-shape=${normalizeShape(this.state.segmentShape)}
				data-ramp=${this.rampFlag}
				style=${this.rampStyle}
				data-status=${this.loaderStatus}
				data-value-position=${this.positionFlag}
				data-track-fit=${this.trackFitFlag}
				?data-indeterminate=${this.isIndeterminate}
				?data-animated=${this.isLoaderAnimated}
				?data-running=${this.isLoaderRunning}
				role="progressbar"
				aria=${this.ariaAttributes()}>
				${this.headPart}
				<div class="progress-row" data-direction="row" data-align="center" data-gap="md">
					<div class="progress-track" data-value-position=${this.positionFlag} style=${this.ratioVarStyle} tooltip=${this.trackTooltip}>
						${this.fillPart}
						${this.segsPart}
						${this.trackValuePart}
					</div>
				</div>
			</div>
		`;
	}
}
export class UIProgress extends UIProgressBar {}
customElements.define('ui-progress-bar', UIProgressBar);
customElements.define('ui-progress', UIProgress);
