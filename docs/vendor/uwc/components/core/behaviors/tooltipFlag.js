/*
 * Shared on/off parse for a boolean tooltip element flag. `tooltipArrow` and
 * `tooltipVerbatim` are the two flags: a bare attribute turns one on, and
 * false, null, undefined or 'false' turns it off. The phone export is the
 * same empty install, so a device that never shows tooltips writes nothing.
 */
const OFF_VALUES = new Set([
	false,
	null,
	undefined,
	'false',
]);
/**
 * Whether a tooltip flag's value turns it off. A bare attribute ('') is on.
 * @param {*} value - The flag's attribute value.
 * @returns {boolean} True for false, null, undefined or 'false'.
 */
export function isTooltipFlagOff(value) {
	return OFF_VALUES.has(value);
}
/**
 * Install, apply and clear one boolean tooltip flag. A subclass names the
 * flag and writes it through the service. An interpolated attribute arrives
 * later through applyValue, so install alone never turns the flag on.
 */
export class TooltipFlagBehavior {
	install(element, value) {
		if (value !== undefined) {
			this.applyValue(element, value);
		}
	}
	uninstall(element) {
		this.clearFlag(element);
	}
	applyValue(element, value) {
		if (isTooltipFlagOff(value)) {
			this.uninstall(element);
			return;
		}
		this.setFlag(element, true);
	}
}
/**
 * Phone stand-in: install and applyValue do nothing, and there is no
 * uninstall, so the template pipeline queues no teardown.
 */
export class NoopTooltipFlagBehavior {
	constructor(behaviorName) {
		this.name = behaviorName;
	}
	install() {}
	applyValue() {}
}
