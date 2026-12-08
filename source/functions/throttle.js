import { RateLimiter } from '../internal/rateLimiter.js';
import { timer, timers } from '../utilities/timer.js';
/**
 * Throttles a callable so it fires at most once per `time` ms window. A trailing call is queued when `run()` is invoked during the cooldown. Each instance is weakly tracked by `Throttler.instances`, allowing `Throttler.clearAll()` to cancel every live throttler without affecting other timers.
 * `Throttler.clearAll()` returns the count of live throttlers it cleared. Dead entries are pruned as they are collected and on `clearAll()`.
 *
 * @class Throttler
 * @category function
 *
 * @example
 * import { Throttler, assert } from '@universalweb/acid';
 * let calls = 0;
 * const throttler = Throttler.create(() => { calls++; }, 50);
 * throttler.run(); throttler.run(); throttler.run();
 * assert(calls, 1);
 *
 * @example
 * import { Throttler, assert } from '@universalweb/acid';
 * const throttler = Throttler.create(() => {}, 1000);
 * throttler.run();
 * const cleared = Throttler.clearAll();
 * assert(cleared >= 1, true);
 *
 * @example
 * import { Throttler, assert } from '@universalweb/acid';
 * const calls = [];
 * function record(value) {
 * 	calls.push(value);
 * }
 * const throttler = Throttler.create(record, 5);
 * throttler.run(1);
 * throttler.run(2);
 * assert(calls, [1]);
 * await new Promise((accept) => {
 * 	setTimeout(accept, 30);
 * });
 * assert(calls, [1, 2]);
 * assert(throttler.id, false);
 *
 * @example
 * import { Throttler, assert } from '@universalweb/acid';
 * const calls = [];
 * function record(value) {
 * 	calls.push(value);
 * 	if (value === 2) {
 * 		this.run(3);
 * 	}
 * }
 * const throttler = Throttler.create(record, 20);
 * throttler.run(1);
 * throttler.run(2);
 * await new Promise((accept) => {
 * 	setTimeout(accept, 30);
 * });
 * assert(calls, [1, 2]);
 * await new Promise((accept) => {
 * 	setTimeout(accept, 30);
 * });
 * assert(calls, [1, 2, 3]);
 * assert(throttler.id, false);
 */
export class Throttler extends RateLimiter {
	static instances = new Set();
	static fire(instance) {
		if (instance.shouldThrottle) {
			instance.shouldThrottle = false;
			instance.callable(...instance.pendingArgs);
		}
		// A run() made by the trailing call needs a window of its own, or it never fires.
		if (instance.shouldThrottle) {
			instance.id = timer(Throttler.fire, instance.time, instance);
		} else {
			instance.id = false;
		}
	}
	shouldThrottle = false;
	run(...args) {
		if (this.id) {
			this.shouldThrottle = true;
			this.pendingArgs = args;
			return;
		}
		this.callable(...args);
		this.pendingArgs = args;
		this.id = timer(Throttler.fire, this.time, this);
	}
	clear() {
		if (this.id) {
			timers.remove(this.id);
			this.id = false;
		}
		this.shouldThrottle = false;
	}
}
