/*
 * Prefix index over virtual row heights. A cut reads the window from the
 * prefix. A flush rewrites only up to the row a cut needs, so a scroll
 * does not walk the tail. A height or gap change still starts at the
 * first dirty row.
 *
 * Heights are stored without the row gap. Each prefix step adds that row's
 * height and the gap, left to right, so a prefix entry is the same sum a
 * running pitch walk accumulates. padBottom is the running pitch total minus
 * the prefix at the window end. It is exact for dyadic pitches. A non-dyadic
 * gap leaves that subtraction a few 1e-5 away from a forward sum of a long
 * tail (under 1e-4 at 100k rows).
 *
 * A prepend copies the heights down and raises a key shift, so the rows
 * already indexed keep their key entries and are not walked.
 */
const INITIAL_CAPACITY = 16;
/**
 * Next doubled capacity that holds `needed` slots. A zero capacity starts at
 * the initial size instead of doubling nothing.
 * @param {number} capacity - Current buffer length.
 * @param {number} needed - Slots the next build uses.
 * @returns {number} The capacity to allocate.
 */
function grownCapacity(capacity, needed) {
	let next = capacity > 0 ? capacity : INITIAL_CAPACITY;
	for (let step = 0; next < needed && step < 64; step += 1) {
		next *= 2;
	}
	return next;
}
/**
 * Prefix sums over virtual row pitches. A pitch is the row height plus the
 * gap. The prefix stays stale until `flush`.
 */
