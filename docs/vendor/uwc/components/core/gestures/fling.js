/*
	fling — the speed of a drag at the moment it is let go, and one step of
	the throw that follows. The speed is read from a short ring of positions
	over the last FLING_WINDOW_MS. A drag that rested longer than that, or
	that left fewer than two positions, throws nothing. Each step of a throw
	loses speed with the time constant FLING_DECAY_MS and rests under
	FLING_REST. A speed under FLING_MIN is not a throw.
	Readers: syntheticScroll (a finger throws content that moves by
	translate) and grab-pan (a mouse throws a scroller). Both call this. A
	second copy of the ring, the decay, the exact position or the caught
	click is a second throw.
	Author: TM-UWC-i0
	Date: 2026-11-14
*/
// A throw loses its speed with this time constant.
export const FLING_DECAY_MS = 325;
// It rests below this speed, in px per ms.
export const FLING_REST = 0.02;
// A release slower than this, in px per ms, does not throw.
export const FLING_MIN = 0.1;
// The speed is read over the last stretch of the drag this long.
export const FLING_WINDOW_MS = 80;
// The positions kept for that read.
export const SAMPLE_COUNT = 8;
/**
 * The positions a drag leaves, and the speed it had when it was let go.
 * `note` records one place. `release` reads the speed over the last
 * FLING_WINDOW_MS, in px per ms, or null when the drag rested or left
 * fewer than two places.
 */
export class FlingSamples {
	constructor() {
		this.sampleTime = new Float64Array(SAMPLE_COUNT);
		this.sampleX = new Float64Array(SAMPLE_COUNT);
		this.sampleY = new Float64Array(SAMPLE_COUNT);
		this.sampleNext = 0;
		this.sampleSize = 0;
	}
	/**
	 * Record one place at the current time.
	 * @param {number} x - The place on the first axis.
	 * @param {number} y - The place on the second axis.
	 * @returns {void}
	 */
	note(x, y) {
		const slot = this.sampleNext;
		this.sampleTime[slot] = globalThis.performance.now();
		this.sampleX[slot] = x;
		this.sampleY[slot] = y;
		this.sampleNext = (slot + 1) % SAMPLE_COUNT;
		this.sampleSize = Math.min(SAMPLE_COUNT, this.sampleSize + 1);
	}
	/**
	 * Drop the recorded places. The next note starts a new drag.
	 * @returns {void}
	 */
	reset() {
		this.sampleNext = 0;
		this.sampleSize = 0;
	}
	/**
	 * The speed over the last stretch of the drag.
	 * @returns {{x: number, y: number}|null} px per ms, or null when the drag rested or left fewer than two places.
	 */
	release() {
		const latest = (this.sampleNext + SAMPLE_COUNT - 1) % SAMPLE_COUNT;
		if (this.sampleSize < 2 || globalThis.performance.now() - this.sampleTime[latest] > FLING_WINDOW_MS) {
			return null;
		}
		let oldest = latest;
		const sampleSize = this.sampleSize;
		for (let back = 1; back < sampleSize; back += 1) {
			const slot = (latest - back + SAMPLE_COUNT) % SAMPLE_COUNT;
			if (this.sampleTime[latest] - this.sampleTime[slot] > FLING_WINDOW_MS) {
				break;
			}
			oldest = slot;
		}
		const span = this.sampleTime[latest] - this.sampleTime[oldest];
		if (span <= 0) {
			return null;
		}
		return {
			x: (this.sampleX[latest] - this.sampleX[oldest]) / span,
			y: (this.sampleY[latest] - this.sampleY[oldest]) / span,
		};
	}
}
// Below FLING_REST a throw still has this much coast left before it is done.
export const FLING_END_PX = 1;
/**
 * One step of a throw. The distance is the integral of the speed over the
 * frame, so a run of any frame length covers the speed times FLING_DECAY_MS.
 * It has rested when the speed is under FLING_REST.
 * @param {number} velocity - The speed before this step, in px per ms.
 * @param {number} elapsed - Milliseconds since the last step.
 * @returns {{velocity: number, delta: number, rest: boolean}} The speed after the step, how far it moves, and whether it has rested.
 */
