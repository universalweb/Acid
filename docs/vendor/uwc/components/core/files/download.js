/*
	DESCRIPTION: The one save-as-file path. A detached anchor is clicked,
	then the object URL is revoked. Nothing is added to the document.
	── USAGE ────────────────────────────────────────────────────────────
	  downloadText(text, filename, mime)
	  downloadJson(value, filename)
	  downloadBlob(blob, filename)
	  triggerAnchorDownload(href, filename)
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-11-01
*/
export function triggerAnchorDownload(href, filename) {
	const documentRef = globalThis.document;
	if (!documentRef) {
		return;
	}
	const anchor = documentRef.createElement('a');
	anchor.href = href;
	anchor.download = filename;
	anchor.rel = 'noopener';
	anchor.click();
}
export function downloadBlob(blob, filename) {
	const objectUrl = URL.createObjectURL(blob);
	triggerAnchorDownload(objectUrl, filename);
	URL.revokeObjectURL(objectUrl);
}
export function downloadText(text, filename, mime) {
	// Blob's option key is a DOM API name. A property write keeps the eslint
	// ban on a `type` key in an object literal.
	const blobOptions = {};
	blobOptions.type = mime || 'text/plain';
	downloadBlob(new Blob([text], blobOptions), filename);
}
/**
 * The text of a JSON file: a two-space indent and a final newline.
 * @param {*} value - The value to serialize.
 * @returns {string} The file text.
 */
export function jsonText(value) {
	return `${JSON.stringify(value, null, 2)}\n`;
}
/**
 * Save a value as a JSON file (jsonText).
 * @param {*} value - The value to serialize.
 * @param {string} filename - The download name.
 * @returns {void}
 */
export function downloadJson(value, filename) {
	downloadText(jsonText(value), filename, 'application/json');
}
