/*
	Which optional parts of a ui-ai-message show, read from its state. The
	component draws from these and its height estimate (estimate.js) counts
	from them, so the two agree on every part.
*/
import { isArray } from 'uwc/core/utilities.js';
export function messageHasActions(state) {
	return isArray(state.actions) && state.actions.length > 0;
}
export function messageShowsFeedback(state) {
	return state.rateable === true;
}
export function messageShowsBranch(state) {
	return Number(state.branchCount) > 1;
}
// The foot toolbar holds the actions, the feedback and the branch, and stays out while streaming.
export function messageShowsChrome(state) {
	if (state.streaming) {
		return false;
	}
	return messageHasActions(state) || messageShowsFeedback(state) || messageShowsBranch(state);
}
// html paints content as markup. Any other kind paints it as text.
export function messageShowsHtml(state) {
	return state.kind === 'html';
}
export function messageShowsReasoning(state) {
	return Boolean(state.reasoning);
}
