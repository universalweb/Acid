const rawURLDecodeRegex = /%(?![\da-f]{2})/gi;
const andRegex = /&/g;
const lessThanRegex = /</g;
const moreThanRegex = />/g;
const doubleQuoteRegex = /"/g;
const singleQuoteRegex = /'/g;
/**
 * Raw URL decoder.
 *
 * @function rawURLDecode
 * @category string
 * @type {Function}
 * @param {String} string - String to be replaced.
 * @returns {String} - The decoded string, or the input unchanged when it holds a malformed UTF-8 sequence.
 *
 * @example
 * import { rawURLDecode, assert } from 'Acid';
 * assert(rawURLDecode('Lucy%20saw%20diamonds%20in%20the%20sky.'), 'Lucy saw diamonds in the sky.');
 *
 * @example
 * import { rawURLDecode, sanitize, assert } from 'Acid';
 * assert(rawURLDecode('%E0%A4%A'), '%E0%A4%A');
 * assert(sanitize('%E0%A4%A<'), '%E0%A4%A&lt;');
 */
export function rawURLDecode(string) {
	const escaped = string.replaceAll(rawURLDecodeRegex, '%25');
	try {
		return decodeURIComponent(escaped);
	} catch {
		// Best-effort boundary: a malformed UTF-8 sequence (URIError) cannot be detected before decoding, so the input is returned undecoded.
		return string;
	}
}
/**
 * Replaced sensitive characters with their matching html entity.
 *
 * @function htmlEntities
 * @category string
 * @type {Function}
 * @param {String} string - String to be replaced.
 * @returns {String} - Replaced string.
 *
 * @example
 * import { htmlEntities, assert } from 'Acid';
 * assert(htmlEntities(`<script>console.log('Lucy & diamonds.')</script>`), `&lt;script&gt;console.log(&#39;Lucy &amp; diamonds.&#39;)&lt;/script&gt;`);
 *
 * @example
 * import { htmlEntities, assert } from 'Acid';
 * assert(htmlEntities("' onmouseover='x"), '&#39; onmouseover=&#39;x');
 */
export function htmlEntities(string) {
	return string.replaceAll(andRegex, '&amp;')
		.replaceAll(lessThanRegex, '&lt;')
		.replaceAll(moreThanRegex, '&gt;')
		.replaceAll(doubleQuoteRegex, '&quot;')
		.replaceAll(singleQuoteRegex, '&#39;');
}
/**
 * Executes rawURLDecode followd by htmlEntities methods on a string.
 *
 * @function sanitize
 * @category string
 * @type {Function}
 * @param {String} string - String to be replaced.
 * @returns {String} - Replaced string.
 *
 * @example
 * import { sanitize, assert } from 'Acid';
 * assert(sanitize(`<script>console.log('Lucy%20&%20diamonds.')</script>`),`&lt;script&gt;console.log(&#39;Lucy &amp; diamonds.&#39;)&lt;/script&gt;`);
 */
export function sanitize(string) {
	return htmlEntities(rawURLDecode(string));
}

