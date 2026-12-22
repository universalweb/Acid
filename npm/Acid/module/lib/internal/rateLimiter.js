/*
	Weak tracking of live rate limiters, shared by Debouncer and Throttler. The base
	has no registry: each subclass must declare its own "static instances = new Set()",
	which keeps the registries separate.
*/
function forgetInstance(heldValue) {
	heldValue.instances.delete(heldValue.reference);
}
const instanceFinalizer = new FinalizationRegistry(forgetInstance);
export class RateLimiter {
	static create(callable, time) {
		const instance = new this(callable, time);
		const reference = new WeakRef(instance);
		this.instances.add(reference);
		instanceFinalizer.register(instance, {
			instances: this.instances,
			reference,
		});
		return instance;
	}
	static clearAll() {
		let clearedCount = 0;
		for (const reference of this.instances) {
			const instance = reference.deref();
			if (instance) {
				instance.clear();
				clearedCount++;
			} else {
				// Deleted in place: the finalizer holds this same Set.
				this.instances.delete(reference);
			}
		}
		return clearedCount;
	}
	id = false;
	constructor(callable, time) {
		this.callable = callable;
		this.time = time;
	}
}
