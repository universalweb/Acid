/*
 * visual.js — outline an element on the page, then drop the outline.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { hasValue, isNumber } from '../utilities.js';
let highlightLayer = null;
function ensureLayer() {
	if (highlightLayer && highlightLayer.isConnected) {
		return highlightLayer;
	}
	const layer = document.createElement('div');
	layer.style.cssText = 'position:fixed;inset:0;z-index:2147483646;pointer-events:none;';
	layer.dataset.uwcAiHighlight = 'true';
	document.documentElement.appendChild(layer);
	highlightLayer = layer;
	return layer;
}
function noopDispose() {}
function removeHighlightBox(box) {
	box.remove();
}
/*
 * Fade-then-remove, driven entirely through setTimeout's extra-args form —
 * first-class module functions with the box passed as the timer argument, so
 * the fade chain allocates no closures.
 */
function fadeHighlightBox(box) {
	box.style.opacity = '0';
	setTimeout(removeHighlightBox, 200, box);
}
export function paintHighlight(component, opts = {}) {
	if (!component?.isConnected) {
		return noopDispose;
	}
	let duration = 1200;
	if (isNumber(opts.duration) && Number.isFinite(opts.duration)) {
		duration = opts.duration;
	}
	const color = hasValue(opts.color) ? opts.color : '#22d3ee';
	const layer = ensureLayer();
	const rect = component.getBoundingClientRect();
	const box = document.createElement('div');
	box.style.position = 'absolute';
	box.style.left = `${rect.x}px`;
	box.style.top = `${rect.y}px`;
	box.style.width = `${rect.width}px`;
	box.style.height = `${rect.height}px`;
	box.style.borderWidth = '2px';
	box.style.borderStyle = 'solid';
	box.style.borderColor = color;
	box.style.borderRadius = '6px';
	box.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${color} 25%, transparent)`;
	box.style.transition = 'opacity 200ms';
	layer.appendChild(box);
	if (duration > 0) {
		setTimeout(fadeHighlightBox, duration, box);
	}
	return function removeHighlight() {
		removeHighlightBox(box);
	};
}
export function clearHighlights() {
	if (highlightLayer) {
		highlightLayer.replaceChildren();
	}
}
