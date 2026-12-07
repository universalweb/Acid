/*
	DESCRIPTION: OverlayController — the one layer and focus controller for an
	overlay surface. It puts the surface on the layer stack (Escape, and the
	modal flag of a native modal dialog), traps Tab where the host asks, and
	hands focus back as the surface closes. It also holds the page's scroll
	lock, hears the backdrop's dismiss, and binds the dragSnap a host asks for.
	It never shows or hides the surface: ui-dialog opens its own dialog,
	ui-drawer, ui-pulldown and an overlay ui-sidebar show their own popover
	sheet, ui-panel its maximized surface. The docked flyout of ui-sidebar
	stays position:fixed. A dropdown's popover show/hide and its light
	dismiss (an outside press, a scroll) stay on SurfaceController.
	Members: ui-dialog and every preset of it (a layer and no trap: the
	native dialog keeps Tab inside), ui-drawer and its presets (ui-sidebar on
	the overlaying path only), ui-panel while maximized, and
	ui-control-center. Every host keeps it in overlayCtl, the field the
	trap's timer reads.
	Owns MECHANISM only. The owner owns POLICY: when the surface shows and
	hides, whether it traps, where focus goes back, and the side, header,
	document bus and docked-vs-overlay. Not a base class beside SurfaceController.
	FOCUS RETURN — where focus goes back is held from the open to the close.
	A trapping host's is read as its trap attaches: what focusReturn names,
	else what holds focus then (ui-drawer names the element it grew out of
	when nothing else held focus). A host with no trap hands it over with
	armReturn as its open starts, before anything moves focus in or a lazy
	surface waits on its build. The close hands focus back. With
	returnWhenHeld, only when the surface held it: focus went inside after the
	open and no other node has taken it since, so it is still inside or a
	press on the backdrop dropped it to the page body. Focus inside the surface
	as it closes is held, though the watch never heard it go in: a host may
	hold its own focus events back (ui-dialog's change of way). A close while
	focus sits on another node, or one focus never entered (a hover leave),
	moves nothing.
	── USAGE ────────────────────────────────────────────────────────────
	  this.overlayCtl ??= new OverlayController(this, {
	    panel: this.overlayPanel,
	    closeMethod: 'close',
	    trap: true,
	    escape: true,
	    scrollLock: this.overlayScrollLock,
	    isOpen: 'overlayIsOpen',
	  });
	  this.overlayCtl.show();
	  this.overlayCtl.hide(false); // stop trapping, keep where focus goes back
	  this.overlayCtl.disconnect();
	  // A surface that traps nothing: focus goes back only when it held it.
	  this.overlayCtl ??= new OverlayController(this, {
	    panel: this.overlayPanel,
	    closeMethod: 'runClose',
	    isOpen: 'layerOpen',
	    escape: true,
	    trap: false,
	    returnWhenHeld: true,
	    focusOptions: FOCUS_IN_PLACE,
	  });
	  this.overlayCtl.armReturn(priorFocus(this, this.refs.trigger));
	  this.overlayCtl.show();
	  this.overlayCtl.hide();
	  // A native modal dialog: its layer only.
	  this.overlayCtl ??= new OverlayController(this, {
	    closeMethod: 'cancelModal',
	    isOpen: 'dialogLayerOpen',
	    escape: true,
	    modal: true,
	    trap: false,
	  });
	─────────────────────────────────────────────────────────────────────
*/
import { closeLayer, openLayer } from '../layers/layerStack.js';
import { dropUnsub, isFunction, isTrue } from '../utilities.js';
import {
	deepestActiveElement, focusIfConnected, focusUnclaimed, hasFocusWithin,
} from './focus.js';
import { FocusTrap } from './focusTrap.js';
import { lockScroll, unlockScroll } from './scrollLock.js';
export class OverlayController {
	constructor(owner, options = {}) {
		this.owner = owner;
		this.closeMethod = options.closeMethod || 'close';
		this.fixedPanel = isFunction(options.panel) ? null : options.panel;
		this.resolvePanel = isFunction(options.panel) ? options.panel : () => {
			return this.fixedPanel;
		};
		this.trapOn = options.trap !== false;
		this.escapeOn = options.escape === true;
		// The surface is a native modal dialog (showModal), so its layer carries the modal flag page-wide surfaces read. A function is asked on each show, for a dialog that opens either way.
		this.modalFn = isFunction(options.modal) ? options.modal : () => {
			return options.modal === true;
		};
		// The close hands focus back only when the surface held it (FOCUS RETURN above).
		this.returnWhenHeld = options.returnWhenHeld === true;
		// Native focus options for the trap's moves and for the return.
		this.focusOptions = options.focusOptions;
		this.scrollLockFn = isFunction(options.scrollLock) ? options.scrollLock : () => {
			return isTrue(options.scrollLock);
		};
		this.isOpenName = typeof options.isOpen === 'string' ? options.isOpen : '';
		this.trapReadyFn = isFunction(options.trapReady) ? options.trapReady : () => {
			return true;
		};
		this.resolveBackdrop = isFunction(options.backdrop) ? options.backdrop : () => {
			return options.backdrop || null;
		};
		this.backdropCloseFn = isFunction(options.backdropClose) ? options.backdropClose : () => {
			return true;
		};
		// Where focus goes back, asked as the trap attaches when no return is held. null keeps what holds focus then.
		this.focusReturnFn = isFunction(options.focusReturn) ? options.focusReturn : null;
		this.focusTrap = null;
		// Where focus goes back as the surface closes, held from armReturn until releaseFocus.
		this.returnTarget = null;
		this.returnArmed = false;
		// Whether focus has been inside the panel since the return was armed. Heard only with returnWhenHeld.
		this.heldFocus = false;
		this.focusAbort = null;
		this.scrollLocked = false;
		this.escapeArmed = false;
		this.dragController = null;
		this.backdropAbort = null;
	}
	static is(value) {
		return value instanceof OverlayController;
	}
	static onTrapTimer(owner) {
		owner.overlayCtl?.armTrap();
	}
	static onBackdropClick(controller) {
		controller.handleBackdropClick();
	}
	panelEl() {
		return this.resolvePanel.call(this.owner) ?? null;
	}
	isOpen() {
		const method = this.owner?.[this.isOpenName];
		if (typeof method !== 'function') {
			return false;
		}
		return method.call(this.owner) === true;
	}
	trapReady() {
		return this.trapReadyFn.call(this.owner) === true;
	}
	wantsScrollLock() {
		return this.scrollLockFn.call(this.owner) === true;
	}
	closeOwner() {
		const method = this.owner?.[this.closeMethod];
		if (isFunction(method)) {
			method.call(this.owner);
		}
	}
	armTrapSoon() {
		const owner = this.owner;
		if (!isFunction(owner?.createTimeout)) {
			this.armTrap();
			return;
		}
		(this.trapTimer ??= owner.createTimeout(OverlayController.onTrapTimer, 0)).run();
	}
	armTrap() {
		if (this.trapOn !== true) {
			return;
		}
		const panel = this.panelEl();
		if (!panel) {
			return;
		}
		if (this.trapReady() !== true) {
			return;
		}
		if (this.focusTrap) {
			if (this.focusTrap.attached === true) {
				this.focusTrap.moveFocusIn();
				return;
			}
			this.focusTrap.attach();
			return;
		}
		// Read as the trap attaches, before it moves focus in. A return a suspended close kept stays.
		if (this.returnArmed !== true) {
			this.armReturn(this.focusReturnFn?.call(this.owner) ?? deepestActiveElement());
		}
		const trap = new FocusTrap(panel);
		trap.focusOptions = this.focusOptions;
		trap.attach();
		this.focusTrap = trap;
	}
	// Stop trapping and keep where focus goes back, for the next show or a later restore.
	suspendTrap() {
		this.focusTrap?.detach(false);
	}
	/**
	 * Hold where focus goes back as the surface closes. A host with no trap
	 * hands it over as its open starts, before anything moves focus in.
	 * @param {Element|null} target - The element focus goes back to.
	 * @returns {void}
	 */
	armReturn(target) {
		this.returnTarget = target ?? null;
		this.returnArmed = true;
		this.heldFocus = false;
		if (this.returnWhenHeld === true) {
			this.watchFocus();
		}
	}
	// Focus that enters the panel, its own controls or slotted ones, marks it held.
	watchFocus() {
		if (this.focusAbort) {
			return;
		}
		const panel = this.panelEl();
		if (isFunction(panel?.addEventListener) !== true) {
			return;
		}
		this.focusAbort = new AbortController();
		panel.addEventListener('focusin', this, {
			signal: this.focusAbort.signal,
		});
	}
	unwatchFocus() {
		this.focusAbort?.abort();
		this.focusAbort = null;
	}
	// Whether the close may hand focus back: always, or with returnWhenHeld only while the surface holds focus, or held it and no other node took it since.
	mayReturnFocus() {
		if (this.returnWhenHeld !== true) {
			return true;
		}
		const panel = this.panelEl();
		if (hasFocusWithin(panel)) {
			return true;
		}
		return this.heldFocus === true && focusUnclaimed(panel);
	}
	/*
	 * Let the trap and the return go for good. With restore, focus goes back
	 * where it came from. Without, it stays where it stands, and nothing later
	 * moves it: the panel stays on the page, as a docked drawer's does.
	 */
	releaseFocus(restore) {
		this.unwatchFocus();
		this.focusTrap?.detach(false);
		this.focusTrap = null;
		if (restore === true && this.returnArmed === true && this.mayReturnFocus() === true) {
			focusIfConnected(this.returnTarget, this.focusOptions);
		}
		this.returnTarget = null;
		this.returnArmed = false;
		this.heldFocus = false;
	}
	/*
	 * Every show registers. The stack keeps a layer that is already open where
	 * it stands, so a close that skipped the release cannot strand the next open.
	 */
	armEscape() {
		if (this.escapeOn !== true) {
			return;
		}
		openLayer(this.owner, {
			close: this.closeMethod,
			isOpen: this.isOpenName,
			modal: this.modalFn.call(this.owner) === true,
		});
		this.escapeArmed = true;
	}
	releaseEscape() {
		if (this.escapeArmed !== true) {
			return;
		}
		closeLayer(this.owner);
		this.escapeArmed = false;
	}
	acquireScrollLock() {
		if (this.scrollLocked === true) {
			return;
		}
		if (this.wantsScrollLock() !== true) {
			return;
		}
		lockScroll(this.owner);
		this.scrollLocked = true;
	}
	releaseScrollLock() {
		if (this.scrollLocked !== true) {
			return;
		}
		this.scrollLocked = false;
		unlockScroll();
	}
	armBackdrop() {
		this.releaseBackdrop();
		const backdrop = this.resolveBackdrop.call(this.owner);
		if (!backdrop || isFunction(backdrop.addEventListener) !== true) {
			return;
		}
		this.backdropAbort = new AbortController();
		backdrop.addEventListener('backdrop:dismiss', this, {
			signal: this.backdropAbort.signal,
		});
	}
	releaseBackdrop() {
		this.backdropAbort?.abort();
		this.backdropAbort = null;
	}
	handleBackdropClick() {
		if (this.backdropCloseFn.call(this.owner) !== true) {
			return;
		}
		this.closeOwner();
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'backdrop:dismiss': {
				OverlayController.onBackdropClick(this);
				break;
			}
			case 'focusin': {
				this.heldFocus = true;
				break;
			}
			default: {
				break;
			}
		}
	}
	bindDrag(spec) {
		this.unbindDrag();
		const owner = this.owner;
		if (!spec || isFunction(owner?.dragSnap) !== true) {
			return;
		}
		const target = isFunction(spec.target) ? spec.target.call(owner) : spec.target;
		if (!target) {
			return;
		}
		this.dragController = owner.dragSnap(target, spec);
	}
	unbindDrag() {
		dropUnsub(this.owner.gestureUnsubs, this.dragController);
		this.dragController = null;
	}
	// A surface that traps nothing schedules no trap.
	show() {
		this.armEscape();
		this.acquireScrollLock();
		this.armBackdrop();
		if (this.trapOn === true) {
			this.armTrapSoon();
		}
	}
	// A hide also drops a trap a show scheduled, so a close in the same task arms nothing on the leaving panel.
	hide(restore = true) {
		this.trapTimer?.clear();
		if (restore === true) {
			this.releaseFocus(true);
		} else {
			this.suspendTrap();
		}
		this.releaseEscape();
		this.releaseBackdrop();
		if (restore === true) {
			this.releaseScrollLock();
		}
	}
	// Let everything go as the owner leaves the page. Without restore, focus stays where it stands.
	disconnect(restore = true) {
		this.trapTimer?.clear();
		this.releaseFocus(restore);
		this.releaseEscape();
		this.releaseBackdrop();
		this.releaseScrollLock();
		this.unbindDrag();
	}
}
