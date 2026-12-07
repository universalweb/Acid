/*
 * component.js — el.ai, the AI view of one component. One getter on the
 * WebComponent prototype hands each host its own ComponentAi, made the first
 * time an agent asks and kept while the host lives, so a component no agent
 * reads pays nothing. Paths are relative to the host, and nothing here runs
 * on connect or disconnect. Every AI method sits under this one name, so it
 * claims one name on a component instead of one per method.
 * Author: Universal Web
 * Date: 2026-11-24
 */
import { act } from './actions.js';
import { notFound } from './errors.js';
import { pictureOf } from './picture.js';
import { defineTool, listTools } from './tools.js';
import { inspect, map } from './view/read.js';
import { resolve } from './view/resolve.js';
const facades = new WeakMap();
/**
 * The element a path names from the host. A falsy path is the host.
 * @param {Element} host - The element the path starts from.
 * @param {string} [path] - Address relative to the host.
 * @returns {Element} The element.
 * @throws {{code: number, message: string}} When the path does not resolve.
 */
function pathTarget(host, path) {
	if (!path) {
		return host;
	}
	const element = resolve(path, host);
	if (!element) {
		throw notFound(path);
	}
	return element;
}
/**
 * The AI view of one element: its map, a detail view, a verb, its tools and
 * its own tools. Read through `el.ai` on a component, or `aiOf(element)`
 * for any element.
 */
export class ComponentAi {
	/**
	 * A view of one element.
	 * @param {Element} host - The element this view reads.
	 */
	constructor(host) {
		this.host = host;
	}
	/**
	 * Map of the host. Keys are relative to it.
	 * @param {object} [opts] - `from`, `limit`, `budget`, `fanout`.
	 * @returns {object} Plain JSON tree.
	 */
	map(opts) {
		return map(this.host, opts);
	}
	/**
	 * Detail view of the host, or of `path` resolved from it.
	 * @param {string} [path] - Address relative to the host. Absent reads the host.
	 * @param {object} [opts] - `from`, `limit`, `budget`, `fanout`.
	 * @returns {Promise<object>} Plain JSON tree.
	 * @throws {{code: number, message: string}} When `path` does not resolve.
	 */
	inspect(path, opts) {
		return inspect(pathTarget(this.host, path), opts);
	}
	/**
	 * Run a DOM-like verb on the node `path` names, relative to the host. A
	 * falsy `path` acts on the host. The address in the result is absolute,
	 * from the document body.
	 * @param {string} [path] - Address relative to the host. Absent acts on the host.
	 * @param {string} action - Verb.
	 * @param {string|string[]} [value] - Verb argument.
	 * @returns {Promise<{ok: true, address: string|null, $?: string}>} Where the target is after the action.
	 * @throws {{code: number, message: string}} When `path` does not resolve, or the verb does not apply.
	 */
	act(path, action, value) {
		return act(pathTarget(this.host, path), action, value);
	}
	/**
	 * Descriptors of the global tools plus the host's own.
	 * @returns {object[]} `{ name, description, inputSchema, mutating }`.
	 */
	tools() {
		return listTools(this.host);
	}
	/**
	 * Register a tool on the host.
	 * @param {string} toolName - Tool name.
	 * @param {object} def - Tool definition (`handler`, `description`, `inputSchema`, `mutating`).
	 * @returns {Function} Unregister function.
	 */
	defineTool(toolName, def) {
		return defineTool(toolName, def, this.host);
	}
	/**
	 * A picture of the host as it shows now. The picture module loads the
	 * first time an agent asks. Pass `as: 'dataUrl'` for a string an agent
	 * can carry; the default is a Blob.
	 * @param {object} [options] - padding, background, scale, mediaType, quality, as.
	 * @returns {Promise<object>} { ok: true, blob, width, height, scale, mediaType, skipped, url? } or { ok: false, error, message }.
	 */
	picture(options) {
		return pictureOf(this.host, options);
	}
}
/**
 * The AI view of an element, made once and kept while the element lives.
 * @param {Element} host - Any element.
 * @returns {ComponentAi} Its view.
 */
export function aiOf(host) {
	let facade = facades.get(host);
	if (!facade) {
		facade = new ComponentAi(host);
		facades.set(host, facade);
	}
	return facade;
}
/*
 * The one AI name on the WebComponent prototype. A getter, so base.js lays it
 * on with Object.defineProperties: Object.assign would read it, not copy it.
 */
export const aiGetters = {
	ai: {
		configurable: true,
		get() {
			return aiOf(this);
		},
	},
};
