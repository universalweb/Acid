/*
 * webmcp.js — publish each global tool as one MCP tool.
 * Author: Universal Web
 * Date: 2026-10-11
 *
 * `execute` calls `ai.call` on the session, so the permission gate still runs.
 * Tag and instance tools need a target and stay reachable only through `ai.call`.
 * `publishAll()` may be called again after tools are defined or the debug default changes; names already registered are skipped.
 */
import { defaultLogger } from '../../debug/logger.js';
import { isFunction, isTypeUndefined } from '../../utilities.js';
import { listTools } from '../tools.js';
function noopUnregister() {}
function detectMcp() {
	if (isTypeUndefined(typeof navigator)) {
		return null;
	}
	if (navigator.mcp) {
		return navigator.mcp;
	}
	if (globalThis.mcp) {
		return globalThis.mcp;
	}
	return null;
}
export class WebMCPTransport {
	constructor({
		siteName, autoPublish = true,
	} = {}) {
		this.siteName = siteName ?? globalThis.location?.hostname ?? 'site';
		this.autoPublish = autoPublish;
		this.registered = new Map();
		this.session = null;
		this.mcp = null;
	}
	isAvailable() {
		return detectMcp() !== null;
	}
	start(session) {
		this.session = session;
		this.mcp = detectMcp();
		if (!this.mcp) {
			defaultLogger.warn('ai-mcp', 'navigator.mcp unavailable; transport idle');
			return;
		}
		if (this.autoPublish) {
			this.publishAll();
		}
	}
	publishAll() {
		const listed = listTools();
		const toolCount = listed.length;
		for (let index = 0; index < toolCount; index++) {
			this.publishEntry(listed[index]);
		}
	}
	publishEntry(entry) {
		const key = entry.name;
		if (this.registered.has(key)) {
			return;
		}
		const toolName = entry.name;
		const descriptor = {
			name: toolName,
			description: entry.description,
			inputSchema: entry.inputSchema,
			annotations: {
				mutating: entry.mutating === true,
			},
		};
		/* The executor arrow is the MCP-forced callback shape — a thin forward
		   to ai.call on the session. */
		descriptor.execute = async (args) => {
			return this.invokeCall(toolName, args);
		};
		const unregister = this.mcp.registerTool ? this.mcp.registerTool(descriptor) : this.mcp.tools?.register?.(descriptor);
		if (isFunction(unregister)) {
			this.registered.set(key, unregister);
		} else if (unregister && isFunction(unregister.unregister)) {
			this.registered.set(key, () => {
				return unregister.unregister();
			});
		} else {
			this.registered.set(key, noopUnregister);
		}
	}
	async invokeCall(toolName, args) {
		const reply = await this.session.request({
			jsonrpc: '2.0',
			id: `mcp:${toolName}:${Date.now().toString(36)}`,
			method: 'ai.call',
			params: {
				tool: toolName,
				args: args ?? {},
			},
		});
		if (reply?.error) {
			throw new Error(reply.error.message);
		}
		return reply?.result ?? null;
	}
	/*
	 * Third-party unregister callbacks (browser-agent MCP surface) are
	 * uncheckable external code — best-effort teardown, warn and continue.
	 */
	safeUnregister(unregister) {
		try {
			unregister();
		} catch (error) {
			defaultLogger.warn('ai-mcp', 'unregister error', error);
		}
	}
	notify() {
		// MCP clients pull tool/resource lists; nothing to push here yet.
	}
	stop() {
		for (const unregister of this.registered.values()) {
			this.safeUnregister(unregister);
		}
		this.registered.clear();
		this.mcp = null;
		this.session = null;
	}
}
export function getMcpToolDescriptors() {
	return listTools();
}
export { detectMcp };
