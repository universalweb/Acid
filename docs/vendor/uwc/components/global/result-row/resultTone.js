/*
	DESCRIPTION: The tone of a benchmark result, shared by ui-result-row and
	ui-result-card. A result is the fastest (success), the slowest (danger) or
	neither (neutral). Its bar paints neither in the accent: the progress bar's
	own neutral tone is the muted grey of an empty track.
	── USAGE ────────────────────────────────────────────────────────────
	  resultTone('chartreuse') === 'neutral'
	  resultBarTone('neutral') === 'accent'
	  resultBarTone('success') === 'success'
	─────────────────────────────────────────────────────────────────────
	Author: TM-UWC-i0
	Date: 2026-10-02
*/
const RESULT_TONES = new Set([
	'success',
	'danger',
	'neutral',
]);
/**
 * The result's tone; anything unrecognised reads as neutral.
 * @param {*} tone - Requested tone.
 * @returns {string} success, danger or neutral.
 */
export function resultTone(tone) {
	return RESULT_TONES.has(tone) ? tone : 'neutral';
}
/**
 * The ui-progress-bar tone for a result's bar.
 * @param {*} tone - Requested tone.
 * @returns {string} success, danger or accent.
 */
export function resultBarTone(tone) {
	const resolved = resultTone(tone);
	return resolved === 'neutral' ? 'accent' : resolved;
}
