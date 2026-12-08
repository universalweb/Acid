import { hasDot } from '../utilities/hasDot.js';
import { promise } from '../utilities/promise.js';
import { append } from './append.js';
import { nodeAttribute } from './attribute.js';
import { eventAdd } from './event.js';
import { querySelector } from './selector.js';
function createScriptElement() {
	return document.createElement('script');
}
function attachLoadingEvents(accept, node) {
	eventAdd(node, 'load', accept, true);
	eventAdd(node, 'error', accept, true);
	append(querySelector('head'), node);
}
function nodeAttachLoadingEvents(node) {
	return promise((accept) => {
		attachLoadingEvents(accept, node);
	});
}
/**
 * Asynchronously import a js file and append it to the head node.
 * If a script fails to load importjs won't reject the promise rather it'll return the error event to limit further complications & reduce code complexity.
 *
 * @function importjs
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @async
 * @param {*} url - URL of the script to import. If not "." is found in the file name ".js" will be appended.
 * @returns {Promise} - Returns a promise which returns a "load" or "error" event associated with the script.
 *
 * @example
 * importjs('core.js');
 * importjs('core');
 */
export function importjs(url) {
	const src = hasDot(url) ? url : `${url}.js`;
	const node = nodeAttribute(createScriptElement(), {
		async: '',
		src,
	});
	return nodeAttachLoadingEvents(node);
}

