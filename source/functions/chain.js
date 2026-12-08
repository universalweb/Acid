import { keys } from '../objects/keys.js';
import { isFunction } from '../types/isFunction.js';
// One step per method function, shared by every chain that registers it.
const chainSteps = new WeakMap();
function createChainStep(method) {
	return function chainStep(...args) {
		this.value = method(this.value, ...args);
		return this;
	};
}
function chainStepFor(method) {
	const cachedStep = chainSteps.get(method);
	if (cachedStep) {
		return cachedStep;
	}
	const step = createChainStep(method);
	if (isFunction(method)) {
		chainSteps.set(method, step);
	}
	return step;
}
/**
 * Creates a chainable set of functions over a shared `value`. Each registered method is invoked with the current `value` as the first argument, followed by user args. Returns the chain so calls compose, ending with `done()`.
 *
 * @class Chain
 * @category function
 *
 * @example
 * import { Chain, assert } from '@universalweb/acid';
 * const chained = Chain.create({
 * 	a(value, c) {
 * 		return value + c;
 * 	}
 * }).setValue(2).a(1).done();
 * assert(chained, 3);
 */
export class Chain {
	static create(methods) {
		return new Chain(methods);
	}
	constructor(methods) {
		this.addChainMethod(methods);
	}
	// A step reads this, so it cannot be detached from its chain.
	addChainMethod(methods) {
		const methodNames = keys(methods) ?? [];
		const methodCount = methodNames.length;
		for (let index = 0; index < methodCount; index++) {
			const methodName = methodNames[index];
			this[methodName] = chainStepFor(methods[methodName]);
		}
	}
	setValue(value) {
		this.value = value;
		return this;
	}
	done() {
		const value = this.value;
		this.value = null;
		return value;
	}
	value = null;
}

