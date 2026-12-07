/*
	renderWatch.js
	Author: Thomas Marchi
	Date: 2026-08-24
	Dev-only connected-but-never-rendered watchdog. Production is a strict
	no-op (IS_PRODUCTION). One shared timer sweeps every armed component.
	Clearing a component drops its entry and does not schedule a timer.
*/
import { PHASE } from '../lifecycle/phase.js';
import { hasValue, isFiniteNumber } from '../utilities.js';
import { defaultLogger, IS_PRODUCTION } from './logger.js';
export const RENDER_WATCH_MS = 2000;
const MAX_RENDER_WATCH = 64;
const renderWatchRecords = [];
/*
 * One native timer for the whole module. The map holds each component and the
 * time it becomes due. A mount wave pays one setTimeout; the timer is
 * cancelled only when the map empties.
 */
// @engram i0://engram/atom/zest63qept7vsuh6gha4jgrqif — one shared timer, cleared only when the map is empty
const pendingWatch = new Map();
let watchTimer = 0;
/*
 * True while due entries are being reported. An arm in that window only
 * records a due time; the sweep starts the next timer when the report ends.
 */
let watchSweeping = false;
function snapshotLastError(component) {
	const last = component.lastFrameworkError;
	if (!hasValue(last)) {
		return null;
	}
	const error = last.error;
	return {
		channel: last.channel,
		message: error?.message ?? String(error),
		stack: error?.stack ?? null,
	};
}
function pushRecord(record) {
	Object.freeze(record);
	if (renderWatchRecords.length >= MAX_RENDER_WATCH) {
		renderWatchRecords.shift();
	}
	renderWatchRecords.push(record);
}
/**
 * Frozen snapshot of captured misses. Console: `defaultLogger.renderWatch`.
 * @returns {readonly object[]} Frozen copy of the live records.
 */
export function getRenderWatchRecords() {
	return Object.freeze(renderWatchRecords.slice());
}
/**
 * Drop captured records and every pending entry. Tests only.
 * @returns {void} Clears the live array, the sweep map, and the shared timer.
 */
export function resetRenderWatch() {
	renderWatchRecords.length = 0;
	pendingWatch.clear();
	watchSweeping = false;
	cancelWatchTimer();
}
/**
 * Report one component that is still short of rendered.
 * @param {object} component - The watched instance.
 * @returns {void} Records and logs when still short of rendered.
 */
export function onRenderWatchFire(component) {
	if (IS_PRODUCTION) {
		return;
	}
	if (component.atPhase(PHASE.RENDERED)) {
		return;
	}
	const record = {
		tag: component.localName,
		phase: component.phase,
		isConnected: component.isConnected === true,
		hasShadowRoot: Boolean(component.shadowRoot),
		hasTplState: Boolean(component.tplState),
		connectGeneration: component.connectGeneration | 0,
		lastError: snapshotLastError(component),
	};
	pushRecord(record);
	defaultLogger.warn('RENDER-WATCH', `${record.tag} connected but not rendered`, record);
}
function cancelWatchTimer() {
	if (watchTimer === 0) {
		return;
	}
	globalThis.clearTimeout(watchTimer);
	watchTimer = 0;
}
function scheduleNextWatch() {
	if (watchTimer !== 0 || pendingWatch.size === 0) {
		return;
	}
	const now = globalThis.performance.now();
	let soonest = Infinity;
	for (const dueAt of pendingWatch.values()) {
		if (dueAt < soonest) {
			soonest = dueAt;
		}
	}
	const waitMs = soonest - now;
	watchTimer = globalThis.setTimeout(sweepRenderWatch, waitMs > 0 ? waitMs : 0);
}
function reportDueWatches(now) {
	const ready = [];
	for (const [
		component,
		dueAt,
	] of pendingWatch) {
		if (dueAt <= now) {
			ready.push(component);
		}
	}
	const readyCount = ready.length;
	for (let index = 0; index < readyCount; index++) {
		const component = ready[index];
		if (pendingWatch.has(component) === false) {
			continue;
		}
		pendingWatch.delete(component);
		onRenderWatchFire(component);
	}
}
function sweepRenderWatch() {
	watchTimer = 0;
	if (IS_PRODUCTION) {
		pendingWatch.clear();
		return;
	}
	watchSweeping = true;
	try {
		reportDueWatches(globalThis.performance.now());
	} finally {
		watchSweeping = false;
		scheduleNextWatch();
	}
}
/**
 * Arm or re-arm one component on the shared sweep. No-op in production.
 * A re-arm moves the due time and does not start a second timer.
 * @param {object} component - Connecting instance.
 * @returns {void} Records the due time and starts the sweep when idle.
 */
export function armRenderWatch(component) {
	if (IS_PRODUCTION) {
		return;
	}
	const configured = component.config?.renderWatchMs;
	const delayMs = isFiniteNumber(configured) ? configured : RENDER_WATCH_MS;
	pendingWatch.set(component, globalThis.performance.now() + delayMs);
	if (watchSweeping === true) {
		return;
	}
	scheduleNextWatch();
}
/**
 * Drop one component. The native timer is cleared only when it was the last entry.
 * @param {object} component - Instance that rendered or disconnected.
 * @returns {void} Deletes the entry.
 */
export function clearRenderWatch(component) {
	if (IS_PRODUCTION) {
		return;
	}
	pendingWatch.delete(component);
	if (pendingWatch.size === 0) {
		cancelWatchTimer();
	}
}
Object.defineProperty(defaultLogger, 'renderWatch', {
	configurable: true,
	enumerable: true,
	get: getRenderWatchRecords,
});
