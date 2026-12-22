// The (source, target) container pairs a deep compare (isEqual, isEqualPlain) is walking right now, as two parallel stacks.
// Module-level so the reentrant path isEqual -> propertyMatch -> isEqual sees the same pairs; arrays keep a call allocation-free.
const activeSources = [];
const activeTargets = [];
function enterPair(source, target) {
	const topIndex = activeSources.length - 1;
	for (let index = topIndex; index >= 0; index--) {
		if (activeSources[index] === source && activeTargets[index] === target) {
			return false;
		}
	}
	activeSources.push(source);
	activeTargets.push(target);
	return true;
}
// comparePair releases in a finally, so the pair being left is always the top of the stack.
function leavePair() {
	activeSources.pop();
	activeTargets.pop();
}
// Not exported from internal/index.js, so the docs walk skips this block. The example stays for the suite.
/**
 * Runs `compare(source, target, extra)` with the pair marked as in progress.
 * A pair already in progress counts as equal, which ends the walk of a cyclic structure.
 * The pair is released in a finally, so a throwing getter cannot leave it marked.
 *
 * @param {Object} source - Source container.
 * @param {Object} target - Target container.
 * @param {Function} compare - Deep compare for the two containers, called as compare(source, target, extra).
 * @param {*} extra - Third argument forwarded to compare.
 * @returns {Boolean} - True when the pair is already in progress, otherwise what compare returns.
 *
 * @example
 * import { isEqual, assert } from 'Acid';
 * const cyclicMapSource = new Map();
 * cyclicMapSource.set('self', cyclicMapSource);
 * const cyclicMapTarget = new Map();
 * cyclicMapTarget.set('self', cyclicMapTarget);
 * assert(isEqual(cyclicMapSource, cyclicMapTarget), true);
 * const cyclicListSource = [];
 * cyclicListSource.push(cyclicListSource);
 * const cyclicListTarget = [];
 * cyclicListTarget.push(cyclicListTarget);
 * assert(isEqual(cyclicListSource, cyclicListTarget), true);
 * assert(isEqual(cyclicListSource, [[1]]), false);
 */
export function comparePair(source, target, compare, extra) {
	if (enterPair(source, target) === false) {
		return true;
	}
	try {
		return compare(source, target, extra);
	} finally {
		leavePair();
	}
}
