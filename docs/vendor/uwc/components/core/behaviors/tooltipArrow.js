/*
 * `tooltipArrow` declarative behavior — the ARROW half of the `tooltip=` pair,
 * an opt-in beside `tooltipPlacement`. An element that carries it gets a
 * tooltip with a tip on the edge that faces it, and the tip follows the pointer
 * along that edge while it moves over the element.
 *
 * The on/off parse is TooltipFlagBehavior. This subclass adds the pointermove
 * follow. A tooltip without the arrow pays for no pointermove. The phone gate
 * mirrors `behaviors/tooltip.js`.
 */
import { isMobile } from '../environment/device.js';
import {
	clearTooltipArrow,
	followTooltipPointer,
	hasTooltipArrow,
	setTooltipArrow,
} from '../tooltips/tooltip-service.js';
import {
	NoopTooltipFlagBehavior,
	TooltipFlagBehavior,
} from './tooltipFlag.js';
class TooltipArrowBehavior extends TooltipFlagBehavior {
	name = 'tooltipArrow';
	uninstall(element) {
		element.removeEventListener('pointermove', this);
		super.uninstall(element);
	}
	applyValue(element, value) {
		super.applyValue(element, value);
		if (!hasTooltipArrow(element)) {
			return;
		}
		element.addEventListener('pointermove', this, {
			passive: true,
		});
	}
	setFlag(element, value) {
		setTooltipArrow(element, value);
	}
	clearFlag(element) {
		clearTooltipArrow(element);
	}
	handleEvent(domEvent) {
		followTooltipPointer(domEvent.currentTarget, domEvent.clientX, domEvent.clientY);
	}
}
export const tooltipArrow = isMobile ? new NoopTooltipFlagBehavior('tooltipArrow') : new TooltipArrowBehavior();
