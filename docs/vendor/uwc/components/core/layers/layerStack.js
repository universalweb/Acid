/*
 * Layer stack — one registry owns overlay order and Escape.
 *
 * openLayer pushes the newest layer. A layer that is already open stays
 * where it is; closing it and opening it again puts it on top. close and
 * isOpen are method names on the owner. The stack calls close with the
 * reason 'escape'. A close that leaves the layer up still spends the key.
 *
 * The listener sits on the document in the bubble phase, and only while a
 * layer is open. Element handlers and the document capture listeners
 * (hotkeys, the lightbox) claim a key first. A host that cancels Escape on
 * window, as the VS Code integrated browser does, comes after the stack, so
 * it cannot take the key from it. A key that is already prevented,
 * composing, repeating, or aimed at an open native picker is left alone.
 *
 * A foreign surface on the key's composed path keeps the key for the
 * platform. That is an open modal dialog, or an open popover="auto" or
 * "hint", whose shadow host is not a registered layer. A layer's own
 * dialog and popovers live in its shadow root, so they are not foreign.
 * When the top layer sits inside the foreign surface, the top layer is
 * newer and closes. A foreign surface that is not on the path does not
 * keep the key: the stack closes first, and the platform closes that
 * surface once the listener is gone.
 *
 * closeLayersWithin closes every layer whose owner sits inside a box,
 * newest first, with a reason: a region the reader leaves takes the
 * overlays it opened with it. An owner that is not a node, such as a grab
 * or a drag, sits in no box.
 *
 * A layer opened with modal: true is a native modal dialog (showModal).
 * While one is open, every node outside that dialog's flat tree is inert,
 * a popover shown later included. modalLayers lists them, so a page-wide
 * surface on document.body can tell it would open where nothing answers.
 * modalLayerOf names the one that holds an element, so a page-wide service
 * can open in that dialog's own outlet (core/partials/layerOutlet.js).
 * watchModalLayers calls a function after a modal layer opens, closes, or
 * leaves the stack, once per microtask however many changed, so a page-wide
 * surface follows the newest modal dialog: ui-toast lends its toasts to
 * that dialog's outlet.
 */
import { containsDeep } from '../dom/flatTree.js';
import { isNode } from '../utilities.js';
const stack = [];
const names = new WeakMap();
let listening = false;
const modalWatchers = new Set();
let modalChangeQueued = false;
/**
 * Call every modal watcher once for the changes queued so far.
 * @returns {void}
 */
function announceModalLayers() {
	modalChangeQueued = false;
	for (const watcher of modalWatchers) {
		watcher();
	}
}
/**
 * Queue one announcement: a modal layer opened, closed, or left the stack.
 * @returns {void}
 */
function noteModalChange() {
	if (modalChangeQueued === true || modalWatchers.size === 0) {
		return;
	}
	modalChangeQueued = true;
	queueMicrotask(announceModalLayers);
}
/**
 * Drop disconnected owners and owners whose isOpen method answers false.
 * A modal layer that leaves here is a modal change: its owner may have
 * closed without calling closeLayer.
 * @returns {void}
 */
function prune() {
	for (let index = stack.length - 1; index >= 0; index -= 1) {
		const entry = stack[index];
		if (entry.owner?.isConnected === false || answersClosed(entry)) {
			stack.splice(index, 1);
			if (entry.modal === true) {
				noteModalChange();
			}
		}
	}
	syncListener();
}
/**
 * Whether the owner's isOpen method says the layer is down.
 * A missing method does not answer false.
 * @param {{ owner: object, openName: string }} entry - Stack entry.
 * @returns {boolean} Whether the entry is stale.
 */
function answersClosed(entry) {
	const method = entry.owner?.[entry.openName];
	if (typeof method !== 'function') {
		return false;
	}
	return method.call(entry.owner) === false;
}
/**
 * Attach the one Escape listener while a layer is open, and drop it at zero.
 * @returns {void}
 */
function syncListener() {
	const live = stack.length > 0;
	const root = globalThis.document;
	if (live === true && listening === false && typeof root?.addEventListener === 'function') {
		root.addEventListener('keydown', onLayerKey);
		listening = true;
		return;
	}
	if (live === false && listening === true) {
		root?.removeEventListener('keydown', onLayerKey);
		listening = false;
	}
}
/**
 * Index of an owner, or -1.
 * @param {object} owner - Layer owner.
 * @returns {number} Index from the bottom.
 */
