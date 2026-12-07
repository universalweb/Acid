/*
	Currency glyphs for ui-icon. `currency-<code>` resolves to that code's
	symbol, painted as a TEXT glyph, so every slot that already takes an icon
	name (menu rows, list items, buttons, input leads) shows a currency with no
	new field. ISO 4217 codes read their narrow symbol from Intl, so there is
	no table to go stale ($, €, £, ¥, ₹, ₩ …); a code Intl has no sign for
	comes back as the code itself (CHF). Crypto codes are not ISO, so a short
	table carries their conventional signs.
	REJECTED: mixing Lucide stroke glyphs (euro, dollar-sign) into the family.
	A currency list would set a stroke € beside a text ₩. Those names still
	resolve as ordinary sprite icons.
*/
import { isString } from 'uwc/core/utilities.js';
export const CURRENCY_PREFIX = 'currency-';
const ISO_CODE = /^[a-z]{3}$/;
const CRYPTO_SYMBOLS = new Map([
	[
		'btc',
		'₿',
	],
	[
		'eth',
		'Ξ',
	],
	[
		'ltc',
		'Ł',
	],
	[
		'doge',
		'Ð',
	],
	[
		'usdt',
		'₮',
	],
	[
		'sol',
		'◎',
	],
	[
		'ada',
		'₳',
	],
	[
		'xmr',
		'ɱ',
	],
]);
const symbolCache = new Map();
/**
 * Narrow currency sign for a well-formed ISO 4217 code.
 * @param {string} code - Lowercase three-letter code.
 * @returns {string} The sign, or the uppercase code when Intl has none.
 */
function isoSymbol(code) {
	const formatter = new Intl.NumberFormat('en', {
		style: 'currency',
		currency: code.toUpperCase(),
		currencyDisplay: 'narrowSymbol',
	});
	const parts = formatter.formatToParts(0);
	const count = parts.length;
	for (let index = 0; index < count; index += 1) {
		if (parts[index].type === 'currency') {
			return parts[index].value;
		}
	}
	return code.toUpperCase();
}
/**
 * The text glyph for a `currency-<code>` icon name.
 * @param {string} iconName - An icon name as passed to ui-icon.
 * @returns {string} The currency sign, or '' when the name is not a currency.
 */
export function resolveCurrencyText(iconName) {
	if (!isString(iconName) || !iconName.startsWith(CURRENCY_PREFIX)) {
		return '';
	}
	const code = iconName.slice(CURRENCY_PREFIX.length).toLowerCase();
	if (symbolCache.has(code)) {
		return symbolCache.get(code);
	}
	let symbol = CRYPTO_SYMBOLS.get(code) ?? '';
	if (!symbol && ISO_CODE.test(code)) {
		symbol = isoSymbol(code);
	}
	symbolCache.set(code, symbol);
	return symbol;
}
