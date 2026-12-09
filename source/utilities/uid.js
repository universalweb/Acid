/**
 * Unique ID Generator Module.
 *
 * @module utility/uid
 */
/**
 * Creates a unique numerical recyclable ID generator. The IDs are numerically ascending however freed ids are recycled when available, oldest freed first. Freeing an id twice, or an id that was never handed out, is ignored.
 *
 * @class UniqID
 * @type {Class}
 * @category utility
 * @returns {UniqID} - Returns a new instance of UniqID.
 *
 * @example
 * import { UniqID, assert } from '@universalweb/acid';
 * const gen = UniqID.create();
 * assert(gen.get(), 0);
 * assert(gen.get(), 1);
 * gen.free(0);
 * assert(gen.get(), 0);
 *
 * @example
 * import { UniqID, assert } from '@universalweb/acid';
 * const gen = UniqID.create();
 * gen.get();
 * gen.get();
 * gen.get();
 * gen.free(1);
 * gen.free(0);
 * assert(gen.get(), 1);
 * assert(gen.get(), 0);
 *
 * @example
 * import { UniqID, assert } from '@universalweb/acid';
 * const other = UniqID.create();
 * other.get();
 * other.get();
 * other.free(0);
 * other.free(0);
 * assert(other.get(), 0);
 * assert(other.get(), 2);
 *
 * @example
 * import { UniqID, assert } from '@universalweb/acid';
 * const fresh = UniqID.create();
 * fresh.free(99);
 * assert(fresh.get(), 0);
 * assert(fresh.get(), 1);
 *
 * @example
 * import { UniqID, assert } from '@universalweb/acid';
 * const resetting = UniqID.create();
 * resetting.get();
 * resetting.get();
 * resetting.free(1);
 * resetting.free(0);
 * assert(resetting.get(), 0);
 */
export class UniqID {
	static create() {
		return new UniqID();
	}
	totalActive = 0;
	freed = new Set();
	totalFree = 0;
	/**
	 * Generates a new ID or recycle one that is no longer used.
	 *
	 * @function get
	 * @class UniqID
	 * @category utility
	 * @type {Function}
	 * @returns {Number} - Returns a unique id.
	 *
	 * @example
	 * import { UniqID, assert } from '@universalweb/acid';
	 * const gen = UniqID.create();
	 * assert(gen.get(), 0);
	 */
	get() {
		if (this.freed.size > 0) {
			const recycledId = this.freed.values().next().value;
			this.freed.delete(recycledId);
			this.totalFree--;
			return recycledId;
		}
		const newId = this.totalActive;
		this.totalActive++;
		return newId;
	}
	/**
	 * Frees an UID so that it may be recycled for later use. Ids freed twice or never handed out are ignored.
	 *
	 * @function free
	 * @class UniqID
	 * @category utility
	 * @type {Function}
	 * @param {Number} id - Number to be freed.
	 * @returns {undefined} - Nothing is returned.
	 *
	 * @example
	 * import { UniqID, assert } from '@universalweb/acid';
	 * const gen = UniqID.create();
	 * assert(gen.get(), 0);
	 * gen.free(0);
	 * assert(gen.get(), 0);
	 */
	free(id) {
		const wasHandedOut = Number.isInteger(id) && id >= 0 && id < this.totalActive;
		if (!wasHandedOut || this.freed.has(id)) {
			return;
		}
		this.freed.add(id);
		this.totalFree++;
		const isActive = this.totalActive > 0;
		const shouldReset = this.totalActive === this.totalFree;
		if (isActive && shouldReset) {
			this.reset();
		}
	}
	reset() {
		this.totalActive = 0;
		this.freed.clear();
		this.totalFree = 0;
	}
}
/**
 * A built in constructed instance of UniqID. Creates a unique numerical recyclable ID. The IDs are numerically ascending however freed ids are recycled oldest first.
 *
 * @function uniqID
 * @category utility
 *
 * @example
 * import { uniqID, assert } from '@universalweb/acid';
 * assert(uniqID.get(), 0);
 * assert(uniqID.get(), 1);
 * uniqID.free(0);
 * assert(uniqID.get(), 0);
 */
export const uniqID = UniqID.create();
