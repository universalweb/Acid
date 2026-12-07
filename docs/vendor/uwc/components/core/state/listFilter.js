/*
 * Pure predicate resolution for the `filter()` list helper. DOM-free leaf so it
 * unit-tests without a browser. `filter('key', Class, test)` keeps only the
 * items `test` admits. The predicate runs as the list owner (`this` is that
 * component), the same way a row renderer and rowState do. A function is the
 * keep-predicate verbatim; a string names a boolean flag whose TRUTH hides the
 * item (`'hidden'` → keep unless hidden) — the string is sugar for a
 * keep-predicate, never a separate "exclude" mode, so the model stays uniform.
 * Anything else keeps every item.
 */
function keepEveryItem() {
	return true;
}
/** Flag keep-tests produced by `resolveListFilter`. A hand-written function is not in here. */
const flagFilters = new WeakSet();
/**
 * Whether `test` is the keep-predicate a flag name resolved to.
 * @param {*} test - A filter function.
 * @returns {boolean} True for a flag keep-test.
 */
export function isFlagFilter(test) {
	return flagFilters.has(test);
}
/**
 * Record a flag keep-test and hand it back.
 * @param {Function} keep - The predicate a flag name closed over.
 * @returns {Function} The same predicate.
 */
function markFlagFilter(keep) {
	flagFilters.add(keep);
	return keep;
}
/**
 * Resolve a `filter()` test into a keep-predicate.
 * @param {string|Function} test - A keep-predicate `(item, index) => boolean`
 * that runs as the list owner, or the name of a boolean flag to hide on when truthy.
 * @returns {(item: any, index: number) => boolean} The keep-predicate.
 */
export function resolveListFilter(test) {
	if (typeof test === 'function') {
		return test;
	}
	if (typeof test === 'string') {
		/*
		 * Closes over the flag name once — resolved at `filter()` build time, NOT
		 * per item or per render (the list spot keeps this one predicate for its
		 * whole life). The keyed diff in template.js applies it in a single named
		 * loop (`buildListView`), so there is no per-item function allocation.
		 */
		return markFlagFilter((item) => {
			return !item?.[test];
		});
	}
	return keepEveryItem;
}
