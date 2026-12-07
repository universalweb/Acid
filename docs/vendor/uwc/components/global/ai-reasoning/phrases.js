/*
 * Working-line phrases for ui-ai-reasoning.
 * The nine easter-egg lines rotate in about 1 in 50 picks.
 * A category pool is shown on every other pick. The nine replace a pick
 * about 1 in 50, unless the host replaces the pool.
 */
import {
	isArray,
	isEmpty,
	isNumber,
	isString,
	isTrue,
} from 'uwc/core/utilities.js';
export const FUN_WORKING_PHRASE_RATE = 50;
export const PHRASE_INTERVAL_MS = 2400;
export const FUN_WORKING_PHRASES = [
	'Bribing the hamster',
	'Reticulating splines',
	'Untangling the spaghetti',
	'Communing with the codebase',
	'Letting it cook',
	'Thanking all the fish',
	'Stabilizing the wormhole',
	'Baking the ideas',
	'Consulting the oracle',
];
export const THINKING_PHRASES = [
	'Thinking',
	'Reasoning',
	'Considering',
	'Analyzing',
	'Evaluating',
	'Working',
];
export const TERMINAL_PHRASES = [
	'Executing',
	'Running',
	'Processing',
];
export const TOOL_PHRASES = [
	'Processing',
	'Preparing',
	'Loading',
	'Analyzing',
	'Evaluating',
];
export function cleanPhrases(phrases) {
	if (!isArray(phrases)) {
		return [];
	}
	const cleaned = [];
	const count = phrases.length;
	for (let index = 0; index < count; index += 1) {
		const entry = phrases[index];
		if (!isString(entry)) {
			continue;
		}
		const trimmed = entry.trim();
		if (isEmpty(trimmed)) {
			continue;
		}
		cleaned.push(trimmed);
	}
	return cleaned;
}
export function defaultsFor(category) {
	switch (category) {
		case 'terminal': {
			return TERMINAL_PHRASES;
		}
		case 'tool': {
			return TOOL_PHRASES;
		}
		default: {
			return THINKING_PHRASES;
		}
	}
}
export function funAllowed(phrases, mode) {
	if (mode === 'replace' && cleanPhrases(phrases).length > 0) {
		return false;
	}
	return true;
}
export function buildPhrasePool(category, phrases, mode) {
	const custom = cleanPhrases(phrases);
	if (mode === 'replace' && custom.length > 0) {
		return custom;
	}
	const defaults = defaultsFor(category).slice();
	if (custom.length > 0) {
		return defaults.concat(custom);
	}
	return defaults;
}
export function takeWorkingPhrase(pool, gateUnit, indexUnit, allowFun) {
	const source = isArray(pool) ? pool : [];
	if (allowFun && isNumber(gateUnit) && Math.floor(gateUnit * FUN_WORKING_PHRASE_RATE) === 0) {
		const funCount = FUN_WORKING_PHRASES.length;
		const funIndex = Math.min(funCount - 1, Math.floor(indexUnit * funCount));
		return {
			phrase: FUN_WORKING_PHRASES[funIndex],
			pool: source,
			fun: true,
		};
	}
	const next = source.slice();
	if (next.length === 0) {
		return {
			phrase: '',
			pool: next,
			fun: false,
		};
	}
	const index = Math.min(next.length - 1, Math.floor(indexUnit * next.length));
	const phrase = next[index];
	next.splice(index, 1);
	return {
		phrase,
		pool: next,
		fun: false,
	};
}
export function settledReasoningTitle(title, display, text, durationMs, streaming) {
	if (isTrue(streaming) || display !== 'collapsed') {
		return title;
	}
	if (!isString(text) || isEmpty(text.trim())) {
		return title;
	}
	if (!isNumber(durationMs) || !Number.isFinite(durationMs) || durationMs <= 0) {
		return title;
	}
	const seconds = Math.ceil(durationMs / 1000);
	return `${title} - ${seconds}s`;
}
