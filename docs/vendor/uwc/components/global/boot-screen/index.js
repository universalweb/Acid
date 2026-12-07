/**
 * <i0-component name="boot-screen" tag="boot-screen" version="1.1.9">
 *
 * NAME: boot-screen
 * TAG: boot-screen
 * VERSION: 1.1.9
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A full-screen splash shown while an app starts: a logo over a slow
 * aurora, a status line, and a warp out when it is done. The logo is
 * the caller's, else the mark as a gradient wordmark; titles settle
 * their tracking in, a hairline glow line sits over the status line,
 * and the warp-out plays on dismiss. track() hands it the boot's real
 * work (promises, thunks, components, document.fonts): the bar counts
 * what has settled and dismiss() waits for all of it. Accepts any
 * ProgressLoader via slot=loader or state.loaderTag.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <boot-screen .state.heading=${'Universal Web Components'} .state.subheading=${'Starting…'}
 *     .state.status=${'Loading environment'}></boot-screen>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { BootScreen } from './index.js';
 *   const host = new BootScreen({
 *     heading: 'Universal Web Components',
 *     status: 'Starting',
 *   });
 *   document.body.append(host);
 *   const modules = host.track(importApp, 'Loading components');
 *   const rendered = host.track(modules.then(createApp), 'Rendering');
 *   host.track(rendered.then(fontsReady), 'Loading fonts');
 *   await host.dismiss();
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * boot-screen:error { label:string, error:Error }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-18
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/loading-bar/index.js';
import 'uwc/progress-bar/index.js';
import 'uwc/progress-glow/index.js';
import 'uwc/progress-loader/index.js';
import 'uwc/progress-ring/index.js';
import {
	globalState,
	isProgressLoader,
	WebComponent,
} from 'uwc';
import { isEmpty, isFunction, isPlainObject } from 'uwc/core/utilities.js';
const MIN_VISIBLE_MS = 1800;
/* A safety net, not the timing: past it the boot dismisses and reports what never settled. */
const MAX_WAIT_MS = 30000;
const LOADER_TAGS = new Set([
	'ui-progress-loader',
	'ui-progress-glow',
	'ui-loading-bar',
	'ui-progress-bar',
	'ui-progress',
	'ui-progress-ring',
]);
/* These faces have no caption key. The step is their accessible name. */
const ARIA_STATUS_TAGS = new Set([
	'ui-progress-glow',
	'ui-loading-bar',
	'ui-progress-ring',
]);
/*
 * The promise for one piece of boot work. A thunk runs inside a promise, so a
 * synchronous throw settles as a failure instead of escaping track().
 */
function bootWorkFor(target) {
	if (isFunction(target)) {
		return Promise.resolve().then(target);
	}
	if (target?.isWebComponent === true) {
		return target.lifecycle.whenLive;
	}
	if (isFontFaceSet(target)) {
		return target.ready;
	}
	return Promise.resolve(target);
}
// document.fonts: its ready settles once the faces the page asked for have loaded.
function isFontFaceSet(target) {
	return isFunction(target?.check) && isFunction(target?.load);
}
function fulfilledWork(value) {
	return {
		failed: false,
		value,
	};
}
function rejectedWork(error) {
	return {
		failed: true,
		error,
	};
}
function workFinished() {
	return false;
}
/**
 * Full-viewport splash. Append it first, then dismiss once the app is rendered
 * and on the page. `dismiss()` is async and resolves after the element is
 * removed and `bootComplete` is set.
 */
