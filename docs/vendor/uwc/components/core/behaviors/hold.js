/*
 * `hold` declarative behavior: the template half of gestures/holdPress.js.
 * An element that carries it must stay pressed for the value, in ms, before
 * the press counts; then it fires a `hold` event (bubbling, composed), wired
 * like any other: `<span hold=${1200} @hold=${this.handleHold}>`.
 *
 * A bare `hold` or true asks for the default duration. false, null, 0 and
 * 'false' turn it off. An interpolated value arrives later through
 * `applyValue`, so install alone arms nothing.
 *
 * The behavior holds no state: the engine keeps one HoldPress per armed
 * element in its own WeakMap, and uninstall is a lookup there.
 */
import { holdDuration, HoldPress } from '../gestures/holdPress.js';
class HoldBehavior {
	name = 'hold';
	install(element, value) {
		if (value !== undefined) {
			this.applyValue(element, value);
		}
	}
	uninstall(element) {
		HoldPress.disarm(element);
	}
	applyValue(element, value) {
		const duration = holdDuration(value);
		if (duration > 0) {
			HoldPress.arm(element, duration);
			return;
		}
		HoldPress.disarm(element);
	}
}
export const hold = new HoldBehavior();
