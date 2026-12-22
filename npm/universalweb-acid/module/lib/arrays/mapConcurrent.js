import { noValue } from '../types/noValue.js';
// Each worker pulls the next index until none remain or any call has failed, so no call starts after a rejection.
async function runWorker(state) {
	while (state.nextIndex < state.itemCount && !state.failed) {
		const index = state.nextIndex;
		state.nextIndex++;
		try {
			state.results[index] = await state.iteratee(state.source[index], index, state.source);
		} catch (error) {
			state.failed = true;
			throw error;
		}
	}
}
/**
 * Maps an array through an async iteratee with at most limit calls in flight at once. Results keep source order. Rejects with the first rejection and starts no new calls after it; calls already running are not cancelled.
 *
 * @function mapConcurrent
 * @category array
 * @type {Function}
 * @async
 * @param {Array} source - Array to map.
 * @param {Function} iteratee - Async function passed item, index, and source.
 * @param {Number} [limit = 4] - Maximum calls in flight. Anything below 1 counts as 1.
 * @returns {Promise<Array>} - The mapped values in source order. A nullish source resolves [].
 *
 * @example
 * import { mapConcurrent, delay, assert } from 'Acid';
 * let inFlight = 0;
 * let peak = 0;
 * async function slowDouble(item) {
 * 	inFlight++;
 * 	peak = Math.max(peak, inFlight);
 * 	await delay(item);
 * 	inFlight--;
 * 	return item * 2;
 * }
 * assert(await mapConcurrent([30, 10, 20, 5, 15], slowDouble, 2), [60, 20, 40, 10, 30]);
 * assert(peak, 2);
 * assert(await mapConcurrent(null, slowDouble), []);
 *
 * @example
 * import { mapConcurrent, delay, assert } from 'Acid';
 * let started = 0;
 * async function failSecond(item, index) {
 * 	started++;
 * 	if (index === 1) {
 * 		throw new Error('stop');
 * 	}
 * 	await delay(5);
 * 	return item;
 * }
 * let message;
 * try {
 * 	await mapConcurrent([1, 2, 3, 4], failSecond, 0);
 * } catch (error) {
 * 	message = error.message;
 * }
 * assert(message, 'stop');
 * assert(started, 2);
 */
export async function mapConcurrent(source, iteratee, limit = 4) {
	if (noValue(source)) {
		return [];
	}
	const itemCount = source.length;
	const state = {
		source,
		iteratee,
		itemCount,
		nextIndex: 0,
		failed: false,
		results: [],
	};
	const workerLimit = limit >= 1 ? Math.floor(limit) : 1;
	const workerCount = Math.min(workerLimit, itemCount);
	const workers = [];
	for (let workerIndex = 0; workerIndex < workerCount; workerIndex++) {
		workers.push(runWorker(state));
	}
	await Promise.all(workers);
	return state.results;
}
