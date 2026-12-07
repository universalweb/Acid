/*
	DESCRIPTION: Number labels a stat reads at a glance. A value that is not
	a finite number is an empty string, so the caller can hide the label
	without a second guard.
	── USAGE ────────────────────────────────────────────────────────────
	  formatCompactNumber(4520) → 4.5K
	  formatCompactNumber(182000) → 182K
	  formatCost(0.0012) → $0.0012
	  formatCost(2, 'EUR') → €2.00
	  formatMeasure(1234.5) → 1,234.5
	  formatMeasure(18, 'cost') → $18
	  formatMeasure(3.1, 'cost') → $3.10
	  formatMeasure(52.1, 'percent') → 52.1%
	  formatBytes(1536) → 1.5 KB
	  formatBytes(17179869184) → 16.0 GB
	  formatBytes(17179869184, 0) → 16 GB
	─────────────────────────────────────────────────────────────────────
*/
import { isNumber, isString } from '../utilities.js';
// The symbols of a byte count's size steps, each step 1024 times the one before.
const BYTE_UNITS = [
	'B',
	'KB',
	'MB',
	'GB',
	'TB',
	'PB',
];
const BYTE_STEP = 1024;
// One number format per fraction floor, built on first use.
const BYTE_FORMATS = new Map();
const COMPACT_NUMBER = new Intl.NumberFormat(undefined, {
	notation: 'compact',
	maximumFractionDigits: 1,
});
const DECIMAL_NUMBER = new Intl.NumberFormat(undefined, {
	maximumFractionDigits: 2,
});
// A share already in percent points: 52.1 reads 52.1%.
const PERCENT_POINTS = new Intl.NumberFormat(undefined, {
	style: 'unit',
	unit: 'percent',
	maximumFractionDigits: 1,
});
// One currency formatter per code and zero rule, built on first use.
const COST_FORMATS = new Map();
function costFormat(currency, wholeDropsZeros = false) {
	const key = `${currency}:${wholeDropsZeros}`;
	let format = COST_FORMATS.get(key);
	if (!format) {
		format = new Intl.NumberFormat(undefined, {
			style: 'currency',
			currency,
			maximumFractionDigits: 4,
			trailingZeroDisplay: wholeDropsZeros ? 'stripIfInteger' : 'auto',
		});
		COST_FORMATS.set(key, format);
	}
	return format;
}
/**
 * Short form in the runtime locale, at most one decimal: 4.5K, 1.2M.
 * A string is not parsed; pass the number.
 * @param {*} value - The number to label.
 * @returns {string} The compact label, or '' when value is not a finite number.
 */
export function formatCompactNumber(value) {
	if (Number.isFinite(value)) {
		return COMPACT_NUMBER.format(value);
	}
	return '';
}
/**
 * A count badge's words: '' at zero or below, the number up to 99, then 99+.
 * A string count is read as a number.
 * @param {*} value - The count.
 * @returns {string} The badge words.
 */
export function formatCount(value) {
	const amount = Number(value) || 0;
	if (amount <= 0) {
		return '';
	}
	if (amount > 99) {
		return '99+';
	}
	return String(amount);
}
/**
 * A cost in the runtime locale, with up to four fraction digits so a
 * fraction of a cent still reads: $0.0012, $1.25. 0 is a real cost.
 * A string is not parsed; pass the number.
 * @param {*} value - The amount.
 * @param {string} [currency] - ISO 4217 code. Empty is USD.
 * @returns {string} The cost label, or '' when value is not a finite number.
 */
export function formatCost(value, currency) {
	if (Number.isFinite(value)) {
		return costFormat(currency || 'USD').format(value);
	}
	return '';
}
/**
 * A measure in one of the house formats, in the runtime locale, so an axis
 * tick, a tooltip and a table cell print the same number the same way.
 * number: grouped, at most two decimals (1,234.5). compact: formatCompactNumber
 * (1.2M). cost: a currency amount whose whole amounts drop their zeros, so a
 * tick reads $18 and a price $3.10 or $0.0012. percent: a value already in
 * percent points (52.1 reads 52.1%). Any other format is number.
 * A string is not parsed; pass the number.
 * @param {*} value - The number to label.
 * @param {string} [format] - number, compact, cost or percent.
 * @param {string} [currency] - ISO 4217 code for cost. Empty is USD.
 * @returns {string} The label, or '' when value is not a finite number.
 */
export function formatMeasure(value, format, currency) {
	if (!Number.isFinite(value)) {
		return '';
	}
	switch (format) {
		case 'compact': {
			return formatCompactNumber(value);
		}
		case 'cost': {
			return costFormat(currency || 'USD', true).format(value);
		}
		case 'percent': {
			return PERCENT_POINTS.format(value);
		}
		default: {
			return DECIMAL_NUMBER.format(value);
		}
	}
}
/**
 * The number format for a size above a byte: one decimal at most and at least
 * minimumFractionDigits, with no grouping, so a step never reads 1,023.9.
 * @param {number} minimumFractionDigits - 0 or 1.
 * @returns {Intl.NumberFormat} The format.
 */
function byteFormat(minimumFractionDigits) {
	let format = BYTE_FORMATS.get(minimumFractionDigits);
	if (!format) {
		format = new Intl.NumberFormat(undefined, {
			minimumFractionDigits,
			maximumFractionDigits: 1,
			useGrouping: false,
		});
		BYTE_FORMATS.set(minimumFractionDigits, format);
	}
	return format;
}
/**
 * A byte count in the largest size step that keeps it at 1 or more, the way an
 * OS reports memory and disks (a step is 1024 of the one before): 512 B,
 * 1.5 KB, 16.0 GB. A count under a kilobyte is written as it is. A larger one
 * has one decimal, which stays at .0 unless minimumFractionDigits is 0.
 * @param {*} value - The byte count: a number, or a string of one.
 * @param {number} [minimumFractionDigits] - 1 writes 1.0 KB, 0 writes 1 KB.
 * @returns {string} The size, or '' when value is not a count of 0 or more.
 */
export function formatBytes(value, minimumFractionDigits = 1) {
	if ((isNumber(value) || isString(value)) === false || String(value).trim() === '') {
		return '';
	}
	const size = Number(value);
	if (!Number.isFinite(size) || size < 0) {
		return '';
	}
	const lastStep = BYTE_UNITS.length - 1;
	let scaled = size;
	let stepIndex = 0;
	for (let index = 0; index < lastStep && scaled >= BYTE_STEP; index += 1) {
		scaled /= BYTE_STEP;
		stepIndex = index + 1;
	}
	if (stepIndex === 0) {
		return `${size} B`;
	}
	return `${byteFormat(minimumFractionDigits).format(scaled)} ${BYTE_UNITS[stepIndex]}`;
}
