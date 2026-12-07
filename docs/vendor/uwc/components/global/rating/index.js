/**
 * <i0-component name="rating" tag="ui-rating" version="1.1.8">
 *
 * NAME: rating
 * TAG: ui-rating
 * VERSION: 1.1.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-rating — a score out of a maximum, drawn as stars or as a number
 * in a medallion, with an optional review count. It is read-only by
 * default. interactive turns the stars into a slider that snaps to
 * whole or half stars and sends rating:change.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-rating .state.value=${4.6} .state.count=${352}></ui-rating>
 *   <ui-rating .state.value=${5} .state.variant=${'medallion'} .state.size=${'sm'}></ui-rating>
 *   <ui-rating .state.value=${this.state.score} .state.interactive=${true} .state.precision=${'full'}
 *     @rating:change=${this.handleScore}></ui-rating>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIRating } from './index.js';
 *   const rating = new UIRating({ value: 3.5, interactive: true });
 *   rating.addEventListener('rating:change', (domEvent) => {
 *     console.log(domEvent.detail.data.value);
 *   });
 *   document.body.append(rating);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * rating:change
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-bar-list
 * ui-credit
 * ui-card
 * ui-product-card
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { clamp, componentHTML, FormControl } from 'uwc';
import { rangeKeyValue } from 'uwc/core/forms/rangeKeys.js';
import { inlineShareAt } from 'uwc/core/gestures/pointerShare.js';
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
const VARIANTS = new Set([
	'stars',
	'medallion',
]);
const PRECISIONS = new Set([
	'full',
	'half',
]);
const DEFAULT_MAX = 5;
function starItems(max) {
	const items = [];
	const count = max;
	for (let index = 0; index < count; index += 1) {
		items.push({
			id: `s${index}`,
		});
	}
	return items;
}
export class UIRating extends FormControl {
	static url = import.meta.url;
	static styles = {
		rating: './index.css',
	};
	static state = {
		value: 0,
		max: DEFAULT_MAX,
		count: 0,
		size: 'md',
		interactive: false,
		precision: 'half',
		variant: 'stars',
		// The number beside the stars. false leaves it out where the page shows the score itself.
		showValue: true,
		label: 'Rating',
		stars: starItems(DEFAULT_MAX),
	};
	onConnect() {
		super.onConnect();
		this.observe(['max'], this.syncStars);
		this.syncStars();
	}
	/**
	 * A programmatic write snaps and stays silent.
	 * @param {*} next - The next rating.
	 * @returns {void}
	 */
	writeValue(next) {
		this.state.value = this.snapValue(next);
	}
	/**
	 * Zero is unrated.
	 * @returns {boolean} Whether a star is set.
	 */
	isFilled() {
		return this.clampedValue() > 0;
	}
	/**
	 * The track, once it can take focus.
	 * @returns {Element|null} The interactive track.
	 */
	validityAnchor() {
		if (this.state.interactive !== true) {
			return null;
		}
		return this.trackBox();
	}
	resolvedMax() {
		const max = Number(this.state.max);
		if (!Number.isFinite(max) || max < 1) {
			return DEFAULT_MAX;
		}
		return Math.round(max);
	}
	resolvedSize() {
		return SIZES.has(this.state.size) ? this.state.size : 'md';
	}
	resolvedVariant() {
		return VARIANTS.has(this.state.variant) ? this.state.variant : 'stars';
	}
	resolvedPrecision() {
		return PRECISIONS.has(this.state.precision) ? this.state.precision : 'half';
	}
	clampedValue() {
		return clamp(Number(this.state.value), 0, this.resolvedMax());
	}
	fillPercent() {
		const max = this.resolvedMax();
		return (this.clampedValue() / max) * 100;
	}
	fillStyle() {
		return `--rating-fill: ${this.fillPercent()}%`;
	}
	displayValue() {
		const value = this.clampedValue();
		if (Number.isInteger(value)) {
			return String(value);
		}
		return String(Number(value.toFixed(2)));
	}
	countHidden() {
		return !(Number(this.state.count) > 0);
	}
	hideStars() {
		return this.resolvedVariant() === 'medallion';
	}
	hideValue() {
		return this.resolvedVariant() === 'medallion' || this.state.showValue === false;
	}
	hideMedallion() {
		return this.resolvedVariant() !== 'medallion';
	}
	countLabel() {
		return `(${this.state.count})`;
	}
	ratingRole() {
		return this.state.interactive === true ? 'slider' : 'img';
	}
	ratingTabIndex() {
		return this.state.interactive === true ? '0' : undefined;
	}
	ratingLabel() {
		const heading = this.state.label || 'Rating';
		const display = this.displayValue();
		const max = this.resolvedMax();
		const count = Number(this.state.count);
		if (Number.isFinite(count) && count > 0) {
			return `${heading}: ${display} out of ${max}, ${count} reviews`;
		}
		return `${heading}: ${display} out of ${max}`;
	}
	valueNow() {
		return String(this.clampedValue());
	}
	valueMin() {
		return '0';
	}
	valueMax() {
		return String(this.resolvedMax());
	}
	syncStars() {
		const max = this.resolvedMax();
		const stars = this.state.stars;
		if (Array.isArray(stars) && stars.length === max) {
			return;
		}
		this.state.stars = starItems(max);
	}
	snapValue(raw) {
		const next = clamp(Number(raw), 0, this.resolvedMax());
		const step = this.resolvedPrecision() === 'full' ? 1 : 0.5;
		return Math.round(next / step) * step;
	}
	commitValue(raw) {
		const next = this.snapValue(raw);
		if (next === Number(this.state.value)) {
			return;
		}
		this.state.value = next;
		this.emit('rating:change', {
			value: next,
		});
	}
	commitFromPoint(clientX) {
		const share = inlineShareAt(this.trackBox(), clientX);
		if (share === null) {
			return;
		}
		this.commitValue(share * this.resolvedMax());
	}
	handlePointerDown(domEvent) {
		if (this.state.interactive !== true || this.controlDisabled() === true) {
			return;
		}
		if (domEvent.button !== 0) {
			return;
		}
		domEvent.preventDefault();
		this.commitFromPoint(domEvent.clientX);
	}
	handleKey(domEvent) {
		if (this.state.interactive !== true || this.controlDisabled() === true) {
			return;
		}
		const step = this.resolvedPrecision() === 'full' ? 1 : 0.5;
		const next = rangeKeyValue(domEvent, this.clampedValue(), step, 0, this.resolvedMax());
		if (next === null) {
			return;
		}
		domEvent.preventDefault();
		this.commitValue(next);
	}
	starMark() {
		return componentHTML`<span class="rating-star" aria-hidden="true"><ui-icon .state.name=${'star'}></ui-icon></span>`;
	}
	// The track, read through here: null while the medallion variant leaves it out.
	trackBox() {
		return this.hideStars() ? null : this.refs.track ?? null;
	}
	starsPart() {
		if (this.hideStars()) {
			return '';
		}
		return this.htmlElement`
			<div
				class="rating-stars"
				data-direction="row"
				data-inline
				#track
				style=${this.fillStyle}
				role=${this.ratingRole}
				tabindex=${this.ratingTabIndex}
				aria-label=${this.ratingLabel}
				aria-valuemin=${this.valueMin}
				aria-valuemax=${this.valueMax}
				aria-valuenow=${this.valueNow}
				@pointerdown=${this.handlePointerDown}
				@keydown=${this.handleKey}>
				<div class="rating-base">${this.each(this.state.stars, this.starMark)}</div>
				<div class="rating-fill">
					<div class="rating-fill-inner">${this.each(this.state.stars, this.starMark)}</div>
				</div>
			</div>`;
	}
	medallionPart() {
		if (this.hideMedallion()) {
			return '';
		}
		return this.htmlElement`<span class="rating-medallion" data-direction="row" data-inline data-align="center" data-justify="center" role="img" aria-label=${this.ratingLabel}>${this.displayValue}</span>`;
	}
	valuePart() {
		if (this.hideValue()) {
			return '';
		}
		return this.htmlElement`<span class="rating-value">${this.displayValue}</span>`;
	}
	countPart() {
		if (this.countHidden()) {
			return '';
		}
		return this.htmlElement`<span class="rating-count">${this.countLabel}</span>`;
	}
	render() {
		this.html`
			<div
				class="rating"
				data-size=${this.resolvedSize}
				data-variant=${this.resolvedVariant}
				?data-interactive=${this.state.interactive === true}>
				${this.starsPart}
				${this.medallionPart}
				${this.valuePart}
				${this.countPart}
			</div>
		`;
	}
}
customElements.define('ui-rating', UIRating);
