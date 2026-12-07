/*
 * focus.js — the focused node through open shadow roots, whether a control
 * holds focus, a refocus that leaves a disconnected node alone, a host that
 * takes focus through its inner control, a hand-off from a control that is
 * about to go away, whether any other node has taken focus since, where
 * focus goes back to when a surface that took it closes, and where it goes
 * when a list drops the row whose remove held it.
 * FocusTrap restores through these. A caller that remembers focus keeps its
 * own skip rules.
 * Author: Universal Web
 * Date: 2026-10-22
 */
import { nextFrame } from '../lifecycle/scheduler.js';
import { isFunction } from '../utilities.js';
import { containsDeep } from './flatTree.js';
/*
 * Native focus options for a move that scrolls nothing: a hand-off or a
 * return that keeps the reader's place. Frozen, so no caller changes it for
 * the others.
 */
export const FOCUS_IN_PLACE = Object.freeze({
	preventScroll: true,
});
/**
 * The focused node, including one inside a nested shadow root.
 * document.activeElement stops at the outermost shadow host.
 * A cycle in the host chain stops the walk.
 * @returns {Element|null} The deepest active element, or null.
 */
export function deepestActiveElement() {
	let active = globalThis.document.activeElement;
	const seen = new Set();
	while (active?.shadowRoot?.activeElement) {
		if (seen.has(active)) {
			break;
		}
		seen.add(active);
		active = active.shadowRoot.activeElement;
	}
	return active;
}
/**
 * Whether a control, or a node inside it, holds focus now, through its
 * shadow root too. A missing node, or one that cannot say whether it
 * holds focus, does not. Chromium and WebKit match :focus-within on a
 * top-layer element and inside it, never on its ancestors (an open popover,
 * a modal dialog, the element on the whole screen), so when the selector
 * says no, the focused node's own flat-tree chain answers. It answers only
 * while the document has system focus, as the selector does, so a window
 * that lost focus still reads as no focus.
 * @param {Element|null} element - The control to ask.
 * @returns {boolean} True when focus is inside element.
 */
export function hasFocusWithin(element) {
	if (!element || isFunction(element.matches) !== true) {
		return false;
	}
	if (element.matches(':focus-within') === true) {
		return true;
	}
	const doc = globalThis.document;
	if (isFunction(doc?.hasFocus) !== true || doc.hasFocus() !== true) {
		return false;
	}
	return containsDeep(element, deepestActiveElement());
}
/**
 * Focus an element that can take focus and is still connected.
 * A missing node, a node with no focus method, or a removed node
 * is left alone.
 * @param {Element|null} element - The node to focus.
 * @param {FocusOptions} [options] - Native focus options.
 * @returns {void}
 */
export function focusIfConnected(element, options) {
	if (!element || isFunction(element.focus) !== true) {
		return;
	}
	if (element.isConnected === false) {
		return;
	}
	element.focus(options);
}
/**
 * Focus a component through the control inside it. HTMLElement.focus() on a
 * host does not enter its shadow root, so a surface that hands focus to a
 * ui-button, a ui-icon-button or a ui-close-button would land on the host and
 * the control would never show focus. Before the control renders, the host
 * takes focus itself.
 * @param {HTMLElement} host - The component asked to take focus.
 * @param {HTMLElement|null|undefined} control - Its inner control.
 * @param {FocusOptions} [options] - Native focus options.
 * @returns {void}
 */
export function focusControl(host, control, options) {
	if (control) {
		control.focus(options);
		return;
	}
	HTMLElement.prototype.focus.call(host, options);
}
/**
 * Hand focus on from a control that is about to be disabled, hidden or
 * removed. Nothing moves unless that control, or something inside it,
 * holds focus now, so focus elsewhere on the page is never taken.
 * @param {Element|null} leaving - The control that is going away.
 * @param {Element|null} heir - The node that takes its focus.
 * @param {FocusOptions} [options] - Native focus options.
 * @returns {boolean} True when focus was handed on.
 */
export function handFocus(leaving, heir, options) {
	if (!hasFocusWithin(leaving)) {
		return false;
	}
	focusIfConnected(heir, options);
	return true;
}
/**
 * Whether focus is still free to hand on after a control went away: no
 * other node has taken it. True when nothing is focused, or the control
 * still holds focus because it is not hidden yet. False when focus sits
 * on another node, so a later hand-off does not take it back.
 * @param {Element|null} leaving - The control focus may have left.
 * @returns {boolean} True when focus is nowhere, or still inside leaving.
 */
export function focusUnclaimed(leaving) {
	const active = deepestActiveElement();
	if (!active || active === globalThis.document.body) {
		return true;
	}
	return hasFocusWithin(leaving);
}
/**
 * Where focus goes back to when a surface that is opening takes it: the node
 * focused now, or the fallback when that is nothing, the page body (Safari
 * does not focus a clicked button), or a node inside the surface's own host.
 * Read it as the surface opens, before focus moves in.
 * @param {Element} host - The surface's host; focus inside it is no place to return to.
 * @param {Element|null} fallback - The element the surface opens from.
 * @returns {Element|null} The node to restore focus to on close.
 */
