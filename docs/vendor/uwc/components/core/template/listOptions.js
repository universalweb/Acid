/*
 * Resolve the overloaded 3rd/4th factory arg for list/each/filter:
 *   keyFn function | plain options { keyFn?, virtual?, rowState?, motion? }
 * Virtual config lives only under `virtual` (estimatedHeight required).
 * `virtual.scrollRoot` is the owner's scroll box, or an owner method that
 * answers it once the list is attached.
 * `rowState(item, index)` is an owner method ref. The list calls it as the
 * owner and merges the return into component rows. It never writes the item.
 * `motion` is the opt-in outro / FLIP / intro config. Absent costs nothing.
 */
import {
	isBoolean,
	isFalse,
	isFunction,
	isNumber,
	isPlainObject,
	isString,
	isTrue,
	noValue,
} from '../utilities.js';
const TOP_OPTION_KEYS = new Set([
	'keyFn', 'virtual', 'rowState', 'motion',
]);
const MOTION_OPTION_KEYS = new Set([
	'enter', 'leave', 'move', 'duration', 'stagger', 'when',
]);
const MOTION_DURATION = 300;
const MOTION_STAGGER = 24;
const VIRTUAL_OPTION_KEYS = new Set([
	'enabled', 'estimatedHeight', 'overscan', 'scrollRoot', 'layout', 'columnWidth', 'gap', 'estimate', 'hold',
]);
const DEFAULT_OVERSCAN = 4;
// Masonry tracks when the list host's sheet names none: the narrowest column and the gap, in pixels.
const DEFAULT_COLUMN_WIDTH = 256;
const DEFAULT_COLUMN_GAP = 16;
/**
 * Throw when the bag names a key outside the allowed set.
 * @param {object} source - Options bag.
 * @param {Set<string>} allowed - Allowed own keys.
 * @param {string} label - Error label for the bag.
 */
function assertKnownKeys(source, allowed, label) {
	const keys = Object.keys(source);
	const keyCount = keys.length;
	for (let keyIndex = 0; keyIndex < keyCount; keyIndex++) {
		const optionKey = keys[keyIndex];
		if (!allowed.has(optionKey)) {
			throw new TypeError(`unknown ${label} option "${optionKey}"`);
		}
	}
}
/**
 * Normalize `virtual: true | config` → config or null.
 * @param {*} value - Raw virtual option.
 * @returns {null|{enabled:boolean,estimatedHeight:number,overscan:number,scrollRoot:Element|Function|null}} The config, or null when virtual is off.
 */
export function normalizeVirtual(value) {
	if (value == null || value === false) {
		return null;
	}
	let config;
	if (value === true) {
		config = {
			enabled: true,
		};
	} else if (isPlainObject(value)) {
		assertKnownKeys(value, VIRTUAL_OPTION_KEYS, 'virtual');
		config = {
			enabled: value.enabled !== false,
			estimatedHeight: value.estimatedHeight,
			overscan: value.overscan,
			scrollRoot: value.scrollRoot === undefined ? null : value.scrollRoot,
			layout: value.layout,
			columnWidth: value.columnWidth,
			gap: value.gap,
			estimate: value.estimate,
			hold: value.hold,
		};
	} else {
		throw new TypeError('virtual must be true or a plain config object');
	}
	if (!config.enabled) {
		return null;
	}
	const estimatedHeight = config.estimatedHeight;
	if (!(typeof estimatedHeight === 'number' && estimatedHeight > 0 && Number.isFinite(estimatedHeight))) {
		throw new TypeError('virtual list requires estimatedHeight (px) — no default');
	}
	const overscan = config.overscan;
	const resolvedOverscan = overscan == null ? DEFAULT_OVERSCAN : overscan;
	if (!(typeof resolvedOverscan === 'number' && resolvedOverscan >= 0 && Number.isFinite(resolvedOverscan))) {
		throw new TypeError('virtual.overscan must be a non-negative number');
	}
	if (config.estimate != null && !isFunction(config.estimate)) {
		throw new TypeError('virtual.estimate must be a function when set');
	}
	if (config.hold != null && !isBoolean(config.hold)) {
		throw new TypeError('virtual.hold must be a boolean when set');
	}
	const normalized = {
		enabled: true,
		estimatedHeight,
		overscan: resolvedOverscan,
		scrollRoot: config.scrollRoot ?? null,
		estimate: config.estimate ?? null,
		hold: config.hold === true,
	};
	const layout = config.layout;
	if (layout == null || layout === 'list') {
		return normalized;
	}
	if (layout === 'grid') {
		normalized.layout = 'grid';
		normalized.columnWidth = masonryLength(config.columnWidth, DEFAULT_COLUMN_WIDTH, false);
		normalized.gap = masonryLength(config.gap, DEFAULT_COLUMN_GAP, true);
		return normalized;
	}
	if (layout !== 'masonry') {
		throw new TypeError('virtual.layout must be "list", "grid" or "masonry"');
	}
	normalized.layout = 'masonry';
	normalized.columnWidth = masonryLength(config.columnWidth, DEFAULT_COLUMN_WIDTH, false);
	normalized.gap = masonryLength(config.gap, DEFAULT_COLUMN_GAP, true);
	return normalized;
}
/**
 * A masonry track length in pixels, or the default when none is given.
 * @param {*} value - Raw option.
 * @param {number} fallback - Default in pixels.
 * @param {boolean} allowZero - A gap may be 0; a column may not.
 * @returns {number} Pixels.
 */
