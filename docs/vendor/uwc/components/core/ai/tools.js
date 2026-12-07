/*
 * tools.js — scoped tools, the built-in tools, and the one call gate.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import {
	isElement,
	isFunction,
	isNull,
	isObject,
	isPlainObject,
	isString,
	isUndefined,
	noValue,
} from '../utilities.js';
import { act, ACTION_VERBS } from './actions.js';
import { ERROR_CODES, invalidParams, makeError } from './errors.js';
import { get, invoke, set } from './members.js';
import { check, isDebugDenied } from './permissions.js';
import {
	defineGlobalTool,
	defineInstanceTool,
	defineTagTool,
	describeTool,
	getTools,
} from './registry.js';
import { find as findNodes, inspect, map } from './view/read.js';
import { requireElement } from './view/resolve.js';
import { paintHighlight } from './visual.js';
const TARGET_SCHEMA = {
	type: 'string',
	description: 'Address from map or find, such as view.main.save, or #id.',
};
const FROM_SCHEMA = {
	type: 'number',
	description: 'Index of the first child to list. Default 0.',
};
const LIMIT_SCHEMA = {
	type: 'number',
	description: 'How many children to list. Default 40.',
};
const BUDGET_SCHEMA = {
	type: 'number',
	description: 'Characters to spend opening nested containers.',
};
const FANOUT_SCHEMA = {
	type: 'number',
	description: 'A container with more children than this is not opened. Default 24.',
};
/**
 * Register a tool at global, tag, or instance scope.
 * @param {string} toolName - Tool name.
 * @param {object} def - Description, schema, handler, and flags.
 * @param {string|Element} [scope] - `global`, `tag:<tagname>`, or an element.
 * @returns {Function} Unregister function.
 */
export function defineTool(toolName, def, scope) {
	if (!isString(toolName) || !toolName.trim()) {
		throw new TypeError('toolName must be a non-empty string');
	}
	if (!isPlainObject(def) || !isFunction(def.handler)) {
		throw new TypeError('tool definition requires a handler function');
	}
	if (scope === 'global' || noValue(scope)) {
		return defineGlobalTool(toolName, def);
	}
	if (isString(scope) && scope.startsWith('tag:')) {
		return defineTagTool(scope.slice(4), toolName, def);
	}
	if (isElement(scope)) {
		return defineInstanceTool(scope, toolName, def);
	}
	throw new TypeError('scope must be "global", "tag:<tagname>", or a component instance');
}
function listedElement(target) {
	if (isUndefined(target) || isNull(target)) {
		return null;
	}
	return requireElement(target);
}
function contextOf(ctx) {
	if (isObject(ctx)) {
		return ctx;
	}
	return {};
}
/**
 * Global tools, plus the target's own tools when a target is given.
 * Debug tools are omitted while the debug default is `deny`.
 * @param {Element|string} [target] - Element or address. Absent lists globals only.
 * @returns {object[]} `{ name, description, inputSchema, mutating }`.
 * @throws {{code: number, message: string}} When a provided target does not resolve.
 */
export function listTools(target) {
	const element = listedElement(target);
	const merged = getTools(element);
	const hideDebug = isDebugDenied();
	const out = [];
	for (const [
		toolName,
		def,
	] of merged) {
		if (hideDebug && def.debug === true) {
			continue;
		}
		out.push(describeTool(def, toolName));
	}
	return out;
}
function methodNotFound(toolName, hasTarget) {
	if (hasTarget) {
		return makeError(ERROR_CODES.methodNotFound, `${toolName} is not a tool of this target — call tools with the target`);
	}
	return makeError(ERROR_CODES.methodNotFound, `${toolName} is not a global tool — pass a target, or call tools`);
}
function denied(toolName) {
	return makeError(ERROR_CODES.unauthorized, `${toolName} denied by the permission policy`);
}
function requireTarget(target) {
	if (!isElement(target)) {
		throw invalidParams('target is required');
	}
}
/**
 * Run one tool. No `args.target` sees global tools only.
 * @param {string} toolName - Tool name.
 * @param {object} [args] - Tool arguments. `target` is an element or an address.
 * @param {object} [ctx] - Session context. Grants read `sessionId`.
 * @returns {Promise<*>} Handler result, or null when the handler returns nullish.
 * @throws {{code: number, message: string}} notFound, methodNotFound, unauthorized, or the handler's error.
 */
