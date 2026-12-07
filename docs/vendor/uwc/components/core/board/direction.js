/*
 * Right to left on a lane board. A board's rtl turns its words: titles,
 * descriptions, labels and fields run right to left, and the lanes run from
 * the right edge. The rows that carry controls (a toolbar, a lane's head and
 * card bar, a card's tools) keep their left-to-right order, so every icon
 * stays where it sits on a left-to-right board. Such a row takes
 * stripDirection as its dir. A text inside it, and a menu that opens from
 * it, takes wordsDirection, so its words still run right to left. A native
 * field takes fieldDirection: rtl while those words do, else auto. An empty
 * field with dir auto resolves to ltr even inside an rtl parent, and a field
 * in a row that stripDirection makes ltr cannot inherit the board's direction.
 * The board passes its direction down as textDir: 'rtl', or '' to inherit.
 * A board whose rtl is off follows its page, so a right-to-left page mirrors
 * the board whole.
 *
 * Name: board/direction
 * Author: Thomas Marchi
 * Date: 2026-11-06
 */
/**
 * The dir a row of controls takes: ltr while the words run right to left, so
 * its icons keep their places, else none.
 * @param {string} textDir - The board's text direction: 'rtl' or ''.
 * @returns {string|null} 'ltr', or null to inherit.
 */
export function stripDirection(textDir) {
	return textDir === 'rtl' ? 'ltr' : null;
}
/**
 * The dir a text inside a row of controls takes: rtl while the board's words
 * run right to left, else none.
 * @param {string} textDir - The board's text direction: 'rtl' or ''.
 * @returns {string|null} 'rtl', or null to inherit.
 */
export function wordsDirection(textDir) {
	return textDir === 'rtl' ? 'rtl' : null;
}
/**
 * The dir a native field takes. rtl while the board's words run right to
 * left, else auto. The field has to name it: an empty dir auto field
 * resolves to ltr even inside an rtl parent, and a field in a row that
 * stripDirection makes ltr cannot inherit the board's direction.
 * @param {string} textDir - The board's text direction: 'rtl' or ''.
 * @returns {string} 'rtl' or 'auto'.
 */
export function fieldDirection(textDir) {
	if (wordsDirection(textDir) === 'rtl') {
		return 'rtl';
	}
	return 'auto';
}
