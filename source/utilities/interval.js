import { TimerRegistry } from '../internal/timerRegistry.js';
/**
 * Registry of setInterval ids with has, get, remove and clear.
 *
 * @example
 * import { intervals } from '@universalweb/acid';
 * const id = intervals.set(() => {}, 100);
 * intervals.remove(id);
 *
 * @example
 * import { intervals } from '@universalweb/acid';
 * intervals.clear();
 */
export class Intervals extends TimerRegistry {
	cancel(id) {
		clearInterval(id);
	}
	/**
	 * Create a setInterval & add it to the list of interval timers.
	 *
	 * @type {Function}
	 * @param {Function} callable - The function to be invoked.
	 * @param {Number} time - The time in milliseconds.
	 * @param {...*} args - Extra arguments passed to callable, the way setInterval passes them.
	 * @returns {Object} - Returns setTimeoutId ID.
	 *
	 * @example
	 * import { intervals } from '@universalweb/acid';
	 * const id = intervals.set(() => {}, 100);
	 * intervals.remove(id);
	 */
	set(callable, time, ...args) {
		const id = setInterval(callable, time, ...args);
		this.list.set(id, true);
		return id;
	}
}
export const intervals = Intervals.create();
/**
 * Create an interval timer.
 *
 * @function interval
 * @category function
 * @type {Function}
 * @param {Function} callable - The function to be invoked.
 * @param {Number} time - The time in milliseconds.
 * @param {...*} args - Extra arguments passed to callable, the way setInterval passes them.
 * @returns {Object} - Returns setInterval ID.
 *
 * @example
 * import { interval, clearIntervals } from '@universalweb/acid';
 * const id = interval(() => {}, 100);
 * clearIntervals();
 */
export function interval(callable, time, ...args) {
	return intervals.set(callable, time, ...args);
}
/**
 * Clears all intervals tracked by the Intervals registry.
 *
 * @function clearIntervals
 * @category utility
 * @returns {undefined} - Returns undefined.
 *
 * @example
 * import { clearIntervals } from '@universalweb/acid';
 * clearIntervals();
 */
export function clearIntervals() {
	intervals.clear();
}
