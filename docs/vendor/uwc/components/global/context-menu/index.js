/**
 * <i0-component name="context-menu" tag="ui-context-menu" version="1.1.8">
 *
 * NAME: context-menu
 * TAG: ui-context-menu
 * VERSION: 1.1.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A menu that opens at the pointer, on the slotted target.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-context-menu
 *   .state.items=${this.state.actions}
 *   @menu:select=${this.handleSelect}>
 *   <span>The row</span>
 * </ui-context-menu>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // menu:select detail.data is value, item, index, href, and path.
 * static state = {
 *   picked: '',
 *   actions: [
 *     {
 *       value: 'copy',
 *       label: 'Copy',
 *     },
 *     {
 *       value: 'paste',
 *       label: 'Paste',
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * context-menu:open
 * menu:select { value:string, item:object, index:number, href:string, path:Array }
 * menu:change { value:string, item:object }
 * menu:open
 * menu:close
 * menu:focus
 * menu:blur
 * menu:filter { value:string }
 * menu:load { first:number, last:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { computeAnchor } from 'uwc/core/dom/anchor.js';
import { deepestActiveElement } from 'uwc/core/dom/focus.js';
import { withinPaddedRect } from 'uwc/menu/geometry.js';
import { UIMenu } from 'uwc/menu/index.js';
export class UIContextMenu extends UIMenu {
	static url = import.meta.url;
	// Reuse the dropdown's panel + item styles; `context-menu.css` only flips the
	// host to display:contents (it must not box the wrapped target).
	static styles = {
		// Drop UIMenu's menu.css (:host + .menu-trigger) — context has no trigger chrome.
		menu: null,
		menuSurface: '../menu/menu-surface.css',
		context: './index.css',
	};
	static state = {
		align: 'start',
		offset: 2,
		// OPT-IN leave-close. A cursor-summoned menu defaults to PERSISTENT (opens AT
		// the pointer with no trigger to fall back onto → it must not vanish when the
		// pointer drifts off). Set true to inherit ui-menu's "leave the panel → close".
		closeOnLeave: false,
		/*
		 * WHICH region keeps it open, once closeOnLeave is on. Two genuinely
		 * different behaviours, not one with a bigger rect:
		 *
		 *   'box'   (default) — the boxed target AND the panel are both safe. The
		 *                       menu survives the whole round trip, closing only
		 *                       when the pointer is outside both. Right-click a row,
		 *                       wander back over the row, menu stays.
		 *   'panel'           — the box is safe only UNTIL the panel is first
		 *                       entered. After that the panel alone holds it open,
		 *                       so leaving the panel closes it even back over the
		 *                       box. This is the OS submenu feel: once you have
		 *                       committed to the menu, leaving it dismisses it.
		 *
		 * Ignored entirely when closeOnLeave is false.
		 */
		leaveScope: 'box',
		// Same reasoning, same default: PERSIST through scroll. ui-menu / menubar /
		// nav-section close on scroll because their panel is anchored to a trigger
		// that moves out from under it. A context menu has no trigger — it is placed
		// at a pointer coordinate — so there is nothing to re-anchor to and nothing
		// to drift away from. Set true to inherit ui-menu's scroll dismissal.
		closeOnScroll: false,
		/*
		 * No trigger button. The closed toggle is the one focus restore,
		 * so Escape, a pick, a sibling open, and scroll all share it.
		 * menuFace() is the slot, so this does not hide the target.
		 */
		showTrigger: false,
		// One-at-a-time by default (OS behavior): opening any context menu closes other
		// exclusive ones via the document bus. Set false to let this menu COEXIST with
		// others opened by right-clicking elsewhere.
		exclusive: true,
	};
	// Last pointer position (viewport coords) the menu was summoned at.
	pointerX = 0;
	pointerY = 0;
	// Document outside-pointerdown subscription while open (manual popover owns dismiss).
	dismissEntry = null;
	onConnect() {
		super.onConnect();
		// Host is display:contents and sits in the event path → slotted-content
		// contextmenu bubbles here. `this.on` is auto-cleaned on disconnect.
		this.on('contextmenu', this.handleContextMenu);
		// Listen on the document bus for ANY context menu opening — an exclusive menu
		// closes itself when a DIFFERENT one opens (single-menu OS behavior).
		this.delegate('context-menu:open', this.handleSiblingOpen);
	}
	handleSiblingOpen(domEvent) {
		if (domEvent.detail?.source === this || this.state.exclusive !== true) {
			return;
		}
		this.hideSurfacePopover(this.refs.surface);
	}
	handleContextMenu(domEvent) {
		domEvent.preventDefault();
		const surface = this.refs.surface;
		/*
		 * The surface and every nested panel sit inside this host. A
		 * right-click on them keeps the root where it is. A right-click
		 * outside, while open, closes those panels before the root moves.
		 */
		if (surface && domEvent.composedPath().includes(surface)) {
			return;
		}
		this.pointerX = domEvent.clientX;
		this.pointerY = domEvent.clientY;
		if (!surface) {
			return;
		}
		if (surface.matches(':popover-open')) {
			this.closeSubmenus();
			this.position();
			return;
		}
		this.openAtPointer();
	}
	openAt(clientX, clientY) {
		this.pointerX = clientX;
		this.pointerY = clientY;
		return this.openAtPointer();
	}
	/**
	 * Manual. An auto popover opened from the contextmenu handler is
	 * light-dismissed by that gesture's trailing pointer events.
	 * @returns {string} The popover mode.
	 */
	popoverMode() {
		return 'manual';
	}
	/**
	 * The slotted target is the face. The host draws no trigger.
	 * @returns {HTMLElement} The default slot.
	 */
	menuFace() {
		return this.htmlElement`<slot></slot>`;
	}
	async openAtPointer() {
		// The rows build now, so they draw during the frame wait.
		this.fillPanel();
		// The surface is `popover="manual"`, NOT `auto`: an auto popover opened inside
		// the contextmenu handler is light-dismissed by the right-click's OWN trailing
		// real pointer events (macOS/Chromium — opens-then-vanishes, "only stays while
		// the button is held"; a deferred open never reliably wins that race). Manual
		// takes no free light-dismiss, so it stays put like an OS menu — we own the
		// dismissal (outside-pointerdown / Esc / select) instead.
		await this.nextFrame();
		if (this.isDisconnected) {
			return;
		}
		const surface = this.refs.surface;
		if (surface && !surface.matches(':popover-open')) {
			this.showSurfacePopover(surface);
			// Announce on the document bus so other EXCLUSIVE context menus close —
			// `emit`'s detail.source is this menu, so siblings skip the emitter.
			this.emit('context-menu:open', {});
		}
		// Arm own outside-dismiss only AFTER another frame, so the opening gesture's
		// own trailing pointerup/click can't instantly close it (the rebuilt-the-bug trap).
		await this.nextFrame();
		if (this.isDisconnected || !surface || !surface.matches(':popover-open')) {
			return;
		}
		this.armDismiss();
	}
	armDismiss() {
		if (this.dismissEntry) {
			return;
		}
		this.dismissEntry = this.addEvent('pointerdown', this.handleOutsidePointer, globalThis.document, {
			capture: true,
		});
	}
	disarmDismiss() {
		this.dismissEntry?.unsubscribe();
		this.dismissEntry = null;
	}
	handleOutsidePointer(domEvent) {
		const surface = this.refs.surface;
		if (!surface) {
			return;
		}
		// A right-button press elsewhere is a RELOCATE (contextmenu re-summons), not a
		// dismiss — let it through. A click INSIDE the surface (composed path) keeps it.
		if (domEvent.button === 2 || domEvent.composedPath().includes(surface)) {
			return;
		}
		this.hideSurfacePopover(surface);
	}
	// Tear the outside-dismiss listener down whenever the surface closes (select / Esc /
	// outside-click all hidePopover → a `closed` toggle lands here).
	handleToggle(domEvent) {
		/*
		 * Nested menus are auto popovers. A manual root does not take them
		 * down with it, so every hide path lands here and closes them once.
		 * The panel takes focus on open. There is no trigger to put it
		 * back on, so a hide returns it to the element that had it.
		 */
		if (domEvent.newState === 'open') {
			this.noteContextFocus();
		} else {
			this.closeSubmenus();
		}
		super.handleToggle(domEvent);
		if (domEvent.newState === 'open') {
			/* Fresh opening: the panel has not been entered yet, so `leaveScope:
			   'panel'` keeps the box safe until the pointer first arrives. */
			this.enteredPanel = false;
			return;
		}
		this.focusBeforeOpen = null;
		this.disarmDismiss();
	}
	/**
	 * The node captured on open, or the base anchor when there is none.
	 * @returns {Element|null} Where focus returns on close.
	 */
	focusReturnTarget() {
		if (this.focusBeforeOpen) {
			return this.focusBeforeOpen;
		}
		return super.focusReturnTarget();
	}
	/*
	 * The element that had focus before the panel took it. Cleared on hide.
	 */
	focusBeforeOpen = null;
	/**
	 * Remember focus before the open path moves it onto the panel.
	 * The saved node is the inner control, not the shadow host.
	 * Body, this host, and this panel are not a return target.
	 * @returns {void}
	 */
	noteContextFocus() {
		const active = deepestActiveElement();
		if (this.contextFocusSkipped(active)) {
			this.focusBeforeOpen = null;
			return;
		}
		this.focusBeforeOpen = active;
	}
	/**
	 * True when the node is not a place focus should return to.
	 * @param {Element|null} active - The deepest focused node.
	 * @returns {boolean} True when the node is skipped.
	 */
	contextFocusSkipped(active) {
		if (!active || active === document.body || active === this) {
			return true;
		}
		const surface = this.refs.surface;
		if (!surface) {
			return false;
		}
		let node = active;
		const seen = new Set();
		while (node && seen.has(node) === false) {
			seen.add(node);
			if (node === surface || surface.contains(node)) {
				return true;
			}
			const root = node.getRootNode();
			node = root?.host ?? null;
		}
		return false;
	}
	/*
	 * The base walks the pointer while open; this rides along to record the first
	 * entry into the panel. Reading it here rather than with a pointerenter on the
	 * surface keeps ONE pointer subscription for the whole feature — a second
	 * listener could fire in a different order and see a stale region.
	 */
	handlePointerWatch(domEvent) {
		if (this.state.leaveScope === 'panel' && !this.enteredPanel) {
			const surface = this.refs.surface;
			/* Zero pad: the ENTRY has to be a genuine one. The base pads its
			   hit-tests to bridge the trigger↔panel gap, but padding here would arm
			   the panel scope while the pointer is still short of the panel, and the
			   box would go unsafe a few pixels early. */
			if (surface && withinPaddedRect(surface.getBoundingClientRect(), domEvent.clientX, domEvent.clientY, 0)) {
				this.enteredPanel = true;
			}
		}
		super.handlePointerWatch(domEvent);
	}
	/*
	 * True once the pointer has been inside the PANEL at least once this opening.
	 * `leaveScope: 'panel'` needs that memory: before the first entry the box has
	 * to stay safe, or the menu would close during the very travel from the
	 * right-clicked spot to the panel. Reset per opening, not per move.
	 */
	enteredPanel = false;
	// closeOnLeave keep-open region. There is NO trigger button — the slotted content
	// IS the boxed target, so the menu must persist while the pointer is over EITHER
	// the panel (handled by the base) or the box, and close only when it leaves both.
	// The host is display:contents (no box of its own), so measure the union of the
	// slotted children's rects rather than the host.
	//
	// Under `leaveScope: 'panel'` this region is WITHDRAWN once the panel has been
	// entered, which is what makes leaving the panel close the menu even while the
	// pointer is back over the box.
	keepOpenRect() {
		if (this.state.leaveScope === 'panel' && this.enteredPanel) {
			return null;
		}
		return this.boxRect();
	}
	boxRect() {
		const nodes = this.children;
		let minLeft = Infinity;
		let minTop = Infinity;
		let maxRight = -Infinity;
		let maxBottom = -Infinity;
		for (let index = 0; index < nodes.length; index += 1) {
			const rect = nodes[index].getBoundingClientRect();
			if (rect.width === 0 && rect.height === 0) {
				continue;
			}
			minLeft = Math.min(minLeft, rect.left);
			minTop = Math.min(minTop, rect.top);
			maxRight = Math.max(maxRight, rect.right);
			maxBottom = Math.max(maxBottom, rect.bottom);
		}
		if (minLeft === Infinity) {
			return null;
		}
		return {
			left: minLeft,
			top: minTop,
			right: maxRight,
			bottom: maxBottom,
		};
	}
	position() {
		const surface = this.refs.surface;
		if (!surface) {
			return;
		}
		const x = this.pointerX;
		const y = this.pointerY;
		const placed = computeAnchor({
			top: y,
			left: x,
			bottom: y,
			right: x,
			width: 0,
			height: 0,
		}, {
			width: surface.offsetWidth,
			height: surface.offsetHeight,
		}, {
			placement: `${this.state.side}-${this.state.align}`,
			offset: Number(this.state.offset) || 2,
		});
		surface.style.top = `${placed.top}px`;
		surface.style.left = `${placed.left}px`;
		surface.dataset.placement = placed.placement;
	}
}
customElements.define('ui-context-menu', UIContextMenu);
