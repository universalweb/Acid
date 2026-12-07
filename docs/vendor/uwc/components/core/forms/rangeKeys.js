/*
	DESCRIPTION: The keys of a slider-like control. An arrow moves the value
	one step, Right and Up raising it; Page Up and Page Down move ten steps;
	Home and End go to the bounds. The control keeps its policy: what a step
	is, its bounds, and how it snaps and commits the value.
	── USAGE ────────────────────────────────────────────────────────────
	  const next = rangeKeyValue(domEvent, value, step, min, max);
	  if (next !== null) { domEvent.preventDefault(); this.commit(next); }
	─────────────────────────────────────────────────────────────────────
*/
// How many steps each key moves the value.
const RANGE_STEPS = new Map([
	['ArrowRight', 1],
	['ArrowUp', 1],
	['ArrowLeft', -1],
	['ArrowDown', -1],
	['PageUp', 10],
	['PageDown', -10],
]);
/**
 * The value a key press asks for, before the control snaps and bounds it.
 * @param {KeyboardEvent} domEvent - keydown on the control.
 * @param {number} current - The value now.
 * @param {number} step - One step.
 * @param {number} min - Where Home goes.
 * @param {number} max - Where End goes.
 * @returns {number|null} The value asked for, or null for any other key.
 */
export function rangeKeyValue(domEvent, current, step, min, max) {
	if (domEvent.key === 'Home') {
		return min;
	}
	if (domEvent.key === 'End') {
		return max;
	}
	const steps = RANGE_STEPS.get(domEvent.key);
	return steps === undefined ? null : current + (steps * step);
}
