/*
 * settle.js — the next frame, or 250 ms when a frame never comes.
 * A hidden tab does not run animation frames, so a bare frame wait would not return.
 * Author: Universal Web
 * Date: 2026-10-11
 */
const SETTLE_MS = 250;
function finishOnFrame(state) {
	if (state.done) {
		return;
	}
	state.done = true;
	clearTimeout(state.timer);
	state.accept();
}
function finishOnTimer(state) {
	if (state.done) {
		return;
	}
	state.done = true;
	cancelAnimationFrame(state.frame);
	state.accept();
}
function armSettle(accept) {
	const state = {
		accept,
		done: false,
		frame: 0,
		timer: 0,
	};
	state.timer = setTimeout(finishOnTimer, SETTLE_MS, state);
	if (state.done) {
		return;
	}
	state.frame = requestAnimationFrame(() => {
		finishOnFrame(state);
	});
}
/**
 * Resolves on the next frame, or after 250 ms, whichever comes first.
 * The timer is cleared when the frame wins.
 * @returns {Promise<void>} Resolves when the page can show the result.
 */
export function settle() {
	return new Promise(armSettle);
}
