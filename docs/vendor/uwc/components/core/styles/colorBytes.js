/*
	colorBytes.js — a CSS color as four channel bytes.
	One 1×1 canvas is filled and read back. A color the canvas cannot
	use comes back transparent, so a tint never invents ink.
	Author: Thomas Marchi
	Date: 2026-11-29
*/
import { isString } from '../utilities.js';
let probe = null;
/**
 * The shared 1×1 context, or null when the platform has no offscreen canvas.
 * @returns {OffscreenCanvasRenderingContext2D|null} The context.
 */
function probeContext() {
	if (probe) {
		return probe;
	}
	if (!isFunctionOffscreen()) {
		return null;
	}
	probe = new OffscreenCanvas(1, 1).getContext('2d', {
		willReadFrequently: true,
	});
	return probe;
}
/**
 * OffscreenCanvas exists. A bare typeof stays clear of a missing global.
 * @returns {boolean} True when the constructor can be called.
 */
function isFunctionOffscreen() {
	return typeof globalThis.OffscreenCanvas === 'function';
}
/**
 * Red, green, blue and alpha for a CSS color, each 0 to 255.
 * @param {string} color - Any color a canvas fill accepts.
 * @returns {number[]} Four channel bytes.
 */
export function colorBytes(color) {
	const context = probeContext();
	if (!context || !isString(color) || color.length === 0) {
		return [
			0, 0, 0, 0,
		];
	}
	context.clearRect(0, 0, 1, 1);
	context.fillStyle = color;
	context.fillRect(0, 0, 1, 1);
	const pixel = context.getImageData(0, 0, 1, 1).data;
	return [
		pixel[0], pixel[1], pixel[2], pixel[3],
	];
}
