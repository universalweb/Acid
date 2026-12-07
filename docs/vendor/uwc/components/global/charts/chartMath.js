/*
	DESCRIPTION: Shared chart geometry helpers for global viz components, with no
	package dependencies. Series-agnostic scales, nice ticks, palette, and SVG
	path builders.
*/
import { truncateText } from 'uwc/core/format/text.js';
import {
	SERIES_PALETTE,
	seriesColor,
} from 'uwc/core/styles/palette.js';
export {
	SERIES_HUES,
	SERIES_INK,
	SERIES_PALETTE,
	seriesColor,
	seriesHue,
} from 'uwc/core/styles/palette.js';
export const CHART_TONES = new Set([
	'accent',
	'success',
	'warning',
	'danger',
	'info',
	'neutral',
]);
export function toNumber(value, fallback = 0) {
	const number = Number(value);
	return Number.isFinite(number) ? number : fallback;
}
export { clamp } from 'uwc/core/utilities.js';
/**
 * Nice tick step near rough span/count (Wilkinson-ish, simplified).
 */
export function niceStep(rough) {
	if (!Number.isFinite(rough) || rough <= 0) {
		return 1;
	}
	const exponent = Math.floor(Math.log10(rough));
	const fraction = rough / (10 ** exponent);
	let niceFraction = 1;
	if (fraction <= 1) {
		niceFraction = 1;
	} else if (fraction <= 2) {
		niceFraction = 2;
	} else if (fraction <= 5) {
		niceFraction = 5;
	} else {
		niceFraction = 10;
	}
	return niceFraction * (10 ** exponent);
}
export function niceTicks(min, max, tickCount = 5) {
	if (!Number.isFinite(min) || !Number.isFinite(max)) {
		return [
			0,
			1,
		];
	}
	if (min === max) {
		const pad = Math.abs(min) * 0.1 || 1;
		return niceTicks(min - pad, max + pad, tickCount);
	}
	const low = Math.min(min, max);
	const high = Math.max(min, max);
	const step = niceStep((high - low) / Math.max(1, tickCount - 1));
	const start = Math.floor(low / step) * step;
	const end = Math.ceil(high / step) * step;
	const ticks = [];
	for (let value = start; value <= end + (step * 0.5); value += step) {
		ticks.push(Number(value.toPrecision(12)));
		if (ticks.length > 24) {
			break;
		}
	}
	return ticks;
}
export function formatTick(value) {
	if (!Number.isFinite(value)) {
		return '';
	}
	const abs = Math.abs(value);
	if (abs >= 1e12) {
		return `${(value / 1e12).toFixed(2)}T`;
	}
	if (abs >= 1e9) {
		return `${(value / 1e9).toFixed(1)}B`;
	}
	if (abs >= 1e6) {
		return `${(value / 1e6).toFixed(1)}M`;
	}
	if (abs >= 1e3) {
		return `${(value / 1e3).toFixed(1)}k`;
	}
	if (Number.isInteger(value) || abs >= 10) {
		return String(Math.round(value * 100) / 100);
	}
	return value.toFixed(2);
}
export function extentOf(values) {
	let min = Infinity;
	let max = -Infinity;
	const count = values.length;
	for (let index = 0; index < count; index += 1) {
		const value = values[index];
		if (!Number.isFinite(value)) {
			continue;
		}
		if (value < min) {
			min = value;
		}
		if (value > max) {
			max = value;
		}
	}
	if (!Number.isFinite(min)) {
		return {
			min: 0,
			max: 1,
		};
	}
	return {
		min,
		max,
	};
}
/**
 * Flatten numeric values from normalizeValueSeries rows. Domain/ticks must
 * read the TARGET series, not a mid-tween paint snapshot.
 */
