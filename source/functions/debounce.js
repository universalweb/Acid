import { RateLimiter } from '../internal/rateLimiter.js';
import { timer, timers } from '../utilities/timer.js';
/**
 * Debounces a callable so it only fires after `time` ms have elapsed since the last `run()` invocation. Pending invocations can be canceled via `clear()`. Each instance is weakly tracked by `Debouncer.instances`, allowing `Debouncer.clearAll()` to cancel every live debouncer without affecting other timers.
 * `Debouncer.clearAll()` returns the count of live debouncers it cleared. Dead entries are pruned as they are collected and on `clearAll()`.
 *
 * @class Debouncer
 * @category function
 *
 * @example
 * import { Debouncer, assert } from '@universalweb/acid';
 * const result = await new Promise((resolve) => {
 *   const debouncer = Debouncer.create(() => resolve('debounced'), 0);
 *   debouncer.run();
 * });
 * assert(result, 'debounced');
 *
 * @example
 * import { Debouncer, assert } from '@universalweb/acid';
 * const debouncer = Debouncer.create(() => {}, 1000);
 * debouncer.run();
 * const cleared = Debouncer.clearAll();
 * assert(cleared >= 1, true);
 *
 * @example
 * import { Debouncer, assert } from '@universalweb/acid';
 * const calls = [];
 * function record(value) {
 * 	calls.push(value);
 * }
 * const debouncer = Debouncer.create(record, 5);
 * debouncer.run(1);
 * debouncer.run(2);
 * await new Promise((accept) => {
 * 	setTimeout(accept, 30);
 * });
 * assert(calls, [2]);
 * assert(debouncer.id, false);
 *
 * @example
 * import { Debouncer, assert } from '@universalweb/acid';
 * const owners = [];
 * function readOwner() {
 * 	owners.push(this);
 * }
 * const debouncer = Debouncer.create(readOwner, 5);
 * debouncer.run();
 * await new Promise((accept) => {
 * 	setTimeout(accept, 30);
 * });
 * assert(owners[0] === debouncer, true);
 *
 * @example
 * import { Debouncer, assert } from '@universalweb/acid';
 * let callCount = 0;
 * function runAgainOnce() {
 * 	callCount++;
 * 	if (callCount === 1) {
 * 		this.run();
 * 	}
 * }
 * const debouncer = Debouncer.create(runAgainOnce, 20);
 * debouncer.run();
 * await new Promise((accept) => {
 * 	setTimeout(accept, 30);
 * });
 * assert(callCount, 1);
 * assert(debouncer.id !== false, true);
 * debouncer.clear();
 * await new Promise((accept) => {
 * 	setTimeout(accept, 30);
 * });
 * assert(callCount, 1);
 */
export class Debouncer extends RateLimiter {
	static instances = new Set();
	static fire(instance) {
		instance.id = false;
		instance.callable(...instance.pendingArgs);
	}
	run(...args) {
		if (this.id !== false) {
			timers.remove(this.id);
		}
		this.pendingArgs = args;
		this.id = timer(Debouncer.fire, this.time, this);
	}
	clear() {
		if (this.id !== false) {
			timers.remove(this.id);
			this.id = false;
		}
	}
}
