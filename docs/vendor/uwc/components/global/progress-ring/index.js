/**
 * <i0-component name="progress-ring" tag="ui-progress-ring" version="1.2.7">
 *
 * NAME: progress-ring
 * TAG: ui-progress-ring
 * VERSION: 1.2.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A circular progress ring, with an optional readout beside it. It is
 * the circular ProgressLoader. Determinate arc, dashed/dots units,
 * glow/spin/pulse, or an inline readout with the ring beside the
 * number. The accessible name defaults to Progress. aria.label
 * overrides it. valuemin, valuemax, valuenow and valuetext stay owned.
 * label is not a state key.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-progress-ring .state.value=${72}></ui-progress-ring>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIProgressRing } from './index.js';
 *   const host = new UIProgressRing({
 *     value: 72,
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * progress-loader:change
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { composeAria, isArray, ProgressLoader } from 'uwc';
const RING_OWNED_ARIA = [
	'valuemin',
	'valuemax',
	'valuenow',
	'valuetext',
];
const SVG_NS = 'http://www.w3.org/2000/svg';
const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const DOT_COUNT = 18;
const DASH_COUNT = 24;
const VARIANTS = new Set([
	'solid',
	'dashed',
	'dots',
	'glow',
	'spin',
	'pulse',
]);
const SIZES = new Set([
	'sm',
	'md',
	'lg',
	'xl',
]);
function normalizeVariant(variant) {
	return VARIANTS.has(variant) ? variant : 'solid';
}
function normalizeSize(size) {
	return SIZES.has(size) ? size : 'md';
}
function usesUnits(variant) {
	return variant === 'dashed' || variant === 'dots';
}
/**
 * Pie wedge of a unit circle, starting at 12 o'clock. Empty and full return
 * '' — those states paint a disk, not a path.
 * @param {number} cx - Centre x in viewBox units.
 * @param {number} cy - Centre y in viewBox units.
 * @param {number} radius - Disk radius.
 * @param {number} fraction - 0..1 fill of this one circle.
 * @returns {string} SVG path `d`, or ''.
 */