export function valuesFromSeries(series) {
	const all = [];
	const list = Array.isArray(series) ? series : [];
	const seriesCount = list.length;
	for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
		const values = list[seriesIndex]?.values;
		if (!Array.isArray(values)) {
			continue;
		}
		const valueCount = values.length;
		for (let valueIndex = 0; valueIndex < valueCount; valueIndex += 1) {
			all.push(values[valueIndex]);
		}
	}
	return all;
}
export function valueSeriesExtent(series) {
	return extentOf(valuesFromSeries(series));
}
/**
 * Nice ticks plus the domain the plot scales into. Shared by line/bar/scatter
 * so mid-animation paint cannot re-derive the frame.
 */
export function domainTicks(min, max, tickCount = 5) {
	const ticks = niceTicks(min, max, tickCount);
	return {
		ticks,
		domainMin: ticks[0],
		domainMax: ticks[ticks.length - 1],
	};
}
/**
 * Linear map into a range. A value outside the domain lands on the nearer
 * edge: the domain is the plot, and a bar or line past it stays inside.
 */
export function scaleLinear(value, domainMin, domainMax, rangeMin, rangeMax) {
	const span = domainMax - domainMin;
	if (!span) {
		return rangeMin;
	}
	let ratio = (value - domainMin) / span;
	if (ratio < 0) {
		ratio = 0;
	} else if (ratio > 1) {
		ratio = 1;
	}
	return rangeMin + (ratio * (rangeMax - rangeMin));
}
/* Average advance of a UI sans glyph, as a share of the font size. */
export const GLYPH_ADVANCE = 0.58;
/**
 * Clip text to a width at a font size (both viewBox units), ending in an
 * ellipsis. An estimate from the average glyph advance, not a measurement.
 * @param {string} text - Text to fit.
 * @param {number} width - Room available.
 * @param {number} fontSize - Font size.
 * @returns {string} The text, clipped when it would overflow ('' when nothing fits).
 */
export function fitText(text, width, fontSize) {
	const value = String(text ?? '');
	const maxChars = Math.floor(width / (fontSize * GLYPH_ADVANCE));
	if (value.length <= maxChars) {
		return value;
	}
	// The ellipsis takes one of the characters; room for the ellipsis alone shows nothing.
	return maxChars > 1 ? truncateText(value, maxChars - 1) : '';
}
/**
 * Tick marks along one axis: each nice tick with its position in the range.
 * @param {{ticks:number[],domainMin:number,domainMax:number}} domain - domainTicks() output.
 * @param {number} rangeStart - Position of domainMin.
 * @param {number} rangeEnd - Position of domainMax.
 * @param {Function} [format] - value → label.
 * @returns {{id:string,value:number,pos:number,label:string}[]} Ticks.
 */
export function axisTicks(domain, rangeStart, rangeEnd, format = formatTick) {
	const out = [];
	const ticks = domain.ticks;
	const tickCount = ticks.length;
	for (let index = 0; index < tickCount; index += 1) {
		const value = ticks[index];
		out.push({
			id: `t${index}`,
			value,
			pos: scaleLinear(value, domain.domainMin, domain.domainMax, rangeStart, rangeEnd),
			label: format(value),
		});
	}
	return out;
}
export function polylinePoints(points) {
	let out = '';
	const count = points.length;
	for (let index = 0; index < count; index += 1) {
		const point = points[index];
		out += `${point.x.toFixed(2)},${point.y.toFixed(2)} `;
	}
	return out.trim();
}
export function areaPath(points, baselineY) {
	const count = points.length;
	if (count === 0) {
		return '';
	}
	const last = count - 1;
	let path = `M ${points[0].x.toFixed(2)},${baselineY.toFixed(2)} `;
	for (let index = 0; index < count; index += 1) {
		path += `L ${points[index].x.toFixed(2)},${points[index].y.toFixed(2)} `;
	}
	path += `L ${points[last].x.toFixed(2)},${baselineY.toFixed(2)} Z`;
	return path;
}
function clampOhlcBar(openValue, highValue, lowValue, closeValue) {
	return {
		open: openValue,
		high: Math.max(highValue, openValue, closeValue),
		low: Math.min(lowValue, openValue, closeValue),
		close: closeValue,
	};
}
function ohlcBarFromTuple(raw) {
	const openValue = toNumber(raw[0], 0);
	const highValue = toNumber(raw[1], openValue);
	const lowValue = toNumber(raw[2], openValue);
	const closeValue = toNumber(raw[3], openValue);
	return clampOhlcBar(openValue, highValue, lowValue, closeValue);
}
function ohlcBarFromObject(raw) {
	const openValue = toNumber(raw.open ?? raw.o, 0);
	const closeValue = toNumber(raw.close ?? raw.c, openValue);
	const highValue = toNumber(raw.high ?? raw.h, Math.max(openValue, closeValue));
	const lowValue = toNumber(raw.low ?? raw.l, Math.min(openValue, closeValue));
	return clampOhlcBar(openValue, highValue, lowValue, closeValue);
}
/**
 * One OHLC bar. Accepts { open, high, low, close } (or o/h/l/c) or [o,h,l,c].
 * A bare number is a doji (all four equal).
 */
