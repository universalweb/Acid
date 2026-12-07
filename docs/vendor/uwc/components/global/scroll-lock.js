/*
 * Thin delegates over core/dom/scrollLock.js. One counter for every overlay.
 * setScrollLockTarget names the app scroll surface (the preview stage, VIAT's
 * .shell-scroll). getScrollLockTarget is what scroll-to and VIAT's go-to read.
 * lock and unlock share the core count, so closing one holder cannot restore
 * overflow while another holder is still open.
 */
import { lockScroll, setLockSurface, unlockScroll } from 'uwc/core/dom/scrollLock.js';
let preferredTarget = null;
/**
 * Designate the element whose overflow is frozen while an overlay is open.
 * The app shell points this at its inner scroll surface. Falls back to the
 * document element when never set.
 * @param {Element|null|undefined} element - The scroll surface, or null to clear it.
 * @returns {void}
 */
export function setScrollLockTarget(element) {
	preferredTarget = element ?? null;
	setLockSurface(preferredTarget);
}
/**
 * The live scroll surface overlays freeze and that back-to-top should scroll.
 * Prefers the designated target. Falls back to the document element.
 * @returns {Element} The designated scroll surface, or `documentElement`.
 */
export function getScrollLockTarget() {
	return preferredTarget ?? globalThis.document.documentElement;
}
/**
 * Acquire one background scroll-lock. The core count owns the freeze.
 * @returns {void}
 */
export function lockBackgroundScroll() {
	lockScroll(getScrollLockTarget());
}
/**
 * Release one background scroll-lock. Restores only when this was the last holder.
 * @returns {void}
 */
export function unlockBackgroundScroll() {
	unlockScroll();
}