export async function callTool(toolName, args = {}, ctx = {}) {
	const safeArgs = isPlainObject(args) ? args : {};
	const safeCtx = contextOf(ctx);
	const hasTarget = !isUndefined(safeArgs.target) && !isNull(safeArgs.target);
	let element = null;
	let def = null;
	if (hasTarget) {
		element = requireElement(safeArgs.target);
		def = getTools(element).get(toolName) ?? null;
	} else {
		def = getTools(null).get(toolName) ?? null;
	}
	if (!def) {
		throw methodNotFound(toolName, hasTarget);
	}
	let mutating = false;
	if (isFunction(def.mutating)) {
		mutating = def.mutating(safeArgs) === true;
	} else {
		mutating = def.mutating === true;
	}
	const allowed = await check({
		tool: toolName,
		target: hasTarget ? safeArgs.target : null,
		element,
		args: safeArgs,
		mutating,
		debug: def.debug === true,
	}, safeCtx);
	if (allowed !== true) {
		throw denied(toolName);
	}
	const result = await def.handler({
		target: element,
		args: safeArgs,
		ctx: safeCtx,
	});
	return result ?? null;
}
function pageOpts(args) {
	return {
		from: args?.from,
		limit: args?.limit,
		budget: args?.budget,
		fanout: args?.fanout,
	};
}
function handleMap({
	target, args,
}) {
	return map(target, pageOpts(args));
}
function handleInspect({
	target, args,
}) {
	return inspect(target, pageOpts(args));
}
function handleFind({
	target, args,
}) {
	const query = args?.query;
	if (!isString(query)) {
		throw invalidParams('query is required');
	}
	return findNodes(query, target);
}
function actIsMutating(args) {
	const action = args?.action;
	return action !== 'focus' && action !== 'blur' && action !== 'scroll';
}
function handleAct({
	target, args,
}) {
	requireTarget(target);
	return act(target, args?.action, args?.value);
}
function handleHighlight({
	target, args,
}) {
	requireTarget(target);
	paintHighlight(target, {
		duration: args?.duration,
		color: args?.color,
	});
	return {
		ok: true,
	};
}
function handleGet({
	target, args,
}) {
	requireTarget(target);
	return get(target, args?.path);
}
function handleSet({
	target, args,
}) {
	requireTarget(target);
	if (!isString(args?.path) || args.path.length === 0) {
		throw invalidParams('path is required');
	}
	return set(target, args.path, args.value);
}
function handleInvoke({
	target, args,
}) {
	requireTarget(target);
	if (!isString(args?.path) || args.path.length === 0) {
		throw invalidParams('path is required');
	}
	return invoke(target, args.path, args?.args);
}
function handleTools({ args }) {
	return listTools(args?.target);
}
function handleCall({
	args, ctx,
}) {
	const toolName = args?.tool;
	if (!isString(toolName) || toolName.length === 0) {
		throw invalidParams('tool is required');
	}
	const inner = isPlainObject(args?.args) ? args.args : {};
	return callTool(toolName, {
		...inner,
		target: args?.target,
	}, ctx);
}
defineGlobalTool('map', {
	description: 'Compact JSON tree of the page, or of target. Join the keys with a dot to get an address (view.main.save) and pass it as target to any tool. A value reads `word flags: label`; `$` is a container\'s own descriptor; `word N > a, b, +M` is a container that is not opened (map it to open it); `tools=a,b` names tools of that node (run one with call); `+` counts the children after this page (pass from to read on).',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
			from: FROM_SCHEMA,
			limit: LIMIT_SCHEMA,
			budget: BUDGET_SCHEMA,
			fanout: FANOUT_SCHEMA,
		},
	},
	mutating: false,
	handler: handleMap,
});
defineGlobalTool('inspect', {
	description: 'The same tree for one target, with its content: text, the value of each control after ` = `, select options in brackets, and `?` for a component\'s description. Use it after map to read one region.',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
			from: FROM_SCHEMA,
			limit: LIMIT_SCHEMA,
			budget: BUDGET_SCHEMA,
			fanout: FANOUT_SCHEMA,
		},
	},
	mutating: false,
	handler: handleInspect,
});
defineGlobalTool('find', {
	description: 'Nodes whose name, word or text contains query, without case, as { address: descriptor }. At most 30; `+` counts the rest.',
	inputSchema: {
		type: 'object',
		properties: {
			query: {
				type: 'string',
			},
			target: TARGET_SCHEMA,
		},
		required: ['query'],
	},
	mutating: false,
	handler: handleFind,
});
defineGlobalTool('act', {
	description: 'One user action on target: click, fill (value is the text), select (value is an option\'s label or value, or a list of them), check, uncheck, focus, blur, scroll, submit, press (value is a key name such as Enter). Returns { ok: true, address, $ } once the page has rendered: address is where target is now (a title above it may have changed; null when the view has no row for it any more) and `$` is its descriptor after the action.',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
			action: {
				type: 'string',
				enum: ACTION_VERBS,
			},
			value: {
				anyOf: [
					{
						type: 'string',
					},
					{
						type: 'array',
						items: {
							type: 'string',
						},
					},
				],
			},
		},
		required: [
			'target',
			'action',
		],
	},
	mutating: actIsMutating,
	handler: handleAct,
});
defineGlobalTool('highlight', {
	description: 'Outlines target on the page so the user can see it. Returns { ok: true }.',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
			duration: {
				type: 'number',
			},
			color: {
				type: 'string',
			},
		},
		required: ['target'],
	},
	mutating: false,
	handler: handleHighlight,
});
defineGlobalTool('tools', {
	description: 'Tools of target: the global ones, then its own. With no target, the global tools. A map entry lists a node\'s own tools after `tools=`.',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
		},
	},
	mutating: false,
	handler: handleTools,
});
defineGlobalTool('call', {
	description: 'Runs one tool that tools lists for target, with args. The tool\'s own permission class applies.',
	inputSchema: {
		type: 'object',
		properties: {
			tool: {
				type: 'string',
			},
			target: TARGET_SCHEMA,
			args: {
				type: 'object',
			},
		},
		required: ['tool'],
	},
	mutating: false,
	handler: handleCall,
});
defineGlobalTool('get', {
	description: 'Developer view of target. With no path: `$` its tag, `?` its description, state, method signatures, attributes, events, and `up`, the components around it. With a dotted path (state.items.0): that value. Each leading ^ first moves to the enclosing component (^state).',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
			path: {
				type: 'string',
			},
		},
		required: ['target'],
	},
	mutating: false,
	debug: true,
	handler: handleGet,
});
defineGlobalTool('set', {
	description: 'Assigns value at a dotted property path of target (state.open). Each leading ^ first moves to the enclosing component. Returns { ok: true, address, $ } like act.',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
			path: {
				type: 'string',
			},
			value: {},
		},
		required: [
			'target',
			'path',
			'value',
		],
	},
	mutating: true,
	debug: true,
	handler: handleSet,
});
defineGlobalTool('invoke', {
	description: 'Calls the method at a dotted path of target with args, an array, and returns its result. Each leading ^ first moves to the enclosing component.',
	inputSchema: {
		type: 'object',
		properties: {
			target: TARGET_SCHEMA,
			path: {
				type: 'string',
			},
			args: {
				type: 'array',
			},
		},
		required: [
			'target',
			'path',
		],
	},
	mutating: true,
	debug: true,
	handler: handleInvoke,
});