export function readOhlcBar(raw) {
	if (Array.isArray(raw) && raw.length >= 4) {
		return ohlcBarFromTuple(raw);
	}
	if (raw && typeof raw === 'object') {
		return ohlcBarFromObject(raw);
	}
	const numberValue = toNumber(raw, 0);
	return clampOhlcBar(numberValue, numberValue, numberValue, numberValue);
}
function barsFromRaw(raw) {
	const list = Array.isArray(raw) ? raw : [];
	const bars = [];
	const barCount = list.length;
	for (let barIndex = 0; barIndex < barCount; barIndex += 1) {
		bars.push(readOhlcBar(list[barIndex]));
	}
	return bars;
}
function isNamedOhlcRow(row) {
	if (!row || typeof row !== 'object' || Array.isArray(row)) {
		return false;
	}
	return Array.isArray(row.ohlc) || Array.isArray(row.values) || Array.isArray(row.data);
}
function rawBarsFromRow(row) {
	if (Array.isArray(row.ohlc)) {
		return row.ohlc;
	}
	if (Array.isArray(row.values)) {
		return row.values;
	}
	if (Array.isArray(row.data)) {
		return row.data;
	}
	return [];
}
/**
 * Normalize candle series: `{ label, ohlc|values: bar[] }[]` or a bare bar[].
 */
export function normalizeOhlcSeries(series) {
	if (!Array.isArray(series) || series.length === 0) {
		return [];
	}
	if (isNamedOhlcRow(series[0])) {
		const out = [];
		const seriesCount = series.length;
		for (let index = 0; index < seriesCount; index += 1) {
			const row = series[index];
			if (!row || typeof row !== 'object') {
				continue;
			}
			out.push({
				id: normalizedRowId(row, index),
				label: String(row.label || row.id || `Series ${index + 1}`),
				color: row.color || seriesColor(index),
				ohlc: barsFromRaw(rawBarsFromRow(row)),
			});
		}
		return out;
	}
	return [
		{
			id: 's0',
			label: '',
			color: '',
			ohlc: barsFromRaw(series),
		},
	];
}
/**
 * High/low domain of a normalized OHLC series. Ticks must read TARGET bars,
 * not a mid-tween paint snapshot.
 */
export function ohlcSeriesExtent(series) {
	const list = Array.isArray(series) ? series : [];
	const highs = [];
	const lows = [];
	const seriesCount = list.length;
	for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex += 1) {
		const bars = list[seriesIndex]?.ohlc;
		if (!Array.isArray(bars)) {
			continue;
		}
		const barCount = bars.length;
		for (let barIndex = 0; barIndex < barCount; barIndex += 1) {
			const bar = bars[barIndex];
			if (!bar) {
				continue;
			}
			highs.push(bar.high);
			lows.push(bar.low);
		}
	}
	const highExtent = extentOf(highs);
	const lowExtent = extentOf(lows);
	return {
		min: lowExtent.min,
		max: highExtent.max,
	};
}
export function isCandleVariant(variant) {
	return variant === 'candle' || variant === 'candlestick';
}
/**
 * Normalize series input:
 * - number[] → one series { id:'s0', values }
 * - { label, values, color? }[] → multi
 * - { label, value }[] for categorical (bar/pie)
 */
