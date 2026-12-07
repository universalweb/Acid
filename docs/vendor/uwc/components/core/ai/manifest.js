/*
 * manifest.js — the getManifest envelope, read once.
 * Author: Universal Web
 * Date: 2026-10-11
 */
import { inheritedManifest } from '../manifest/inherit.js';
import {
	isFunction,
	isPlainObject,
	isUndefined,
} from '../utilities.js';
/**
 * The manifest object of an answered envelope, otherwise null.
 * @param {object|undefined} envelope - A getManifest envelope.
 * @returns {object|null} The manifest, or null.
 */
function manifestOf(envelope) {
	if (!envelope || envelope.ok !== true || !isPlainObject(envelope.manifest)) {
		return null;
	}
	return envelope.manifest;
}
function ownEnvelope(hostClass) {
	return hostClass.getManifest();
}
/**
 * One read of a component's manifest through a loader of its envelope. A class
 * with no getManifest answers null.
 * @param {Element} element - Component element.
 * @param {Function} loadEnvelope - Takes the component class, answers its envelope.
 * @returns {Promise<object|null>} The manifest, or null.
 */
async function readThrough(element, loadEnvelope) {
	const hostClass = element.constructor;
	if (isUndefined(hostClass) || !isFunction(hostClass.getManifest)) {
		return null;
	}
	return manifestOf(await loadEnvelope(hostClass));
}
/**
 * The manifest object when `getManifest()` answers ok, otherwise null.
 * @param {Element} element - Component element.
 * @returns {Promise<object|null>} The manifest, or null.
 */
export function readManifest(element) {
	return readThrough(element, ownEnvelope);
}
/**
 * The same read with the method rows and attribute rows of every ancestor
 * that has a manifest folded in (`inheritedManifest`).
 * @param {Element} element - Component element.
 * @returns {Promise<object|null>} The manifest with merged methods and attributes, or null.
 */
export function readInheritedManifest(element) {
	return readThrough(element, inheritedManifest);
}
