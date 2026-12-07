/*
	intersectionWatch.js — one IntersectionObserver bound to one owner method.
	ObserverWatch builds the observer with no options, so the root is the
	viewport and the threshold is 0. This watch has no unobserve: retarget
	with disconnect, then observe. The dispatch lives on ObserverWatch.
	Author: TM-UWC-i0
	Date: 2026-10-07
*/
import { ObserverWatch } from './observerWatch.js';
/**
 * Viewport intersection for one owner method.
 */
export class IntersectionWatch extends ObserverWatch {
	static observerName = 'IntersectionObserver';
}
