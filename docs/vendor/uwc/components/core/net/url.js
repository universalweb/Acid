/*
	DESCRIPTION: URL helpers. appendQueryParam serves the network clients
	(UniversalWebSocket and the AI transports). safeHref guards a link a
	component renders from content. linkHref is the same guard for a link
	that is optional. urlHost names the site a link goes to.
*/
const SAFE_SCHEMES = [
	'http://',
	'https://',
	'mailto:',
];
/**
 * A link href that cannot run script: http, https or mailto, or a path or
 * fragment in the same site. Anything else (javascript:, data:, a bare
 * word) is the inert '#'. Escaping the attribute stays the template's job.
 * @param {*} url - The href from content.
 * @returns {string} The trimmed href, or '#'.
 */
export function safeHref(url) {
	const value = String(url ?? '').trim();
	const lower = value.toLowerCase();
	const count = SAFE_SCHEMES.length;
	for (let index = 0; index < count; index += 1) {
		if (lower.startsWith(SAFE_SCHEMES[index])) {
			return value;
		}
	}
	if (value.startsWith('/') || value.startsWith('#')) {
		return value;
	}
	return '#';
}
/**
 * The href of an optional link. A component that is an anchor only when it
 * has somewhere to go reads this: '' means render the plain element.
 * @param {*} url - The href from content.
 * @returns {string} The safe href, or '' when it is blank or not a safe link.
 */
export function linkHref(url) {
	const value = String(url ?? '').trim();
	if (value === '') {
		return '';
	}
	const href = safeHref(value);
	if (href === '#' && value !== '#') {
		return '';
	}
	return href;
}
/**
 * The host of an http or https URL, its port included. A pattern reads it, so
 * a relative or malformed URL gives '' and nothing throws.
 * @param {*} url - The URL from content.
 * @returns {string} The host, or ''.
 */
export function urlHost(url) {
	const match = (/^https?:\/\/([^/?#]+)/i).exec(String(url ?? ''));
	return match ? match[1] : '';
}
/**
 * Append one query parameter to a URL that may already carry a query.
 * @param {string} url - Base URL.
 * @param {string} paramName - Parameter name.
 * @param {string|null|undefined} value - Parameter value; an empty value leaves the URL unchanged.
 * @returns {string} The URL with `paramName=value` appended.
 */
export function appendQueryParam(url, paramName, value) {
	if (!value) {
		return url;
	}
	const separator = url.includes('?') ? '&' : '?';
	return `${url}${separator}${paramName}=${encodeURIComponent(value)}`;
}
