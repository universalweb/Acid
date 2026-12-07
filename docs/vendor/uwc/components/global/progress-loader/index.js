/**
 * <i0-component name="progress-loader" tag="ui-progress-loader" version="1.0.6">
 *
 * NAME: progress-loader
 * TAG: ui-progress-loader
 * VERSION: 1.0.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One progress and loading indicator in several kinds: a ring of dots
 * by default, an arc, or a bar. It is the unified ProgressLoader.
 * Default kind ring is twelve stationary dots that fill as pies; arc is
 * a thin rounded-cap stroke. Also bar and loading. Center slot for
 * glow. label is the caption: forwarded to a bar, and the default
 * accessible name (Loading on the host, ring and loading child;
 * Progress on the bar). aria is forwarded. The host owns valuemin,
 * valuemax and valuenow.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-progress-loader .state.value=${72}>
 *     <ui-progress-glow .state.logo=${'I0'}></ui-progress-glow>
 *   </ui-progress-loader>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIProgressLoader } from './index.js';
 *   const host = new UIProgressLoader({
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
import 'uwc/loading-bar/index.js';
import 'uwc/progress-bar/index.js';
import 'uwc/progress-ring/index.js';
import {
	composeAria,
	isProgressLoader,
	ProgressLoader,
} from 'uwc';
const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const INDETERMINATE_ARC = 0.25;
/*
 * Circular-loader track. Twelve outlined disks so a pie wedge at the
 * frontier stays readable. Determinate fill is stationary on ui-progress-ring
 * variant dots; indeterminate keeps the chase, not a rotating ring.
 */
