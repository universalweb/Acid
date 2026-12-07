/*
 * `tooltipVerbatim` declarative behavior — opt-in beside `tooltip=`. A text
 * tooltip shows the string as written. The default label is 10px uppercase,
 * which misstates a path or a value. A rich card already uses its own type,
 * so a rich show ignores the flag.
 *
 * A bare `tooltipVerbatim` (the static value '') or any value other than
 * false, null, undefined or 'false' turns it on. An interpolated value
 * arrives later through `applyValue`. The phone gate mirrors `tooltipArrow`.
 */
import { isMobile } from '../environment/device.js';
import {
	clearTooltipVerbatim,
	setTooltipVerbatim,
} from '../tooltips/tooltip-service.js';
import {
	NoopTooltipFlagBehavior,
	TooltipFlagBehavior,
} from './tooltipFlag.js';
class TooltipVerbatimBehavior extends TooltipFlagBehavior {
	name = 'tooltipVerbatim';
	setFlag(element, value) {
		setTooltipVerbatim(element, value);
	}
	clearFlag(element) {
		clearTooltipVerbatim(element);
	}
}
export const tooltipVerbatim = isMobile ? new NoopTooltipFlagBehavior('tooltipVerbatim') : new TooltipVerbatimBehavior();