export function priorFocus(host, fallback) {
	const active = deepestActiveElement();
	if (!active || active === globalThis.document.body || containsDeep(host, active)) {
		return fallback ?? null;
	}
	return active;
}
/**
 * Where focus goes when a list drops the row whose remove held it: the remove
 * now in that row's place, else a later one, else an earlier one, else the
 * host's fallbacks in order. Removing a focused control drops focus to the
 * page, so the next Tab would start from the top.
 *
 * The host is the component that lists the rows. It answers focusHeirs(), its
 * rows in the order they show now, each answering focusRemove() with whether
 * focus landed in it. A host with somewhere to go once no row is left answers
 * focusFallbacks() too, the nodes to try in order.
 *
 * The host arms on a remove and calls decide on the first list change after
 * it, with whether the row is still listed. A remove pressed without focus
 * arms nothing, a row the page kept moves nothing, and a node focused since
 * keeps its focus.
 */
export class FocusAfterRemove {
	/*
	 * The armed remove: the key that names its row in the host's list, and the
	 * row's place among the heirs. Null while idle.
	 */
	armed = null;
	/**
	 * A follow for one list.
	 * @param {HTMLElement} host - The component that lists the rows.
	 */
	constructor(host) {
		this.host = host;
	}
	/**
	 * Arm when the row whose remove was pressed holds focus.
	 * @param {Element} row - That row, one of the host's heirs.
	 * @param {*} key - What names the row in the host's list.
	 * @returns {boolean} True when armed.
	 */
	arm(row, key) {
		this.armed = null;
		if (hasFocusWithin(row) !== true) {
			return false;
		}
		const index = this.host.focusHeirs().indexOf(row);
		if (index < 0) {
			return false;
		}
		this.armed = {
			key,
			index,
		};
		return true;
	}
	/**
	 * Drop the armed remove, for a page that refused it.
	 * @returns {void}
	 */
	disarm() {
		this.armed = null;
	}
	/**
	 * The first list change after arming decides. A page may drop the row
	 * after an await, so a fixed wait would miss it. A row still listed was
	 * kept: the record goes and focus stays where it is.
	 * @param {boolean} kept - Whether the armed row is still listed.
	 * @returns {Promise<boolean>|null} The follow, when the row went.
	 */
	decide(kept) {
		const armed = this.armed;
		if (armed === null) {
			return null;
		}
		this.armed = null;
		if (kept === true) {
			return null;
		}
		return this.follow(armed.index);
	}
	/*
	 * Focus fell to the page, or it is still inside the host. A node focused
	 * anywhere else since is the page's choice.
	 */
	focusFree() {
		return this.host.isConnected === true && focusUnclaimed(this.host) === true;
	}
	/**
	 * Once the list has drawn, hand focus to the remove nearest a place. A row
	 * drawn new for the change is waited for: a list keyed by place draws
	 * every row after the removed one again.
	 * @param {number} index - The removed row's place among the heirs.
	 * @returns {Promise<boolean>} True when focus landed.
	 */
	async follow(index) {
		await nextFrame();
		if (this.focusFree() !== true) {
			return false;
		}
		const heirs = this.host.focusHeirs();
		const count = heirs.length;
		const start = Math.min(index, count - 1);
		const heir = heirs[start];
		if (heir?.lifecycle) {
			await heir.lifecycle.whenMounted;
			if (this.focusFree() !== true) {
				return false;
			}
		}
		if (this.focusHeir(heir) === true) {
			return true;
		}
		for (let later = start + 1; later < count; later += 1) {
			if (this.focusHeir(heirs[later]) === true) {
				return true;
			}
		}
		for (let earlier = start - 1; earlier >= 0; earlier -= 1) {
			if (this.focusHeir(heirs[earlier]) === true) {
				return true;
			}
		}
		return this.focusFallback();
	}
	/*
	 * A place the host left empty, such as a row still leaving, takes no
	 * focus.
	 */
	focusHeir(heir) {
		if (isFunction(heir?.focusRemove) !== true) {
			return false;
		}
		return heir.focusRemove() === true;
	}
	/*
	 * A fallback counts only where focus landed: a hidden one, or one whose
	 * part went with the last row, takes none.
	 */
	focusFallback() {
		if (isFunction(this.host.focusFallbacks) !== true) {
			return false;
		}
		const fallbacks = this.host.focusFallbacks();
		const count = fallbacks.length;
		for (let index = 0; index < count; index += 1) {
			const node = fallbacks[index];
			focusIfConnected(node);
			if (hasFocusWithin(node) === true) {
				return true;
			}
		}
		return false;
	}
}
