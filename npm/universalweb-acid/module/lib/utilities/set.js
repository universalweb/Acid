import { isUnsafeKey } from '../internal/unsafeKey.js';
import { isArray } from '../types/isArray.js';
import { isFunction } from '../types/isFunction.js';
import { isPrimitive } from '../types/isPrimitive.js';
import { toPath } from './toPath.js';
const numericKeyPattern = /^\d+$/;
/**
 * Travels down an object based on a path string and sets a value on the last segment.
 * Auto-creates missing intermediate objects (or arrays when the next segment is a numeric index).
 * A path holding `__proto__`, `constructor` or `prototype` leaves the target unchanged.
 * An inherited function such as `toString` is never walked into; it is shadowed by a new own container.
 *
 * @function set
 * @category utility
 * @type {Function}
 * @param {Object} target - Object to traverse and set a value on.
 * @param {String|Array} propertyString - Dot/bracket path or pre-tokenized array of keys.
 * @param {*} value - Value to assign at the end of the path.
 * @returns {Object} - Returns the original target.
 *
 * @example
 * import { set, assert } from 'Acid';
 * const objectTarget = { post: { like: ['a', 'b', 'c'] } };
 * set(objectTarget, 'post.like[2]', 'g');
 * assert(objectTarget.post.like[2], 'g');
 *
 * @example
 * import { set, assert } from 'Acid';
 * const guarded = { safe: 1 };
 * set(guarded, '__proto__.pollutedBySetProto', 1);
 * set(guarded, 'constructor.prototype.pollutedBySetCtor', 1);
 * set(guarded, [['__proto__'], 'pollutedBySetArray'], 1);
 * assert(({}).pollutedBySetProto, undefined);
 * assert(({}).pollutedBySetCtor, undefined);
 * assert(({}).pollutedBySetArray, undefined);
 * assert(guarded, { safe: 1 });
 *
 * @example
 * import { set, assert } from 'Acid';
 * const shadowedBySet = set({}, 'toString.pollutedBySetBuiltin', 1);
 * set(shadowedBySet, 'hasOwnProperty.pollutedBySetBuiltin', 1);
 * assert(Object.prototype.toString.pollutedBySetBuiltin, undefined);
 * assert(Object.prototype.hasOwnProperty.pollutedBySetBuiltin, undefined);
 * assert(Object.hasOwn(shadowedBySet, 'toString'), true);
 * assert(shadowedBySet.toString.pollutedBySetBuiltin, 1);
 *
 * @example
 * import { set, assert } from 'Acid';
 * class SetHolder {
 * 	constructor() {
 * 		this.store = { level: 1 };
 * 	}
 * 	get config() {
 * 		return this.store;
 * 	}
 * }
 * const setHolder = set(new SetHolder(), 'config.extra', 2);
 * assert(setHolder.store, { level: 1, extra: 2 });
 *
 * @example
 * import { set, assert } from 'Acid';
 * assert(set({ a: 'x' }, 'a.b', 1), { a: { b: 1 } });
 * assert(set({}, 'a.0.b', 1), { a: [{ b: 1 }] });
 * const protoTarget = {};
 * set(protoTarget, '__proto__.x', 1);
 * assert(protoTarget, {});
 * assert(Object.prototype.x, undefined);
 */
export function set(target, propertyString, value) {
	if (!target) {
		return target;
	}
	const pathArray = isArray(propertyString) ? propertyString : toPath(propertyString);
	if (pathArray.some(isUnsafeKey)) {
		return target;
	}
	const lastIndex = pathArray.length - 1;
	let link = target;
	for (let index = 0; index < lastIndex; index++) {
		const key = pathArray[index];
		const nextLink = link[key];
		// A primitive cannot hold the next key, so the next container replaces it.
		if (isPrimitive(nextLink) || (!Object.hasOwn(link, key) && isFunction(nextLink))) {
			const nextKey = pathArray[index + 1];
			const container = numericKeyPattern.test(nextKey) ? [] : {};
			link[key] = container;
			link = container;
		} else {
			link = nextLink;
		}
	}
	link[pathArray[lastIndex]] = value;
	return target;
}
