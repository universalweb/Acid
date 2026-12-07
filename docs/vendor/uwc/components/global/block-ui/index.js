/**
 * <i0-component name="block-ui" tag="ui-block-ui" version="1.1.2">
 *
 * NAME: block-ui
 * TAG: ui-block-ui
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Blocks interaction over a section or the whole page, and can lock
 * that same overlay with a padlock. inert is set on the PANEL, never
 * the host. The preset tag ui-lock-ui is this component with locked
 * defaulted true.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-block-ui .state.blocked=${this.state.blocked} @block-ui:change=${this.handleBlock}>
 *   <p>The form sits under the block.</p>
 *   <ui-spinner slot="overlay"></ui-spinner>
 * </ui-block-ui>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // block-ui:change detail.data is blocked, fullScreen.
 * static state = {
 *   blocked: true,
 *   busy: true,
 * };
 * handleBlock(domEvent) {
 *   this.state.busy = domEvent.detail.data.blocked;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * block-ui:change { blocked, fullScreen }
 * lock-ui:unlock-request { reason:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/backdrop/index.js';
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import {
	hideSurfacePopover,
	showSurfacePopover,
	WebComponent,
} from 'uwc';
import { isString, isTrue } from 'uwc/core/utilities.js';
export class UIBlockUi extends WebComponent {
	static url = import.meta.url;
	static styles = {
		blockUi: './index.css',
	};
	static state = {
		blocked: false,
		fullScreen: false,
		locked: false,
		reason: '',
		unlockable: false,
	};
	onConnect() {
		this.observe([
			'blocked',
			'fullScreen',
		], this.onBlockChange);
		this.observe([
			'locked',
			'unlockable',
		], this.onLockChange);
		this.syncHost();
	}
	onDisconnect() {
		this.closeFullScreen();
	}
	onRendered() {
		this.syncFullScreen();
	}
	onBlockChange() {
		this.syncHost();
		this.syncFullScreen();
		this.emit('block-ui:change', {
			blocked: isTrue(this.state.blocked),
			fullScreen: isTrue(this.state.fullScreen),
		});
	}
	onLockChange() {
		this.syncHost();
		this.syncFullScreen();
	}
	syncHost() {
		this.toggleAttribute('data-blocked', isTrue(this.state.blocked));
		this.toggleAttribute('data-locked', isTrue(this.state.locked));
		this.toggleAttribute('data-fullscreen', isTrue(this.state.fullScreen));
	}
	/*
	 * fullScreen promotes the same overlay to a manual popover. position:fixed
	 * is trapped by an ancestor query container (the docs stage); the top layer
	 * covers the viewport and the slot stays assigned. The scrim, not this
	 * class, takes the core scroll lock while that mode is on. The UA reset
	 * is added with the popover, so the region veil keeps its own box.
	 */
	veilContained() {
		return isTrue(this.state.fullScreen) === false;
	}
	veilLock() {
		return isTrue(this.state.fullScreen);
	}
	syncFullScreen() {
		const overlay = this.refs.overlay;
		if (!overlay) {
			return;
		}
		if (this.covers() && isTrue(this.state.fullScreen)) {
			overlay.classList.add('popover-box');
			overlay.setAttribute('popover', 'manual');
			showSurfacePopover.call(this, overlay);
			return;
		}
		this.closeFullScreen();
	}
	closeFullScreen() {
		const overlay = this.refs.overlay;
		if (!overlay) {
			return;
		}
		hideSurfacePopover.call(this, overlay);
		overlay.removeAttribute('popover');
		overlay.classList.remove('popover-box');
	}
	/*
	 * Either flag covers the panel. They stay independent: blocked is the
	 * transient busy veil, locked is the padlock state. When both are set the
	 * lock presentation wins (see index.css) because a busy veil would hide
	 * the state the reader has to see.
	 */
	covers() {
		if (isTrue(this.state.blocked)) {
			return true;
		}
		return isTrue(this.state.locked);
	}
	isBlocked() {
		return isTrue(this.state.blocked);
	}
	panelInert() {
		return this.covers();
	}
	/*
	 * The overlay stays a hidden attribute (keep:ref): syncFullScreen and
	 * closeFullScreen read refs.overlay to make it a manual popover, in the tick
	 * the cover flips and before a patch could bring a part.
	 */
	hideOverlay() {
		if (this.covers()) {
			return false;
		}
		return true;
	}
	hideLockMark() {
		if (isTrue(this.state.locked)) {
			return false;
		}
		return true;
	}
	hideUnlock() {
		if (isTrue(this.state.locked) && isTrue(this.state.unlockable)) {
			return false;
		}
		return true;
	}
	hideGlyph() {
		if (this.decorativeLock()) {
			return false;
		}
		return true;
	}
	hideReason() {
		const reason = this.state.reason;
		if (isString(reason) && reason !== '') {
			return false;
		}
		return true;
	}
	decorativeLock() {
		if (isTrue(this.state.locked) === false) {
			return false;
		}
		if (isTrue(this.state.unlockable)) {
			return false;
		}
		return true;
	}
	overlayAriaHidden() {
		if (this.hideOverlay()) {
			return 'true';
		}
		return 'false';
	}
	overlayLabel() {
		if (this.decorativeLock()) {
			return 'Locked';
		}
		return '';
	}
	overlayRole() {
		if (this.decorativeLock()) {
			return 'region';
		}
		return '';
	}
	onUnlockRequest() {
		this.emit('lock-ui:unlock-request', {
			reason: this.state.reason,
		});
	}
	/* Each part of the lock mark is in the DOM only while it shows. The mark is the fallback content of the overlay slot. */
	lockMarkPart() {
		if (this.hideLockMark()) {
			return '';
		}
		return this.htmlElement`
			<div class="lock-mark">
				${this.unlockPart}
				${this.glyphPart}
				${this.reasonPart}
			</div>
		`;
	}
	unlockPart() {
		if (this.hideUnlock()) {
			return '';
		}
		return this.htmlElement`
			<span class="lock-plate">
				<ui-icon-button class="lock-unlock" .state.icon=${'lock'} .state.size=${'lg'} .state.iconSize=${'lg'} .state.circle=${true} .state.tooltip=${'Unlock'} @icon-button:click=${this.onUnlockRequest}></ui-icon-button>
			</span>
		`;
	}
	glyphPart() {
		if (this.hideGlyph()) {
			return '';
		}
		return this.htmlElement`
			<span class="lock-plate lock-glyph" aria-hidden="true">
				<ui-icon .state.name=${'lock'} .state.size=${'lg'}></ui-icon>
			</span>
		`;
	}
	reasonPart() {
		if (this.hideReason()) {
			return '';
		}
		return this.htmlElement`<p class="lock-reason">${this.state.reason}</p>`;
	}
	render() {
		this.html`
			<div class="block-frame">
				<div class="block-panel" #panel ?inert=${this.panelInert}>
					<slot></slot>
				</div>
				<div
					class="block-overlay"
					#overlay
					?hidden=${this.hideOverlay}
					aria-hidden=${this.overlayAriaHidden}
					aria-label=${this.overlayLabel}
					role=${this.overlayRole}>
					<ui-backdrop
						.state.open=${this.covers}
						.state.tone=${'dim'}
						.state.blurred=${false}
						.state.contained=${this.veilContained}
						.state.dismissable=${false}
						.state.lockScroll=${this.veilLock}></ui-backdrop>
					<slot name="overlay">${this.lockMarkPart}</slot>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-block-ui', UIBlockUi);
/**
 * Preset tag for the lock. One implementation — this only bakes `locked: true`.
 * Attributes and state still override it. The resolver alias in registerRoots
 * loads this module instead of a lock-ui folder.
 */
export class UILockUi extends UIBlockUi {
	static url = import.meta.url;
	static state = {
		locked: true,
	};
}
customElements.define('ui-lock-ui', UILockUi);
