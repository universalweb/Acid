/*
	DESCRIPTION: iris= behavior — the pointer half of the iris hover. The
	hover colour opens as a circle from where the pointer came in and closes
	toward where it went out.
	Armed, the element carries data-iris. A mouse or a pen that enters writes
	the entry point to --iris-x and --iris-y, in px from the element's top
	left and held inside its box, and sets data-iris-open. Leaving writes the
	exit point and clears data-iris-open. A touch has no hover, so it never
	opens the circle (pointerHovers).
	The paint is effects.css. The element's own [data-iris-lane] child draws
	the circle, so the template that carries iris= renders that node too.
	The value turns it on and off with the off values grab-pan reads (panOff):
	the bare attribute is on, and false, null, 0 and 'false' are off. A bound
	value arrives through applyValue, so install with no value arms nothing.
	One listener object, this behavior, serves every armed element.
	Author: TM-UWC-i0
	Date: 2026-11-02
*/
import { pointerHovers } from '../gestures/pointerHover.js';
import { clamp } from '../utilities.js';
import { panOff } from './panValue.js';
const armed = new WeakSet();
class IrisBehavior {
	name = 'iris';
	handleEvent(domEvent) {
		const element = domEvent.currentTarget;
		if (domEvent.type === 'pointerenter') {
			if (pointerHovers(domEvent)) {
				this.place(element, domEvent, true);
			}
			return;
		}
		if (element.hasAttribute('data-iris-open')) {
			this.place(element, domEvent, false);
		}
	}
	/*
	 * The circle covers the box from any point inside it, so the point is held
	 * inside the box and the circle always reaches the far corner.
	 */
	place(element, domEvent, isOpen) {
		const box = element.getBoundingClientRect();
		element.style.setProperty('--iris-x', `${clamp(domEvent.clientX - box.left, 0, box.width)}px`);
		element.style.setProperty('--iris-y', `${clamp(domEvent.clientY - box.top, 0, box.height)}px`);
		element.toggleAttribute('data-iris-open', isOpen);
	}
	install(element, value) {
		if (value !== undefined) {
			this.applyValue(element, value);
		}
	}
	uninstall(element) {
		if (!armed.has(element)) {
			return;
		}
		armed.delete(element);
		element.removeEventListener('pointerenter', this);
		element.removeEventListener('pointerleave', this);
		element.removeAttribute('data-iris');
		element.removeAttribute('data-iris-open');
		element.style.removeProperty('--iris-x');
		element.style.removeProperty('--iris-y');
	}
	applyValue(element, value) {
		if (panOff(value)) {
			this.uninstall(element);
			return;
		}
		if (armed.has(element)) {
			return;
		}
		armed.add(element);
		element.setAttribute('data-iris', '');
		element.addEventListener('pointerenter', this);
		element.addEventListener('pointerleave', this);
	}
}
export const iris = new IrisBehavior();
