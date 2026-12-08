/**
 * LocalStorage Module..
 *
 * @module browser/storage
 */
import { hasValue } from '../types/hasValue.js';
import { isString } from '../types/isString.js';
import { stringify } from '../utilities/json.js';
import { VirtualStorage } from '../utilities/virtualStorage.js';
export let hasLocal;
function readLocalStorage() {
	return localStorage;
}
function hasStorage(storeCheck) {
	try {
		storeCheck().removeItem('TESTING');
		hasLocal = true;
	} catch {
		// Storage access can throw SecurityError, and localStorage may be absent altogether.
		hasLocal = false;
	}
}
hasStorage(readLocalStorage);
/**
 * Constructs a virtual storage container with localStorage support.
 * BrowserStorage will fallback to strictly virtual storage if localStorage isn't supported.
 * If localStorage is supported virtual storage will be used first & only fallback to localStorage when needed.
 * BrowserStorage is ideal as a seemless drop in replacement for localStorage when not supported or allowed.
 *
 * @class BrowserStorage
 * @category browser
 * @ignoreTest
 * @returns {BrowserStorage} - Returns a new instance of BrowserStorage.
 *
 * @example
 * import { BrowserStorage, assert } from '@universalweb/acid';
 * const storageBrowserStorage = BrowserStorage.create();
 * storageBrowserStorage.setItem('key', 'value');
 * assert(storageBrowserStorage.getItem('key'), 'value');
 */
export class BrowserStorage {
	static create(initialObject) {
		return new BrowserStorage(initialObject);
	}
	constructor(initialObject) {
		if (this.hasLocal) {
			this.local = localStorage;
		}
		this.storage = VirtualStorage.create(initialObject);
	}
	hasLocal = hasLocal;
	/**
	 * Save an item to a browserStorage.
	 *
	 * @function setItem
	 * @class BrowserStorage
	 * @category browser
	 * @ignoreTest
	 * @param {String} key - The key used to store the data.
	 * @param {*} value - If saving to localStorage, & the object isn't a string it will be converted to a string using JSON.stringify.
	 * @returns {undefined} - Returns undefined.
	 *
	 * @example
	 * import { BrowserStorage, assert } from '@universalweb/acid';
	 * const storageBrowserStorage = BrowserStorage.create();
	 * storageBrowserStorage.setItem('key', 'value');
	 * assert(storageBrowserStorage.getItem('key'), 'value');
	 */
	setItem(key, value) {
		if (this.hasLocal) {
			this.local.setItem(key, (isString(value)) ? value : stringify(value));
		}
		return this.storage.setItem(key, value);
	}
	/**
	 * Get an item from a browserStorage.
	 *
	 * @function getItem
	 * @class BrowserStorage
	 * @category browser
	 * @ignoreTest
	 * @param {String} key - The key used to store the data.
	 * @returns {undefined} - Returns undefined.
	 *
	 * @example
	 * import { BrowserStorage, assert } from '@universalweb/acid';
	 * const storageBrowserStorage = BrowserStorage.create();
	 * storageBrowserStorage.setItem('key', 'value');
	 * assert(storageBrowserStorage.getItem('key'), 'value');
	 */
	getItem(key) {
		const item = this.storage.getItem(key);
		if (hasValue(item)) {
			return item;
		}
		if (this.hasLocal) {
			return this.local.getItem(key);
		}
	}
	/**
	 * Clears all data for the browserStorage including all of localStorage if supported.
	 *
	 * @function clear
	 * @class BrowserStorage
	 * @category browser
	 * @ignoreTest
	 * @returns {undefined} - Returns undefined.
	 *
	 * @example
	 * import { BrowserStorage, assert } from '@universalweb/acid';
	 * const storageBrowserStorage = BrowserStorage.create();
	 * storageBrowserStorage.setItem('key', 'value');
	 * assert(storageBrowserStorage.getItem('key'), 'value');
	 * storageBrowserStorage.clear();
	 * assert(storageBrowserStorage.getItem('key'), undefined);
	 */
	clear() {
		if (this.hasLocal) {
			this.local.clear();
		}
		this.storage.clear();
	}
	/**
	 * Remove an item from a browserStorage.
	 *
	 * @class BrowserStorage
	 * @category browser
	 * @ignoreTest
	 * @function removeItem
	 * @param {String} key - The key used to remove data.
	 * @returns {undefined} - Returns undefined.
	 *
	 * @example
	 * import { BrowserStorage, assert } from '@universalweb/acid';
	 * const storageBrowserStorage = BrowserStorage.create();
	 * storageBrowserStorage.setItem('key', 'value');
	 * assert(storageBrowserStorage.getItem('key'), 'value');
	 * storageBrowserStorage.removeItem('key');
	 * assert(storageBrowserStorage.getItem('key'), undefined);
	 */
	removeItem(key) {
		if (this.hasLocal) {
			this.local.removeItem(key);
		}
		this.storage.removeItem(key);
	}
}

