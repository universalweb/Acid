/*
	DESCRIPTION: The one clear motion for a field's clear button. The owner
	binds a clearing state key as data-clearing on the parts it draws: the
	text takes uwc-clear-text and the clear takes uwc-clear-press
	(core/styles/modules/animations.css). playClearMotion turns clearing on,
	waits for the text's motion, and resolves; the owner then empties the
	field and turns clearing off in one write, so the placeholder returns on
	an empty field. Under reduced motion the durations are near zero, so the
	clear lands at once.
	── USAGE ────────────────────────────────────────────────────────────
	  await playClearMotion(this, this.textElement());
	  this.assignState({ value: '', clearing: false });
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi (UWC)
	Date: 2026-11-23
*/
import { settleAnimations } from '../dom/animation.js';
/**
 * Play the clear motion on a field's text and its clear button.
 * @param {object} component - The field's owner, with a clearing state key and nextFrame().
 * @param {Element|null} textElement - The element that draws the text, whose motion is awaited.
 * @returns {Promise<boolean>} False when a clear was already playing, so the caller does not clear twice.
 */
export async function playClearMotion(component, textElement) {
	if (component.state.clearing === true) {
		return false;
	}
	component.state.clearing = true;
	await component.nextFrame();
	if (textElement?.isConnected) {
		await settleAnimations(textElement);
	}
	return true;
}
