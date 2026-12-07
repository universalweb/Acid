/*
	load.js — a same-origin fetch that fails as null.
	A picture and a font walk both read urls the page may not be allowed
	to read. A network failure, a refused cross-origin response or an error
	status is null, and the caller leaves that source out.
	Author: Thomas Marchi
	Date: 2026-11-29
*/
/**
 * The response a url gives, or null when it does not load.
 * @param {string} url - An absolute url.
 * @returns {Promise<Response|null>} The response.
 */
export async function loadResponse(url) {
	let response = null;
	try {
		response = await globalThis.fetch(url, {
			credentials: 'same-origin',
		});
	} catch {
		// Best effort: a url the page may not read is left out, never raised.
		return null;
	}
	if (!response.ok) {
		return null;
	}
	return response;
}
