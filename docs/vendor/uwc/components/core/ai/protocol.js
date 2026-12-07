/*
 * protocol.js — JSON-RPC dispatch for ai.tools, ai.call and ai.ping.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { isFunction, isString } from '../utilities.js';
import { ERROR_CODES, invalidParams, makeError } from './errors.js';
import { callTool, listTools } from './tools.js';
export { ERROR_CODES, makeError };
function handleTools(params) {
	return listTools(params?.target);
}
async function handleCall(params, ctx) {
	const toolName = params?.tool;
	if (!isString(toolName) || toolName.length === 0) {
		throw invalidParams('tool is required');
	}
	return callTool(toolName, params?.args ?? {}, ctx);
}
function handlePing() {
	return {
		t: Date.now(),
	};
}
/*
 * Method registry as a Map so registerMethod's cleanup can use map.delete()
 * instead of the `delete` keyword (V8 deopt). Built-in handlers are inserted
 * up front; user-registered methods append.
 */
const handlers = new Map();
handlers.set('ai.tools', handleTools);
handlers.set('ai.call', handleCall);
handlers.set('ai.ping', handlePing);
export function registerMethod(methodName, handler) {
	if (!isString(methodName) || !isFunction(handler)) {
		throw new TypeError('registerMethod requires (methodName, handler)');
	}
	handlers.set(methodName, handler);
	return () => {
		if (handlers.get(methodName) === handler) {
			handlers.delete(methodName);
		}
	};
}
export function getMethod(methodName) {
	return handlers.get(methodName) ?? null;
}
export async function dispatch(message, ctx = {}) {
	const id = message?.id ?? null;
	if (!message || message.jsonrpc !== '2.0' || !isString(message.method)) {
		return {
			jsonrpc: '2.0',
			id,
			error: makeError(ERROR_CODES.invalidRequest, 'Invalid JSON-RPC request'),
		};
	}
	const handler = handlers.get(message.method);
	if (!handler) {
		return {
			jsonrpc: '2.0',
			id,
			error: makeError(ERROR_CODES.methodNotFound, `Unknown method ${message.method}`),
		};
	}
	try {
		const result = await handler(message.params ?? {}, ctx);
		if (id === null || id === undefined) {
			return null;
		}
		return {
			jsonrpc: '2.0',
			id,
			result: result ?? null,
		};
	} catch (error) {
		if (error && typeof error.code === 'number' && isString(error.message)) {
			return {
				jsonrpc: '2.0',
				id,
				error,
			};
		}
		return {
			jsonrpc: '2.0',
			id,
			error: makeError(ERROR_CODES.internal, error?.message ?? 'Internal error'),
		};
	}
}