const CIRCULAR_DOT_COUNT = 12;
const LOADER_KINDS = new Set([
	'arc',
	'ring',
	'bar',
	'loading',
]);
const LOADER_OWNED_ARIA = [
	'valuemin',
	'valuemax',
	'valuenow',
];
export class UIProgressLoader extends ProgressLoader {
	static url = import.meta.url;
	static styles = {
		progressLoader: './index.css',
	};
	static state = {
		kind: 'ring',
		thickness: 3.5,
		tone: 'accent',
		label: '',
		aria: {},
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'tone',
			'kind',
		], this.syncLoaderHost);
	}
	onRendered() {
		this.syncSlottedLoaders();
	}
	onCenterSlot() {
		this.syncSlottedLoaders();
	}
	syncLoaderHost() {
		super.syncLoaderHost();
		this.setAttribute('data-tone', this.state.tone || 'accent');
		this.setAttribute('data-kind', this.loaderKind());
		this.syncSlottedLoaders();
	}
	loaderKind() {
		const value = this.state.kind;
		if (LOADER_KINDS.has(value)) {
			return value;
		}
		return 'ring';
	}
	isArcKind() {
		return this.loaderKind() === 'arc';
	}
	ariaRole() {
		if (this.isArcKind()) {
			return 'progressbar';
		}
		return 'presentation';
	}
	syncSlottedLoaders() {
		const slot = this.refs.center_slot;
		if (!slot) {
			return;
		}
		const assigned = slot.assignedElements({
			flatten: true,
		});
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			this.forwardToChild(assigned[index]);
		}
	}
	forwardToChild(node) {
		if (!isProgressLoader(node) || node === this) {
			return;
		}
		node.state.min = this.state.min;
		node.state.max = this.state.max;
		node.state.animated = this.state.animated !== false;
		node.state.running = this.state.running !== false;
		if (this.isIndeterminate()) {
			node.state.indeterminate = true;
			return;
		}
		node.setProgress(this.state.value);
	}
	circumference() {
		return CIRCUMFERENCE.toFixed(2);
	}
	arcRatio() {
		if (this.isIndeterminate()) {
			return INDETERMINATE_ARC;
		}
		return this.loaderRatio();
	}
	dashOffset() {
		return (CIRCUMFERENCE * (1 - this.arcRatio())).toFixed(2);
	}
	/* The arc stays a hidden attribute (keep:svg): a part rooted at a circle would parse outside SVG, and its dash offset also transitions. */
	hideArc() {
		if (!this.isArcKind()) {
			return true;
		}
		return !this.isIndeterminate() && this.loaderRatio() <= 0;
	}
	kindChrome() {
		const kind = this.loaderKind();
		switch (kind) {
			case 'ring': {
				return this.htmlElement`
					<ui-progress-ring
						#engine
						.state.value=${this.state.value}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.running=${this.state.running}
						.state.animated=${this.state.animated}
						.state.showValue=${false}
						.state.size=${'xl'}
						.state.variant=${'dots'}
						.state.unitCount=${CIRCULAR_DOT_COUNT}
						.state.tone=${this.state.tone || 'accent'}
						.state.thickness=${this.state.thickness}
						.state.aria=${this.ringAria}>
						<slot #center_slot @slotchange=${this.onCenterSlot}></slot>
					</ui-progress-ring>`;
			}
			case 'bar': {
				return this.htmlElement`
					<ui-progress-bar
						#engine
						.state.value=${this.state.value}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.running=${this.state.running}
						.state.animated=${this.state.animated}
						.state.showValue=${false}
						.state.tone=${this.state.tone || 'accent'}
						.state.label=${this.state.label}
						.state.aria=${this.barAria}></ui-progress-bar>`;
			}
			case 'loading': {
				return this.htmlElement`
					<ui-loading-bar
						#engine
						.state.value=${this.state.value}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.running=${this.state.running}
						.state.animated=${this.state.animated}
						.state.tone=${this.state.tone || 'accent'}
						.state.aria=${this.loadingAria}></ui-loading-bar>`;
			}
			default: {
				return this.htmlElement`
					<div class="progress-loader-arc-host">
						<svg class="progress-loader-svg" viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
							<circle
								class="progress-loader-track"
								cx="50" cy="50" r=${RADIUS}
								stroke-width=${this.state.thickness}></circle>
							<circle
								class="progress-loader-arc"
								cx="50" cy="50" r=${RADIUS}
								stroke-width=${this.state.thickness}
								stroke-dasharray=${this.circumference}
								stroke-dashoffset=${this.dashOffset}
								?hidden=${this.hideArc}></circle>
						</svg>
						<div class="progress-loader-center">
							<slot #center_slot @slotchange=${this.onCenterSlot}></slot>
						</div>
					</div>`;
			}
		}
	}
	ratioStyle() {
		return `--loader-ratio:${this.loaderRatio()}`;
	}
	/**
	 * Child name. The caption wins, then the fallback for that face.
	 * @param {string} fallback - Name used when the caption is empty.
	 * @returns {object} Normalized aria suffix map.
	 */
	namedAria(fallback) {
		return composeAria({
			label: this.state.label || fallback,
		}, this.state.aria, null);
	}
	ringAria() {
		return this.namedAria('Loading');
	}
	barAria() {
		return this.namedAria('Progress');
	}
	loadingAria() {
		return this.namedAria('Loading');
	}
	/**
	 * Host name. The value keys stay owned. An indeterminate now is omitted.
	 * @returns {object} Normalized aria suffix map.
	 */
	hostAria() {
		const now = this.loaderNow();
		const range = this.loaderRange();
		return composeAria({
			label: this.state.label || 'Loading',
			valuemin: range.min,
			valuemax: range.max,
			valuenow: now === false ? undefined : now,
		}, this.state.aria, LOADER_OWNED_ARIA);
	}
	render() {
		this.html`
			<div
				class="progress-loader"
				style=${this.ratioStyle}
				data-status=${this.loaderStatus}
				?data-running=${this.isLoaderRunning}
				?data-animated=${this.isLoaderAnimated}
				data-kind=${this.loaderKind}
				?data-indeterminate=${this.isIndeterminate}
				role=${this.ariaRole}
				aria=${this.hostAria}>
				${this.kindChrome}
			</div>
		`;
	}
}
customElements.define('ui-progress-loader', UIProgressLoader);
