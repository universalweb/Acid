/*
	DESCRIPTION: Press and hold. An armed element must stay pressed for its
	duration before the press counts; then it dispatches a `hold` event.
	A press is the primary pointer, or Space or Enter on the focused element.
	A release, sliding off, a cancelled pointer and lost focus all end it early.
	Owns: the press, the timer, the click a release fires, the context menu
	during a press, and the state hooks a sheet styles.
	Does NOT own: what the hold does, or how its progress looks. A consumer
	listens for `hold`; core/styles/modules/animations.css has the shared fill.
	── STATE HOOKS (on the armed element) ───────────────────────────────
	  data-hold         armed
	  data-holding      a press is running
	  data-held         the hold completed and the press is still down
	  --hold-duration   the duration, in ms
	── CLICKS ───────────────────────────────────────────────────────────
	Every click on an armed element belongs to the gesture, and no other
	listener sees it. A click that a press made is swallowed: an early
	release answers nothing, and a completed hold already answered. A click
	with no press (a screen reader's activate, element.click()) dispatches
	`hold` at once, so a hold never locks out assistive technology.
	── USAGE ────────────────────────────────────────────────────────────
	  HoldPress.arm(element, 1200);
	  element.addEventListener('hold', onHold);   // detail { duration, instant }
	  HoldPress.reset(element);                   // stop a running press
	  HoldPress.disarm(element);
	A template uses the hold= behavior (behaviors/hold.js), which calls these.
	─────────────────────────────────────────────────────────────────────
*/
// The duration of a bare hold attribute, in ms.
export const HOLD_DURATION = 1000;
// The keys that press a focused element.
const PRESS_KEYS = new Set([
	' ',
	'Enter',
]);
const OFF_VALUES = new Set([
	false,
	null,
	undefined,
	0,
	'0',
	'false',
]);
// Every one of these ends a press, except the first two, which may start one.
const PRESS_EVENTS = [
	'pointerdown',
	'keydown',
	'keyup',
	'pointerup',
	'pointercancel',
	'pointerleave',
	'focusout',
	'contextmenu',
];
const holdByElement = new WeakMap();
/**
 * The hold a value asks for, in ms. true and a bare attribute ('') ask for the
 * default; false, null, 0 and anything that is not a positive number ask for none.
 * @param {*} value - A hold option: a number of ms, true, '', or an off value.
 * @returns {number} The duration in ms, or 0 for no hold.
 */
export function holdDuration(value) {
	if (OFF_VALUES.has(value)) {
		return 0;
	}
	if (value === true || value === '') {
		return HOLD_DURATION;
	}
	const duration = Number(value);
	if (Number.isFinite(duration) && duration > 0) {
		return duration;
	}
	return 0;
}
/**
 * One armed element. The instance is the EventListener object for every
 * event it registers, so no handler closure is made per element.
 */