function masonryLength(value, fallback, allowZero) {
	if (value == null) {
		return fallback;
	}
	const valid = typeof value === 'number' && Number.isFinite(value) && (allowZero ? value >= 0 : value > 0);
	if (!valid) {
		throw new TypeError('virtual.columnWidth and virtual.gap must be pixel numbers');
	}
	return value;
}
/**
 * `enter` / `leave` name an animations.css class without its `animation-` prefix.
 * `false` or `''` skips that phase.
 * @param {*} value - Raw phase name.
 * @param {string} fallback - Default name when the key is omitted.
 * @param {string} phase - `enter` or `leave`, for the TypeError.
 * @returns {string|null} The class, or null when the phase is skipped.
 */
function motionPhaseClass(value, fallback, phase) {
	const chosen = value === undefined ? fallback : value;
	if (isFalse(chosen) || chosen === '') {
		return null;
	}
	if (!isString(chosen)) {
		throw new TypeError(`motion.${phase} must be a string or false`);
	}
	return `animation-${chosen}`;
}
/**
 * A millisecond option, or its default when the key is omitted.
 * @param {*} value - Raw milliseconds.
 * @param {number} fallback - Default when the key is omitted.
 * @param {boolean} allowZero - Stagger may be 0. Duration may not.
 * @param {string} label - TypeError text.
 * @returns {number} Milliseconds.
 */
function motionMilliseconds(value, fallback, allowZero, label) {
	const resolved = value === undefined ? fallback : value;
	const valid = isNumber(resolved) && Number.isFinite(resolved) && (allowZero ? resolved >= 0 : resolved > 0);
	if (!valid) {
		throw new TypeError(label);
	}
	return resolved;
}
/**
 * Normalize `motion: true | config` → config or null.
 * @param {*} value - Raw motion option.
 * @returns {null|{enterClass:string|null, leaveClass:string|null, move:boolean, duration:number, stagger:number, when:Function|null}} Normalized motion, or null when motion is off.
 */
export function normalizeMotion(value) {
	if (noValue(value) || isFalse(value)) {
		return null;
	}
	let source = value;
	if (isTrue(value)) {
		source = {};
	} else if (!isPlainObject(value)) {
		throw new TypeError('motion must be true or a plain config object');
	}
	if (!isTrue(value)) {
		assertKnownKeys(source, MOTION_OPTION_KEYS, 'motion');
	}
	let move = true;
	if (source.move !== undefined) {
		if (!isBoolean(source.move)) {
			throw new TypeError('motion.move must be a boolean');
		}
		move = source.move;
	}
	let keepWhen = null;
	if (!noValue(source.when)) {
		if (!isFunction(source.when)) {
			throw new TypeError('motion.when must be a function when set');
		}
		keepWhen = source.when;
	}
	return {
		enterClass: motionPhaseClass(source.enter, 'zoom-in', 'enter'),
		leaveClass: motionPhaseClass(source.leave, 'zoom-out', 'leave'),
		move,
		duration: motionMilliseconds(source.duration, MOTION_DURATION, false, 'motion.duration must be a number of milliseconds greater than 0'),
		stagger: motionMilliseconds(source.stagger, MOTION_STAGGER, true, 'motion.stagger must be a number of milliseconds greater than or equal to 0'),
		when: keepWhen,
	};
}
/**
 * Accepts an owner method ref. Null when omitted.
 * @param {*} value - Raw rowState option.
 * @returns {Function|null} The method ref, or null.
 */
function resolveRowState(value) {
	if (value == null) {
		return null;
	}
	if (!isFunction(value)) {
		throw new TypeError('list options.rowState must be a function when set');
	}
	return value;
}
/**
 * Resolve a key function or an options object into the install-frozen list options.
 * @param {*} arg - keyFn or options object.
 * @param {(item:*, index:number)=>*} defaultKeyFn - Factory default keyer.
 * @param {{allowVirtual?:boolean}} [settings] - allowVirtual false is each(), which has no refresh loop.
 * @returns {{keyFn:Function, virtual:null|object, rowState:Function|null, motion:null|object}} Key function, virtual config, rowState, and motion.
 */
export function resolveListOptions(arg, defaultKeyFn, settings = {}) {
	const allowVirtual = settings.allowVirtual !== false;
	if (arg == null) {
		return {
			keyFn: defaultKeyFn,
			virtual: null,
			rowState: null,
			motion: null,
		};
	}
	if (isFunction(arg)) {
		return {
			keyFn: arg,
			virtual: null,
			rowState: null,
			motion: null,
		};
	}
	if (isPlainObject(arg)) {
		assertKnownKeys(arg, TOP_OPTION_KEYS, 'list');
		let keyFn = defaultKeyFn;
		if (arg.keyFn != null) {
			if (!isFunction(arg.keyFn)) {
				throw new TypeError('list options.keyFn must be a function when set');
			}
			keyFn = arg.keyFn;
		}
		const virtual = normalizeVirtual(arg.virtual);
		if (virtual && !allowVirtual) {
			throw new TypeError('each() cannot be virtualized — use list(key, Row, { virtual: … }); each() installs a StaticSpot with no refresh loop');
		}
		const motion = normalizeMotion(arg.motion);
		if (motion && !allowVirtual) {
			throw new TypeError('each() cannot use motion — each() has no refresh loop');
		}
		const rowState = resolveRowState(arg.rowState);
		// keyFn omitted → factory default (defaultListKeyFn / defaultEachKeyFn).
		return {
			keyFn,
			virtual,
			rowState,
			motion,
		};
	}
	throw new TypeError('list 3rd argument must be a keyFn or a plain options object');
}
