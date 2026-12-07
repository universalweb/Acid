/*
 * matchMedia subscriptions for user-preference media queries. Self-init.
 * Writes globalState.environment.media and dispatches environment:change
 * when any preference flips.
 */
import { emitDelegate } from '../dom/delegate.js';
import { globalState } from '../state/globalState.js';
import { plainEqual } from '../utilities.js';
import { mediaQueries } from './mediaQueries.js';
const keys = Object.keys(mediaQueries);
const keysLength = keys.length;
let lastSnapshot = null;
function read() {
	const out = {};
	for (let keyIndex = 0; keyIndex < keysLength; keyIndex++) {
		const key = keys[keyIndex];
		const mql = globalThis.matchMedia(mediaQueries[key]);
		if (key === 'colorScheme') {
			out[key] = mql.matches ? 'dark' : 'light';
		} else {
			out[key] = mql.matches;
		}
	}
	return out;
}
function update() {
	const value = read();
	if (plainEqual(lastSnapshot, value)) {
		return;
	}
	lastSnapshot = value;
	globalState.set({
		'environment.media': value,
	});
	emitDelegate('environment:change', {
		area: 'media',
		value,
	});
}
for (let keyIndex = 0; keyIndex < keysLength; keyIndex++) {
	globalThis.matchMedia(mediaQueries[keys[keyIndex]]).addEventListener('change', update);
}
update();