function indexOfOwner(owner) {
	const count = stack.length;
	for (let index = count - 1; index >= 0; index -= 1) {
		if (stack[index].owner === owner) {
			return index;
		}
	}
	return -1;
}
/**
 * Whether the composed path holds an open native picker.
 * A cancelled Escape keeps that picker open, so the browser must get the key.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {boolean} Whether a select or input picker is open on the path.
 */
function pathHoldsNativePicker(domEvent) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const node = path[index];
		if (typeof node.matches !== 'function') {
			continue;
		}
		if (node.matches('select:open, input:open') === true) {
			return true;
		}
	}
	return false;
}
/**
 * Whether an auto or hint popover is showing.
 * @param {Element} element - A popover element.
 * @returns {boolean} Whether it is open.
 */
function isPopoverOpen(element) {
	return element.matches(':popover-open');
}
/**
 * Whether an open dialog was shown with showModal.
 * @param {HTMLDialogElement} dialog - An open dialog.
 * @returns {boolean} Whether it consumes Escape itself.
 */
function isModalDialog(dialog) {
	return dialog.matches(':modal');
}
/**
 * Whether the UA dismisses this surface on Escape.
 * Manual popovers register here. They are not UA-owned.
 * @param {Element} surface - A dialog or popover.
 * @returns {boolean} Whether the UA owns its Escape.
 */
function isUaDismissed(surface) {
	if (surface.tagName === 'DIALOG') {
		return surface.open === true && isModalDialog(surface);
	}
	if (surface.popover !== 'auto' && surface.popover !== 'hint') {
		return false;
	}
	return isPopoverOpen(surface);
}
/**
 * Whether the surface lives in a registered layer's shadow root.
 * The prune has already dropped closed and disconnected owners.
 * @param {Element} surface - A dialog or popover on the key path.
 * @returns {boolean} Whether the shadow host is a live layer.
 */
function surfaceIsOwned(surface) {
	const host = surface.getRootNode()?.host ?? null;
	if (!host) {
		return false;
	}
	return indexOfOwner(host) !== -1;
}
/**
 * Whether a foreign platform surface on the key path must keep the key.
 * A surface off the path is invisible here.
 * @param {KeyboardEvent} domEvent - keydown.
 * @param {object} topOwner - The newest live layer.
 * @returns {boolean} Whether the platform should receive the key.
 */
function foreignSurfaceOnPath(domEvent, topOwner) {
	const path = domEvent.composedPath();
	const count = path.length;
	for (let index = 0; index < count; index += 1) {
		const surface = path[index];
		if (typeof surface.matches !== 'function' || isUaDismissed(surface) !== true) {
			continue;
		}
		if (surfaceIsOwned(surface) === true) {
			continue;
		}
		if (containsDeep(surface, topOwner) === true) {
			continue;
		}
		return true;
	}
	return false;
}
/**
 * Escape for the top layer. One press, no fall-through.
 * @param {KeyboardEvent} domEvent - keydown.
 * @returns {void}
 */
function onLayerKey(domEvent) {
	if (domEvent.key !== 'Escape') {
		return;
	}
	if (domEvent.defaultPrevented === true || domEvent.isComposing === true || domEvent.repeat === true) {
		return;
	}
	if (pathHoldsNativePicker(domEvent)) {
		return;
	}
	prune();
	const entry = stack.at(-1);
	if (!entry) {
		return;
	}
	if (foreignSurfaceOnPath(domEvent, entry.owner) === true) {
		return;
	}
	const method = entry.owner?.[entry.closeName];
	if (typeof method === 'function') {
		method.call(entry.owner, 'escape');
	}
	domEvent.preventDefault();
}
/**
 * Mark owner as the newest open layer.
 * Re-registering a layer that is already open keeps its position.
 * @param {object} owner - The component or controller becoming a layer.
 * @param {{ close: string, isOpen: string, modal?: boolean }} options - Method names on owner; modal is true when its surface is a native modal dialog.
 * @returns {void}
 */
export function openLayer(owner, options = {}) {
	const closeName = options.close;
	const openName = options.isOpen;
	const modal = options.modal === true;
	names.set(owner, {
		close: closeName,
		isOpen: openName,
		modal,
	});
	const index = indexOfOwner(owner);
	if (index !== -1) {
		if (stack[index].modal !== modal) {
			noteModalChange();
		}
		stack[index].closeName = closeName;
		stack[index].openName = openName;
		stack[index].modal = modal;
		prune();
		return;
	}
	stack.push({
		owner,
		closeName,
		openName,
		modal,
	});
	if (modal === true) {
		noteModalChange();
	}
	prune();
}
/**
 * Remove owner. A later openLayer puts it on top.
 * @param {object} owner - The layer that closed or disconnected.
 * @returns {void}
 */
