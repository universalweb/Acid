/*
 * openFlag.js — two-way state.open for one popover surface.
 * state.open true shows the surface. A disabled control writes the
 * flag back to false and does not show. state.open false hides the
 * surface when it is showing. The surface toggle writes the flag
 * from the popover's new state, and only when the flag differs, so
 * the write does not show or hide a second time.
 * show, hide and isOpen are method names on the owner. isOpen reads
 * the surface, not the flag. The defaults are show, hide and isOpen.
 * controlDisabled() is the disabled check when the owner has it.
 * Otherwise the check is state.disabled.
 * Author: Universal Web
 * Date: 2026-10-03
 */
import { isFunction } from '../utilities.js';
function flagDisabled(owner) {
	if (isFunction(owner.controlDisabled)) {
		return owner.controlDisabled() === true;
	}
	return owner.state.disabled === true;
}
function flagShown(owner, spec) {
	const methodName = spec.isOpen || 'isOpen';
	return owner[methodName]() === true;
}
/**
 * Apply state.open to the surface.
 * @param {object} owner - Component whose state.open is the flag.
 * @param {{show?: string, hide?: string, isOpen?: string}} [spec] - Method names.
 * @returns {void}
 */
export function applyOpenFlag(owner, spec = {}) {
	const showName = spec.show || 'show';
	const hideName = spec.hide || 'hide';
	if (owner.state.open === true) {
		if (flagDisabled(owner)) {
			owner.state.open = false;
			return;
		}
		if (flagShown(owner, spec) !== true) {
			owner[showName]();
		}
		return;
	}
	if (flagShown(owner, spec) === true) {
		owner[hideName]();
	}
}
/**
 * The popover wrote its state. Copy it onto state.open when it differs.
 * @param {object} owner - Component whose state.open is the flag.
 * @param {Event} domEvent - toggle. newState is open or closed.
 * @returns {void}
 */
export function writeOpenFlag(owner, domEvent) {
	const shown = domEvent.newState === 'open';
	if (owner.state.open !== shown) {
		owner.state.open = shown;
	}
}