export class HeightIndex {
	/** Rows currently indexed. */
	count = 0;
	/** Row height without the gap. Slots at and past `count` are unread. */
	heights = new Float64Array(0);
	/** Pixels added after every row, including the last. */
	gap = 0;
	/**
	 * prefix[0] is 0 and prefix[i + 1] is prefix[i] plus the pitch at i.
	 * The length is at least count + 1. Entries past count are unread.
	 */
	prefix = new Float64Array(1);
	/** Key at each position. Empty after reset until place fills it. */
	keys = [];
	/** Key to stored position, which is the position minus `shift`. Cleared by reset. */
	keyToIndex = new Map();
	/** Rows put in front since the last reset. A stored position plus this is the position. */
	shift = 0;
	/** Prefix entries at and before this position are current. Infinity when every entry is. */
	dirtyFrom = Infinity;
	/** Sum of the pitches placed so far. A flush to the end replaces it with prefix[count]. */
	pitchTotal = 0;
	/** How many rows `pitchTotal` includes. */
	pitched = 0;
	/** Prefix entries written by flush. Zero it to measure one cut. */
	written = 0;
	/**
	 * Whether `value` is a HeightIndex.
	 * @param {*} value - Any value.
	 * @returns {boolean} True for an instance of this class.
	 */
	static is(value) {
		return value instanceof HeightIndex;
	}
	/**
	 * Grow the height and prefix buffers when `count` does not fit.
	 * A buffer that already fits is kept, including its contents. `keep`
	 * copies a buffer that has to grow, so an append does not drop the prefix.
	 * @param {number} count - Rows the next build stores.
	 * @param {boolean} [keep] - Copy the current entries into a larger buffer.
	 * @returns {void}
	 */
	growBuffers(count, keep) {
		const heightCapacity = this.heights.length;
		if (heightCapacity < count) {
			const nextHeights = new Float64Array(grownCapacity(heightCapacity, count));
			if (keep === true) {
				nextHeights.set(this.heights);
			}
			this.heights = nextHeights;
		}
		const prefixNeed = count + 1;
		const prefixCapacity = this.prefix.length;
		if (prefixCapacity < prefixNeed) {
			const nextPrefix = new Float64Array(grownCapacity(prefixCapacity, prefixNeed));
			if (keep === true) {
				nextPrefix.set(this.prefix);
			}
			this.prefix = nextPrefix;
		}
	}
	/**
	 * Size the index for a full build. Keys are dropped and every row is
	 * dirty. A lookup that already holds keys is replaced, so a caller that
	 * kept the previous map still sees those keys. An empty lookup is kept.
	 * Call `place` for each position before `flush`.
	 * @param {number} count - Row count.
	 * @param {number} [gap] - Pixels after every row. Omitted keeps the current gap.
	 * @returns {void}
	 */
	reset(count, gap) {
		this.growBuffers(count);
		this.count = count;
		if (gap !== undefined) {
			this.gap = gap;
		}
		this.keys.length = 0;
		if (this.keyToIndex.size > 0) {
			this.keyToIndex = new Map();
		}
		this.shift = 0;
		this.pitchTotal = 0;
		this.pitched = 0;
		this.written = 0;
		this.dirtyFrom = 0;
	}
	/**
	 * Raise the row count without dropping the prefix or the running total.
	 * @param {number} count - The new row count. Ignored when it does not grow.
	 * @returns {void}
	 */
	adoptCount(count) {
		if (count <= this.count) {
			return;
		}
		this.growBuffers(count, true);
		this.count = count;
	}
	/**
	 * Put rows in front of the index without walking the rows already in it.
	 * Those rows move down by the added count and keep their key entries,
	 * because `shift` grows by the same count. The prefix is dirty from the top.
	 * An index part way through a build, or an added key it already holds,
	 * is left unchanged.
	 * @param {Array} addedKeys - Keys of the new rows, top first.
	 * @param {ArrayLike<number>} addedHeights - Their heights without the gap.
	 * @returns {boolean} True when the rows went in.
	 */
	prepend(addedKeys, addedHeights) {
		const added = addedKeys.length;
		const oldCount = this.count;
		if (this.pitched !== oldCount || this.keys.length !== oldCount) {
			return false;
		}
		const lookup = this.keyToIndex;
		for (let slot = 0; slot < added; slot += 1) {
			if (lookup.has(addedKeys[slot])) {
				return false;
			}
		}
		const count = oldCount + added;
		this.growBuffers(count, true);
		const heights = this.heights;
		heights.copyWithin(added, 0, oldCount);
		const gap = this.gap;
		const shift = this.shift + added;
		let addedTotal = 0;
		for (let slot = 0; slot < added; slot += 1) {
			const height = addedHeights[slot];
			heights[slot] = height;
			addedTotal += height + gap;
			lookup.set(addedKeys[slot], slot - shift);
		}
		this.keys = addedKeys.concat(this.keys);
		this.shift = shift;
		this.count = count;
		this.pitchTotal = addedTotal + this.pitchTotal;
		this.pitched = count;
		this.dirtyFrom = 0;
		return true;
	}
	/**
	 * Fill one row during a build. The prefix is left untouched.
	 * @param {number} position - Row position, in `0..count`.
	 * @param {*} key - Stable identity for the row.
	 * @param {number} height - Row height without the gap.
	 * @returns {void}
	 */
	place(position, key, height) {
		if (position < 0 || position >= this.count) {
			return;
		}
		const stored = position - this.shift;
		const previous = this.keys[position];
		if (previous !== undefined && previous !== key && this.keyToIndex.get(previous) === stored) {
			this.keyToIndex.delete(previous);
		}
		this.keys[position] = key;
		this.writePitch(position, height);
		this.keyToIndex.set(key, stored);
	}
	/**
	 * Put `height` into the running total. A slot already counted contributes
	 * only the difference. A new slot contributes its whole pitch.
	 * @param {number} position - Row position.
	 * @param {number} height - Row height without the gap.
	 * @returns {void}
	 */
	writePitch(position, height) {
		const counted = position < this.pitched;
		if (counted && this.heights[position] === height) {
			return;
		}
		const previous = counted ? this.heights[position] : 0;
		this.heights[position] = height;
		if (counted) {
			this.pitchTotal += height - previous;
		} else {
			this.pitchTotal += height + this.gap;
			this.pitched = position + 1;
		}
	}
	/**
	 * Record one row's height. Lowers `dirtyFrom` when the height differs.
	 * The prefix is left untouched until `flush`.
	 * @param {number} position - Row position.
	 * @param {number} height - Row height without the gap.
	 * @returns {void}
	 */
	setHeight(position, height) {
		if (position < 0 || position >= this.count) {
			return;
		}
		if (position < this.pitched && this.heights[position] === height) {
			return;
		}
		this.writePitch(position, height);
		if (position < this.dirtyFrom) {
			this.dirtyFrom = position;
		}
	}
	/**
	 * Change the gap. A different gap dirties the whole prefix, because every
	 * pitch changes, and does not rebuild the rows.
	 * @param {number} gap - Pixels after every row.
	 * @returns {void}
	 */
	setGap(gap) {
		if (this.gap === gap) {
			return;
		}
		this.pitchTotal += this.pitched * (gap - this.gap);
		this.gap = gap;
		this.dirtyFrom = 0;
	}
	/**
	 * Rewrite the prefix from `dirtyFrom` through `limit`, left to right.
	 * `limit` defaults to the row count. The prefix stays stale past the
	 * limit: dirtyFrom becomes that limit, or Infinity when the limit is the end.
	 * @param {number} [limit] - First stale position to leave. The row count finishes the prefix.
	 * @returns {void}
	 */
	flush(limit) {
		const count = this.count;
		let end = count;
		if (limit !== undefined && limit < end) {
			end = limit;
		}
		if (end < 0) {
			end = 0;
		}
		if (count === 0) {
			this.prefix[0] = 0;
			this.pitchTotal = 0;
			this.dirtyFrom = Infinity;
			return;
		}
		if (this.dirtyFrom === Infinity || this.dirtyFrom >= end) {
			return;
		}
		const heights = this.heights;
		const prefix = this.prefix;
		const gap = this.gap;
		let cursor = this.dirtyFrom;
		if (cursor <= 0) {
			prefix[0] = 0;
			cursor = 0;
		}
		const startCursor = cursor;
		/*
		 * One pitch per step, left to right. A closed form would associate
		 * the gap differently and diverge from the running sum a cut compares.
		 */
		for (; cursor < end; cursor += 1) {
			prefix[cursor + 1] = prefix[cursor] + (heights[cursor] + gap);
		}
		this.written += cursor - startCursor;
		if (end >= count) {
			this.dirtyFrom = Infinity;
			this.pitchTotal = prefix[count];
			this.pitched = count;
			return;
		}
		this.dirtyFrom = end;
	}
	/**
	 * The row's height plus the gap.
	 * @param {number} position - Row position.
	 * @returns {number} Pixels.
	 */
	pitch(position) {
		return this.heights[position] + this.gap;
	}
	/**
	 * Distance from the top of the list to the top of a row. Flushes through
	 * that row first, so the entry it reads is current.
	 * @param {number} position - Row position.
	 * @returns {number} Pixels.
	 */
	offsetOf(position) {
		if (position <= 0) {
			return 0;
		}
		const limit = position > this.count ? this.count : position;
		this.flush(limit);
		return this.prefix[limit];
	}
	/**
	 * Distance from the top of the list to the bottom of the last row.
	 * This is the running pitch total, not a flush of the tail.
	 * @returns {number} Pixels. Zero when the list is empty.
	 */
	total() {
		return this.pitchTotal;
	}
	/**
	 * Smallest position whose prefix entry is past `target`, inside a current span.
	 * @param {number} span - Search the positions `0..span`.
	 * @param {number} target - Distance from the top of the list, in pixels.
	 * @returns {number} A position in `0..span`.
	 */
	searchPrefix(span, target) {
		const prefix = this.prefix;
		let low = 0;
		let high = span;
		while (low < high) {
			const mid = Math.floor((low + high) / 2);
			if (prefix[mid + 1] > target) {
				high = mid;
			} else {
				low = mid + 1;
			}
		}
		return low;
	}
	/**
	 * First row whose end is strictly past `target`, or `count` when none is.
	 * The search stays inside the current prefix when that already passes the
	 * target. Otherwise it flushes forward in growing chunks.
	 * @param {number} target - Distance from the top of the list, in pixels.
	 * @returns {number} A position in `0..count`.
	 */
	startFor(target) {
		const count = this.count;
		if (count === 0 || !(target >= 0)) {
			return 0;
		}
		const ready = this.dirtyFrom === Infinity ? count : this.dirtyFrom;
		if (ready > 0 && this.prefix[ready] > target) {
			return this.searchPrefix(ready, target);
		}
		let chunk = 64;
		let reached = ready;
		while (reached < count) {
			const next = Math.min(count, reached + chunk);
			this.flush(next);
			const advanced = this.dirtyFrom === Infinity ? count : this.dirtyFrom;
			if (advanced <= reached) {
				return this.searchPrefix(advanced, target);
			}
			reached = advanced;
			if (this.prefix[reached] > target || reached === count) {
				return this.searchPrefix(reached, target);
			}
			chunk *= 2;
		}
		return count;
	}
	/**
	 * Position of a key.
	 * @param {*} key - Row identity.
	 * @returns {number} The position, or -1 when the key is absent.
	 */
	indexOfKey(key) {
		const stored = this.keyToIndex.get(key);
		if (stored === undefined) {
			return -1;
		}
		return stored + this.shift;
	}
	/**
	 * Key stored at a position.
	 * @param {number} position - Row position.
	 * @returns {*} The key, or undefined outside `0..count`.
	 */
	keyAt(position) {
		if (position < 0 || position >= this.count) {
			return undefined;
		}
		return this.keys[position];
	}
}
/**
 * Cut a window the same way a linear pitch walk does.
 * `padTop` is the prefix at `start`, flushed only that far. `padBottom` is
 * `total() - offsetOf(end)`. Dyadic pitches match a forward tail sum. A
 * 12.8 gap on a long list stays within 1e-4. A reader past the end flushes
 * the whole prefix.
 * @param {HeightIndex} index - The row index. The cut flushes only what it reads.
 * @param {number} local - Viewport top in list coordinates.
 * @param {number} viewportHeight - Visible span in pixels.
 * @param {number} estimatedHeight - Floor under the viewport when it is shorter.
 * @param {number} overscanPx - Extra pixels above and below the view.
 * @returns {{start:number, end:number, padTop:number, padBottom:number}} The mounted range and the unmounted pads.
 */
export function cutWindow(index, local, viewportHeight, estimatedHeight, overscanPx) {
	const count = index.count;
	const startTarget = Math.max(0, local - overscanPx);
	let start = index.startFor(startTarget);
	if (start >= count && count > 0) {
		const want = Math.max(viewportHeight, estimatedHeight) + overscanPx;
		let back = 0;
		start = count;
		while (start > 0 && back < want) {
			start -= 1;
			back += index.pitch(start);
		}
	}
	const endTarget = local + Math.max(viewportHeight, estimatedHeight) + overscanPx;
	const padTop = index.offsetOf(start);
	let end = start;
	let span = 0;
	while (end < count && (end === start || padTop + span < endTarget)) {
		span += index.pitch(end);
		end += 1;
	}
	if (end === start && end < count) {
		end = start + 1;
	}
	return {
		start,
		end,
		padTop,
		padBottom: index.total() - index.offsetOf(end),
	};
}
