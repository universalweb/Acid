/*
	DESCRIPTION: The key relay for a control that only reports its keys, such
	as a lane board's row or a title bar's move handle. The component emits a
	cancelable event and the keydown loses its default only when a listener
	claims that event, so an unclaimed Escape still reaches the layer stack.
	── USAGE ────────────────────────────────────────────────────────────
	  relayBoardKey(this, domEvent, 'task-card:key', { id, key })
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-10-04
*/
/**
 * Emit a cancelable key relay. Claim the keydown only when a listener
 * claimed the relay.
 * @param {object} host - The component that emits.
 * @param {KeyboardEvent} domEvent - The keydown.
 * @param {string} eventName - Relay name.
 * @param {object} detail - Relay payload.
 * @returns {void}
 */
export function relayBoardKey(host, domEvent, eventName, detail) {
	const delivered = host.emit(eventName, detail, {
		cancelable: true,
	});
	if (delivered === false) {
		domEvent.preventDefault();
	}
}