export class BootScreen extends WebComponent {
	static url = import.meta.url;
	static styles = {
		bootScreen: './index.css',
	};
	static state = {
		heading: '',
		subheading: '',
		extraSubheading: '',
		logo: '',
		mark: 'I0',
		progress: 0,
		min: 0,
		max: 100,
		indeterminate: true,
		animated: true,
		status: '',
		/*
		 * The default is the line: a hairline glow bar with the boot screen's
		 * own status line under it. The other tags stay available and paint
		 * the status themselves through their label.
		 */
		loaderTag: 'ui-progress-bar',
		/*
		 * In ms. The boot ends when the tracked work settles. minVisible keeps a
		 * fast load from flashing the splash; maxWait is the safety net that
		 * dismisses past stuck work and reports it.
		 */
		minVisible: MIN_VISIBLE_MS,
		maxWait: MAX_WAIT_MS,
		// True while a caller's loader is assigned to slot=loader. Written by onLoaderSlot so the status line's spot sees it.
		loaderSlotted: false,
	};
	static properties = {
		logo: {
			kind: 'html',
		},
	};
	shownAt = 0;
	closing = false;
	slottedLoader = null;
	/* One watcher promise per tracked piece of work; each resolves, never rejects. */
	bootWork = [];
	/* Labels of the work still pending, in the order it was tracked. */
	pendingLabels = [];
	settledCount = 0;
	failures = [];
	ceilingPromise = null;
	ceilingAccept = null;
	timedOut = false;
	#dismissPromise = null;
	#minVisibleResolve = null;
	onConnect() {
		this.observe([
			'logo',
			'progress',
			'status',
			'indeterminate',
			'animated',
		], this.syncLoader);
		this.syncHost();
	}
	onMount() {
		this.shownAt = performance.now();
		this.resolvedLoader()?.start?.();
	}
	onLoaderSlot() {
		this.captureSlottedLoader();
		const slotted = this.hasSlottedLoader();
		if (this.state.loaderSlotted !== slotted) {
			this.state.loaderSlotted = slotted;
		}
		this.syncLoader();
		this.resolvedLoader()?.start?.();
	}
	syncHost() {
		this.toggleAttribute('data-has-logo', !isEmpty(this.state.logo));
	}
	/*
	 * The boot screen paints the status itself only for its own line. A
	 * slotted loader or another loaderTag receives it as its label, the
	 * ProgressLoader contract, and paints it its own way.
	 */
	paintsStatus() {
		if (this.state.loaderSlotted === true) {
			return false;
		}
		const tag = this.loaderTagName();
		return tag === 'ui-progress-bar' || tag === 'ui-progress';
	}
	/*
	 * A caller's loader, assigned to slot=loader. Not isSlotFilled: that
	 * flattens, and a flattened slot with nothing assigned returns its own
	 * fallback, so the default line counted as a slotted loader.
	 */
	hasSlottedLoader() {
		const slot = this.refs.loader_slot;
		if (!slot) {
			return false;
		}
		return slot.assignedElements().length > 0;
	}
	hideStatus() {
		return !this.paintsStatus() || isEmpty(this.state.status);
	}
	// No logo: the mark is set as a wordmark, so the stage never lacks an emblem.
	hideWordmark() {
		return !isEmpty(this.state.logo) || isEmpty(this.state.mark);
	}
	/*
	 * Flatten only once something is assigned, so a slot forwarded through a
	 * host's own slot resolves to its loader. With nothing assigned, a
	 * flattened slot would return the fallback line itself.
	 */
	captureSlottedLoader() {
		const slot = this.refs.loader_slot;
		if (!this.hasSlottedLoader()) {
			this.slottedLoader = null;
			return;
		}
		const assigned = slot.assignedElements({
			flatten: true,
		});
		const count = assigned.length;
		for (let index = 0; index < count; index += 1) {
			const node = assigned[index];
			if (isProgressLoader(node)) {
				this.slottedLoader = node;
				return;
			}
		}
		this.slottedLoader = assigned[0] || null;
	}
	resolvedLoader() {
		if (isProgressLoader(this.slottedLoader)) {
			return this.slottedLoader;
		}
		if (isProgressLoader(this.refs.loader)) {
			return this.refs.loader;
		}
		return null;
	}
	syncLoader() {
		this.syncHost();
		if (this.hasSlottedLoader()) {
			this.forwardLoaderState(this.slottedLoader);
			return;
		}
		this.forwardLoaderState(this.refs.loader);
	}
	forwardLoaderState(loader) {
		if (!isProgressLoader(loader)) {
			return;
		}
		loader.state.min = this.state.min;
		loader.state.max = this.state.max;
		loader.state.animated = this.state.animated !== false;
		if (!isEmpty(this.state.status) && !this.paintsStatus()) {
			this.writeLoaderStatus(loader, this.state.status);
		}
		if (this.state.indeterminate === true) {
			loader.state.indeterminate = true;
			return;
		}
		loader.setProgress(this.state.progress);
	}
	/**
	 * Write the step onto the active loader. A bar or unified loader keeps
	 * it as a caption. A ring, glow, or loading bar takes it as aria.label.
	 * @param {string} label - Step text.
	 */
	setStatus(label) {
		if (!label) {
			return;
		}
		this.state.status = label;
		const loader = this.resolvedLoader();
		if (loader?.state && !this.paintsStatus()) {
			this.writeLoaderStatus(loader, label);
		}
	}
	/**
	 * Accessible name for a ring, glow, or loading bar.
	 * @returns {{label: string}} Aria suffix map.
	 */
	statusAria() {
		return {
			label: this.state.status,
		};
	}
	/**
	 * Caption on a loader that paints one. Accessible name on the others.
	 * @param {Element} loader - Active ProgressLoader.
	 * @param {string} status - Step text.
	 */
	writeLoaderStatus(loader, status) {
		if (ARIA_STATUS_TAGS.has(loader.localName)) {
			const record = isPlainObject(loader.state.aria) ? loader.state.aria : {};
			loader.state.aria = {
				...record,
				label: status,
			};
			return;
		}
		loader.state.label = status;
	}
	/**
	 * Drive a determinate value into the active loader.
	 * @param {number} value
	 * @returns {this}
	 */
	setProgress(value) {
		this.state.indeterminate = false;
		this.state.progress = value;
		this.resolvedLoader()?.setProgress?.(value);
		return this;
	}
	/**
	 * Track boot work: the bar shows its progress and dismiss() waits for it.
	 * Accepts a promise, a thunk (called once; a throw counts as a failure), a
	 * component (its whenLive) or document.fonts (its ready). Track every step
	 * up front, chaining later steps on earlier ones, so the total is known
	 * before anything settles.
	 * @param {*} target - The work.
	 * @param {string} [label] - Status line while this is the oldest pending work.
	 * @returns {Promise<*>} The work itself: its value, or its rejection.
	 */
	track(target, label = '') {
		const work = bootWorkFor(target);
		this.pendingLabels.push(label);
		this.bootWork.push(this.watchWork(work, label));
		this.syncWorkStatus();
		this.syncWorkProgress();
		return work;
	}
	async watchWork(work, label) {
		const outcome = await work.then(fulfilledWork, rejectedWork);
		this.settledCount += 1;
		const index = this.pendingLabels.indexOf(label);
		if (index !== -1) {
			this.pendingLabels.splice(index, 1);
		}
		if (outcome.failed) {
			this.failures.push(label);
			this.emit('boot-screen:error', {
				label,
				error: outcome.error,
			});
		}
		this.syncWorkStatus();
		this.syncWorkProgress();
		return outcome;
	}
	// The status names the oldest work still pending.
	syncWorkStatus() {
		const count = this.pendingLabels.length;
		for (let index = 0; index < count; index += 1) {
			if (this.pendingLabels[index]) {
				this.setStatus(this.pendingLabels[index]);
				return;
			}
		}
	}
	// Settled over tracked, every time. Work tracked late pulls the bar back rather than leave it full.
	syncWorkProgress() {
		const total = this.bootWork.length;
		if (total === 0) {
			return;
		}
		const span = this.state.max - this.state.min;
		this.setProgress(this.state.min + ((span * this.settledCount) / total));
	}
	/**
	 * Resolve once every tracked piece of work has settled and a frame passes
	 * with nothing new tracked, or once maxWait runs out. A hidden document
	 * skips the frame. Tracked work is still awaited.
	 * @returns {Promise<string[]>} Labels of work that failed or never settled.
	 */
	async settled() {
		if (this.timedOut) {
			return this.unsettledLabels();
		}
		const count = this.bootWork.length;
		const outcome = await Promise.race([
			Promise.all(this.bootWork).then(workFinished),
			this.ceiling(),
		]);
		if (outcome === true) {
			this.reportStuck();
			return this.unsettledLabels();
		}
		if (document.hidden !== true) {
			await this.nextFrame();
		}
		if (this.bootWork.length > count) {
			return this.settled();
		}
		return this.unsettledLabels();
	}
	unsettledLabels() {
		const labels = [...this.failures];
		const count = this.pendingLabels.length;
		for (let index = 0; index < count; index += 1) {
			if (this.pendingLabels[index]) {
				labels.push(this.pendingLabels[index]);
			}
		}
		return labels;
	}
	// maxWait counts from the moment the splash showed.
	ceiling() {
		if (!this.ceilingPromise) {
			const limit = Number(this.state.maxWait);
			const ceilingMs = Number.isFinite(limit) ? limit : MAX_WAIT_MS;
			const start = this.shownAt || performance.now();
			const remaining = Math.max(0, ceilingMs - (performance.now() - start));
			this.ceilingPromise = new Promise((accept) => {
				this.holdCeiling(accept, remaining);
			});
		}
		return this.ceilingPromise;
	}
	holdCeiling(accept, delayMs) {
		this.ceilingAccept = accept;
		this.setTimeout(BootScreen.onCeilingTimer, delayMs);
	}
	static onCeilingTimer(component) {
		const accept = component.ceilingAccept;
		component.ceilingAccept = null;
		accept?.(true);
	}
	reportStuck() {
		this.timedOut = true;
		const count = this.pendingLabels.length;
		for (let index = 0; index < count; index += 1) {
			this.emit('boot-screen:error', {
				label: this.pendingLabels[index],
				error: new Error(`Boot work did not settle within ${this.state.maxWait} ms`),
			});
		}
	}
	startLoader() {
		this.resolvedLoader()?.start?.();
		return this;
	}
	stopLoader() {
		this.resolvedLoader()?.stop?.();
		return this;
	}
	resetLoader() {
		this.resolvedLoader()?.reset?.();
		this.state.progress = this.state.min;
		return this;
	}
	loaderTagName() {
		const tag = this.state.loaderTag;
		if (LOADER_TAGS.has(tag)) {
			return tag;
		}
		return 'ui-progress-bar';
	}
	fallbackLoader() {
		const tag = this.loaderTagName();
		switch (tag) {
			case 'ui-loading-bar': {
				return this.htmlElement`
					<ui-loading-bar
						#loader
						.state.value=${this.state.progress}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.animated=${this.state.animated}
						.state.aria=${this.statusAria}></ui-loading-bar>`;
			}
			case 'ui-progress-loader': {
				return this.htmlElement`
					<ui-progress-loader
						#loader
						.state.value=${this.state.progress}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.animated=${this.state.animated}
						.state.label=${this.state.status}>
						<ui-progress-glow
							.state.logo=${this.state.mark || 'I0'}></ui-progress-glow>
					</ui-progress-loader>`;
			}
			case 'ui-progress-ring': {
				return this.htmlElement`
					<ui-progress-ring
						#loader
						.state.value=${this.state.progress}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.animated=${this.state.animated}
						.state.showValue=${false}
						.state.size=${'xl'}
						.state.aria=${this.statusAria}></ui-progress-ring>`;
			}
			case 'ui-progress-glow': {
				return this.htmlElement`
					<ui-progress-glow
						#loader
						.state.value=${this.state.progress}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.animated=${this.state.animated}
						.state.logo=${this.state.mark || 'I0'}
						.state.aria=${this.statusAria}></ui-progress-glow>`;
			}
			default: {
				// The line (ui-progress-bar / ui-progress): a hairline glow bar; the status line under it is the boot screen's.
				return this.htmlElement`
					<ui-progress-bar
						#loader
						class="boot-screen-line"
						.state.value=${this.state.progress}
						.state.min=${this.state.min}
						.state.max=${this.state.max}
						.state.indeterminate=${this.state.indeterminate}
						.state.animated=${this.state.animated}
						.state.size=${'xs'}
						.state.variant=${'glow'}
						.state.showValue=${false}></ui-progress-bar>`;
			}
		}
	}
	/**
	 * Begin dismiss: let the tracked work settle, honor min-visible, fade out,
	 * remove, set bootComplete. Idempotent — concurrent callers share one promise.
	 * closeNow() leaves at once.
	 * @returns {Promise<void>}
	 */
	dismiss() {
		if (this.#dismissPromise) {
			return this.#dismissPromise;
		}
		this.#dismissPromise = this.runDismiss();
		return this.#dismissPromise;
	}
	async runDismiss() {
		if (this.closing) {
			return;
		}
		this.closing = true;
		// A dismiss called straight after append still gets its floor.
		await this.lifecycle.whenMounted;
		await this.settled();
		this.resolvedLoader()?.stop?.();
		const elapsed = performance.now() - this.shownAt;
		const wait = Math.max(0, (Number(this.state.minVisible) || 0) - elapsed);
		if (document.hidden !== true && wait > 0) {
			await this.waitMinVisible(wait);
		}
		await this.closeNow();
	}
	waitMinVisible(ms) {
		return new Promise((resolve) => {
			this.#minVisibleResolve = resolve;
			this.setTimeout(BootScreen.onMinVisibleTimer, ms);
		});
	}
	static onMinVisibleTimer(component) {
		const resolve = component.#minVisibleResolve;
		component.#minVisibleResolve = null;
		resolve?.();
	}
	async closeNow() {
		await this.animateOut({
			target: this.refs.splash,
			className: 'is-closing',
		});
		this.remove();
		globalState.set({
			bootComplete: true,
		});
	}
	// Each optional line is in the DOM only while it has words.
	wordmarkPart() {
		if (this.hideWordmark()) {
			return '';
		}
		return this.htmlElement`<span class="boot-screen-wordmark">${this.state.mark}</span>`;
	}
	titlePart() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`<div class="boot-screen-title">${this.state.heading}</div>`;
	}
	subtitlePart() {
		if (!this.state.subheading) {
			return '';
		}
		return this.htmlElement`<div class="boot-screen-subtitle">${this.state.subheading}</div>`;
	}
	statusPart() {
		if (this.hideStatus()) {
			return '';
		}
		return this.htmlElement`<div class="boot-screen-status">${this.state.status}</div>`;
	}
	extraPart() {
		if (!this.state.extraSubheading) {
			return '';
		}
		return this.htmlElement`<div class="boot-screen-extra">${this.state.extraSubheading}</div>`;
	}
	/*
	 * The backdrop is atmosphere only: a dot grid fading from the centre and
	 * two slow aurora fields. The stage holds the emblem (the caller's logo,
	 * else the mark as a wordmark), the titles, the loader, the status line and
	 * the footnote. Entrance and exit are choreographed in index.css.
	 */
	render() {
		this.html`
			<div #splash class="boot-screen" data-direction="row" data-align="center" data-justify="center" role="status" aria-live="polite">
				<div class="boot-screen-backdrop" aria-hidden="true">
					<span class="boot-screen-aurora boot-screen-aurora-a"></span>
					<span class="boot-screen-aurora boot-screen-aurora-b"></span>
					<span class="boot-screen-grid"></span>
				</div>
				<div class="boot-screen-stage" data-direction="column" data-align="center" data-gap="lg">
					<div class="boot-screen-emblem" data-direction="row" data-align="center" data-justify="center">
						<div class="boot-screen-glow"></div>
						${this.bind('logo')}
						${this.wordmarkPart}
					</div>
					<div class="boot-screen-titles" data-direction="column" data-align="center" data-gap="xs">
						${this.titlePart}
						${this.subtitlePart}
					</div>
					<div class="boot-screen-progress" data-direction="column" data-align="center" data-gap="sm">
						<slot name="loader" #loader_slot @slotchange=${this.onLoaderSlot}>
							${this.fallbackLoader}
						</slot>
						${this.statusPart}
					</div>
					${this.extraPart}
				</div>
			</div>
		`;
	}
}
customElements.define('boot-screen', BootScreen);