export function normalizeValueSeries(series) {
	if (!Array.isArray(series) || series.length === 0) {
		return [];
	}
	if (typeof series[0] === 'number' || series[0] == null) {
		const values = [];
		const numberCount = series.length;
		for (let index = 0; index < numberCount; index += 1) {
			values.push(toNumber(series[index], 0));
		}
		return [
			{
				id: 's0',
				label: '',
				color: '',
				values,
			},
		];
	}
	const out = [];
	const count = series.length;
	for (let index = 0; index < count; index += 1) {
		const row = series[index];
		if (!row || typeof row !== 'object') {
			continue;
		}
		const values = [];
		let raw = [];
		if (Array.isArray(row.values)) {
			raw = row.values;
		} else if (Array.isArray(row.data)) {
			raw = row.data;
		}
		const valueCount = raw.length;
		for (let valueIndex = 0; valueIndex < valueCount; valueIndex += 1) {
			values.push(toNumber(raw[valueIndex], 0));
		}
		out.push({
			id: normalizedRowId(row, index),
			label: String(row.label || row.id || `Series ${index + 1}`),
			color: row.color || seriesColor(index),
			/* Series sharing a stack key stack together; distinct keys stand side by side. */
			stack: row.stack === null || row.stack === undefined ? '' : String(row.stack),
			values,
		});
	}
	return out;
}
export function normalizeCategoryItems(items) {
	if (!Array.isArray(items)) {
		return [];
	}
	const out = [];
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const row = items[index];
		if (row == null) {
			continue;
		}
		if (typeof row === 'number') {
			out.push({
				id: normalizedRowId(row, index),
				label: String(index + 1),
				value: row,
				color: seriesColor(index),
			});
			continue;
		}
		if (typeof row !== 'object') {
			continue;
		}
		out.push({
			id: normalizedRowId(row, index),
			label: String(row.label || row.id || index + 1),
			value: toNumber(row.value, 0),
			color: row.color || seriesColor(index),
		});
	}
	return out;
}
/**
 * A caller row's id inside a chart: an object row is named by its id, else its
 * label, else its position; a bare number row by its position.
 * @param {*} row - One caller row.
 * @param {number} index - The row's position.
 * @returns {string} The normalized id.
 */
export function normalizedRowId(row, index) {
	return typeof row === 'object' ? String(row.id ?? row.label ?? index) : String(index);
}
/**
 * The caller's row behind a normalized id.
 * @param {Array} rows - The rows exactly as the caller passed them.
 * @param {string} id - A normalized row id.
 * @param {Function} [rowIdOf] - `(row, index) => id`, the naming the id came from.
 * @returns {*} The caller's row, or null when none carries that id.
 */
export function sourceRowById(rows, id, rowIdOf = normalizedRowId) {
	if (!Array.isArray(rows)) {
		return null;
	}
	const count = rows.length;
	for (let index = 0; index < count; index += 1) {
		const row = rows[index];
		if (row === null || row === undefined) {
			continue;
		}
		const rowId = rowIdOf(row, index);
		if (rowId === id) {
			return row;
		}
	}
	return null;
}
export const CHART_CURVES = new Set([
	'linear',
	'smooth',
	'step',
]);
export function normalizeCurve(value) {
	const key = String(value || 'linear').toLowerCase();
	return CHART_CURVES.has(key) ? key : 'linear';
}
function signOf(value) {
	if (value > 0) {
		return 1;
	}
	if (value < 0) {
		return -1;
	}
	return 0;
}
/*
 * Interior tangent of a monotone cubic (Fritsch–Carlson, as d3 curveMonotoneX):
 * zero at a local extremum, and never steep enough to overshoot either
 * neighbour, so a smooth line cannot invent a peak the data does not have.
 */
