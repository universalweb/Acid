/*
 * `this.reflectViewport()` — mirror the current viewport width bucket onto the
 * host as a `data-viewport-width` attribute, then keep it synced. Replaces the per-component
 * `syncViewportClass` duplication that every viewport-aware component used to
 * hand-roll.
 *
 * Call it once in `onConnect`. It applies the attribute immediately (before first
 * paint, so the host's `:host([data-viewport-width="xs"])` rules match on the first frame),
 * then subscribes to `viewport:change`. The instance `delegate` auto-tracks the
 * subscription and the disconnect sweep tears it down — so a reconnect simply
 * re-subscribes when `onConnect` runs again. No guard flag needed: the change
 * handler is `applyViewportBucket`, which only re-writes the attribute and never
 * re-subscribes, so the listener can't multiply.
 *
 * Why an attribute over a class: `:host([data-viewport-width="xs"])` is portable where
 * `:host-context()` is not (unreliable on pre-16.4 mobile Safari), and an
 * attribute write never clobbers the host class list the way the old
 * `this.classList.value = ...` form did.
 *
 * The bucket and the viewport:resize / viewport:change bus come from the
 * viewport service, so this module boots it: base.js loads this file, and
 * every app that defines a component has the service, whether or not its
 * page imports it. Without it a subscriber never heard a resize and the
 * bucket read stayed at the 'lg' fallback.
 */
import './viewport.js';
export function reflectViewport() {
	this.applyViewportBucket();
	this.delegate('viewport:change', this.applyViewportBucket);
}
export function applyViewportBucket() {
	const bucket = this.global?.environment?.viewport?.w ?? 'lg';
	this.setAttribute('data-viewport-width', bucket);
}
