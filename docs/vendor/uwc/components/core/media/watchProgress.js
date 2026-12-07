/*
 * How far a film, an episode or a track has been played, as the 0 to 100 a
 * progress rail paints. A missing, negative or non-numeric value is 0, and 0
 * means the rail hides. One reader for ui-poster and ui-media-row.
 */
import { isNumber } from '../utilities.js';
/**
 * The played share of a title.
 * @param {*} value - Percent played.
 * @returns {number} 0 to 100.
 */
export function watchProgress(value) {
	if (!isNumber(value) || !(value > 0)) {
		return 0;
	}
	return Math.min(value, 100);
}
