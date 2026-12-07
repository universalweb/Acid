/*
 * `tooltipCut` declarative behavior — opt-in beside `tooltip=`. A text
 * tooltip that repeats what its element shows appears only while that text
 * is cut (tooltip rule 1). The service measures with clipsInline at show
 * time, so nothing runs until a pointer dwells.
 *
 * A bare `tooltipCut` (the static value '') measures the element itself. A
 * selector measures the parts it matches inside the element, and any part
 * that cuts counts. false, null, undefined or 'false' turns it off, so a
 * tooltip that says more than the text stays on. A rich card ignores it.
 * The phone gate mirrors `tooltipVerbatim`.
 */
import { isMobile } from '../environment/device.js';
import {
	clearTooltipCut,
	setTooltipCut,
} from '../tooltips/tooltip-service.js';
import {
	isTooltipFlagOff,
	NoopTooltipFlagBehavior,
	TooltipFlagBehavior,
} from './tooltipFlag.js';
class TooltipCutBehavior extends TooltipFlagBehavior {
	name = 'tooltipCut';
	// The value names a box, so it is kept as given, not turned into true.
	applyValue(element, value) {
		if (isTooltipFlagOff(value)) {
			this.uninstall(element);
			return;
		}
		setTooltipCut(element, value);
	}
	clearFlag(element) {
		clearTooltipCut(element);
	}
}
export const tooltipCut = isMobile ? new NoopTooltipFlagBehavior('tooltipCut') : new TooltipCutBehavior();
