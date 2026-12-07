/*
 * registry.js — global, tag and instance tool maps.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import {
	isFunction,
	isObject,
	isPlainObject,
} from '../utilities.js';
const tagTools = new Map();
const instanceTools = new WeakMap();
const globalTools = new Map();
export function defineGlobalTool(toolName, def) {
	globalTools.set(toolName, def);
	return () => {
		if (globalTools.get(toolName) === def) {
			globalTools.delete(toolName);
		}
	};
}
export function defineTagTool(tag, toolName, def) {
	const key = String(tag).toLowerCase();
	let map = tagTools.get(key);
	if (!map) {
		map = new Map();
		tagTools.set(key, map);
	}
	map.set(toolName, def);
	return () => {
		const current = tagTools.get(key);
		if (current?.get(toolName) === def) {
			current.delete(toolName);
		}
	};
}
export function defineInstanceTool(component, toolName, def) {
	let map = instanceTools.get(component);
	if (!map) {
		map = new Map();
		instanceTools.set(component, map);
	}
	map.set(toolName, def);
	return () => {
		const current = instanceTools.get(component);
		if (current?.get(toolName) === def) {
			current.delete(toolName);
		}
	};
}
function mergeToolMap(target, source) {
	if (!source) {
		return;
	}
	for (const [
		toolName,
		def,
	] of source) {
		target.set(toolName, def);
	}
}
function mergeToolObject(target, source) {
	if (!isPlainObject(source)) {
		return;
	}
	const names = Object.keys(source);
	const nameCount = names.length;
	for (let index = 0; index < nameCount; index++) {
		const toolName = names[index];
		target.set(toolName, source[toolName]);
	}
}
function hasPlainEntry(source) {
	if (!isPlainObject(source)) {
		return false;
	}
	for (const key in source) {
		if (Object.hasOwn(source, key)) {
			return true;
		}
	}
	return false;
}
/**
 * True when the element has a static, tag, or instance tool.
 * Reads the three stores in place and builds no merged map.
 * @param {Element} element - Any element.
 * @returns {boolean} Whether a tool of its own is registered.
 */
export function hasOwnTools(element) {
	if (!isObject(element)) {
		return false;
	}
	if (hasPlainEntry(element.constructor?.aiTools)) {
		return true;
	}
	const tagged = tagTools.get(element.localName);
	if (tagged?.size > 0) {
		return true;
	}
	const owned = instanceTools.get(element);
	return owned?.size > 0;
}
function mergeOwnTools(target, component) {
	mergeToolObject(target, component.constructor?.aiTools);
	mergeToolMap(target, tagTools.get(component.localName));
	mergeToolMap(target, instanceTools.get(component));
}
export function getOwnTools(component) {
	const merged = new Map();
	if (!component) {
		return merged;
	}
	mergeOwnTools(merged, component);
	return merged;
}
export function getTools(component) {
	const merged = new Map();
	mergeToolMap(merged, globalTools);
	if (!component) {
		return merged;
	}
	mergeOwnTools(merged, component);
	return merged;
}
/**
 * Descriptor a listing returns for one tool.
 * @param {object} def - Registered definition.
 * @param {string} toolName - Tool name.
 * @returns {object} `name`, `description`, `inputSchema`, `mutating`, and `debug` when set.
 */
export function describeTool(def, toolName) {
	const descriptor = {
		name: toolName,
		description: def.description ?? '',
		inputSchema: def.inputSchema ?? {
			type: 'object',
		},
		mutating: def.mutating === true || isFunction(def.mutating),
	};
	if (def.debug === true) {
		descriptor.debug = true;
	}
	return descriptor;
}
