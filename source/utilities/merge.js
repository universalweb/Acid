import { isUnsafeKey } from '../internal/unsafeKey.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isPlainObject } from '../types/isPlainObject.js';
import { each } from './each.js';
function mergeEntry(target, sourceItem, sourceKey) {
	if (isUnsafeKey(sourceKey)) {
		return;
	}
	const targetValue = target[sourceKey];
	if (targetValue && (Object.hasOwn(target, sourceKey) || !isFunction(targetValue))) {
		if (isPlainObject(sourceItem) || isArray(sourceItem)) {
			return merge(targetValue, sourceItem);
		}
	}
	target[sourceKey] = sourceItem;
}
function mergeSource(target, currentSource) {
	each(currentSource, (sourceItem, sourceKey) => {
		return mergeEntry(target, sourceItem, sourceKey);
	});
}
/**
 * Recursively deep assign a target object with a source object. The source objects values are assigned onto the target object's matching properties.
 * The keys `__proto__`, `constructor` and `prototype` are skipped. An inherited function such as `toString` is never walked into; the source value becomes an own property instead.
 *
 * @function merge
 * @category utility
 * @type {Function}
 * @param {Object} target - The object which will be modified.
 * @param {...Object} sources - Source objects to merge into the target object.
 * @returns {Object} - Returns target.
 *
 * @example
 * import { merge, assert } from '@universalweb/acid';
 * assert(merge([1,2,4],[3]), [3, 2, 4]);
 *
 * @example
 * import { merge, assert } from '@universalweb/acid';
 * const merged = merge({}, JSON.parse('{"__proto__":{"pollutedByMergeProto":1},"safe":2}'));
 * merge({}, JSON.parse('{"constructor":{"prototype":{"pollutedByMergeCtor":1}}}'));
 * assert(({}).pollutedByMergeProto, undefined);
 * assert(({}).pollutedByMergeCtor, undefined);
 * assert(merged, { safe: 2 });
 *
 * @example
 * import { merge, assert } from '@universalweb/acid';
 * const shadowedByMerge = merge({}, { toString: { pollutedByMergeBuiltin: 1 } });
 * assert(Object.prototype.toString.pollutedByMergeBuiltin, undefined);
 * assert(Object.hasOwn(shadowedByMerge, 'toString'), true);
 *
 * @example
 * import { merge, assert } from '@universalweb/acid';
 * class MergeHolder {
 * 	constructor() {
 * 		this.store = { level: 1 };
 * 	}
 * 	get config() {
 * 		return this.store;
 * 	}
 * }
 * const mergeHolder = merge(new MergeHolder(), { config: { extra: 2 } });
 * assert(mergeHolder.store, { level: 1, extra: 2 });
 */
export function merge(target, ...sources) {
	each(sources, (currentSource) => {
		return mergeSource(target, currentSource);
	});
	return target;
}

