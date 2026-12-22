const rawURLDecodeRegex = /%(?![\da-f]{2})/gi;
const andRegex = /&/g;
const lessThanRegex = /</g;
const moreThanRegex = />/g;
const doubleQuoteRegex = /"/g;
const singleQuoteRegex = /'/g;
const htmlEntityRegex = /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi;
const namedHtmlEntities = new Map([
	['amp', '&'],
	['lt', '<'],
	['gt', '>'],
	['quot', '"'],
]);
const MAX_CODE_POINT = 0x10FFFF;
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
function decodeCodePoint(entity, codePoint) {
	if (codePoint <= MAX_CODE_POINT) {
		return String.fromCodePoint(codePoint);
	}
	return entity;
}
function decodeHtmlEntity(entity, decimal, hex, entityName) {
	if (decimal) {
		return decodeCodePoint(entity, Number.parseInt(decimal, 10));
	}
	if (hex) {
		return decodeCodePoint(entity, Number.parseInt(hex, 16));
	}
	return namedHtmlEntities.get(entityName) ?? entity;
}
/**
 * Decodes the entities htmlEntities writes (`&amp;` `&lt;` `&gt;` `&quot;` `&#39;`) plus any decimal or hex numeric reference. One left-to-right pass never re-reads its own output, so `&amp;` is effectively decoded last: `&amp;lt;` becomes `&lt;`, not `<`. Unknown names and code points past U+10FFFF stay as written.
 *
 * @function decodeHtmlEntities
 * @category string
 * @type {Function}
 * @param {String} string - String to be decoded.
 * @returns {String} - Decoded string.
 *
 * @example
 * import { decodeHtmlEntities, htmlEntities, assert } from 'Acid';
 * assert(decodeHtmlEntities('&lt;b&gt; &quot;hi&quot; &#39;x&#x27; &#65;&#x42;'), `<b> "hi" 'x' AB`);
 * assert(decodeHtmlEntities('&amp;lt;'), '&lt;');
 * assert(decodeHtmlEntities('&nope; &#x110000; & alone'), '&nope; &#x110000; & alone');
 * const source = `<a href="x">Tom & 'Jerry'</a>`;
 * assert(decodeHtmlEntities(htmlEntities(source)), source);
 */
export function decodeHtmlEntities(string) {
	return string.replaceAll(htmlEntityRegex, decodeHtmlEntity);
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

