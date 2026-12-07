/*
 * Shared display-mark vocabulary.
 * Author: Universal Web
 * Date: 2026-09-12
 *
 * empty | positive | negative | partial. Glyphs are Lucide sprite ids
 * (square, check, x, minus — all present in icon/sprite.svg).
 *
 * Aliases fold into the same four keys: mixed / indeterminate → partial;
 * no / reject → negative; yes / on / true → positive. Anything else is empty.
 */
const MARK_EMPTY = 'empty';
const MARK_POSITIVE = 'positive';
const MARK_NEGATIVE = 'negative';
const MARK_PARTIAL = 'partial';
const MARK_ICONS = {
	empty: 'square',
	positive: 'check',
	negative: 'x',
	partial: 'minus',
};
function normalizeMark(mark) {
	if (mark === MARK_PARTIAL || mark === 'mixed' || mark === 'indeterminate') {
		return MARK_PARTIAL;
	}
	if (mark === MARK_NEGATIVE || mark === 'no' || mark === 'reject') {
		return MARK_NEGATIVE;
	}
	if (mark === MARK_POSITIVE || mark === 'yes' || mark === 'on' || mark === true) {
		return MARK_POSITIVE;
	}
	return MARK_EMPTY;
}
function markIcon(mark) {
	return MARK_ICONS[normalizeMark(mark)];
}
export {
	MARK_EMPTY,
	MARK_ICONS,
	MARK_NEGATIVE,
	MARK_PARTIAL,
	MARK_POSITIVE,
	markIcon,
	normalizeMark,
};
