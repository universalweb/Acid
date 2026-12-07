/*
	DESCRIPTION: One ResizeObserver bound to ONE method of its owner.
	The dispatch and the retained instance live on ObserverWatch. This
	subclass names ResizeObserver and keeps unobserve, which a mutation
	watch does not have. The owner keeps the policy: which elements,
	when to observe, and when to disconnect.
	The method receives the entries as its first argument, so never point a
	watch at a method whose first parameter means something else.
	── USAGE ────────────────────────────────────────────────────────────
	  this.stripObserver ??= new ResizeWatch(this, 'onStripResize');
	  this.stripObserver.observe(this.refs.strip);
	  this.stripObserver.disconnect();  // at the owner's teardown
	  // onStripResize(entries) { … }
	─────────────────────────────────────────────────────────────────────
*/
import { ObserverWatch } from './observerWatch.js';
export class ResizeWatch extends ObserverWatch {
	static observerName = 'ResizeObserver';
	/**
	 * Stop one element. The observer stays for the others.
	 * @param {Element} target - Element to stop watching.
	 * @returns {void}
	 */
	unobserve(target) {
		if (target) {
			this.observer?.unobserve(target);
		}
	}
}
