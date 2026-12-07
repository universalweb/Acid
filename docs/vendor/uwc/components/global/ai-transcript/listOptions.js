/*
 * The list options a windowed AI session log installs with: ui-ai-transcript,
 * and ui-ai-chat when its transcript is virtual. The rows are windowed: the
 * entries in and near the view are mounted, and the row host's block padding
 * stands in for the rest. Older entries added above, or entries dropped
 * above, keep the reader on the row they were reading (hold). A list reads
 * its options once, when it installs.
 */
import { estimateMessageHeight } from 'uwc/ai-message/estimate.js';
import { isMessageEntry, messageInData } from 'uwc/ai-session-history/envelope.js';
import { isPlainObject } from 'uwc/core/utilities.js';
/**
 * The height an entry row takes before the list measures it. A message is
 * counted from its words by ui-ai-message's estimate. Any other kind has no
 * estimate and keeps estimatedHeight. The list calls it with the owner
 * component as `this`, whose computed style holds the theme's tokens.
 * @param {object} item - A session entry: a bare chat item or an envelope.
 * @param {number} width - The row's width in px.
 * @returns {number} Pixels, or 0 for no estimate.
 */
export function estimateEntryHeight(item, width) {
	if (!isPlainObject(item) || !isMessageEntry(item)) {
		return 0;
	}
	const message = messageInData(item) ? item.data : item;
	if (!isPlainObject(message)) {
		return 0;
	}
	return estimateMessageHeight(message, width, this);
}
export const TRANSCRIPT_LIST = Object.freeze({
	virtual: Object.freeze({
		estimatedHeight: 96,
		overscan: 4,
		estimate: estimateEntryHeight,
		hold: true,
	}),
});
