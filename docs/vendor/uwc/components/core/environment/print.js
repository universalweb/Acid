/*
 * One print watch for the page. beforeprint and afterprint are the hooks
 * whose DOM changes land in the snapshot. The window listeners arm with the
 * first watcher and disarm with the last. A cycle that is already open stays
 * armed until afterprint, so something loaded on beforeprint can register in
 * the following microtask and still hear afterprint.
 */
import { isFunction } from '../utilities.js';
const printListeners = new Set();
let printWatchArmed = false;
let printCycleOpen = false;
let printing = false;
function readPrintMedia() {
	if (isFunction(globalThis.matchMedia) !== true) {
		return false;
	}
	return globalThis.matchMedia('print').matches === true;
}
function notifyPrintListeners(next) {
	const listeners = Array.from(printListeners);
	const count = listeners.length;
	for (let index = 0; index < count; index += 1) {
		listeners[index](next);
	}
}
function handleBeforePrint() {
	printing = true;
	printCycleOpen = true;
	notifyPrintListeners(true);
}
function handleAfterPrint() {
	printing = false;
	printCycleOpen = false;
	notifyPrintListeners(false);
	if (printListeners.size === 0) {
		disarmPrintWatch();
	}
}
function armPrintWatch() {
	if (printWatchArmed === true) {
		return;
	}
	if (printCycleOpen !== true) {
		printing = readPrintMedia();
	}
	if (isFunction(globalThis.addEventListener) === true) {
		globalThis.addEventListener('beforeprint', handleBeforePrint);
		globalThis.addEventListener('afterprint', handleAfterPrint);
	}
	printWatchArmed = true;
}
function disarmPrintWatch() {
	if (printWatchArmed !== true) {
		return;
	}
	if (isFunction(globalThis.removeEventListener) === true) {
		globalThis.removeEventListener('beforeprint', handleBeforePrint);
		globalThis.removeEventListener('afterprint', handleAfterPrint);
	}
	printWatchArmed = false;
	if (printCycleOpen !== true) {
		printing = false;
	}
}
/**
 * Whether the page is printing. While a watcher keeps the window listeners,
 * it is seeded from matchMedia('print'), set on beforeprint and cleared on
 * afterprint. With no watcher nothing hears those events, so it reads
 * matchMedia('print') instead.
 * @returns {boolean} True while a print snapshot is being taken.
 */
export function isPrinting() {
	if (printWatchArmed !== true) {
		return readPrintMedia();
	}
	return printing === true;
}
/**
 * Hear print transitions. Called synchronously with the new boolean. The
 * first watcher arms the window listeners.
 * @param {Function} listener - Receives the next printing boolean.
 * @returns {void}
 */
export function watchPrint(listener) {
	if (isFunction(listener) !== true) {
		return;
	}
	if (printListeners.has(listener) === true) {
		return;
	}
	const arm = printWatchArmed !== true;
	printListeners.add(listener);
	if (arm === true) {
		armPrintWatch();
	}
}
/**
 * Stop hearing print transitions. The last watcher disarms the window
 * listeners once an open print cycle has finished.
 * @param {Function} listener - The watcher passed to watchPrint.
 * @returns {void}
 */
export function unwatchPrint(listener) {
	if (printListeners.delete(listener) !== true) {
		return;
	}
	if (printListeners.size === 0 && printCycleOpen !== true) {
		disarmPrintWatch();
	}
}
