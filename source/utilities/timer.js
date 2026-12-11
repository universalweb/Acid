import { TimerRegistry } from '../internal/timerRegistry.js';
/**
 * Registry of setTimeout ids with has, get, remove and clear. An id leaves the registry once its callback has run.
 *
 * @example
 * import { timer, hasValue, assert } from 'Acid';
 * assert(hasValue(timer(() => {}, 100)), true);
 *
 * @example
 * import { timers, assert } from 'Acid';
 * timers.clear();
 * assert(timers.list.size, 0);
 */
export class Timers extends TimerRegistry {
	static fire(entry) {
		// The timer has fired, so removing first cancels nothing and a throwing callable cannot leave its id behind.
		entry.registry.remove(entry.id);
		// Called unbound, so callable never receives the entry as this.
		const { callable } = entry;
		callable(...entry.args);
	}
	cancel(id) {
		clearTimeout(id);
	}
	/**
	 * Create a timer and add it to the list of timers.
	 *
	 * @type {Function}
	 * @param {Function} callable - The function to be invoked.
	 * @param {Number} time - The time in milliseconds.
	 * @param {...*} args - Extra arguments passed to callable, the way setTimeout passes them.
	 * @returns {Object} - Returns setTimeoutId ID.
	 *
	 * @example
	 * import { timers, hasValue, assert } from 'Acid';
	 * assert(hasValue(timers.set(() => {}, 100)), true);
	 */
	set(callable, time, ...args) {
		const entry = {
			registry: this,
			callable,
			args,
			id: undefined,
		};
		entry.id = setTimeout(Timers.fire, time, entry);
		this.list.set(entry.id, true);
		return entry.id;
	}
}
export const timers = Timers.create();
/**
 * Timer wrapper.
 *
 * @function timer
 * @category function
 * @type {Function}
 * @param {Function} callable - The function to be invoked.
 * @param {Number} time - The time in milliseconds.
 * @param {...*} args - Extra arguments passed to callable, the way setTimeout passes them.
 * @returns {Object} - Returns setTimeoutId ID.
 *
 * @example
 * import { timer, hasValue, assert } from 'Acid';
 * assert(hasValue(timer(() => {}, 100)), true);
 *
 * @example
 * import { timer, timers, assert } from 'Acid';
 * const received = [];
 * function collect(first, second) {
 * 	received.push(first, second);
 * }
 * const id = timer(collect, 1, 'a', 'b');
 * await new Promise((accept) => {
 * 	setTimeout(accept, 20);
 * });
 * assert(received, ['a', 'b']);
 * assert(timers.has(id), false);
 */
export function timer(callable, time, ...args) {
	return timers.set(callable, time, ...args);
}
/**
 * Clears all timers tracked by the Timers registry.
 *
 * @function clearTimers
 * @category utility
 * @returns {undefined} - Returns undefined.
 *
 * @example
 * import { clearTimers } from 'Acid';
 * clearTimers();
 */
export function clearTimers() {
	timers.clear();
}
