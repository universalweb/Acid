/*
 * A lock toggle's glyph shows the state it is in: a closed lock while locked,
 * an open one while not. Its label says what a press does. The card, the
 * column and the board lock share this one mapping, and the card and column
 * tool strips share one lock item, so a locked card reads as a locked lane.
 */
/**
 * The icon for a lock toggle.
 * @param {boolean} locked - Whether the thing is locked now.
 * @returns {string} A ui-icon name: lock, or lock-open.
 */
export function lockGlyph(locked) {
	return locked === true ? 'lock' : 'lock-open';
}
/**
 * A tool strip's lock toggle: pressed and in the warning tone while locked.
 * @param {boolean} locked - Whether the thing is locked now.
 * @param {string} tooltip - What a press does, in the caller's words.
 * @returns {{id: string, icon: string, size: string, tooltip: string, pressed: boolean, tone: string}} The toolbar item.
 */
export function lockToolItem(locked, tooltip) {
	const isLocked = locked === true;
	return {
		id: 'lock',
		icon: lockGlyph(isLocked),
		size: 'sm',
		tooltip,
		pressed: isLocked,
		tone: isLocked ? 'warning' : '',
	};
}