function interiorTangent(previous, point, next) {
	const leftWidth = point.x - previous.x;
	const rightWidth = next.x - point.x;
	const leftSlope = leftWidth === 0 ? 0 : (point.y - previous.y) / leftWidth;
	const rightSlope = rightWidth === 0 ? 0 : (next.y - point.y) / rightWidth;
	const spanWidth = leftWidth + rightWidth;
	const blended = spanWidth === 0 ? 0 : ((leftSlope * rightWidth) + (rightSlope * leftWidth)) / spanWidth;
	const limit = Math.min(Math.abs(leftSlope), Math.abs(rightSlope), 0.5 * Math.abs(blended));
	return (signOf(leftSlope) + signOf(rightSlope)) * limit || 0;
}
function endTangent(from, to, neighbourTangent) {
	const width = to.x - from.x;
	if (width === 0) {
		return neighbourTangent;
	}
	return ((3 * (to.y - from.y) / width) - neighbourTangent) / 2;
}
/**
 * Monotone tangents for points sorted by x.
 * @param {{x:number,y:number}[]} points - Plot-space points, x ascending.
 * @returns {number[]} One tangent (dy/dx) per point.
 */
export function monotoneTangents(points) {
	const count = points.length;
	const tangents = new Array(count).fill(0);
	if (count < 3) {
		if (count === 2) {
			const width = points[1].x - points[0].x;
			const slope = width === 0 ? 0 : (points[1].y - points[0].y) / width;
			tangents[0] = slope;
			tangents[1] = slope;
		}
		return tangents;
	}
	for (let index = 1; index < count - 1; index += 1) {
		tangents[index] = interiorTangent(points[index - 1], points[index], points[index + 1]);
	}
	tangents[0] = endTangent(points[0], points[1], tangents[1]);
	tangents[count - 1] = endTangent(points[count - 2], points[count - 1], tangents[count - 2]);
	return tangents;
}
function fixed(value) {
	return value.toFixed(2);
}
function smoothSegments(points, reverse) {
	const tangents = monotoneTangents(points);
	const count = points.length;
	let out = '';
	if (reverse) {
		for (let index = count - 1; index > 0; index -= 1) {
			const from = points[index];
			const to = points[index - 1];
			const third = (from.x - to.x) / 3;
			out += `C ${fixed(from.x - third)},${fixed(from.y - (third * tangents[index]))} ${fixed(to.x + third)},${fixed(to.y + (third * tangents[index - 1]))} ${fixed(to.x)},${fixed(to.y)} `;
		}
		return out;
	}
	for (let index = 0; index < count - 1; index += 1) {
		const from = points[index];
		const to = points[index + 1];
		const third = (to.x - from.x) / 3;
		out += `C ${fixed(from.x + third)},${fixed(from.y + (third * tangents[index]))} ${fixed(to.x - third)},${fixed(to.y - (third * tangents[index + 1]))} ${fixed(to.x)},${fixed(to.y)} `;
	}
	return out;
}
function stepSegments(points, reverse) {
	const count = points.length;
	let out = '';
	for (let step = 1; step < count; step += 1) {
		const from = reverse ? points[count - step] : points[step - 1];
		const to = reverse ? points[count - step - 1] : points[step];
		const middle = (from.x + to.x) / 2;
		out += `H ${fixed(middle)} V ${fixed(to.y)} H ${fixed(to.x)} `;
	}
	return out;
}
function linearSegments(points, reverse) {
	const count = points.length;
	let out = '';
	for (let step = 1; step < count; step += 1) {
		const to = reverse ? points[count - step - 1] : points[step];
		out += `L ${fixed(to.x)},${fixed(to.y)} `;
	}
	return out;
}
/**
 * Path segments after the first point (no leading M). `reverse` walks the same
 * curve right→left, which a band needs for its lower edge.
 * @param {{x:number,y:number}[]} points - Plot-space points, x ascending.
 * @param {string} curve - linear | smooth | step.
 * @param {boolean} [reverse] - Emit from the last point back to the first.
 * @returns {string} Path commands.
 */
