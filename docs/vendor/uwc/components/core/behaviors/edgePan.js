/*
	DESCRIPTION: edge-pan= behavior — pan a scroller when the pointer
	nears its edges. It pans on hover only: a move with a button held is a
	drag's, and a drag that should scroll at an edge (DragReorder) feeds its
	own EdgeScroll. Owns the pointer listeners; EdgeScroll is feed-driven
	and must not grow its own. Value is a threshold in px (`edge-pan="60"`);
	empty / bare / true uses the module default (40). An axis may ride
	beside it (`edge-pan="y"`, `edge-pan="60 x"`), and a caller may pass
	both as `{ threshold, axes }`. false, null, 0 and 'false' turn it off.
	A bound value arrives through `applyValue`, so install with no value
	arms nothing. Name the axis on a box that scrolls one way: script still
	scrolls an axis whose overflow is hidden. The rAF loop is EdgeScroll's;
	this behavior does not schedule frames, so a dead axis stays dead.
	A press holds the pan off, so it never runs beside a drag that starts on
	the box (a grab pan, a tile carried while the hub customizes). Let go in
	the band, it stays off until the pointer leaves the band, so the box does
	not run off under a pointer that just finished a drag there. A move over
	a modal or popover the box holds is not over the box, so it never pans.
	Author: TM-UWC-i0
	Date: 2026-09-12
*/
import { EdgeScroll } from '../dom/edgeScroll.js';
import { topLayerIn } from '../gestures/pointerTrack.js';
import { isNumber, isPlainObject, isString } from '../utilities.js';
import { panAxis, panOff } from './panValue.js';
const stateByElement = new WeakMap();
const TOKEN_GAP = /\s+/;
/**
 * A threshold in px, or 0 for anything that is not a positive number.
 * @param {*} value - A candidate threshold.
 * @returns {number} The threshold, or 0 to keep the module default.
 */
function thresholdOf(value) {
	return isNumber(value) && Number.isFinite(value) && value > 0 ? value : 0;
}
/**
 * Parse the edge-pan value. Bare / empty / true → module defaults. A positive
 * number (or numeric string) is the threshold in px. A string may also name an
 * axis, alone or beside the threshold (`"y"`, `"60 x"`). An object is
 * `{ threshold, axes }`.
 * @param {*} value - Attribute value from the template planner, or a caller's options.
 * @returns {{threshold: number, axes: string}} threshold 0 keeps the module default; axes is 'x', 'y' or 'both'.
 */
export function parseEdgePanValue(value) {
	const parsed = {
		threshold: 0,
		axes: 'both',
	};
	if (isPlainObject(value)) {
		parsed.threshold = thresholdOf(value.threshold);
		parsed.axes = panAxis(value.axes);
		return parsed;
	}
	if (isNumber(value)) {
		parsed.threshold = thresholdOf(value);
		return parsed;
	}
	if (!isString(value)) {
		return parsed;
	}
	const tokens = value.trim().split(TOKEN_GAP);
	const tokenCount = tokens.length;
	for (let index = 0; index < tokenCount; index++) {
		const token = tokens[index];
		const amount = thresholdOf(Number(token));
		if (panAxis(token) === token) {
			parsed.axes = token;
		} else if (amount > 0) {
			parsed.threshold = amount;
		}
	}
	return parsed;
}
class EdgePanBehavior {
	name = 'edge-pan';
	handleEvent(domEvent) {
		const state = stateByElement.get(domEvent.currentTarget);
		if (!state) {
			return;
		}
		switch (domEvent.type) {
			case 'pointerdown': {
				state.held = true;
				state.session.leave();
				break;
			}
			case 'pointermove': {
				/*
				 * Hover only. A move with a button held belongs to a drag (a grab
				 * pan, a reorder that scrolls at the edge itself, a text selection)
				 * or to a finger the browser pans, and a pan here would fight it.
				 */
				if (domEvent.buttons !== 0) {
					state.held = true;
					state.session.leave();
					break;
				}
				/*
				 * A surface the box holds in the top layer (a modal, a menu)
				 * paints over the box, so a move on it is not over the box,
				 * though it bubbles through: the box keeps still, as on a leave.
				 */
				if (topLayerIn(domEvent.composedPath(), domEvent.currentTarget) !== null) {
					state.held = false;
					state.session.leave();
					break;
				}
				if (state.held && state.session.inBand(domEvent.clientX, domEvent.clientY)) {
					break;
				}
				state.held = false;
				state.session.update(domEvent.clientX, domEvent.clientY);
				break;
			}
			case 'pointerleave': {
				state.held = false;
				state.session.leave();
				break;
			}
			default: {
				break;
			}
		}
	}
	install(element, value) {
		if (value !== undefined) {
			this.applyValue(element, value);
		}
	}
	uninstall(element) {
		const state = stateByElement.get(element);
		if (!state) {
			return;
		}
		state.session.stop();
		element.removeEventListener('pointerdown', this, true);
		element.removeEventListener('pointermove', this);
		element.removeEventListener('pointerleave', this);
		stateByElement.delete(element);
	}
	applyValue(element, value) {
		this.uninstall(element);
		if (!element || panOff(value)) {
			return;
		}
		const parsed = parseEdgePanValue(value);
		const options = {
			axes: parsed.axes,
		};
		if (parsed.threshold > 0) {
			options.threshold = parsed.threshold;
		}
		const session = EdgeScroll.create(element, options);
		stateByElement.set(element, {
			session,
			// A press held the pan off, and the pointer has not left the band since.
			held: false,
		});
		// In the capture phase, so a press a control inside keeps to itself still stops the pan.
		element.addEventListener('pointerdown', this, true);
		element.addEventListener('pointermove', this, {
			passive: true,
		});
		element.addEventListener('pointerleave', this);
	}
}
export const edgePan = new EdgePanBehavior();
