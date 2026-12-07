/*
	DESCRIPTION: What grab-pan and edge-pan read from their value: whether
	the pan is off, and the axis it may move.
	Both scroll a box from script, and a box whose overflow is hidden on one
	axis still scrolls that way from script. An axis keeps a pan off the axis
	its owner did not mean to scroll.
	Author: TM-UWC-i0
	Date: 2026-10-11
*/
/**
 * Whether a value turns a pan off: false, null, undefined, 0 or 'false', the
 * same off values `hold=` reads. The bare attribute is '' and is on.
 * @param {*} value - A behavior value.
 * @returns {boolean} True when the pan is off.
 */
export function panOff(value) {
	return value === false || value === null || value === undefined || value === 0 || value === 'false';
}
/**
 * The axis a value names: 'x' or 'y', otherwise 'both'.
 * @param {*} value - A behavior value, or one token of it.
 * @returns {string} 'x', 'y' or 'both'.
 */
export function panAxis(value) {
	return value === 'x' || value === 'y' ? value : 'both';
}
