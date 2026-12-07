/*
	DESCRIPTION: The JSON plumbing the socket-shaped AI transports share (the
	WebSocket transport, the WebRTC data channel, and WebRTC signaling): JSON in
	with a logged parse failure, a JSON-RPC 2.0 call answered through the session
	and replied on the transport, and JSON out with a logged send failure. Each
	transport keeps its own connection lifecycle and checks that its socket or
	channel is open before it calls sendJson.
*/
import { defaultLogger } from '../../debug/logger.js';
/**
 * Parse one text frame.
 * @param {string} data - Frame text.
 * @param {string} logTag - Logger tag of the calling transport.
 * @returns {*} The parsed value, or null when the frame is not JSON.
 */
export function parseJson(data, logTag) {
	try {
		return JSON.parse(data);
	} catch (error) {
		defaultLogger.warn(logTag, 'parse error', error);
		return null;
	}
}
/**
 * Answer one inbound frame. Only a JSON-RPC 2.0 call (a message with a method)
 * is dispatched; its reply goes back through transport.send.
 * @param {{session: object|null, send: Function}} transport - The receiving transport.
 * @param {string} data - Frame text.
 * @param {string} logTag - Logger tag of the transport.
 * @returns {Promise<void>} Settles once the reply, if any, is sent.
 */
export async function answerJsonRpc(transport, data, logTag) {
	const message = parseJson(data, logTag);
	if (message?.jsonrpc !== '2.0' || !message.method) {
		return;
	}
	const reply = await transport.session?.request(message);
	if (reply) {
		transport.send(reply);
	}
}
/**
 * Serialize and send one message on an open socket or data channel.
 * @param {{send: Function}} target - WebSocket or RTCDataChannel, already open.
 * @param {object} message - Message to serialize.
 * @param {string} logTag - Logger tag of the transport.
 * @returns {boolean} Whether the message went out.
 */
export function sendJson(target, message, logTag) {
	try {
		target.send(JSON.stringify(message));
		return true;
	} catch (error) {
		defaultLogger.warn(logTag, 'send error', error);
		return false;
	}
}
