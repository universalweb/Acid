/**
 * <i0-component name="backdrop" tag="ui-backdrop" version="1.1.1">
 *
 * NAME: backdrop
 * TAG: ui-backdrop
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * The one layer behind an overlay. It dims and blurs the page, blocks
 * interaction underneath, and reports pointer intent. It never closes
 * anything, never handles keys, and never takes focus.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-backdrop .state.open=${open} .state.lockScroll=${true}
 *     @backdrop:dismiss=${this.closeOverlay}></ui-backdrop>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIBackdrop } from './index.js';
 *   const host = new UIBackdrop({ open: true, dismissable: true, lockScroll: true });
 *   host.addEventListener('backdrop:dismiss', () => {
 *     host.state.open = false;
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * backdrop:click
 * backdrop:dismiss
 * backdrop:hover { hovered }
 * backdrop:open
 * backdrop:close
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-modal
 * ui-drawer
 * ui-block-ui
 * ui-sidebar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { lockScroll, unlockScroll } from 'uwc/core/dom/scrollLock.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { isTrue } from 'uwc/core/utilities.js';
export class UIBackdrop extends WebComponent {
	static url = import.meta.url;
	static styles = {
		backdrop: './index.css',
	};
	// open is linked to state.open.
	static attrs = {
		open: {
			state: 'open',
		},
	};
	static state = {
		open: false,
		tone: 'dim',
		/*
		 * Participle, not `blur`: HTMLElement.blur is the focus method, and a
		 * bare `.blur=` on the host would replace it.
		 */
		blurred: true,
		dismissable: true,
		lockScroll: false,
		contained: false,
	};
	motionEpoch = 0;
	pressedOnBackdrop = false;
	scrollHeld = false;
	releaseUp = null;
	releaseCancel = null;
	onConnect() {
		this.on('pointerdown', this.handlePointerDown);
		this.on('pointerenter', this.handlePointerEnter);
		this.on('pointerleave', this.handlePointerLeave);
		this.observe('open', this.handleOpenChange);
		this.observe('lockScroll', this.syncScroll);
		this.observe('tone', this.reflectHost);
		this.observe('blurred', this.reflectHost);
		this.observe('contained', this.reflectHost);
		this.reflectHost();
		this.syncScroll();
		if (isTrue(this.state.open)) {
			this.publishMotion('open');
		}
	}
	onDisconnect() {
		this.motionEpoch += 1;
		this.pressedOnBackdrop = false;
		this.dropReleaseListeners();
		this.releaseScroll();
	}
	render() {
		this.html`
		`;
	}
	handleOpenChange() {
		this.reflectHost();
		this.syncScroll();
		if (isTrue(this.state.open)) {
			this.publishMotion('open');
			return;
		}
		this.publishMotion('close');
	}
	reflectHost() {
		this.setAttribute('aria-hidden', 'true');
		const tone = this.state.tone === 'clear' ? 'clear' : 'dim';
		this.setAttribute('data-tone', tone);
		const blurOn = isTrue(this.state.blurred) ? 'true' : 'false';
		this.setAttribute('data-blurred', blurOn);
		this.toggleAttribute('data-contained', isTrue(this.state.contained));
	}
	syncScroll() {
		const shouldLock = isTrue(this.state.open) && isTrue(this.state.lockScroll) && this.isConnected === true;
		if (shouldLock === true && this.scrollHeld !== true) {
			lockScroll(this);
			this.scrollHeld = true;
			return;
		}
		if (shouldLock !== true) {
			this.releaseScroll();
		}
	}
	releaseScroll() {
		if (this.scrollHeld !== true) {
			return;
		}
		this.scrollHeld = false;
		unlockScroll();
	}
	/*
	 * Owners fade this layer while their panel is still up, then close the
	 * dialog. The state flush starts the transition; reduced motion emits
	 * backdrop:close inside that flush. settleAnimations waits the rest out.
	 * A reopen before the flush returns without waiting.
	 */
	async settleClose() {
		if (!isTrue(this.state.open)) {
			return;
		}
		this.state.open = false;
		await Promise.resolve();
		if (isTrue(this.state.open) || this.isConnected !== true) {
			return;
		}
		await this.settleAnimations();
	}
	publishMotion(phase) {
		this.motionEpoch += 1;
		const epoch = this.motionEpoch;
		if (prefersReducedMotion()) {
			this.emitMotion(phase);
			return;
		}
		/*
		 * settleAnimations waits for the opacity/display transition the
		 * attribute change just started. No transition (happy-dom, or a
		 * reduced-motion sheet that still took this path) resolves on the
		 * next microtask.
		 */
		this.finishMotion(epoch, phase);
	}
	async finishMotion(epoch, phase) {
		await this.settleAnimations();
		if (epoch !== this.motionEpoch || this.isConnected !== true) {
			return;
		}
		this.emitMotion(phase);
	}
	emitMotion(phase) {
		if (phase === 'open') {
			this.emit('backdrop:open', {});
			return;
		}
		this.emit('backdrop:close', {});
	}
	handlePointerDown(domEvent) {
		if (domEvent.button !== 0 || !isTrue(this.state.open)) {
			return;
		}
		this.pressedOnBackdrop = true;
		this.armReleaseListeners();
	}
	armReleaseListeners() {
		if (this.releaseUp) {
			return;
		}
		this.releaseUp = this.addEvent('pointerup', this.finishPress, globalThis);
		this.releaseCancel = this.addEvent('pointercancel', this.handlePointerCancel, globalThis);
	}
	dropReleaseListeners() {
		this.releaseUp?.unsubscribe();
		this.releaseCancel?.unsubscribe();
		this.releaseUp = null;
		this.releaseCancel = null;
	}
	handlePointerCancel() {
		this.pressedOnBackdrop = false;
		this.dropReleaseListeners();
	}
	finishPress(domEvent) {
		if (this.pressedOnBackdrop !== true) {
			return;
		}
		this.pressedOnBackdrop = false;
		this.dropReleaseListeners();
		if (!isTrue(this.state.open) || domEvent.button !== 0) {
			return;
		}
		if (this.eventHitsBackdrop(domEvent) !== true) {
			return;
		}
		this.emit('backdrop:click', {});
		if (isTrue(this.state.dismissable)) {
			this.emit('backdrop:dismiss', {});
		}
	}
	eventHitsBackdrop(domEvent) {
		const path = domEvent.composedPath();
		const count = path.length;
		for (let index = 0; index < count; index += 1) {
			if (path[index] === this) {
				return true;
			}
		}
		return false;
	}
	handlePointerEnter() {
		if (!isTrue(this.state.open)) {
			return;
		}
		this.emit('backdrop:hover', {
			hovered: true,
		});
	}
	handlePointerLeave() {
		if (!isTrue(this.state.open)) {
			return;
		}
		this.emit('backdrop:hover', {
			hovered: false,
		});
	}
}
customElements.define('ui-backdrop', UIBackdrop);
