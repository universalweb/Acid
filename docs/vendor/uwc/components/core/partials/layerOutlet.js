/*
	DESCRIPTION: The page-wide surfaces a native modal dialog holds for what
	sits inside it while it is open. Everything outside an open modal dialog's
	flat tree is inert, a popover shown later included, so a surface under
	<body> paints over the dialog and takes no press. A host whose layer is a
	modal dialog (openLayer with modal: true) draws the outlet as a direct
	child of its <dialog>, and a page-wide service reads its part through
	outletOf: the tooltip service shows the tooltip of an element inside the
	dialog in the outlet's <ui-tooltip>, so a rich card there can be pressed,
	and while the dialog is the newest modal layer every ui-toast and
	ui-notification outside it lends the outlet's <ui-toast> and
	<ui-notification> its cards (core/layers/outletLending.js), so their close
	and actions take presses. The parts open in the top layer. The outlet itself is a box out of the
	dialog's flow, so a part that is not defined yet takes no room in the
	dialog's grid or flex. The look is the opt-in sheet beside this file,
	layer-outlet.css.
	── USAGE ────────────────────────────────────────────────────────────
	  static styles = { layerOutlet: '../../core/partials/layer-outlet.css', own: './index.css' };
	  dialogOutlet() { return layerOutlet(this); }
	  <dialog #dialog>…${this.dialogOutlet}</dialog>
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-11-17
*/
/**
 * The outlet as one element, built for the host and kept with it
 * (htmlElement), so each host has its own.
 * @param {object} host - The component whose modal dialog holds it.
 * @returns {HTMLElement} The outlet.
 */
export function layerOutlet(host) {
	return host.htmlElement`<div class="layer-outlet"><ui-tooltip #layer_tooltip></ui-tooltip><ui-toast #layer_toast></ui-toast><ui-notification #layer_notification></ui-notification></div>`;
}
/**
 * The part of one kind a layer's outlet holds, while it is on the page.
 * @param {object|null} owner - A layer owner, or null.
 * @param {string} kind - The part: tooltip, toast or notification.
 * @returns {HTMLElement|null} The part, or null when the owner draws none.
 */
export function outletOf(owner, kind) {
	const part = owner?.refs?.[`layer_${kind}`];
	return part?.isConnected === true ? part : null;
}
