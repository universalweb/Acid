/*
	DESCRIPTION: Event handlers a template binds as they are. A control that
	sits inside a larger target (a button in a card, a row in a toast) keeps
	its press from the target's own listeners with stopEvent. These are plain
	functions, not component methods: events.js folds every export of its own
	onto the component, and these stay off it.
	── USAGE ────────────────────────────────────────────────────────────
	  import { stopEvent } from '../../core/events/handlers.js';
	  <ui-check-button @click=${stopEvent} @pointerdown=${stopEvent}></ui-check-button>
	  handleDescClick(domEvent) { stopEvent(domEvent); … }
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-10-26
*/
/**
 * Stop an event where it is. Its default action still runs, and so does
 * every other listener on the same element.
 * @param {Event} domEvent - The event.
 * @returns {void}
 */
export function stopEvent(domEvent) {
	domEvent.stopPropagation();
}
