// UI sound: soft synthesized cues for the house interaction events. The engine
// is plain Web Audio with no sample files and no dependencies, and it is OFF
// until the app turns it on.
//
//  1. ONE SETTING STORE. `soundStore` holds `enabled` (false by default) and
//     `volume` (0..1). A write applies live: the master gain follows `volume`.
//     With `enabled` false no AudioContext is ever created.
//
//  2. CUES REACH COMPONENTS WITHOUT EDITING THEM. `start()` listens on the
//     document, in the capture phase so a handler that stops the event cannot
//     hide it, for every event name in SOUND_EVENTS. That ONE table maps an
//     event to a cue: { cue } plays that cue, { flag, cue, offCue } plays `cue`
//     when the payload's `flag` is true and `offCue` otherwise. An element, or
//     any ancestor across shadow roots, with data-sound="off" silences the
//     events it sends.
//
//  3. A CUE ANSWERS THE READER'S OWN GESTURE. A trusted pointer press or key
//     press starts a gesture. Its release, or a trusted input event such as a
//     pick in a native select's picker, keeps it fresh. An event sounds
//     only within GESTURE_WINDOW_MS of that input, so a dialog a script opens
//     at load or on a timer stays silent. One gesture plays ONE cue: the events
//     it raises in one task are gathered, and the highest CUE_RANK plays once
//     the task is done, so a button that opens a modal plays open, not a press
//     and then open. A cue the gesture raises after that stays silent, and a
//     held key's repeats do not start new gestures.
//
//  4. AUTOPLAY POLICY. The context is made only after the page has had a user
//     gesture. While the setting is on, every trusted input makes or resumes
//     it inside that input, so the first cue does not wait on a suspended
//     context. play(name) plays one cue at once, with no gesture rule.
//
// An app arms the shared engine once, next to its router: `uiSound.start()`.
import { closestFlat } from '../dom/flatTree.js';
import { Store } from '../state/globalState.js';
import {
	clamp, hasOwn, isFiniteNumber, queueAsyncError,
} from '../utilities.js';
import { CUE_RANK, SOUND_CUES } from './cues.js';
export const SOUND_DEFAULTS = Object.freeze({
	enabled: false,
	volume: 0.4,
});
// The attribute that silences an element and everything inside it.
export const SOUND_OPT_OUT_ATTRIBUTE = 'data-sound';
export const SOUND_OPT_OUT_VALUE = 'off';
// The setting every UISound reads unless it is given another store.
export const soundStore = Store.create();
soundStore.set({
	...SOUND_DEFAULTS,
});
// A rule that always plays one cue.
function cueRule(cue) {
	return Object.freeze({
		cue,
	});
}
// A rule that plays `cue` when the payload's `flag` is true, and `offCue` otherwise.
function flagRule(flag, cue, offCue) {
	return Object.freeze({
		flag,
		cue,
		offCue,
	});
}
// Event name -> cue. Every name is a house event a component already emits.
export const SOUND_EVENTS = Object.freeze({
	'button:click': cueRule('press'),
	'icon-button:click': cueRule('press'),
	'tabs:change': cueRule('select'),
	'segment-strip:select': cueRule('select'),
	'toggle-group:change': cueRule('select'),
	'radio-group:change': cueRule('select'),
	'menu:select': cueRule('select'),
	'menu:change': cueRule('select'),
	'icon-menu:select': cueRule('select'),
	'select:change': cueRule('select'),
	'menu:open': cueRule('open'),
	'icon-menu:open': cueRule('open'),
	'context-menu:open': cueRule('open'),
	'toggle:change': flagRule('pressed', 'on', 'off'),
	'heart-button:toggle': flagRule('pressed', 'on', 'off'),
	'check-button:toggle': flagRule('pressed', 'on', 'off'),
	'switch:change': flagRule('checked', 'on', 'off'),
	'checkbox:change': flagRule('checked', 'on', 'off'),
	'dialog:open': cueRule('open'),
	'dialog:close': cueRule('close'),
	'modal:open': cueRule('open'),
	'modal:close': cueRule('close'),
	'drawer:open': cueRule('open'),
	'drawer:close': cueRule('close'),
	'alert-dialog:open': cueRule('open'),
	'alert-dialog:close': cueRule('close'),
});
// The trusted inputs a gesture is made of: true starts a gesture, false keeps it fresh.
const GESTURE_INPUTS = Object.freeze({
	pointerdown: true,
	keydown: true,
	pointerup: false,
	keyup: false,
	input: false,
});
// How long after its last trusted input a gesture still answers with a cue.
export const GESTURE_WINDOW_MS = 1000;
// Every document event the engine hears: the gesture inputs, then the cue table.
const LISTENED_EVENT_NAMES = Object.freeze([
	...Object.keys(GESTURE_INPUTS),
	...Object.keys(SOUND_EVENTS),
]);
// Capture, so a handler that stops an event cannot hide it; passive, since nothing is prevented.
const LISTEN_OPTIONS = Object.freeze({
	capture: true,
	passive: true,
});
// Seconds of the attack ramp, the quietest gain an exponential ramp can reach,
// the pad before an oscillator is stopped, and how fast the master follows a volume write.
const ATTACK_SECONDS = 0.006;
const SILENT_GAIN = 0.0001;
const STOP_PAD_SECONDS = 0.02;
const VOLUME_SMOOTHING_SECONDS = 0.01;
/**
 * A volume held to 0..1. Anything that is not a finite number is the default.
 * @param {unknown} value - Candidate.
 * @returns {number} The volume.
 */
