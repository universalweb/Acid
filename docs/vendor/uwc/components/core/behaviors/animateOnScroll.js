/*
	DESCRIPTION: animate-on-scroll= behavior — toggle enter/leave animation
	classes when the element intersects, via observeInView (no second
	IntersectionObserver stack). Value is an enter class, `enter leave
	repeat`, or `{ enter, leave, once, threshold, rootMargin, root }`.
	Empty / true uses animation-fade-in-up once. prefers-reduced-motion
	skips classes; the element stays visible.
	Author: TM-UWC-i0
	Date: 2026-09-07
*/
import { findScrollableAncestor } from '../dom/scrollRoot.js';
import { observeInView } from '../dom/viewPort.js';
import { prefersReducedMotion } from '../environment/mediaQueries.js';
import {
	hasValue,
	isFalse,
	isNumber,
	isPlainObject,
	isString,
	isTrue,
	noValue,
} from '../utilities.js';
const DEFAULT_ENTER = 'animation-fade-in-up';
const DEFAULT_ROOT_MARGIN = '0px 0px -10% 0px';
const configByElement = new WeakMap();
const disposeByElement = new WeakMap();
function readFinite(value, fallback) {
	if (isNumber(value) && Number.isFinite(value)) {
		return value;
	}
	if (isString(value)) {
		const parsed = Number(value);
		if (Number.isFinite(parsed)) {
			return parsed;
		}
	}
	return fallback;
}
function parsePair(token, prefix) {
	if (token.startsWith(`${prefix}=`) || token.startsWith(`${prefix}:`)) {
		return token.slice(prefix.length + 1);
	}
	return '';
}
function applyStringFlags(config, token) {
	if (token === 'once') {
		config.once = true;
		return true;
	}
	if (token === 'repeat') {
		config.once = false;
		return true;
	}
	const threshold = parsePair(token, 'threshold');
	if (threshold) {
		config.threshold = readFinite(threshold, config.threshold);
		return true;
	}
	const margin = parsePair(token, 'margin') || parsePair(token, 'rootMargin');
	if (margin) {
		config.rootMargin = margin.replaceAll(',', ' ');
		return true;
	}
	return false;
}
function namedClass(primary, fallback, defaultName) {
	if (isString(primary) && primary !== '') {
		return primary;
	}
	if (isString(fallback) && fallback !== '') {
		return fallback;
	}
	return defaultName;
}
function namedRootMargin(value) {
	if (isString(value) && value !== '') {
		return value;
	}
	return DEFAULT_ROOT_MARGIN;
}
function normalizeConfig(source) {
	const enter = namedClass(source.enterClass, source.enter, DEFAULT_ENTER);
	const leave = namedClass(source.leaveClass, source.leave, '');
	let once = true;
	if (isFalse(source.once) || isTrue(source.repeat)) {
		once = false;
	} else if (isTrue(source.once)) {
		once = true;
	} else if (leave !== '') {
		once = false;
	}
	return {
		disabled: false,
		enter,
		leave,
		once,
		threshold: readFinite(source.threshold, 0),
		rootMargin: namedRootMargin(source.rootMargin),
		root: source.root?.nodeType === 1 ? source.root : null,
	};
}
function isDisabledValue(value) {
	if (isFalse(value)) {
		return true;
	}
	if (isString(value)) {
		const token = value.trim();
		return token === 'false' || token === 'none' || token === 'off';
	}
	return false;
}
export function parseAnimateValue(value) {
	if (isDisabledValue(value)) {
		return {
			disabled: true,
		};
	}
	if (isPlainObject(value)) {
		return normalizeConfig(value);
	}
	if (noValue(value) || isTrue(value) || value === '') {
		return normalizeConfig({});
	}
	if (!isString(value)) {
		return normalizeConfig({});
	}
	const tokens = value.trim().split(/\s+/);
	const tokenCount = tokens.length;
	const raw = {
		enter: '',
		leave: '',
		once: undefined,
		repeat: false,
		threshold: 0,
		rootMargin: '',
	};
	let named = 0;
	for (let index = 0; index < tokenCount; index += 1) {
		const token = tokens[index];
		if (!token) {
			continue;
		}
		if (applyStringFlags(raw, token)) {
			continue;
		}
		if (named === 0) {
			raw.enter = token;
			named = 1;
			continue;
		}
		if (named === 1) {
			raw.leave = token;
			named = 2;
		}
	}
	return normalizeConfig(raw);
}
function removeClass(element, className) {
	if (!className || !element.classList.contains(className)) {
		return;
	}
	element.classList.remove(className);
}
function addClass(element, className) {
	if (!className || element.classList.contains(className)) {
		return;
	}
	element.classList.add(className);
}
function clearAnimationClasses(element, config) {
	removeClass(element, config.enter);
	removeClass(element, config.leave);
}
function onAnimateEnter(element) {
	const config = configByElement.get(element);
	if (!config || config.disabled) {
		return;
	}
	if (prefersReducedMotion()) {
		clearAnimationClasses(element, config);
		return;
	}
	removeClass(element, config.leave);
	addClass(element, config.enter);
}
function onAnimateLeave(element) {
	const config = configByElement.get(element);
	if (!config || config.disabled || config.once) {
		return;
	}
	if (prefersReducedMotion()) {
		clearAnimationClasses(element, config);
		return;
	}
	removeClass(element, config.enter);
	addClass(element, config.leave);
}
function resolveRoot(element, config) {
	if (config.root) {
		return config.root;
	}
	return findScrollableAncestor(element, {
		requireOverflow: false,
	});
}
class AnimateOnScrollBehavior {
	name = 'animate-on-scroll';
	install(element, value) {
		this.uninstall(element);
		const config = parseAnimateValue(value);
		if (config.disabled || !element) {
			return;
		}
		configByElement.set(element, config);
		const dispose = observeInView(element, {
			root: resolveRoot(element, config),
			rootMargin: config.rootMargin,
			threshold: config.threshold,
			once: config.once,
			applyStyles: false,
			onEnter: onAnimateEnter,
			onLeave: config.once ? undefined : onAnimateLeave,
		});
		disposeByElement.set(element, dispose);
	}
	uninstall(element) {
		const dispose = disposeByElement.get(element);
		if (hasValue(dispose)) {
			dispose();
			disposeByElement.delete(element);
		}
		const config = configByElement.get(element);
		if (config) {
			clearAnimationClasses(element, config);
			configByElement.delete(element);
		}
	}
	applyValue(element, value) {
		this.install(element, value);
	}
}
export const animateOnScroll = new AnimateOnScrollBehavior();
