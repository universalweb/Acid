/*
 * permissions.js — one gate for mutating tools and debug tools.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { isElement, isFunction, noValue } from '../utilities.js';
import { requireElement } from './view/resolve.js';
const granted = new Set();
const elementTokens = new WeakMap();
let policy = null;
let promptHandler = null;
let defaultMutatingPolicy = 'prompt';
let defaultDebugPolicy = 'deny';
let elementSerial = 0;
function elementToken(element) {
	if (!isElement(element)) {
		return '*';
	}
	let token = elementTokens.get(element);
	if (!token) {
		elementSerial += 1;
		token = `element:${elementSerial}`;
		elementTokens.set(element, token);
	}
	return token;
}
function grantKey(sessionId, tool, element) {
	return `${sessionId}|${elementToken(element)}|${tool}`;
}
function grantTarget(target) {
	if (noValue(target)) {
		return null;
	}
	return requireElement(target);
}
export function setPolicy(fn) {
	policy = isFunction(fn) ? fn : null;
}
export function setPrompt(fn) {
	promptHandler = isFunction(fn) ? fn : null;
}
/**
 * Default for `mutating` (starts as `prompt`) or `debug` (starts as `deny`).
 * @param {string} kind - `mutating` or `debug`.
 * @param {string} value - `allow`, `deny` or `prompt`.
 * @returns {void}
 * @throws {TypeError} When `kind` or `value` is not one of those values.
 */
export function setDefaultPolicy(kind, value) {
	if (kind !== 'mutating' && kind !== 'debug') {
		throw new TypeError('kind must be "mutating" or "debug"');
	}
	if (value !== 'allow' && value !== 'deny' && value !== 'prompt') {
		throw new TypeError('value must be "allow", "deny" or "prompt"');
	}
	if (kind === 'mutating') {
		defaultMutatingPolicy = value;
		return;
	}
	defaultDebugPolicy = value;
}
/**
 * Debug tools are omitted from listings while this default is `deny`.
 * @returns {boolean} True when the debug default is `deny`.
 */
export function isDebugDenied() {
	return defaultDebugPolicy === 'deny';
}
/*
 * The element key is this target. The `*` key is a grant with no target,
 * and it covers every target of that tool in the session.
 */
async function settleGrant(action, ctx) {
	const sessionId = ctx?.sessionId;
	const specific = grantKey(sessionId, action.tool, action.element);
	if (granted.has(specific)) {
		return true;
	}
	if (isElement(action.element)) {
		const everyTarget = grantKey(sessionId, action.tool, null);
		if (granted.has(everyTarget)) {
			return true;
		}
	}
	if (!promptHandler) {
		return false;
	}
	const ok = await promptHandler(action, ctx);
	if (ok) {
		granted.add(specific);
	}
	return ok === true;
}
/**
 * Policy function, then the debug default, then non-mutating, then the mutating default.
 * An `allow` from debug continues into the mutating gate. One grant satisfies both.
 * @param {object} action - `tool`, `target` (address as given), `element`, `args`, `mutating`, `debug`.
 * @param {object} ctx - Session. Grants use `ctx.sessionId`. A class instance is kept as given.
 * @returns {Promise<boolean>} Whether the call may run.
 */
export async function check(action, ctx) {
	const decision = policy ? await policy(action, ctx) : null;
	if (decision === 'allow' || decision === true) {
		return true;
	}
	if (decision === 'deny' || decision === false) {
		return false;
	}
	if (action.debug === true && defaultDebugPolicy !== 'allow') {
		if (defaultDebugPolicy === 'deny') {
			return false;
		}
		const settled = await settleGrant(action, ctx);
		if (settled !== true) {
			return false;
		}
	}
	if (action.mutating !== true) {
		return true;
	}
	if (defaultMutatingPolicy === 'allow') {
		return true;
	}
	if (defaultMutatingPolicy === 'deny') {
		return false;
	}
	return settleGrant(action, ctx);
}
/**
 * Remember an approval for `tool` in `sessionId`.
 * @param {string|number} sessionId - Session id.
 * @param {string} tool - Tool name.
 * @param {Element|string|null} [target] - Element, address, or absent for every target.
 * @returns {void}
 * @throws {{code: number, message: string}} When an address does not resolve.
 */
export function grant(sessionId, tool, target) {
	granted.add(grantKey(sessionId, tool, grantTarget(target)));
}
/**
 * Drop an approval recorded by `grant`.
 * @param {string|number} sessionId - Session id.
 * @param {string} tool - Tool name.
 * @param {Element|string|null} [target] - Element, address, or absent for every target.
 * @returns {void}
 * @throws {{code: number, message: string}} When an address does not resolve.
 */
export function revoke(sessionId, tool, target) {
	granted.delete(grantKey(sessionId, tool, grantTarget(target)));
}
export function reset() {
	granted.clear();
}
