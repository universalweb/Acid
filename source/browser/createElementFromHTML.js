/**
 * The first element of an HTML string, parsed through a template.
 * Requires `document`. Where the DOM is absent, calling it throws.
 *
 * @function createElementFromHTML
 * @category browser
 * @param {String} htmlString - HTML markup.
 * @returns {Element|null} - The first element child, or null when the markup has none.
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from 'Acid';
 * const { createElementFromHTML } = await import(pathToFileURL(path.resolve('source/browser/createElementFromHTML.js')).href);
 * let failed = false;
 * try {
 * 	createElementFromHTML('<p>a</p>');
 * } catch (error) {
 * 	failed = error.name === 'ReferenceError';
 * }
 * assert(failed, true);
 */
export function createElementFromHTML(htmlString) {
	const template = document.createElement('template');
	template.innerHTML = htmlString.trim();
	return template.content.firstElementChild;
}