export class HoldPress {
	/**
	 * Arm an element, or retune one that is armed.
	 * @param {Element} element - The press target.
	 * @param {number} duration - How long the press must last, in ms.
	 * @returns {HoldPress} The element's hold.
	 */
	static arm(element, duration) {
		const armed = holdByElement.get(element);
		if (armed) {
			armed.setDuration(duration);
			return armed;
		}
		const hold = new HoldPress(element, duration);
		holdByElement.set(element, hold);
		hold.listen();
		return hold;
	}
	/**
	 * Stop a running press and take the gesture off the element.
	 * @param {Element} element - An armed element. Any other is ignored.
	 * @returns {void}
	 */
	static disarm(element) {
		const hold = holdByElement.get(element);
		if (hold) {
			hold.destroy();
			holdByElement.delete(element);
		}
	}
	/**
	 * Stop a running press and answer nothing. The element stays armed.
	 * @param {Element} element - An armed element. Any other is ignored.
	 * @returns {void}
	 */
	static reset(element) {
		holdByElement.get(element)?.reset();
	}
	/**
	 * The hold of an element.
	 * @param {Element} element - Any element.
	 * @returns {HoldPress|null} Its hold, or null when it is not armed.
	 */
	static of(element) {
		return holdByElement.get(element) ?? null;
	}
	/**
	 * True when `value` is a HoldPress.
	 * @param {*} value - Candidate.
	 * @returns {boolean} Whether `value` is a HoldPress.
	 */
	static is(value) {
		return value instanceof HoldPress;
	}
	static onHoldDone(hold) {
		hold.complete();
	}
	static onClickWindowEnd(hold) {
		hold.swallowClick = false;
	}
	element = null;
	duration = 0;
	// A press is down: a pointer, Space or Enter.
	pressing = false;
	// The timer runs for the current press.
	holding = false;
	// True from a release until the click that release fires has passed.
	swallowClick = false;
	holdTimer = 0;
	clickTimer = 0;
	constructor(element, duration) {
		this.element = element;
		this.duration = duration;
	}
	listen() {
		const element = this.element;
		element.setAttribute('data-hold', '');
		this.writeDuration();
		const eventCount = PRESS_EVENTS.length;
		for (let index = 0; index < eventCount; index += 1) {
			element.addEventListener(PRESS_EVENTS[index], this);
		}
		// Capture: the gesture answers before the element's own click listeners.
		element.addEventListener('click', this, true);
	}
	destroy() {
		this.reset();
		const element = this.element;
		const eventCount = PRESS_EVENTS.length;
		for (let index = 0; index < eventCount; index += 1) {
			element.removeEventListener(PRESS_EVENTS[index], this);
		}
		element.removeEventListener('click', this, true);
		element.removeAttribute('data-hold');
		element.style.removeProperty('--hold-duration');
	}
	setDuration(duration) {
		this.duration = duration;
		this.writeDuration();
	}
	writeDuration() {
		this.element.style.setProperty('--hold-duration', `${this.duration}ms`);
	}
	// A disabled control takes no press and answers no click.
	blocked() {
		const element = this.element;
		return element.disabled === true || element.getAttribute('aria-disabled') === 'true';
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'pointerdown': {
				this.handlePointerDown(domEvent);
				break;
			}
			case 'keydown': {
				this.handleKeyDown(domEvent);
				break;
			}
			case 'keyup': {
				this.handleKeyUp(domEvent);
				break;
			}
			case 'contextmenu': {
				this.handleContextMenu(domEvent);
				break;
			}
			case 'click': {
				this.handleClick(domEvent);
				break;
			}
			default: {
				// pointerup, pointercancel, pointerleave, focusout.
				this.endPress();
				break;
			}
		}
	}
	handlePointerDown(domEvent) {
		if (domEvent.button !== 0 || domEvent.isPrimary === false) {
			return;
		}
		this.startPress();
	}
	/*
	 * Only a key pressed on the element itself: a key from a field inside it
	 * is that field's. Every Enter keydown activates a button, repeats
	 * included, so a hold cancels them all.
	 */
	handleKeyDown(domEvent) {
		if (!PRESS_KEYS.has(domEvent.key) || domEvent.target !== domEvent.currentTarget) {
			return;
		}
		domEvent.preventDefault();
		if (domEvent.repeat !== true) {
			this.startPress();
		}
	}
	handleKeyUp(domEvent) {
		if (PRESS_KEYS.has(domEvent.key)) {
			this.endPress();
		}
	}
	// A long touch opens a context menu; a press keeps it closed.
	handleContextMenu(domEvent) {
		if (this.pressing) {
			domEvent.preventDefault();
		}
	}
	handleClick(domEvent) {
		domEvent.stopImmediatePropagation();
		domEvent.preventDefault();
		if (this.pressing || this.swallowClick || this.blocked()) {
			return;
		}
		this.dispatchHold(true);
	}
	startPress() {
		if (this.pressing || this.blocked()) {
			return;
		}
		const element = this.element;
		this.pressing = true;
		this.holding = true;
		element.removeAttribute('data-held');
		element.setAttribute('data-holding', '');
		this.holdTimer = globalThis.setTimeout(HoldPress.onHoldDone, this.duration, this);
	}
	stopTimer() {
		globalThis.clearTimeout(this.holdTimer);
		this.holdTimer = 0;
		this.holding = false;
		this.element.removeAttribute('data-holding');
	}
	// The press is still down, so its release leaves the answer alone.
	complete() {
		if (!this.holding) {
			return;
		}
		this.stopTimer();
		this.element.setAttribute('data-held', '');
		this.dispatchHold(false);
	}
	/*
	 * The press is released, or the pointer slid off, or focus left. An
	 * unfinished hold answers nothing. The click a release fires arrives next,
	 * in the same task, so it is swallowed until then.
	 */
	endPress() {
		if (!this.pressing) {
			return;
		}
		this.pressing = false;
		if (this.holding) {
			this.stopTimer();
		}
		this.element.removeAttribute('data-held');
		this.swallowClick = true;
		globalThis.clearTimeout(this.clickTimer);
		this.clickTimer = globalThis.setTimeout(HoldPress.onClickWindowEnd, 0, this);
	}
	reset() {
		globalThis.clearTimeout(this.clickTimer);
		this.clickTimer = 0;
		this.pressing = false;
		this.swallowClick = false;
		this.stopTimer();
		this.element.removeAttribute('data-held');
	}
	/**
	 * Tell the element its hold completed.
	 * @param {boolean} instant - True when a click with no press answered.
	 * @returns {void}
	 */
	dispatchHold(instant) {
		this.element.dispatchEvent(new CustomEvent('hold', {
			bubbles: true,
			composed: true,
			detail: {
				duration: this.duration,
				instant,
			},
		}));
	}
}
