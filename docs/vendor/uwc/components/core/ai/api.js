/*
 * api.js — public AI surface. Named exports only.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { pictureOf } from './picture.js';
import { resolve, targetElement } from './view/resolve.js';
import { paintHighlight } from './visual.js';
export { act } from './actions.js';
export { host } from './host.js';
export { get, invoke, set } from './members.js';
export {
	grant, revoke, setDefaultPolicy, setPolicy, setPrompt,
} from './permissions.js';
export { callTool as call, defineTool, listTools as tools } from './tools.js';
export {
	addressOf, find, inspect, map,
} from './view/read.js';
export { resolve };
/**
 * Outline an element. Returns a function that removes the outline.
 * @param {Element|string} target - Element or address.
 * @param {object} [opts] - `duration` and `color`.
 * @returns {Function} Dispose function.
 * @throws {{code: number, message: string}} When the address does not resolve.
 */
export function highlight(target, opts) {
	return paintHighlight(targetElement(target), opts ?? {});
}
/**
 * A picture of an element as it shows now (core/picture).
 * @param {Element|string} target - Element or address.
 * @param {object} [opts] - padding, background, scale, mediaType, quality, as.
 * @returns {Promise<object>} The picture, or { ok: false, error, message }.
 * @throws {{code: number, message: string}} When the address does not resolve.
 */
export function picture(target, opts) {
	return pictureOf(targetElement(target), opts);
}
