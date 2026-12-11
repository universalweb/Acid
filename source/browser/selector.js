import { restString } from '../strings/range.js';
import { isFunction } from '../types/isFunction.js';
const dotString = '.';
const poundString = '#';
const classTest = /^.[\w_-]+$/;
const tagTest = /^[A-Za-z]+$/;
const idTest = /^#[\w-]+$/;
/**
 * Wrapper around getElementsByClassName.
 *
 * @function getByClass
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} className - Class name to find.
 * @param {Document|Element} [context = document] - Root to query.
 */
export function getByClass(className, context = document) {
	return context.getElementsByClassName(className);
}
/**
 * Wrapper around getElementsByTagName.
 *
 * @function getByTag
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} tagName - Tag name to find.
 * @param {Document|Element} [context = document] - Root to query.
 */
export function getByTag(tagName, context = document) {
	return context.getElementsByTagName(tagName);
}
/**
 * Wrapper around getElementsByIdName.
 *
 * @function getById
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} id - Element id to find.
 * @param {Document} [context = document] - Document to query.
 */
export function getById(id, context = document) {
	return context.getElementById(id);
}
/**
 * Wrapper around querySelector.
 *
 * @function querySelector
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} selectors - Selector string.
 * @param {Document|Element} [context = document] - Root to query.
 */
export function querySelector(selectors, context = document) {
	return context.querySelector(selectors);
}
/**
 * Wrapper around querySelectorAll.
 *
 * @function querySelectorAll
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} selectors - Selector string.
 * @param {Document|Element} [context = document] - Root to query.
 */
export function querySelectorAll(selectors, context = document) {
	return context.querySelectorAll(selectors);
}
/**
 * Returns relevant DOM node.
 *
 * @function selector
 * @category browser
 * @ignoreTest
 * @param {String} select - String to be evaluated.
 * @param {Document|Element} [context = document] - Root to query.
 * @type {Function}
 * @returns {Node} - Returns a DOM node.
 *
 * @example
 * selector('#node');
 * // => <div id="node"></div>
 *
 * @example
 * import { selector, assert } from 'Acid';
 * const stubContext = {
 * 	getElementById(id) {
 * 		return `id:${id}`;
 * 	},
 * 	querySelectorAll(selectors) {
 * 		return `all:${selectors}`;
 * 	},
 * };
 * const elementLikeContext = {
 * 	querySelectorAll(selectors) {
 * 		return `all:${selectors}`;
 * 	},
 * };
 * assert(selector('#main', stubContext), 'id:main');
 * assert(selector('#main.active', stubContext), 'all:#main.active');
 * assert(selector('#main', elementLikeContext), 'all:#main');
 */
export function selector(select, context = document) {
	const firstLetter = select[0];
	switch (firstLetter) {
		case poundString: {
			// An Element context has no getElementById, so it takes the querySelectorAll path.
			if (idTest.test(select) && isFunction(context.getElementById)) {
				return getById(restString(select), context);
			}
			break;
		}
		case dotString: {
			if (classTest.test(select)) {
				return getByClass(restString(select), context);
			}
			break;
		}
		default: {
			if (tagTest.test(select)) {
				return getByTag(select, context);
			}
			break;
		}
	}
	return querySelectorAll(select, context);
}

