import { isUndefined } from '../types/isUndefined.js';
// ';' '=' and controls would start another cookie attribute.
const unsafeCookieAttribute = /[;=\u0000-\u001F\u007F]/;
function isSafeCookieAttribute(value) {
	return !unsafeCookieAttribute.test(String(value));
}
/**
 * Returns the value of a document cookie by name, or undefined.
 *
 * @function getCookie
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} cookieName - Cookie name.
 * @returns {String|undefined} - Decoded cookie value.
 *
 * @example
 * import { getCookie } from '@universalweb/acid';
 * getCookie('session');
 */
export function getCookie(cookieName) {
	const prefix = `${encodeURIComponent(cookieName)}=`;
	const cookieEntries = document.cookie.split('; ');
	const cookieCount = cookieEntries.length;
	for (let index = 0; index < cookieCount; index++) {
		const cookieEntry = cookieEntries[index];
		if (cookieEntry.startsWith(prefix)) {
			return decodeURIComponent(cookieEntry.slice(prefix.length));
		}
	}
}
/**
 * Sets a document cookie. Defaults to path '/'. The name and value are URI-encoded.
 * A path, domain, or sameSite containing ';', '=', or a control character is refused and nothing is written.
 *
 * @function setCookie
 * @category browser
 * @type {Function}
 * @param {String} cookieName - Cookie name. URI-encoded before it is written.
 * @param {String} cookieValue - Cookie value. URI-encoded before it is written.
 * @param {Object} [options] - Cookie attributes.
 * @param {Number} [options.maxAge] - Max-age in seconds.
 * @param {Date} [options.expires] - Expiry date.
 * @param {String} [options.path='/'] - Cookie path.
 * @param {String} [options.domain] - Cookie domain.
 * @param {String} [options.sameSite] - SameSite policy.
 * @param {Boolean} [options.secure] - Secure flag.
 * @returns {undefined}
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from '@universalweb/acid';
 * const { setCookie } = await import(pathToFileURL(path.resolve('source/browser/cookie.js')).href);
 * globalThis.document = { cookie: '' };
 * setCookie('na;me', 'va;lue', { maxAge: 3600, sameSite: 'Lax', secure: true });
 * const written = globalThis.document.cookie;
 * delete globalThis.document;
 * assert(written, 'na%3Bme=va%3Blue; Max-Age=3600; Path=/; SameSite=Lax; Secure');
 *
 * @example
 * import path from 'node:path';
 * import { pathToFileURL } from 'node:url';
 * import { assert } from '@universalweb/acid';
 * const { setCookie } = await import(pathToFileURL(path.resolve('source/browser/cookie.js')).href);
 * globalThis.document = { cookie: '' };
 * setCookie('lang', 'en', { path: '/; Domain=evil.com' });
 * setCookie('lang', 'en', { domain: 'evil.com; Secure' });
 * setCookie('lang', 'en', { sameSite: 'Lax=1' });
 * setCookie('lang', 'en', { path: '/ok\nDomain=evil.com' });
 * setCookie('lang', 'en', { maxAge: '1; Domain=evil.com' });
 * const written = globalThis.document.cookie;
 * delete globalThis.document;
 * assert(written, '');
 */
export function setCookie(cookieName, cookieValue, options = {}) {
	const {
		maxAge,
		expires,
		path = '/',
		domain,
		sameSite,
		secure,
	} = options;
	if (!isSafeCookieAttribute(path)) {
		return;
	}
	if (domain && !isSafeCookieAttribute(domain)) {
		return;
	}
	if (sameSite && !isSafeCookieAttribute(sameSite)) {
		return;
	}
	let expiresText;
	if (expires) {
		expiresText = expires.toUTCString();
		if (!isSafeCookieAttribute(expiresText)) {
			return;
		}
	}
	if (!isUndefined(maxAge) && !isSafeCookieAttribute(maxAge)) {
		return;
	}
	let cookieString = `${encodeURIComponent(cookieName)}=${encodeURIComponent(cookieValue)}`;
	if (!isUndefined(maxAge)) {
		cookieString += `; Max-Age=${maxAge}`;
	}
	if (expiresText) {
		cookieString += `; Expires=${expiresText}`;
	}
	if (path) {
		cookieString += `; Path=${path}`;
	}
	if (domain) {
		cookieString += `; Domain=${domain}`;
	}
	if (sameSite) {
		cookieString += `; SameSite=${sameSite}`;
	}
	if (secure) {
		cookieString += '; Secure';
	}
	document.cookie = cookieString;
}
/**
 * Deletes a cookie by setting its expiry in the past.
 *
 * @function removeCookie
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} cookieName - Cookie name.
 * @param {Object} [options] - Path/domain must match the original cookie to delete it.
 * @returns {undefined}
 *
 * @example
 * import { removeCookie } from '@universalweb/acid';
 * removeCookie('session');
 */
export function removeCookie(cookieName, options = {}) {
	setCookie(cookieName, '', {
		...options,
		maxAge: 0,
	});
}
