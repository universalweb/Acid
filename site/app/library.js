/*
	library.js
	Author: Thomas Marchi
	Date: 2026-12-09
	Puts the page's Acid module on globalThis. These names are the import
	map keys, so a console binding and import('Acid') are one instance of
	docs/browser.es.js.
*/
import * as library from 'Acid';
const GLOBAL_NAMES = Object.freeze([
	'$',
	'acid',
	'Acid',
	'@universalweb/acid',
]);
/**
 * Assigns one module namespace to every console name.
 * @param {object} namespace - The Acid module namespace.
 */
function exposeLibrary(namespace) {
	const nameCount = GLOBAL_NAMES.length;
	for (let index = 0; index < nameCount; index += 1) {
		const globalName = GLOBAL_NAMES[index];
		globalThis[globalName] = namespace;
	}
}
exposeLibrary(library);
