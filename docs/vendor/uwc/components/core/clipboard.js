/**
 * `this.copyText(text): Promise<boolean>` — mixed onto WebComponent.prototype
 * via base.js. Writes a string to the clipboard, resolves to `true` on success
 * and `false` on failure (permission denial, write rejection, missing API).
 * `this.copyTextAndToast(text, { toast, message })` is the same write plus an
 * opt-in `toast:notify { message, itemType:'success' }` (detail-list / board).
 * No `try/catch` at the call site needed — branch on the boolean instead.
 * Handlers run the write directly.
 * Module-internal name `writeTextToClipboard` avoids any read at the call
 * site that resembles the global `copy` event name; the prototype method is
 * exposed as `this.copyText(text)` via PROTO_METHODS.
 * @param {string} text - The string to write. Null, undefined, and '' resolve false.
 * @returns {Promise<boolean>} True when the write landed. False when the value is blank, the API is missing, or the write is refused.
 * @example
 * async handleCopy() {
 *     const accepted = await this.copyText(this.addressText());
 *     if (accepted) {
 *         this.handleCopyDone();
 *         return;
 *     }
 *     this.handleCopyError();
 * }
 */
export function writeTextToClipboard(text) {
	if (text === null || text === undefined || text === '') {
		return Promise.resolve(false);
	}
	const clipboard = globalThis.navigator?.clipboard;
	if (!clipboard?.writeText) {
		return Promise.resolve(false);
	}
	return clipboard.writeText(String(text)).then(writeLanded, writeRefused);
}
// The image type every clipboard takes.
const CLIPBOARD_IMAGE_TYPE = 'image/png';
// A clipboard write that landed, and one that was refused.
function writeLanded() {
	return true;
}
function writeRefused() {
	return false;
}
/**
 * Write a PNG to the clipboard. The ClipboardItem is made at once, in the
 * press that asks, around the image or a promise of it: a browser that takes
 * a write only inside a user gesture (Safari) takes it while the image is
 * still being drawn. A call with no press behind it is refused by the browser.
 * @param {Blob|Promise<Blob>} image - The PNG, or a promise of it. A rejected promise fails the write.
 * @returns {Promise<boolean>} Whether the write landed.
 */
export function writeImageToClipboard(image) {
	const clipboard = globalThis.navigator?.clipboard;
	const ItemClass = globalThis.ClipboardItem;
	if (!clipboard?.write || !ItemClass) {
		return Promise.resolve(false);
	}
	return clipboard.write([
		new ItemClass({
			[CLIPBOARD_IMAGE_TYPE]: image,
		}),
	]).then(writeLanded, writeRefused);
}
/**
 * Copy `text`, then optionally publish the house `toast:notify` success
 * notice. Callers keep their own flash / domain event. Resolves `true`
 * only when the clipboard write landed.
 * @param {string} text - Clipboard payload.
 * @param {{ toast?: boolean, message?: string }} [options] - Toast gate.
 * @returns {Promise<boolean>} Whether the write succeeded.
 */
export async function copyTextAndToast(text, options) {
	const accepted = await writeTextToClipboard(text);
	if (accepted !== true) {
		return false;
	}
	if (options?.toast === true) {
		this.emit('toast:notify', {
			message: options.message || 'Copied',
			itemType: 'success',
		});
	}
	return true;
}