export function curveSegments(points, curve, reverse = false) {
	switch (normalizeCurve(curve)) {
		case 'smooth': {
			return smoothSegments(points, reverse);
		}
		case 'step': {
			return stepSegments(points, reverse);
		}
		default: {
			return linearSegments(points, reverse);
		}
	}
}
/**
 * Open path through the points (a series stroke).
 * @param {{x:number,y:number}[]} points - Plot-space points, x ascending.
 * @param {string} curve - linear | smooth | step.
 * @returns {string} Path data, or '' for no points.
 */
export function linePath(points, curve) {
	const count = points.length;
	if (count === 0) {
		return '';
	}
	return `M ${fixed(points[0].x)},${fixed(points[0].y)} ${curveSegments(points, curve)}`.trim();
}
/**
 * Closed band between an upper and a lower edge that share x positions — an
 * area to a flat baseline, or one layer of a stacked area.
 * @param {{x:number,y:number}[]} upper - Top edge, x ascending.
 * @param {{x:number,y:number}[]} lower - Bottom edge, same x positions.
 * @param {string} curve - linear | smooth | step.
 * @returns {string} Closed path.
 */
export function bandPath(upper, lower, curve) {
	const count = upper.length;
	if (count === 0 || lower.length !== count) {
		return '';
	}
	const last = lower[count - 1];
	return `M ${fixed(upper[0].x)},${fixed(upper[0].y)} ${curveSegments(upper, curve)}L ${fixed(last.x)},${fixed(last.y)} ${curveSegments(lower, curve, true)}Z`;
}
/**
 * Stack value rows index by index. Positives stack up from zero and negatives
 * stack down, so a mixed column never overlaps itself. `percent` rescales
 * every index to a 0–100 share of its absolute total.
 * @param {number[][]} rows - One values array per series, stacking order.
 * @param {string} [mode] - value | percent.
 * @returns {{low:number,high:number,value:number}[][]} One band per value.
 */
export function stackRows(rows, mode = 'value') {
	const rowCount = rows.length;
	let longest = 0;
	for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
		longest = Math.max(longest, rows[rowIndex].length);
	}
	const bands = [];
	for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
		bands.push([]);
	}
	for (let index = 0; index < longest; index += 1) {
		let total = 0;
		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			total += Math.abs(toNumber(rows[rowIndex][index], 0));
		}
		const scale = mode === 'percent' && total > 0 ? 100 / total : 1;
		let positive = 0;
		let negative = 0;
		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const value = toNumber(rows[rowIndex][index], 0) * scale;
			if (value >= 0) {
				bands[rowIndex].push({
					low: positive,
					high: positive + value,
					value,
				});
				positive += value;
			} else {
				bands[rowIndex].push({
					low: negative + value,
					high: negative,
					value,
				});
				negative += value;
			}
		}
	}
	return bands;
}
/**
 * Lowest low and highest high across stacked bands, always including zero.
 * @param {{low:number,high:number}[][]} bands - stackRows() output.
 * @returns {{min:number,max:number}} Extent.
 */
export function stackExtent(bands) {
	const values = [0];
	const bandCount = bands.length;
	for (let bandIndex = 0; bandIndex < bandCount; bandIndex += 1) {
		const band = bands[bandIndex];
		const valueCount = band.length;
		for (let index = 0; index < valueCount; index += 1) {
			values.push(band[index].low, band[index].high);
		}
	}
	return extentOf(values);
}
/**
 * Signed heat strength for a diverging fill: -100…100, with |value| ≥ range at
 * full strength. A non-zero value keeps a floor so a small move still reads as
 * a direction rather than as neutral.
 * @param {number} value - The signed measure (a change, a delta).
 * @param {number} range - The magnitude that saturates.
 * @param {number} [floor] - Minimum strength for any non-zero value.
 * @returns {number} Signed strength.
 */