export function clampVolume(value) {
	if (!isFiniteNumber(value)) {
		return SOUND_DEFAULTS.volume;
	}
	return clamp(value, 0, 1);
}
/**
 * The cue an event plays.
 * @param {string} eventName - The event's type.
 * @param {object} [data] - The event's `detail.data` payload.
 * @returns {string|null} The cue name, or null when the event has no cue.
 */
export function resolveSoundCue(eventName, data) {
	if (!hasOwn(SOUND_EVENTS, eventName)) {
		return null;
	}
	const rule = SOUND_EVENTS[eventName];
	if (rule.flag === undefined) {
		return rule.cue;
	}
	return data?.[rule.flag] === true ? rule.cue : rule.offCue;
}
// Whether a node carries data-sound="off".
function isOptedOut(node) {
	return node?.getAttribute?.(SOUND_OPT_OUT_ATTRIBUTE) === SOUND_OPT_OUT_VALUE;
}
/**
 * Whether the node an event started on, or any ancestor across shadow roots,
 * opts out with data-sound="off".
 * @param {Node} [startNode] - composedPath()[0], the node the event started on.
 * @returns {boolean} True when the event is silenced.
 */
export function isSoundSilenced(startNode) {
	return isOptedOut(startNode) || closestFlat(startNode, isOptedOut) !== null;
}
/**
 * Whether the page has had a user gesture, which the autoplay policy needs
 * before an audio context may start. A browser without the API is taken as
 * allowed. Whether an event answers a gesture is the engine's own question.
 * @returns {boolean} True when audio may start.
 */
