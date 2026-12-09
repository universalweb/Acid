/**
 * Tiny event emitter. Supports on/once/off/emit and chainable returns.
 *
 * @class Emitter
 * @category class
 *
 * @example
 * import { Emitter } from '@universalweb/acid';
 * const bus = Emitter.create();
 * bus.on('greet', (recipient) => console.log(`hello ${recipient}`));
 * bus.emit('greet', 'world');
 *
 * @example
 * import { Emitter, assert } from '@universalweb/acid';
 * const emitter = Emitter.create();
 * let calls = 0;
 * function countCall() {
 * 	calls++;
 * }
 * emitter.once('ping', countCall);
 * emitter.off('ping', countCall);
 * emitter.emit('ping');
 * assert(calls, 0);
 */
class OnceHandler {
	static is(value) {
		return value instanceof OnceHandler;
	}
	constructor(emitter, eventName, handler) {
		this.emitter = emitter;
		this.eventName = eventName;
		this.handler = handler;
	}
	matches(handler) {
		return this.handler === handler;
	}
	invoke(...handlerArgs) {
		this.emitter.off(this.eventName, this);
		this.handler(...handlerArgs);
	}
}
function isRegistrationOf(registered, handler) {
	return registered === handler || (OnceHandler.is(registered) && registered.matches(handler));
}
function isNotRegistrationOf(registered) {
	return !isRegistrationOf(registered, this);
}
export class Emitter {
	static create() {
		return new Emitter();
	}
	constructor() {
		this.listeners = new Map();
	}
	on(eventName, handler) {
		const handlers = this.listeners.get(eventName);
		if (handlers) {
			handlers.push(handler);
		} else {
			this.listeners.set(eventName, [handler]);
		}
		return this;
	}
	once(eventName, handler) {
		const wrapper = new OnceHandler(this, eventName, handler);
		return this.on(eventName, wrapper);
	}
	off(eventName, handler) {
		const handlers = this.listeners.get(eventName);
		if (!handlers) {
			return this;
		}
		if (!handler) {
			this.listeners.delete(eventName);
			return this;
		}
		const remaining = handlers.filter(isNotRegistrationOf, handler);
		if (remaining.length) {
			this.listeners.set(eventName, remaining);
		} else {
			this.listeners.delete(eventName);
		}
		return this;
	}
	emit(eventName, ...handlerArgs) {
		const handlers = this.listeners.get(eventName);
		if (!handlers) {
			return false;
		}
		const snapshot = [...handlers];
		const snapshotLength = snapshot.length;
		for (let handlerIndex = 0; handlerIndex < snapshotLength; handlerIndex++) {
			const registered = snapshot[handlerIndex];
			if (OnceHandler.is(registered)) {
				registered.invoke(...handlerArgs);
			} else {
				registered(...handlerArgs);
			}
		}
		return true;
	}
	clear() {
		this.listeners.clear();
	}
}