export function closeLayer(owner) {
	const index = indexOfOwner(owner);
	if (index !== -1) {
		if (stack[index].modal === true) {
			noteModalChange();
		}
		stack.splice(index, 1);
	}
	prune();
}
/**
 * Idempotent bookkeeping for an open flag.
 * The first true call uses close and isOpen unless openLayer stored other names.
 * @param {object} owner - The layer owner.
 * @param {boolean} isOpen - Whether the layer is now open.
 * @returns {void}
 */
export function syncLayer(owner, isOpen) {
	if (isOpen) {
		const known = names.get(owner) ?? {
			close: 'close',
			isOpen: 'isOpen',
		};
		openLayer(owner, known);
		return;
	}
	closeLayer(owner);
}
/**
 * The newest live layer, or null.
 * @returns {object|null} Top owner.
 */
export function topLayer() {
	prune();
	const entry = stack.at(-1);
	if (!entry) {
		return null;
	}
	return entry.owner;
}
/**
 * Whether owner is the newest live layer.
 * @param {object} owner - The layer asking.
 * @returns {boolean} Whether it is top.
 */
export function isTopLayer(owner) {
	return topLayer() === owner;
}
/**
 * Live owners from bottom to top.
 * @returns {object[]} Snapshot.
 */
export function layers() {
	prune();
	const owners = [];
	const count = stack.length;
	for (let index = 0; index < count; index += 1) {
		owners.push(stack[index].owner);
	}
	return owners;
}
/**
 * Live owners whose surface is a native modal dialog, from bottom to top.
 * @returns {object[]} Snapshot.
 */
export function modalLayers() {
	prune();
	const owners = [];
	const count = stack.length;
	for (let index = 0; index < count; index += 1) {
		if (stack[index].modal === true) {
			owners.push(stack[index].owner);
		}
	}
	return owners;
}
/**
 * The newest live modal layer whose flat tree holds an element.
 * @param {Node} element - An element on the page.
 * @returns {object|null} That layer's owner, or null when no open modal dialog holds it.
 */
export function modalLayerOf(element) {
	prune();
	for (let index = stack.length - 1; index >= 0; index -= 1) {
		const entry = stack[index];
		if (entry.modal === true && isNode(entry.owner) && containsDeep(entry.owner, element)) {
			return entry.owner;
		}
	}
	return null;
}
/**
 * Call fn after the open modal layers change: one opens, one closes, or one
 * leaves the stack. Changes in one task coalesce into one call, a microtask
 * later, so fn reads the settled stack.
 * @param {Function} fn - Called with no arguments.
 * @returns {void}
 */
export function watchModalLayers(fn) {
	modalWatchers.add(fn);
}
/**
 * Stop calling fn on modal changes.
 * @param {Function} fn - A function watchModalLayers took.
 * @returns {void}
 */
export function unwatchModalLayers(fn) {
	modalWatchers.delete(fn);
}
/**
 * How many live layers are open.
 * @returns {number} Depth.
 */
export function layerDepth() {
	prune();
	return stack.length;
}
/**
 * The live layers whose owners sit inside a box, across shadow roots and
 * slots, newest first. The box itself counts when it is a layer.
 * @param {Node} root - The box.
 * @returns {object[]} The owners, newest first.
 */
export function layersWithin(root) {
	prune();
	const owners = [];
	for (let index = stack.length - 1; index >= 0; index -= 1) {
		const owner = stack[index].owner;
		if (isNode(owner) && containsDeep(root, owner)) {
			owners.push(owner);
		}
	}
	return owners;
}
/**
 * Close every live layer inside a box, newest first. Each owner's close
 * method hears the reason, as the one Escape closes hears 'escape'. A layer
 * that an earlier close took down with it is passed over.
 * @param {Node} root - The box.
 * @param {string} [reason] - Passed to each close method.
 * @returns {number} How many layers were asked to close.
 */
export function closeLayersWithin(root, reason = 'leave') {
	const owners = layersWithin(root);
	const count = owners.length;
	let asked = 0;
	for (let index = 0; index < count; index += 1) {
		const at = indexOfOwner(owners[index]);
		if (at === -1 || answersClosed(stack[at])) {
			continue;
		}
		const entry = stack[at];
		const method = entry.owner[entry.closeName];
		if (typeof method === 'function') {
			method.call(entry.owner, reason);
			asked += 1;
		}
	}
	prune();
	return asked;
}
