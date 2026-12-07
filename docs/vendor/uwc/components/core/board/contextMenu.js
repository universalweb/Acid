/*
 * When a right-click on a lane board keeps the browser's own menu. The board
 * draws a menu for a card and for a lane, but a field keeps the menu that
 * pastes and spell-checks, and selected text keeps the one that copies it.
 * A card and a lane ask keepsNativeMenu before they claim the click.
 *
 * Name: board/contextMenu
 * Author: Thomas Marchi
 * Date: 2026-11-05
 */
import { keyOrigin } from '../media/mediaTransport.js';
import { isEditableTarget } from '../utilities.js';
/**
 * Whether a right-click or a menu key keeps the browser's own menu: it
 * started on a field, or the page holds selected text.
 * @param {Event} domEvent - The contextmenu or keydown event.
 * @returns {boolean} True when the board leaves the event alone.
 */
export function keepsNativeMenu(domEvent) {
	if (isEditableTarget(keyOrigin(domEvent))) {
		return true;
	}
	return String(globalThis.getSelection?.() ?? '').trim() !== '';
}