export function decayFling(velocity, elapsed) {
	const decay = elapsed > 0 ? Math.exp(-elapsed / FLING_DECAY_MS) : 1;
	const nextVelocity = velocity * decay;
	return {
		velocity: nextVelocity,
		delta: (velocity - nextVelocity) * FLING_DECAY_MS,
		rest: Math.abs(nextVelocity) < FLING_REST,
	};
}
/**
 * One axis of a throw at its exact position. What a box shows may snap.
 * The position here does not, so the steps keep shrinking until the coast
 * left is under a pixel. Stopping at FLING_REST would leave that speed
 * times the time constant untravelled.
 */
export class FlingAxis {
	constructor() {
		this.position = 0;
		this.velocity = 0;
		this.live = false;
	}
	/**
	 * Start a throw from a position at a speed.
	 * @param {number} position - Exact place, in px.
	 * @param {number} velocity - Speed, in px per ms.
	 * @returns {void}
	 */
	arm(position, velocity) {
		this.position = position;
		this.velocity = velocity;
		this.live = true;
	}
	/**
	 * Drop the throw. The position stays where it was.
	 * @returns {void}
	 */
	halt() {
		this.velocity = 0;
		this.live = false;
	}
	/**
	 * Advance one frame. The position stays exact.
	 * @param {number} elapsed - Milliseconds since the last step.
	 * @returns {{position: number, rest: boolean}} The exact place, and whether the throw has rested.
	 */
	step(elapsed) {
		if (!this.live) {
			return {
				position: this.position,
				rest: true,
			};
		}
		const decay = decayFling(this.velocity, elapsed);
		this.position += decay.delta;
		this.velocity = decay.velocity;
		const coast = Math.abs(this.velocity) * FLING_DECAY_MS;
		if (decay.rest && coast <= FLING_END_PX) {
			this.halt();
			return {
				position: this.position,
				rest: true,
			};
		}
		return {
			position: this.position,
			rest: false,
		};
	}
}
/**
 * A press that stops a throw, and the click that press would make.
 * The swallow ends at that click, at the next press, on pointercancel,
 * and on the next task when no click comes. A click with no press is
 * left alone. PointerDrag's handOff catches the same way: a press another
 * drag took over counts as caught.
 */
export class FlingCatch {
	constructor() {
		this.caught = false;
		this.swallow = false;
		this.expireId = 0;
		this.onExpire = () => {
			this.expireId = 0;
			this.swallow = false;
		};
	}
	/**
	 * A pointer went down. `throwing` is whether a throw was running.
	 * Any swallow a previous press left is over.
	 * @param {boolean} throwing - True when this press stopped a throw.
	 * @returns {void}
	 */
	press(throwing) {
		this.disarm();
		this.caught = throwing === true;
	}
	/**
	 * The press came up, or was cancelled.
	 * @param {Event|null|undefined} domEvent - pointerup, pointercancel, or none.
	 * @returns {void}
	 */
	release(domEvent) {
		const caught = this.caught;
		this.caught = false;
		if (!domEvent || domEvent.type === 'pointercancel') {
			this.disarm();
			return;
		}
		if (domEvent.type !== 'pointerup' || !caught) {
			return;
		}
		this.swallow = true;
		if (this.expireId) {
			globalThis.clearTimeout(this.expireId);
		}
		this.expireId = globalThis.setTimeout(this.onExpire, 0);
	}
	/**
	 * Swallow the click this press makes. A click with no press returns false.
	 * @param {Event} domEvent - The click.
	 * @returns {boolean} True when the click was swallowed.
	 */
	click(domEvent) {
		if (!this.swallow) {
			return false;
		}
		this.disarm();
		domEvent.stopPropagation();
		domEvent.preventDefault();
		return true;
	}
	/**
	 * Drop a swallow and its timer.
	 * @returns {void}
	 */
	disarm() {
		this.swallow = false;
		this.caught = false;
		if (!this.expireId) {
			return;
		}
		globalThis.clearTimeout(this.expireId);
		this.expireId = 0;
	}
}
