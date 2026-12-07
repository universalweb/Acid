/*
 * Single robust stylesheet-fetch cache. Keyed by resolved URL; the value is the
 * IN-FLIGHT promise (set before the await), so N components of the same class
 * booting concurrently share ONE fetch instead of racing N. A load NEVER
 * rejects — a fetch throw or a non-ok response degrades to an empty sheet
 * (styling absent, not broken) AND evicts the key, so the failure is transient:
 * the next boot re-fetches instead of being permanently poisoned by a cached
 * rejection. Only a successful load stays cached. styleApi.js delegates its
 * metaUrl path straight here (no second cache layer) precisely because this one
 * is both in-flight-dedup'd and retry-safe.
 *
 * A compiled bundle carries every sheet's text and registers it here, keyed by
 * the same absolute URL a component's `static styles` path resolves to. A URL
 * with registered text is parsed from that text on first use and never
 * fetched; parsing stays lazy, so a sheet nobody adopts costs nothing.
 */
import { sheetFromText } from './sheetText.js';
const cache = new Map();
const registeredText = new Map();
function onFetchError() {
	/*
	 * fetch() itself threw (offline / DNS / abort) — not a bad HTTP status. The
	 * never-reject boundary: convert to null so fetchSheet degrades gracefully
	 * and the caller (a component's style pipeline) stays up.
	 */
	return null;
}
async function fetchSheet(key) {
	const response = await globalThis.fetch(key).then(undefined, onFetchError);
	if (response && response.ok) {
		return sheetFromText(await response.text());
	}
	const sheet = new CSSStyleSheet();
	/*
	 * Missing/failed: evict this in-flight entry so a later boot retries rather
	 * than inheriting a cached empty/poisoned result. Concurrent awaiters still
	 * get this empty sheet (graceful) — only the NEXT call re-fetches.
	 */
	if (response) {
		console.warn(`Failed to load stylesheet: ${key} (status: ${response.status})`);
	}
	cache.delete(key);
	return sheet;
}
/**
 * Register stylesheet text by absolute URL. A later `loadSheet` for that URL
 * builds the sheet from the text and does not fetch. A URL that already holds
 * a cached sheet keeps it.
 * @param {Array<[string, string]>} entries - `[absoluteUrl, cssText]` pairs.
 */
export function registerSheetTexts(entries) {
	const entryCount = entries.length;
	for (let index = 0; index < entryCount; index += 1) {
		registeredText.set(entries[index][0], entries[index][1]);
	}
}
export function loadSheet(url) {
	const key = String(url);
	const cached = cache.get(key);
	if (cached) {
		return cached;
	}
	const request = registeredText.has(key) ? Promise.resolve(sheetFromText(registeredText.get(key))) : fetchSheet(key);
	cache.set(key, request);
	return request;
}
