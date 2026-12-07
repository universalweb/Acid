/*
	DESCRIPTION: The press rules a launcher tile and a launcher row share.
	An item navigates or spawns. An explicit action wins; otherwise an item
	with a safe link navigates and one without spawns. A navigate item with a
	safe link draws a real <a>, so the browser or the app router follows it;
	every other press is a <button> that only reports the pick. The glyph
	says which the item does, and both children report the same payload.
	Author: Universal Web
	Date: 2026-11-01
*/
import { linkHref } from 'uwc/core/net/url.js';
/**
 * What a press on the item does.
 * @param {object} state - The tile's or the row's state.
 * @returns {'navigate'|'spawn'} The action.
 */
export function navAction(state) {
	const action = state.action;
	if (action === 'navigate' || action === 'spawn') {
		return action;
	}
	if (linkHref(state.href) === '') {
		return 'spawn';
	}
	return 'navigate';
}
/**
 * The link the item draws, or '' when it draws a button: a spawn item, a
 * disabled item, or a navigate item with no safe link (the app routes it by id).
 * @param {object} state - The tile's or the row's state.
 * @returns {string} The safe href, or ''.
 */
export function navLinkHref(state) {
	if (state.disabled === true || navAction(state) !== 'navigate') {
		return '';
	}
	return linkHref(state.href);
}
/**
 * A link that opens a new tab does not hand the new page this one.
 * @param {object} state - The tile's or the row's state.
 * @returns {string|undefined} The rel, or nothing.
 */
export function navLinkRel(state) {
	if (state.target === '_blank') {
		return 'noopener noreferrer';
	}
	return undefined;
}
/**
 * The corner glyph: an arrow that goes, or a plus that makes.
 * @param {object} state - The tile's or the row's state.
 * @returns {string} The lucide name.
 */
export function navGlyph(state) {
	if (navAction(state) === 'spawn') {
		return 'plus';
	}
	return 'arrow-up-right';
}
/**
 * The page the reader is on. False removes the attribute.
 * @param {object} state - The tile's or the row's state.
 * @returns {'page'|false} The aria-current token.
 */
export function navCurrent(state) {
	if (state.current === true) {
		return 'page';
	}
	return false;
}
/**
 * The select payload. item carries the item's own fields, never the flags
 * the panel lays over a row.
 * @param {object} state - The tile's or the row's state.
 * @returns {{ id: string, action: string, href: string, item: object }} The payload.
 */
export function navSelectData(state) {
	return {
		id: state.itemId,
		action: navAction(state),
		href: navLinkHref(state),
		item: {
			id: state.itemId,
			label: state.label,
			icon: state.icon,
			description: state.description,
			href: state.href,
			target: state.target,
			action: state.action,
			badge: state.badge,
			disabled: state.disabled,
		},
	};
}
