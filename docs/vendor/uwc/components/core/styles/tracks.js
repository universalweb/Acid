/*
	Track / packing resolvers for ui-grid and ui-masonry.
	The enumerated CSS is generated from layoutVocabulary.js into
	util-layout-vocabulary.css; the [data-grid] and [data-masonry] bases stay in
	util-layout.css. This module is the JS half: which column counts ride the
	data-columns attribute, the freeform --grid-* / --masonry-* custom
	properties, and the shared gap-token predicate. Gap values and track shapes
	come from layoutVocabulary.js, so the resolvers and the stylesheet cannot
	disagree.
	Author: TM-UWC-i0
	Date: 2026-08-28
*/
import { isNumber, isString } from '../utilities.js';
import {
	autoFitTracks, equalTracks, GAP_VALUE_BY_TOKEN, MAXIMUM_TRACK_COUNT,
} from './layoutVocabulary.js';
/* The auto-fit floor used when neither columns nor minimumColumnWidth is set. */
export const AUTO_FIT_MINIMUM_COLUMN_WIDTH = '14rem';
export const GAP_TOKENS = new Set(Object.keys(GAP_VALUE_BY_TOKEN));
export function isGapToken(gap) {
	return GAP_TOKENS.has(gap);
}
export function resolveGapValue(gap) {
	if (isGapToken(gap)) {
		return GAP_VALUE_BY_TOKEN[gap];
	}
	const text = filledString(gap);
	if (text) {
		return text;
	}
	return '1rem';
}
export function resolveFlow(flow) {
	if (flow === 'column') {
		return 'column';
	}
	if (flow === 'dense') {
		return 'row dense';
	}
	return 'row';
}
function filledString(value) {
	if (!isString(value)) {
		return '';
	}
	return value.trim();
}
export function columnCount(columns) {
	if (isNumber(columns) && Number.isFinite(columns) && columns > 0) {
		return Math.floor(columns);
	}
	if (isString(columns)) {
		const parsed = Number(columns);
		if (Number.isFinite(parsed) && parsed > 0) {
			return Math.floor(parsed);
		}
	}
	return 0;
}
/*
	'1'…'12' when the column count rides the generated data-columns rule; '' when the
	tracks are freeform and ride --grid-columns instead. A minimum column width always
	wins over a count.
*/
export function resolveGridColumnsAttribute(state) {
	const source = state ?? {};
	if (filledString(source.minimumColumnWidth)) {
		return '';
	}
	const columns = columnCount(source.columns);
	if (columns > 0 && columns <= MAXIMUM_TRACK_COUNT) {
		return String(columns);
	}
	return '';
}
export function resolveTracks(state) {
	const source = state ?? {};
	const minimumColumnWidth = filledString(source.minimumColumnWidth);
	if (minimumColumnWidth) {
		return autoFitTracks(minimumColumnWidth);
	}
	const columns = columnCount(source.columns);
	if (columns > 0) {
		return equalTracks(columns);
	}
	return autoFitTracks(AUTO_FIT_MINIMUM_COLUMN_WIDTH);
}
export function resolveGridTemplateStyle(state) {
	const source = state ?? {};
	const parts = [];
	if (!resolveGridColumnsAttribute(source)) {
		parts.push(`--grid-columns:${resolveTracks(source)}`);
	}
	const rows = filledString(source.rows);
	if (rows) {
		parts.push(`--grid-rows:${rows}`);
	}
	const areas = filledString(source.areas);
	if (areas) {
		parts.push(`--grid-areas:${areas}`);
	}
	const autoRows = filledString(source.autoRows);
	if (autoRows) {
		parts.push(`--grid-auto-rows:${autoRows}`);
	}
	return parts.join(';');
}
export function resolveMasonryStyle(state) {
	const source = state ?? {};
	const minimumColumnWidth = filledString(source.minimumColumnWidth);
	const parts = [];
	if (minimumColumnWidth) {
		parts.push(`--masonry-column-width:${minimumColumnWidth}`);
		parts.push('--masonry-columns:auto');
	} else {
		const columns = columnCount(source.columns);
		const count = columns > 0 ? columns : 3;
		parts.push(`--masonry-columns:${count}`);
		parts.push('--masonry-column-width:auto');
	}
	return parts.join(';');
}
