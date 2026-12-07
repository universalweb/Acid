/*
	DESCRIPTION: FocusTrap — Tab/Shift+Tab cycle for hand-rolled overlays.
	Members: ui-drawer; ui-pulldown while open; ui-panel while maximized;
	ui-sidebar on the overlaying path only (a docked rail is page furniture
	and must not trap). ui-modal uses
	native <dialog> and already traps, so it must not consume this.
	Walks slots and nested open shadows — panel-header / close-button live in
	nested shadows, and the body is slotted light DOM, so a querySelectorAll
	on the panel misses both. Moves focus into the root on attach, unless
	focus is already inside it, slotted content included, so a caller that
	opened a surface and focused a field in it keeps that field. Restores
	the previously-focused element on detach. Release cleanly on disconnect.
	A caller that knows better presets the fields before attach: previousFocus
	(the restore target), initialFocus (where focus moves in; the first
	tabbable when unset or removed) and focusOptions (native focus options for
	the move in and the restore; a Tab wrap takes none).
	── USAGE ────────────────────────────────────────────────────────────────────
	  const trap = FocusTrap.attach(panel);
	  trap.detach();          // restore previous focus
	  trap.detach(false);     // stop trapping, keep previous for a later restore
	  const preset = new FocusTrap(surface);
	  preset.initialFocus = cancelButton;
	  preset.focusOptions = FOCUS_IN_PLACE;
	  preset.attach();
	─────────────────────────────────────────────────────────────────────
*/
import { isElement, isFunction } from '../utilities.js';
import { containsDeep } from './flatTree.js';
import { deepestActiveElement, focusIfConnected } from './focus.js';
import { collectFocusables } from './tabbable.js';
function indexOfNode(nodes, target) {
	const nodeCount = nodes.length;
	for (let index = 0; index < nodeCount; index += 1) {
		if (nodes[index] === target) {
			return index;
		}
	}
	return -1;
}
export class FocusTrap {
	constructor(root) {
		this.root = root;
		this.previousFocus = null;
		this.initialFocus = null;
		this.focusOptions = undefined;
		this.attached = false;
		this.addedTabIndex = false;
	}
	static attach(root) {
		const trap = new FocusTrap(root);
		trap.attach();
		return trap;
	}
	static is(value) {
		return value instanceof FocusTrap;
	}
	ensureTabIndex() {
		const root = this.root;
		if (!isElement(root) || root.hasAttribute('tabindex')) {
			return;
		}
		root.setAttribute('tabindex', '-1');
		this.addedTabIndex = true;
	}
	clearAddedTabIndex() {
		if (this.addedTabIndex !== true) {
			return;
		}
		this.root?.removeAttribute('tabindex');
		this.addedTabIndex = false;
	}
	// Focus already inside the root, slotted content included, stays where the caller put it.
	moveFocusIn() {
		const root = this.root;
		if (!isElement(root) || isFunction(root.focus) !== true) {
			return;
		}
		if (containsDeep(root, deepestActiveElement())) {
			return;
		}
		const target = this.initialFocus?.isConnected === true ? this.initialFocus : collectFocusables(root)[0];
		if (isFunction(target?.focus)) {
			target.focus(this.focusOptions);
			return;
		}
		root.focus(this.focusOptions);
	}
	restoreFocus() {
		const previous = this.previousFocus;
		this.previousFocus = null;
		focusIfConnected(previous, this.focusOptions);
	}
	onKeyDown(domEvent) {
		if (domEvent.key !== 'Tab') {
			return;
		}
		const focusables = collectFocusables(this.root);
		const focusableCount = focusables.length;
		if (focusableCount === 0) {
			domEvent.preventDefault();
			if (isFunction(this.root?.focus)) {
				this.root.focus();
			}
			return;
		}
		const active = deepestActiveElement();
		const activeIndex = indexOfNode(focusables, active);
		if (domEvent.shiftKey === true) {
			if (activeIndex <= 0) {
				domEvent.preventDefault();
				focusables[focusableCount - 1].focus();
			}
			return;
		}
		if (activeIndex === -1 || activeIndex === focusableCount - 1) {
			domEvent.preventDefault();
			focusables[0].focus();
		}
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'keydown': {
				this.onKeyDown(domEvent);
				break;
			}
			default: {
				break;
			}
		}
	}
	attach() {
		if (this.attached === true) {
			return;
		}
		const root = this.root;
		if (!isElement(root)) {
			return;
		}
		this.attached = true;
		this.previousFocus ??= deepestActiveElement();
		this.ensureTabIndex();
		root.addEventListener('keydown', this);
		this.moveFocusIn();
	}
	detach(restore = true) {
		if (this.attached === true) {
			this.attached = false;
			this.root?.removeEventListener('keydown', this);
			this.clearAddedTabIndex();
		}
		if (restore === true) {
			this.restoreFocus();
		}
	}
}
