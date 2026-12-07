/*
	The session envelope rules (SCHEMA.md). ui-ai-session-entry routes a row
	with them, ui-ai-chat builds its model payload with them, and
	ui-ai-export writes its markdown with them. No kind is a message, and so
	is a body kind of html or text: a live chat item is bare (role, author,
	content), and a `kind: 'message'` envelope keeps those fields in data.
	html tells ui-ai-message to paint content as markup.
*/
import { isPlainObject } from 'uwc/core/utilities.js';
const MESSAGE_BODY_KIND = new Set([
	'html',
	'text',
]);
export function isMessageBodyKind(kind) {
	return MESSAGE_BODY_KIND.has(kind);
}
export function isMessageEntry(entry) {
	const kind = entry.kind;
	return !kind || kind === 'message' || isMessageBodyKind(kind);
}
/**
 * Whether a message keeps its body in data. A `kind: 'message'` envelope
 * does, and so does an entry with neither author nor content of its own. A
 * bare chat item carries its body on itself.
 * @param {object} entry - a bare chat item or a message envelope
 * @returns {boolean} true when author and content live in data
 */
export function messageInData(entry) {
	return entry.kind === 'message' || (entry.author === undefined && entry.content === undefined);
}
/**
 * The role and content of one message. `role` is the payload key and
 * `author` the display key; a bare item carries them on itself and an
 * envelope carries `author` in data.
 * @param {object} entry - a bare chat item or a message envelope
 * @returns {{ role: string, content: string }} the turn
 */
export function messageTurn(entry) {
	const data = isPlainObject(entry.data) ? entry.data : {};
	return {
		role: entry.role ?? entry.author ?? data.author ?? '',
		content: entry.content ?? data.content ?? '',
	};
}
