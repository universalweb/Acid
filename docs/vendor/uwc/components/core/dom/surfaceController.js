/*
	DESCRIPTION: Open/close + dismiss controller for one popover SURFACE.
	Keyed to the surface element — a host may own several mixed auto/manual
	(context-menu). Composition, not a base class. HideOnScroll is the in-house
	precedent.
	Auto vs manual is read from the surface `popover` attribute and is never
	flattened:
	  auto   — UA already Esc + light-dismisses; do NOT join the layer stack.
	  manual — no UA dismiss. Optional stack membership, optional outside
	           pointerdown. The layer stack owns Escape.
	Does NOT own FLIP morph, anchoring, or glass.
	The surface and the keep-open panel are owner REF NAMES, read through
	getRef on every use, because a render can replace the element. A fixed
	surface element is the other form. keepOpenRef defaults to surfaceRef.
	A press is outside when its composed path holds neither the owner nor
	the surface, and the owner's insideMethod, given that path, does not claim
	it: an opener whose own click toggles the surface claims its press, so the
	press never closes what the click would open again.
	── USAGE ────────────────────────────────────────────────────────────
	  this.overlayCtl ??= new SurfaceController(this, {
	    surfaceRef: 'overlay',
	    closeMethod: 'runClose',
	    keepOpenRef: 'surface',
	    outside: false,
	    openMethod: 'layerOpen',
	  });
	  this.overlayCtl.show();
	  this.overlayCtl.attach();
	  this.overlayCtl.detach();
	  this.overlayCtl.hide();
	─────────────────────────────────────────────────────────────────────
*/
import { closeLayer, openLayer } from '../layers/layerStack.js';
import { isFunction, isTrue } from '../utilities.js';
import { HideOnScroll } from './hideOnScroll.js';
import { hideSurfacePopover, showSurfacePopover } from './manualPopover.js';
import { getRef } from './refs.js';
const byOwner = new WeakMap();
function pathContains(path, node) {
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		if (path[index] === node) {
			return true;
		}
	}
	return false;
}
/**
 * EventListener-object controller: one instance per (owner, surface).
 * Invokes `owner[closeMethod]()` on dismiss.
 */
export class SurfaceController {
	/**
	 * Cached controller for a live surface node. Keyed to the ELEMENT so a
	 * host with several popovers (mixed auto/manual) holds several controllers.
	 * @param {object} owner - Component that owns closeMethod / showSurfacePopover.
	 * @param {Element} surface - The popover surface element.
	 * @param {object} [options] - closeMethod, keepOpen, esc, outside, scroll.
	 * @returns {SurfaceController} Existing or new controller.
	 */
	static for(owner, surface, options) {
		let perSurface = byOwner.get(owner);
		if (!perSurface) {
			perSurface = new WeakMap();
			byOwner.set(owner, perSurface);
		}
		let controller = perSurface.get(surface);
		if (!controller) {
			controller = new SurfaceController(owner, {
				...options,
				surface,
			});
			perSurface.set(surface, controller);
		}
		return controller;
	}
	/**
	 * Bind dismiss + show/hide to one surface of `owner`.
	 * @param {object} owner - Component (or test stub) that owns the close handler.
	 * @param {object} [options] - surfaceRef (owner ref name) or surface (Element), keepOpenRef, closeMethod, esc, outside, scroll, scrollFrom, insideMethod.
	 */
	constructor(owner, options = {}) {
		this.owner = owner;
		this.closeMethod = options.closeMethod || 'closeFromSurface';
		this.surfaceRef = options.surfaceRef ?? '';
		this.fixedSurface = options.surface ?? null;
		this.keepOpenRef = options.keepOpenRef ?? this.surfaceRef;
		this.escOpt = options.esc;
		this.openMethod = options.openMethod || 'isOpen';
		this.outsideOpt = options.outside;
		// The owner's method that claims a press outside the owner and the surface as its own, asked with the press's composed path. '' claims none.
		this.insideMethod = options.insideMethod || '';
		this.scroll = options.scroll !== false;
		// The element whose scrollers close the surface (HideOnScroll from), read on each attach. null hears the owner's.
		this.scrollFrom = options.scrollFrom ?? null;
		this.scrollHide = null;
		this.attached = false;
		this.outsideArmed = false;
		this.armTimer = 0;
	}
	static onArmOutside(controller) {
		controller.addOutside();
	}
	surfaceEl() {
		if (this.surfaceRef) {
			return getRef(this.owner, this.surfaceRef) ?? null;
		}
		return this.fixedSurface;
	}
	popoverType() {
		const surface = this.surfaceEl();
		return surface?.getAttribute?.('popover') || '';
	}
	isManual() {
		return this.popoverType() === 'manual';
	}
	wantsEsc() {
		if (isTrue(this.escOpt)) {
			return true;
		}
		if (this.escOpt === false) {
			return false;
		}
		return this.isManual();
	}
	wantsOutside() {
		if (isTrue(this.outsideOpt)) {
			return true;
		}
		if (this.outsideOpt === false) {
			return false;
		}
		return this.isManual();
	}
	show() {
		const surface = this.surfaceEl();
		if (!surface) {
			return;
		}
		showSurfacePopover.call(this.owner, surface);
	}
	hide() {
		const surface = this.surfaceEl();
		if (!surface) {
			return;
		}
		hideSurfacePopover.call(this.owner, surface);
	}
	/**
	 * EventListener interface — outside pointerdown.
	 * @param {Event} domEvent - pointerdown.
	 */
	handleEvent(domEvent) {
		if (domEvent.type === 'pointerdown') {
			this.handleOutside(domEvent);
		}
	}
	handleOutside(domEvent) {
		const path = domEvent.composedPath();
		if (pathContains(path, this.owner)) {
			return;
		}
		const surface = this.surfaceEl();
		if (surface && pathContains(path, surface)) {
			return;
		}
		if (this.ownerClaims(path)) {
			return;
		}
		this.requestClose();
	}
	ownerClaims(path) {
		const claim = this.owner?.[this.insideMethod];
		return isFunction(claim) && claim.call(this.owner, path) === true;
	}
	requestClose() {
		const handler = this.owner?.[this.closeMethod];
		if (isFunction(handler)) {
			handler.call(this.owner);
		}
	}
	attach() {
		if (this.attached) {
			return;
		}
		this.attached = true;
		if (this.scroll) {
			this.scrollHide ??= new HideOnScroll(this.owner, this.closeMethod, {
				keepOpenRef: this.keepOpenRef,
				keepOpen: this.fixedSurface,
			});
			this.scrollHide.from = this.scrollFrom;
			this.scrollHide.attach();
		}
		if (this.wantsEsc()) {
			openLayer(this.owner, {
				close: this.closeMethod,
				isOpen: this.openMethod,
			});
		}
		if (this.wantsOutside()) {
			this.armTimer = globalThis.setTimeout(SurfaceController.onArmOutside, 0, this);
		}
	}
	addOutside() {
		this.armTimer = 0;
		if (!this.attached || this.outsideArmed) {
			return;
		}
		this.outsideArmed = true;
		globalThis.document.addEventListener('pointerdown', this, true);
	}
	detach() {
		if (this.armTimer) {
			globalThis.clearTimeout(this.armTimer);
			this.armTimer = 0;
		}
		if (this.outsideArmed) {
			this.outsideArmed = false;
			globalThis.document.removeEventListener('pointerdown', this, true);
		}
		if (this.wantsEsc()) {
			closeLayer(this.owner);
		}
		this.scrollHide?.detach();
		this.attached = false;
	}
}
