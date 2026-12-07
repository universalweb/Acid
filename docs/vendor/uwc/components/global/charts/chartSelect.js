/*
	DESCRIPTION: Click-to-select for chart marks. A chart keeps the chosen mark's
	selection key in state.selectedId ('' = none); selecting the selected mark again
	clears it. The key is the chart's own mark identity, while the payload keeps the
	caller's id, so a listener never sees an internal row id. Every toggle emits the
	chart's `static selectEvent` with `selected`, so a listener follows both ways.
*/
/**
 * The series part of a `${seriesId}:${position}` selection key, so the series
 * that owns the selected point can stay lit.
 * @param {string} key - A selection key, '' when none.
 * @returns {string} The series id, '' when the key names none.
 */
export function selectionSeries(key) {
	const cut = key.lastIndexOf(':');
	return cut > 0 ? key.slice(0, cut) : '';
}
/**
 * Toggle `key` as the chart's selection and emit the chart's select event.
 * @param {object} component - The chart; its class declares `static selectEvent`.
 * @param {string} key - The mark's selection key, unique within the chart.
 * @param {object} detail - The mark's data: the caller's id, source item and details.
 * @returns {boolean} True when the click selected the mark, false when it cleared it.
 */
export function toggleChartSelection(component, key, detail) {
	const selected = component.state.selectedId !== key;
	component.state.selectedId = selected ? key : '';
	// The keys come back to the mark last pressed (UICrosshairChart cursorStart).
	component.cursorAnchor = key;
	component.emit(component.constructor.selectEvent, {
		...detail,
		selected,
	});
	return selected;
}