function piePath(cx, cy, radius, fraction) {
	if (fraction <= 0 || fraction >= 1) {
		return '';
	}
	const sweep = fraction * Math.PI * 2;
	const endX = cx + (radius * Math.cos((-Math.PI / 2) + sweep));
	const endY = cy + (radius * Math.sin((-Math.PI / 2) + sweep));
	const largeArc = sweep > Math.PI ? 1 : 0;
	return `M ${cx} ${cy} L ${cx} ${cy - radius} A ${radius} ${radius} 0 ${largeArc} 1 ${endX.toFixed(2)} ${endY.toFixed(2)} Z`;
}
export class UIProgressRing extends ProgressLoader {
	static url = import.meta.url;
	static styles = {
		progressRing: './index.css',
	};
	static state = {
		aria: {},
		size: 'md',
		tone: 'accent',
		thickness: 8,
		showValue: true,
		// solid | dashed | dots | glow | spin | pulse
		variant: 'solid',
		// [{ at: number, tone: string }] — highest met threshold wins.
		thresholds: [],
		// 0 = default (18 dots / 24 dashes). Finite values >= 4 clamp to 4–48.
		unitCount: 0,
		// Discrete dash/dot marks — rebuilt in paintUnits, stamped as SVG nodes.
		unitItems: [],
		// Ring beside the readout on one line, sized to the text. Same boolean
		// as ui-field / ui-stack. CSS hook is data-ring-inline, not data-inline.
		inline: false,
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'value',
			'min',
			'max',
			'indeterminate',
			'variant',
			'thickness',
			'unitCount',
		], this.paintUnits);
		this.paintUnits();
	}
	onRender() {
		this.syncUnitNodes();
	}
	get circumference() {
		return CIRCUMFERENCE.toFixed(2);
	}
	/*
	 * ONE reading of the caller's bounds. The arc ratio, the announced value and
	 * the announced range all have to agree, and they cannot if each parses
	 * min/max for itself — which is how aria-valuenow came to be a 0..100
	 * percentage sitting inside a 0..200 declared range.
	 */
	bounds() {
		return this.loaderRange();
	}
	ringMin() {
		return this.bounds().min;
	}
	ringMax() {
		return this.bounds().max;
	}
	get ratio() {
		if (this.isIndeterminate()) {
			// Partial arc for spin/indeterminate chrome.
			return 0.28;
		}
		return this.loaderRatio();
	}
	get dashOffset() {
		return (CIRCUMFERENCE * (1 - this.ratio)).toFixed(2);
	}
	get displayValue() {
		if (this.isIndeterminate()) {
			return '';
		}
		return `${Math.round(this.ratio * 100)}%`;
	}
	// Highest threshold whose `at` the value has reached wins; falls back to `tone`.
	effectiveTone() {
		const thresholds = this.state.thresholds;
		if (isArray(thresholds) && thresholds.length > 0 && !this.isIndeterminate()) {
			let chosen = '';
			let best = -Infinity;
			const value = Number(this.state.value);
			const count = thresholds.length;
			for (let index = 0; index < count; index += 1) {
				const rule = thresholds[index] || {};
				/* A rule with no tone cannot WIN the scan — it used to claim `best`
				   and then contribute nothing, which threw away a lower rule that had
				   a perfectly good colour and dropped the ring to its base tone. */
				if (rule.tone && value >= rule.at && rule.at > best) {
					best = rule.at;
					chosen = rule.tone;
				}
			}
			if (chosen) {
				return chosen;
			}
		}
		return this.state.tone || 'accent';
	}
	dashArray() {
		return this.circumference;
	}
	showCenterValue() {
		return this.state.showValue && !this.isIndeterminate();
	}
	hideCenterValue() {
		return !this.showCenterValue();
	}
	// An indeterminate ring, or showValue false, leaves the readout out.
	valuePart() {
		if (this.hideCenterValue()) {
			return '';
		}
		return this.htmlElement`<span class="ring-value">${this.displayValue}</span>`;
	}
	/* The track and the indicator stay hidden attributes (keep:svg): a part rooted at a circle would parse outside SVG, and the indicator's dash offset is the transitioned arc. */
	hideContinuousRing() {
		return this.useUnits();
	}
	/*
	 * Same boolean as ui-field / ui-stack (`inline`). The CSS hook is
	 * data-ring-inline so it cannot collide with the layout-vocab data-inline
	 * (inline-flex when paired with data-direction).
	 */
	isInlineLayout() {
		return this.state.inline === true;
	}
	useUnits() {
		return usesUnits(normalizeVariant(this.state.variant));
	}
	resolvedUnitCount(isDots) {
		const requested = Number(this.state.unitCount);
		if (Number.isFinite(requested) && requested >= 4) {
			return Math.min(48, Math.floor(requested));
		}
		if (isDots) {
			return DOT_COUNT;
		}
		return DASH_COUNT;
	}
	/*
	 * Discrete marks. Dots stay put; the active circle fills as a pie so a
	 * fraction of a circle can be lit, not only whole dots. Unfilled units
	 * keep the muted track color — never a transparent hole.
	 */
	paintUnits() {
		const variant = normalizeVariant(this.state.variant);
		if (!usesUnits(variant)) {
			if (this.state.unitItems.length > 0) {
				this.state.unitItems = [];
			}
			this.syncUnitNodes();
			return;
		}
		const isDots = variant === 'dots';
		const count = this.resolvedUnitCount(isDots);
		const indeterminate = this.isIndeterminate();
		const filled = indeterminate ? 0 : this.ratio * count;
		const thickness = Number(this.state.thickness) || 8;
		const dashSpan = (Math.PI * 2) / count;
		const dashLength = dashSpan * 0.58;
		const items = [];
		for (let index = 0; index < count; index += 1) {
			const start = ((index / count) * Math.PI * 2) - (Math.PI / 2);
			let level = 0;
			if (!indeterminate) {
				level = filled - index;
				if (level < 0) {
					level = 0;
				} else if (level > 1) {
					level = 1;
				}
			}
			let fill = 'empty';
			if (level >= 1) {
				fill = 'full';
			} else if (level > 0) {
				fill = 'partial';
			}
			if (isDots) {
				const cx = 50 + (RADIUS * Math.cos(start));
				const cy = 50 + (RADIUS * Math.sin(start));
				const radius = Math.max(5.4, thickness * 0.55);
				items.push({
					id: index,
					kind: 'dot',
					fill,
					level,
					cx,
					cy,
					r: radius,
					pie: piePath(cx, cy, radius, level),
				});
			} else {
				const end = start + dashLength;
				items.push({
					id: index,
					kind: 'dash',
					fill,
					level,
					x1: (50 + (RADIUS * Math.cos(start))).toFixed(2),
					y1: (50 + (RADIUS * Math.sin(start))).toFixed(2),
					x2: (50 + (RADIUS * Math.cos(end))).toFixed(2),
					y2: (50 + (RADIUS * Math.sin(end))).toFixed(2),
				});
			}
		}
		this.state.unitItems = items;
		this.syncUnitNodes();
	}
	/*
	 * Marks have to be SVG-namespace nodes. ^html parses through an HTML
	 * <template>, so <line>/<g>/<circle> would land in the HTML namespace
	 * and paint as 0×0.
	 */
	syncUnitNodes() {
		const group = this.refs.units;
		if (!group) {
			return;
		}
		const items = this.state.unitItems;
		group.replaceChildren();
		if (!isArray(items) || items.length === 0) {
			return;
		}
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			group.append(this.unitNode(items[index]));
		}
	}
	unitNode(item) {
		if (item.kind === 'dot') {
			const wrap = globalThis.document.createElementNS(SVG_NS, 'g');
			wrap.setAttribute('class', 'ring-unit');
			wrap.setAttribute('data-fill', item.fill);
			wrap.setAttribute('data-level', item.level.toFixed(3));
			wrap.setAttribute('style', `--unit-index:${item.id}`);
			const disk = globalThis.document.createElementNS(SVG_NS, 'circle');
			disk.setAttribute('class', 'ring-unit-disk');
			disk.setAttribute('cx', item.cx.toFixed(2));
			disk.setAttribute('cy', item.cy.toFixed(2));
			disk.setAttribute('r', item.r.toFixed(2));
			wrap.append(disk);
			if (item.pie) {
				const pie = globalThis.document.createElementNS(SVG_NS, 'path');
				pie.setAttribute('class', 'ring-unit-pie');
				pie.setAttribute('d', item.pie);
				wrap.append(pie);
			}
			return wrap;
		}
		const line = globalThis.document.createElementNS(SVG_NS, 'line');
		line.setAttribute('class', 'ring-unit');
		line.setAttribute('data-fill', item.fill);
		line.setAttribute('x1', item.x1);
		line.setAttribute('y1', item.y1);
		line.setAttribute('x2', item.x2);
		line.setAttribute('y2', item.y2);
		return line;
	}
	/*
	 * Announced on the CALLER'S scale, not as a percentage. aria-valuemin/max
	 * carry the raw bounds, so a 0..200 gauge that is half full must report 100,
	 * not 50 — reporting the percentage told a screen reader "a quarter" while
	 * the ring painted half. The centre readout stays a percentage; that is a
	 * different thing and it is allowed to differ.
	 */
	ringNow() {
		if (this.isIndeterminate()) {
			return false;
		}
		const {
			min, span,
		} = this.bounds();
		return Number((min + (this.ratio * span)).toFixed(2));
	}
	ringValueText() {
		if (this.isIndeterminate()) {
			return 'Loading';
		}
		return this.displayValue;
	}
	/**
	 * The name defaults to Progress. The value keys stay owned.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		const now = this.ringNow();
		return composeAria({
			label: 'Progress',
			valuemin: this.ringMin(),
			valuemax: this.ringMax(),
			valuenow: now === false ? undefined : now,
			valuetext: this.ringValueText(),
		}, this.state.aria, RING_OWNED_ARIA);
	}
	ringVariant() {
		return normalizeVariant(this.state.variant);
	}
	render() {
		this.html`
			<div
				class="ring"
				data-size=${normalizeSize(this.state.size)}
				data-tone=${this.effectiveTone}
				data-variant=${this.ringVariant}
				data-status=${this.loaderStatus}
				?data-indeterminate=${this.isIndeterminate}
				?data-animated=${this.isLoaderAnimated}
				?data-running=${this.isLoaderRunning}
				?data-units=${this.useUnits}
				?data-ring-inline=${this.isInlineLayout}
				style=${`--ring-progress:${this.ratio};--ring-circumference:${this.circumference};--ring-stroke-width:${this.state.thickness}`}
				role="progressbar"
				aria=${this.ariaAttributes()}>
				<svg class="ring-svg" viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
					<circle
						class="ring-track"
						cx="50" cy="50" r="42"
						stroke-width=${this.state.thickness}
						?hidden=${this.hideContinuousRing}></circle>
					<circle
						class="ring-indicator"
						cx="50" cy="50" r="42"
						stroke-width=${this.state.thickness}
						stroke-dasharray=${this.dashArray}
						stroke-dashoffset=${this.dashOffset}
						?hidden=${this.hideContinuousRing}></circle>
					<g class="ring-units" #units></g>
				</svg>
				<div class="ring-center">
					${this.valuePart}
					<slot></slot>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-progress-ring', UIProgressRing);
