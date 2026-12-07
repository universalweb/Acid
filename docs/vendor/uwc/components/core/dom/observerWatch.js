/*
	observerWatch.js — one observer bound to one method of its owner.
	The callback receives (records, observer). A module map finds the
	watch, so no owner writes a forwarder. The constructor name is read
	from globalThis at the first observe, so a test fake installed after
	import still works.
	Author: TM-UWC-i0
	Date: 2026-10-05
*/
import { isFunction } from '../utilities.js';
const watchByObserver = new WeakMap();
function dispatchRecords(records, observer) {
	watchByObserver.get(observer)?.notify(records);
}
/**
 * One observer, one owner method. Subclasses name the constructor.
 */
export class ObserverWatch {
	static observerName = '';
	/**
	 * Bind a handler on owner.
	 * @param {object} owner - Object whose method runs on each delivery.
	 * @param {string} methodName - Method on owner. The records are its first argument.
	 */
	constructor(owner, methodName) {
		this.owner = owner;
		this.methodName = methodName;
		this.observer = null;
	}
	/**
	 * Deliver one batch. A missing method is ignored.
	 * @param {Array} records - The observer's records.
	 * @returns {void}
	 */
	notify(records) {
		const handler = this.owner?.[this.methodName];
		if (isFunction(handler)) {
			handler.call(this.owner, records);
		}
	}
	/**
	 * Watch one target. The native observer is created on the first call
	 * and kept after disconnect, so the next observe re-arms that instance.
	 * @param {Node} target - Node to watch.
	 * @param {object} [options] - Native observe options. Omit them for a resize watch.
	 * @returns {void}
	 */
	observe(target, options) {
		if (!target) {
			return;
		}
		if (!this.observer) {
			const Observer = globalThis[this.constructor.observerName];
			this.observer = new Observer(dispatchRecords);
			watchByObserver.set(this.observer, this);
		}
		if (options) {
			this.observer.observe(target, options);
			return;
		}
		this.observer.observe(target);
	}
	/**
	 * Stop every target. The instance stays for the next observe.
	 * @returns {void}
	 */
	disconnect() {
		this.observer?.disconnect();
	}
}