export function userHasActed() {
	const activation = globalThis.navigator?.userActivation;
	return activation === undefined || activation.hasBeenActive === true;
}
export class UISound {
	static create(config) {
		return new this(config);
	}
	static is(value) {
		return value instanceof UISound;
	}
	/**
	 * One engine over one setting store.
	 * @param {object} [config] - Optional.
	 * @param {Store} [config.store] - The setting store; soundStore by default.
	 * @param {Function} [config.contextClass] - The AudioContext constructor; the browser's by default.
	 */
	constructor(config = {}) {
		this.store = config.store ?? soundStore;
		this.contextClass = config.contextClass ?? null;
		this.context = null;
		this.master = null;
		this.started = false;
		this.subscriptions = [];
		// Gestures so far, the last one that played its cue, and when the last trusted input came.
		this.gesture = 0;
		this.spokenGesture = 0;
		this.inputAt = Number.NEGATIVE_INFINITY;
		// The best cue this task has raised, the gesture it answers, and the timer that plays it.
		this.pendingCue = null;
		this.pendingGesture = 0;
		this.flushTimer = null;
	}
	handleEvent(domEvent) {
		if (hasOwn(GESTURE_INPUTS, domEvent.type)) {
			this.noteInput(domEvent);
			return;
		}
		if (!this.isEnabled() || !this.gestureOpen()) {
			return;
		}
		const cueName = resolveSoundCue(domEvent.type, domEvent.detail?.data);
		if (cueName === null || isSoundSilenced(domEvent.composedPath()[0])) {
			return;
		}
		this.queueCue(cueName);
	}
	/**
	 * A pointer, key or input event. Only a trusted one counts: a press starts
	 * a gesture unless it is a held key's repeat, and a release or an input
	 * keeps the gesture fresh. With the setting on, the context is made or
	 * resumed here, while the input still counts as a user gesture.
	 * @param {Event} domEvent - pointerdown, pointerup, keydown, keyup or input.
	 */
	noteInput(domEvent) {
		if (domEvent.isTrusted !== true) {
			return;
		}
		this.inputAt = globalThis.performance.now();
		if (GESTURE_INPUTS[domEvent.type] === true && domEvent.repeat !== true) {
			this.gesture += 1;
		}
		if (this.isEnabled()) {
			this.ensureContext();
		}
	}
	// True while the latest gesture is fresh and has not played its cue.
	gestureOpen() {
		return this.spokenGesture !== this.gesture && globalThis.performance.now() - this.inputAt <= GESTURE_WINDOW_MS;
	}
	// Keeps the highest-ranked cue this task raises. The timer plays it once the task is done.
	queueCue(cueName) {
		if (this.pendingCue === null || CUE_RANK[cueName] > CUE_RANK[this.pendingCue]) {
			this.pendingCue = cueName;
		}
		this.pendingGesture = this.gesture;
		this.flushTimer ??= setTimeout(UISound.onFlushTimer, 0, this);
	}
	static onFlushTimer(engine) {
		engine.flushCue();
	}
	// Plays the gathered cue, and marks its gesture as answered.
	flushCue() {
		const cueName = this.pendingCue;
		this.pendingCue = null;
		this.flushTimer = null;
		this.spokenGesture = this.pendingGesture;
		this.play(cueName);
	}
	isEnabled() {
		return this.store.get('enabled') === true;
	}
	volume() {
		return clampVolume(this.store.get('volume'));
	}
	// Listen for the house events and follow the setting. Idempotent.
	start() {
		if (this.started) {
			return;
		}
		this.started = true;
		const nameCount = LISTENED_EVENT_NAMES.length;
		for (let index = 0; index < nameCount; index++) {
			globalThis.document?.addEventListener(LISTENED_EVENT_NAMES[index], this, LISTEN_OPTIONS);
		}
		const bus = this.store.bus;
		this.subscriptions.push(
			bus.subscribe('volume', this.handleVolumeChange, this),
			bus.subscribe('enabled', this.handleEnabledChange, this)
		);
	}
	// Stop listening and give the audio hardware back. Idempotent.
	stop() {
		if (!this.started) {
			return;
		}
		this.started = false;
		const nameCount = LISTENED_EVENT_NAMES.length;
		for (let index = 0; index < nameCount; index++) {
			globalThis.document?.removeEventListener(LISTENED_EVENT_NAMES[index], this, LISTEN_OPTIONS);
		}
		clearTimeout(this.flushTimer);
		this.flushTimer = null;
		this.pendingCue = null;
		const subscriptionCount = this.subscriptions.length;
		for (let index = 0; index < subscriptionCount; index++) {
			this.subscriptions[index].unsubscribe();
		}
		this.subscriptions = [];
		this.context?.close()?.catch(queueAsyncError);
		this.context = null;
		this.master = null;
	}
	handleVolumeChange() {
		this.applyVolume();
	}
	// Turning the sound off lets the audio hardware rest. Once it is back on, the next trusted input resumes it.
	handleEnabledChange(enabled) {
		if (enabled !== true) {
			this.context?.suspend()?.catch(queueAsyncError);
		}
	}
	applyVolume() {
		if (this.master === null) {
			return;
		}
		this.master.gain.setTargetAtTime(this.volume(), this.context.currentTime, VOLUME_SMOOTHING_SECONDS);
	}
	/**
	 * Play one cue by name.
	 * @param {string} cueName - One of the SOUND_CUES names.
	 * @returns {boolean} True when the cue was scheduled.
	 */
	play(cueName) {
		if (!this.isEnabled() || !hasOwn(SOUND_CUES, cueName)) {
			return false;
		}
		const context = this.ensureContext();
		if (context === null) {
			return false;
		}
		const notes = SOUND_CUES[cueName];
		const noteCount = notes.length;
		const cueStart = context.currentTime;
		for (let index = 0; index < noteCount; index++) {
			this.playNote(context, notes[index], cueStart);
		}
		return true;
	}
	// The context, made on first need after a user gesture, and resumed when suspended. Null when audio cannot start.
	ensureContext() {
		if (this.context === null) {
			const ContextClass = this.contextClass ?? globalThis.AudioContext;
			if (!ContextClass || !userHasActed()) {
				return null;
			}
			this.context = new ContextClass();
			this.master = this.context.createGain();
			this.master.connect(this.context.destination);
			this.applyVolume();
		}
		if (this.context.state === 'suspended') {
			this.context.resume()?.catch(queueAsyncError);
		}
		return this.context;
	}
	playNote(context, note, cueStart) {
		const oscillator = context.createOscillator();
		const envelope = context.createGain();
		const noteStart = cueStart + note.offset;
		const noteEnd = noteStart + note.duration;
		oscillator.type = note.wave;
		oscillator.frequency.setValueAtTime(note.frequency, noteStart);
		if (note.endFrequency !== undefined) {
			oscillator.frequency.exponentialRampToValueAtTime(note.endFrequency, noteEnd);
		}
		envelope.gain.setValueAtTime(SILENT_GAIN, noteStart);
		envelope.gain.linearRampToValueAtTime(note.peak, noteStart + ATTACK_SECONDS);
		envelope.gain.exponentialRampToValueAtTime(SILENT_GAIN, noteEnd);
		oscillator.connect(envelope);
		envelope.connect(this.master);
		oscillator.start(noteStart);
		oscillator.stop(noteEnd + STOP_PAD_SECONDS);
	}
}
// The shared engine an app arms once with uiSound.start().
export const uiSound = UISound.create();
