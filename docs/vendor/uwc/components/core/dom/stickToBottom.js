/*
	Stick a scroller to its end while the reader is there.
	Moving up, away from the end, unpins at once. Any other move pins when
	it ends under the threshold (48px) from the end. A move down never
	unpins: a reader at the end has nowhere further down to go, so a move
	down that ends past the threshold is the content or a script moving the
	box, as a virtual list's correction does while rows below it grow. A
	clamp or a correction moves scrollTop with the content and keeps the
	distance, so pinned stays as it was. Follow assigns scrollTop only while
	pinned. The first scroll after pin() reads the threshold alone.
	ai-scroll-bottom is the jump button; it does not follow appends.
	scroll-to's near-edge test is `distance &lt;= threshold` plus slop, so it
	is not this mechanic.
*/
import { isNumber } from '../utilities.js';
export const STICK_THRESHOLD = 48;
export function distanceFromEnd(element) {
	if (!element) {
		return null;
	}
	return element.scrollHeight - element.scrollTop - element.clientHeight;
}
export class StickToBottom {
	pinned = true;
	// scrollTop last written by follow(), after the scroller clamped it.
	// A scroll event still sitting on that value is our assignment.
	assignedTop = null;
	// Last scrollTop and distance a reader event or follow() accepted.
	lastTop = null;
	lastDistance = null;
	threshold = STICK_THRESHOLD;
	constructor(threshold) {
		if (isNumber(threshold)) {
			this.threshold = threshold;
		}
	}
	follow(element) {
		if (!this.pinned || !element) {
			return;
		}
		element.scrollTop = element.scrollHeight;
		this.assignedTop = element.scrollTop;
		this.lastTop = element.scrollTop;
		const distance = distanceFromEnd(element);
		this.lastDistance = isNumber(distance) ? distance : null;
	}
	noteScroll(element) {
		if (!element) {
			return this.pinned;
		}
		if (element.scrollTop === this.assignedTop) {
			return this.pinned;
		}
		const distance = distanceFromEnd(element);
		if (!isNumber(distance)) {
			return this.pinned;
		}
		const nextTop = element.scrollTop;
		const lastDistance = this.lastDistance;
		// Half a pixel of noise still counts as a held distance.
		const held = isNumber(lastDistance) && Math.abs(distance - lastDistance) <= 0.5;
		if (!held) {
			const lastTop = this.lastTop;
			if (isNumber(lastTop) && nextTop > lastTop) {
				// A move down never unpins: past the threshold it is the content or a script moving the box.
				this.pinned ||= distance < this.threshold;
			} else {
				const leftEnd = isNumber(lastTop) && nextTop < lastTop && distance > lastDistance;
				this.pinned = !leftEnd && distance < this.threshold;
			}
		}
		this.lastTop = nextTop;
		this.lastDistance = distance;
		return this.pinned;
	}
	pin() {
		this.pinned = true;
		this.assignedTop = null;
		this.lastTop = null;
		this.lastDistance = null;
	}
}
