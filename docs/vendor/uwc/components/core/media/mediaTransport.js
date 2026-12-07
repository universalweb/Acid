/*
	Shared HTMLMediaElement transport math. UIAudioPlayer, UIVideoPlayer,
	and UIVideoShort apply src / clock / volume through these helpers;
	they do not own a second copy. `src` is never a template binding —
	setting the attribute to the same URL calls load() and kills playback.
*/
import { clamp, isString } from '../utilities.js';
export const SKIP_SECONDS = 10;
export const SEEK_SECONDS = 5;
export const VOLUME_STEP = 0.05;
// The speeds a player offers, as ui-menu rows. The value is the rate as a string.
export const PLAYBACK_RATE_ITEMS = [
	{
		label: '0.5×',
		value: '0.5',
	},
	{
		label: '0.75×',
		value: '0.75',
	},
	{
		label: '1×',
		value: '1',
	},
	{
		label: '1.25×',
		value: '1.25',
	},
	{
		label: '1.5×',
		value: '1.5',
	},
	{
		label: '2×',
		value: '2',
	},
];
const MENU_ROW_ROLES = new Set([
	'menuitem',
	'menuitemradio',
	'menuitemcheckbox',
	'option',
]);
export function padTime(value) {
	return String(value).padStart(2, '0');
}
export function formatClock(seconds) {
	if (!Number.isFinite(seconds) || seconds < 0) {
		return '0:00';
	}
	const whole = Math.floor(seconds);
	const mins = Math.floor(whole / 60);
	const secs = whole % 60;
	if (mins >= 60) {
		const hours = Math.floor(mins / 60);
		return `${hours}:${padTime(mins % 60)}:${padTime(secs)}`;
	}
	return `${mins}:${padTime(secs)}`;
}
export function clampUnit(value) {
	return clamp(value, 0, 1);
}
/*
 * The element a key started on. A listener in a shadow root sees a key from a
 * nested component retargeted to that component's host; the composed path
 * still starts at the focused control (a ui-button's inner <button>, a menu row).
 */
export function keyOrigin(domEvent) {
	return domEvent.composedPath()[0] ?? domEvent.target;
}
// A row of an open menu or list answers its own keys, letters included.
export function isMenuRow(target) {
	return MENU_ROW_ROLES.has(target?.getAttribute?.('role'));
}
export function mediaNoun(kind) {
	if (kind === 'video') {
		return 'video';
	}
	if (kind === 'audio') {
		return 'audio';
	}
	return 'media';
}
/*
 * The sentence a player shows beside Retry, read from the MediaError code.
 * MediaError.message is the engine's own diagnostic, not copy for a reader:
 * Chromium writes "PipelineStatus::DEMUXER_ERROR_COULD_NOT_OPEN: …" and WebKit
 * nothing. A missing file reports code 4 as well, so its sentence names both
 * causes.
 */
export function mediaMessage(node, kind) {
	const noun = mediaNoun(kind);
	switch (node?.error?.code) {
		case 2: {
			return `Network error while loading ${noun}.`;
		}
		case 3: {
			return `The ${noun} file could not be decoded.`;
		}
		case 4: {
			return `The ${noun} file is missing, or its format is not supported.`;
		}
		default: {
			return 'The file is missing or unsupported.';
		}
	}
}
export function bufferedEnd(node) {
	const duration = node?.duration;
	if (!Number.isFinite(duration) || duration <= 0) {
		return 0;
	}
	const ranges = node.buffered;
	const count = ranges.length;
	if (count === 0) {
		return 0;
	}
	return ranges.end(count - 1);
}
export function clampMediaTime(node, nextTime) {
	if (!node || !Number.isFinite(node.duration) || node.duration <= 0) {
		return null;
	}
	if (!Number.isFinite(nextTime)) {
		return null;
	}
	return Math.max(0, Math.min(node.duration, nextTime));
}
export function resolvedSrc(value) {
	return isString(value) ? value : '';
}
