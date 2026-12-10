import { isFunction } from '../types/isFunction.js';
import { isSafeInt } from '../types/isSafeInt.js';
import { isString } from '../types/isString.js';
const MIN_NODE_TYPE = 1;
const MAX_NODE_TYPE = 12;
// Realm globals are missing in Node. A bare Node/NodeList identifier would throw.
export function isRealmInstance(value, globalName) {
	const realmConstructor = globalThis[globalName];
	return isFunction(realmConstructor) && value instanceof realmConstructor;
}
export function objectBrand(value) {
	return Object.prototype.toString.call(value);
}
export function isNodeShape(source) {
	const nodeType = source?.nodeType;
	if (isSafeInt(nodeType) === false || nodeType < MIN_NODE_TYPE || nodeType > MAX_NODE_TYPE) {
		return false;
	}
	return isString(source.nodeName);
}
export function isElementShape(source) {
	return isNodeShape(source) && source.nodeType === 1 && (isString(source.tagName) || isString(source.localName));
}
