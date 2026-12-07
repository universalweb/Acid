/*
	mutationWatch.js — one MutationObserver bound to one owner method.
	MutationObserver has no unobserve, so disconnect and observe again
	is the retarget. The dispatch lives on ObserverWatch.
	Author: TM-UWC-i0
	Date: 2026-10-05
*/
import { ObserverWatch } from './observerWatch.js';
/**
 * Attribute and child mutations for one owner method.
 */
export class MutationWatch extends ObserverWatch {
	static observerName = 'MutationObserver';
}
