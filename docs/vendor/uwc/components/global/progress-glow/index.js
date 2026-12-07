/**
 * <i0-component name="progress-glow" tag="ui-progress-glow" version="1.1.4">
 *
 * NAME: progress-glow
 * TAG: ui-progress-glow
 * VERSION: 1.1.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Progress-tracking halo behind a center mark. Mini ProgressLoader for
 * boot-screen chrome. The accessible name defaults to Loading.
 * aria.label overrides it. valuemin, valuemax and valuenow stay owned.
 * label is not a state key.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-progress-glow .state.value=${72} .state.logo=${'I0'}></ui-progress-glow>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIProgressGlow } from './index.js';
 *   const host = new UIProgressGlow({
 *     value: 72,
 *     logo: 'I0',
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
import {
	composeAria,
	isSlotFilled,
	ProgressLoader,
} from 'uwc';
import { isEmpty, isTrue } from 'uwc/core/utilities.js';
const GLOW_OWNED_ARIA = [
	'valuemin',
	'valuemax',
	'valuenow',
];
export class UIProgressGlow extends ProgressLoader {
	static url = import.meta.url;
	static styles = {
		progressGlow: './index.css',
	};
	static state = {
		logo: 'I0',
		hasCenter: false,
		aria: {},
	};
	onConnect() {
		super.onConnect();
		this.syncCenterSlot();
	}
	onRendered() {
		this.syncCenterSlot();
	}
	onCenterSlot() {
		this.syncCenterSlot();
	}
	syncCenterSlot() {
		this.state.hasCenter = isSlotFilled(this.refs.center_slot);
	}
	hideMark() {
		return isTrue(this.state.hasCenter) || isEmpty(this.state.logo);
	}
	markPart() {
		if (this.hideMark()) {
			return '';
		}
		return this.htmlElement`<span class="progress-glow-mark">${this.state.logo}</span>`;
	}
	glowRatio() {
		if (this.isIndeterminate()) {
			return 0.45;
		}
		return this.loaderRatio();
	}
	ratioStyle() {
		return `--loader-ratio:${this.glowRatio()}`;
	}
	ariaRole() {
		if (this.parentElement?.localName === 'ui-progress-loader') {
			return 'presentation';
		}
		return 'progressbar';
	}
	/**
	 * The name defaults to Loading. The value keys stay owned.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		const range = this.loaderRange();
		const now = this.loaderNow();
		return composeAria({
			label: 'Loading',
			valuemin: range.min,
			valuemax: range.max,
			valuenow: now === false ? undefined : now,
		}, this.state.aria, GLOW_OWNED_ARIA);
	}
	render() {
		this.html`
			<div
				class="progress-glow"
				style=${this.ratioStyle}
				data-status=${this.loaderStatus}
				?data-running=${this.isLoaderRunning}
				?data-animated=${this.isLoaderAnimated}
				?data-indeterminate=${this.isIndeterminate}
				role=${this.ariaRole}
				aria=${this.ariaAttributes()}>
				<div class="progress-glow-bloom" aria-hidden="true"></div>
				<div class="progress-glow-sheen" aria-hidden="true"></div>
				<div class="progress-glow-core" aria-hidden="true"></div>
				${this.markPart}
				<slot #center_slot @slotchange=${this.onCenterSlot}></slot>
			</div>
		`;
	}
}
customElements.define('ui-progress-glow', UIProgressGlow);
