import { eachArray } from '../arrays/each.js';
import { eachObject } from '../objects/each.js';
import { keys } from '../objects/keys.js';
import { hasValue } from '../types/hasValue.js';
import { isTrue } from '../types/isTrue.js';
const agentFlags = {};
/**
 * Checks to see of the browser agent has a string.
 *
 * @function isAgent
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {String} source - The string to search for.
 * @returns {Boolean} - Returns true or false.
 *
 * @example
 * import { isAgent, assert } from '@universalweb/acid';
 * assert(isAgent('NotThere'), false);
 */
export function isAgent(source) {
	return (hasValue(source)) ? agentFlags[source] : keys(agentFlags);
}
function storeTrueFlag(value, key) {
	if (isTrue(value)) {
		agentFlags[key] = value;
	}
}
function storeBrand(value) {
	agentFlags[value.brand] = value.version;
}
function storeToken(item) {
	agentFlags[item] = true;
}
const userAgent = globalThis.navigator?.userAgentData;
if (userAgent) {
	eachObject(userAgent, storeTrueFlag);
	eachArray(userAgent.brands, storeBrand);
} else if (globalThis.navigator?.userAgent) {
	let userAgentNormalized = globalThis.navigator.userAgent.toLowerCase();
	userAgentNormalized = userAgentNormalized.replaceAll('_', '.');
	userAgentNormalized = userAgentNormalized.replaceAll(/[#_,;()]/g, '');
	const userAgentSplit = userAgentNormalized.split(/ |\//);
	eachArray(userAgentSplit, storeToken);
}

