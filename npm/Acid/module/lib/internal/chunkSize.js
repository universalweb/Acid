// Not exported from internal/index.js, so the docs walk skips this block. arrays/chunk and strings/range chunkString carry the examples.
/**
 * Normalizes a chunk size: truncated to an integer, and anything below 1 (NaN and a missing size included) counts as 1.
 *
 * @param {*} size - Requested chunk size.
 * @returns {Number} - A whole chunk size of at least 1.
 */
export function chunkSize(size) {
	const wholeSize = Math.trunc(size);
	// NaN fails the comparison too, so a missing or non-numeric size falls back to 1.
	return wholeSize >= 1 ? wholeSize : 1;
}