export function divergingStrength(value, range, floor = 14) {
	if (!Number.isFinite(value) || value === 0) {
		return 0;
	}
	const span = Math.abs(Number(range)) || 1;
	const strength = Math.min(100, (Math.abs(value) / span) * 100);
	return signOf(value) * Math.max(floor, Math.round(strength));
}
/*
 * Heat ends. Each reads a --chart-* token first, so a page or a host overrides
 * the scale anywhere up the tree (custom properties inherit into shadow roots)
 * without a shared :host sheet.
 */
export const CHART_POSITIVE = 'var(--chart-positive, var(--color-success))';
export const CHART_NEGATIVE = 'var(--chart-negative, var(--color-danger))';
export const CHART_NEUTRAL = 'var(--chart-neutral, color-mix(in oklab, var(--text-muted) 30%, var(--background-panel)))';
/* Magnitude takes the first series hue, so a theme whose accent is ink still ramps in colour. */
export const CHART_SEQUENTIAL = `var(--chart-sequential, ${SERIES_PALETTE[0]})`;
/**
 * CSS fill for a signed strength.
 * @param {number} strength - Signed -100…100 (see divergingStrength).
 * @returns {string} A color-mix() colour.
 */
export function divergingFill(strength) {
	const amount = Math.round(Math.min(100, Math.abs(strength)));
	if (strength > 0) {
		return `color-mix(in oklab, ${CHART_POSITIVE} ${amount}%, ${CHART_NEUTRAL})`;
	}
	if (strength < 0) {
		return `color-mix(in oklab, ${CHART_NEGATIVE} ${amount}%, ${CHART_NEUTRAL})`;
	}
	return CHART_NEUTRAL;
}
/**
 * Sequential fill: one hue from the neutral floor to full strength.
 * @param {number} strength - 0…100.
 * @returns {string} A color-mix() colour.
 */
export function sequentialFill(strength) {
	const amount = Math.round(Math.min(100, Math.max(0, strength)));
	return `color-mix(in oklab, ${CHART_SEQUENTIAL} ${amount}%, ${CHART_NEUTRAL})`;
}
/**
 * Signed number with an explicit + so a change reads as a direction.
 * @param {number} value - The change.
 * @param {string} [suffix] - Unit appended to the number.
 * @returns {string} Formatted text, '' for a non-finite value.
 */
export function formatSigned(value, suffix = '') {
	if (!Number.isFinite(value)) {
		return '';
	}
	const rounded = Math.round(value * 100) / 100;
	if (rounded > 0) {
		return `+${rounded.toFixed(2)}${suffix}`;
	}
	if (rounded < 0) {
		return `−${Math.abs(rounded).toFixed(2)}${suffix}`;
	}
	return `0.00${suffix}`;
}
export function polarToCartesian(cx, cy, radius, angleDeg) {
	const radians = ((angleDeg - 90) * Math.PI) / 180;
	return {
		x: cx + (radius * Math.cos(radians)),
		y: cy + (radius * Math.sin(radians)),
	};
}
/** SVG arc path from startAngle→endAngle (degrees, 0 = 12 o'clock). */
export function donutArcPath(cx, cy, innerR, outerR, startAngle, endAngle) {
	const sweep = endAngle - startAngle;
	if (Math.abs(sweep) < 0.001) {
		return '';
	}
	const large = Math.abs(sweep) > 180 ? 1 : 0;
	const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
	const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
	const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
	const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
	if (innerR <= 0) {
		return [
			`M ${cx} ${cy}`,
			`L ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
			`A ${outerR} ${outerR} 0 ${large} 1 ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
			'Z',
		].join(' ');
	}
	return [
		`M ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
		`A ${outerR} ${outerR} 0 ${large} 1 ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
		`L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
		`A ${innerR} ${innerR} 0 ${large} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
		'Z',
	].join(' ');
}
