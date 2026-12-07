/*
 * `this.confirm(message, options?): Promise<boolean>` — imperative confirmation.
 * One page-wide `<ui-alert-dialog>` asks every prompt, in one of two places.
 * With no anchor it is a window in the middle of the view, over the dimmed
 * page. `options.anchor` / `options.target` puts it beside that element
 * instead: the popover's compact card, grown out of the anchor, where a press
 * outside is a cancel. Both are modal, so a prompt asked from inside an open
 * modal dialog sits over that dialog and takes its presses, at its anchor too.
 * One Promise path; there is no confirmPopup(). It answers once the prompt is
 * gone, after its leave, since the page stays inert until then: true on the
 * action, false on cancel, the close button, Escape, a press outside, an
 * abort or a newer call. A prompt that was never shown, or whose element has
 * left the page, answers at once.
 * Both places take the answer row's options (actionIcon, cancelIcon,
 * cancelTone, requireText, hold) and icon and defaultFocus. An anchored
 * prompt also takes side, align and showArrow.
 *
 * `this.choose(message, options?): Promise<'action'|'alternate'|'cancel'>`
 * is the same prompt with a third answer between Cancel and the action:
 * `alternateLabel` (with `alternateIcon` and `alternateTone`) draws it,
 * such as Archive beside a held Delete. The hold and the typed words guard
 * the action only. Every way out that is not the action or the alternate
 * is 'cancel'. confirm never draws the alternate and stays boolean.
 *
 * A handler awaits the answer and carries on:
 *
 *     async handleSave() {
 *         if (!await this.confirm('Delete this wallet?')) {
 *             return;
 *         }
 *         // …proceed…
 *     }
 *
 * One prompt at a time. A new call settles the pending one with false and
 * takes the prompt over (ConfirmBase.ask): the open card shows the new words,
 * a new anchor moves it there in one box morph, and a prompt at the other
 * place closes the card and opens at its own. `options.signal`, an
 * AbortSignal, settles the prompt with false and closes it; an
 * already-aborted signal opens nothing. The service owns only its page-wide
 * element. A `<ui-alert-dialog>` or `<ui-confirm-popup>` placed in a template
 * is its own instance, and the service never opens or closes it.
 */
import { HOLD_DURATION } from '../gestures/holdPress.js';
import { resolveTag } from '../resolver.js';
import { isPlainObject } from '../utilities.js';
const DIALOG_TAG = 'ui-alert-dialog';
/* The three answers choose resolves to. confirm reads the first as true. */
const ACTION_ANSWER = 'action';
const ALTERNATE_ANSWER = 'alternate';
const CANCEL_ANSWER = 'cancel';
// The readiness promise of the page-wide element, so every caller awaits one creation.
let singleton = null;
let currentRequest = null;
let shownElement = null;
async function createSingleton() {
	const pending = resolveTag(DIALOG_TAG);
	if (pending) {
		await pending;
	}
	const element = document.createElement(DIALOG_TAG);
	document.body.append(element);
	await element.pendingConnect;
	await element.lifecycle.whenRendered;
	return element;
}
/**
 * The page-wide prompt, rendered and connected. One that was removed from the
 * page is created again.
 * @returns {Promise<HTMLElement>} The ready element.
 */
async function ensureSingleton() {
	const cached = singleton;
	if (cached) {
		const element = await cached;
		if (element.isConnected) {
			return element;
		}
		if (singleton !== cached) {
			return ensureSingleton();
		}
	}
	singleton = createSingleton();
	return singleton;
}
// The prompt closes, and an ask of it still waiting is dropped.
function closeShown() {
	shownElement?.withdraw();
	shownElement = null;
}
/*
 * One pending confirm. It is the listener object (handleEvent) for its
 * element's answer events, the close, and its abort signal, so it holds
 * exactly one listener set and removes every listener it adds. The request
 * that closes a prompt still shown waits for its close, after the leave. A
 * request settled by a newer call leaves the element to that call and
 * resolves as a cancel at once; the last request closes it. A confirm
 * request resolves true for the action and false for anything else; a choose
 * request resolves the answer's word.
 */
class ConfirmRequest {
	constructor(signal, booleanAnswer) {
		const {
			promise, resolve,
		} = Promise.withResolvers();
		this.answer = promise;
		this.accept = resolve;
		this.booleanAnswer = booleanAnswer === true;
		this.signal = signal ?? null;
		this.element = null;
		this.actionName = '';
		this.alternateName = '';
		this.cancelName = '';
		this.closeName = '';
		this.settled = false;
		this.heldAnswer = CANCEL_ANSWER;
		this.signal?.addEventListener('abort', this);
	}
	handleEvent(domEvent) {
		if (domEvent.type === this.closeName) {
			this.finishClose();
			return;
		}
		this.settle(this.answerFor(domEvent.type));
	}
	// The answer an event stands for: the action, the alternate, or anything else (cancel, abort) as cancel.
	answerFor(eventType) {
		if (eventType === this.actionName) {
			return ACTION_ANSWER;
		}
		if (eventType === this.alternateName) {
			return ALTERNATE_ANSWER;
		}
		return CANCEL_ANSWER;
	}
	// Hear the element's answers under its own event prefix.
	listen(element) {
		shownElement = element;
		this.element = element;
		const feature = element.eventPrefix();
		this.actionName = `${feature}:action`;
		this.alternateName = `${feature}:alternate`;
		this.cancelName = `${feature}:cancel`;
		this.closeName = `${feature}:close`;
		element.addEventListener(this.actionName, this);
		element.addEventListener(this.alternateName, this);
		element.addEventListener(this.cancelName, this);
	}
	releaseAnswerListeners() {
		this.signal?.removeEventListener('abort', this);
		this.element?.removeEventListener(this.actionName, this);
		this.element?.removeEventListener(this.alternateName, this);
		this.element?.removeEventListener(this.cancelName, this);
	}
	// The prompt stays shown through its leave, and the page is inert until it has gone.
	dialogStillShown() {
		const element = this.element;
		return element?.isConnected === true && element.dialogShowing() === true;
	}
	finishClose() {
		this.element?.removeEventListener(this.closeName, this);
		this.resolveWith(this.heldAnswer);
	}
	// The answer in the caller's shape: confirm's boolean, or choose's word.
	resolveWith(answer) {
		this.accept(this.booleanAnswer ? answer === ACTION_ANSWER : answer);
	}
	settle(answer) {
		if (this.settled) {
			return;
		}
		this.settled = true;
		this.releaseAnswerListeners();
		const ownsPrompt = currentRequest === this;
		if (ownsPrompt) {
			currentRequest = null;
			closeShown();
		}
		if (ownsPrompt && this.dialogStillShown()) {
			this.heldAnswer = answer;
			this.element.addEventListener(this.closeName, this);
			return;
		}
		this.resolveWith(answer);
	}
}
function confirmOptions(options) {
	if (isPlainObject(options) !== true) {
		return {};
	}
	return options;
}
function textOption(value, fallback) {
	return value ? String(value) : fallback;
}
// hold takes milliseconds; true is the default press. Anything else is no hold.
// true asks for the hold gesture's own default. Only a number is a duration here.
function holdOption(value) {
	if (value === true) {
		return HOLD_DURATION;
	}
	return Number.isFinite(value) && value > 0 ? value : 0;
}
/*
 * Every key is written on every call, so an option one prompt set does not
 * carry into the next on the shared element. A key the call leaves out goes
 * back to the element's own default (ConfirmBase and the element's state).
 */
function promptState(message, options, defaults) {
	return {
		heading: String(message ?? ''),
		description: textOption(options.description, defaults.description),
		actionLabel: textOption(options.actionLabel, defaults.actionLabel),
		cancelLabel: textOption(options.cancelLabel, defaults.cancelLabel),
		actionIcon: textOption(options.actionIcon, defaults.actionIcon),
		cancelIcon: textOption(options.cancelIcon, defaults.cancelIcon),
		tone: textOption(options.tone, defaults.tone),
		cancelTone: textOption(options.cancelTone, defaults.cancelTone),
		requireText: textOption(options.requireText, defaults.requireText),
		typePrompt: textOption(options.typePrompt, defaults.typePrompt),
		hold: holdOption(options.hold),
		holdHint: textOption(options.holdHint, defaults.holdHint),
		alternateLabel: textOption(options.alternateLabel, defaults.alternateLabel),
		alternateIcon: textOption(options.alternateIcon, defaults.alternateIcon),
		alternateTone: textOption(options.alternateTone, defaults.alternateTone),
		icon: textOption(options.icon, defaults.icon),
		defaultFocus: textOption(options.defaultFocus, defaults.defaultFocus),
		side: textOption(options.side, defaults.side),
		align: textOption(options.align, defaults.align),
		showArrow: options.showArrow === true,
	};
}
/**
 * One prompt, answered for the button that closed it.
 * @param {string} message - The prompt heading.
 * @param {object} opts - The checked options.
 * @param {boolean} booleanAnswer - true answers as confirm does, false as choose does.
 * @returns {Promise<boolean|string>} confirm's boolean, or 'action', 'alternate' or 'cancel'.
 */
async function askPrompt(message, opts, booleanAnswer) {
	if (opts.signal?.aborted === true) {
		return booleanAnswer ? false : CANCEL_ANSWER;
	}
	const request = new ConfirmRequest(opts.signal, booleanAnswer);
	const previous = currentRequest;
	currentRequest = request;
	previous?.settle(CANCEL_ANSWER);
	const element = await ensureSingleton();
	if (request.settled) {
		return request.answer;
	}
	request.listen(element);
	const defaults = element.constructor.ensureMergedState();
	await element.ask(promptState(message, opts, defaults), opts.anchor ?? opts.target ?? null);
	return request.answer;
}
/**
 * Public entry point. Module-internal name avoids shadowing the global
 * `confirm` binding — it is exposed on the prototype as
 * `this.confirm(message, options?)` via base.js's PROTO_METHODS map.
 * No `anchor` → the page-wide ui-alert-dialog in the middle of the view.
 * `options.anchor` / `options.target` → the same prompt beside that element.
 * One Promise<boolean> path: it never draws an alternate answer, whatever
 * the options say.
 * @param {string} message - The prompt heading.
 * @param {object} [options] - anchor or target, description, actionLabel, cancelLabel, actionIcon, cancelIcon, tone, cancelTone, requireText, typePrompt ({0} is the words to type), hold (ms, true = 1000), holdHint, icon, defaultFocus, signal; with an anchor also side, align, showArrow.
 * @returns {Promise<boolean>} true on the action; false on cancel, close, Escape, a press outside, abort or a newer call. It answers once the prompt is gone.
 */
export function confirmPrompt(message, options) {
	return askPrompt(message, {
		...confirmOptions(options),
		alternateLabel: '',
	}, true);
}
/**
 * The confirm prompt with a third answer: exposed on the prototype as
 * `this.choose(message, options?)`. `alternateLabel` draws the alternate
 * between Cancel and the action; without it the prompt has two answers.
 * @param {string} message - The prompt heading.
 * @param {object} [options] - every confirm option, plus alternateLabel, alternateIcon and alternateTone.
 * @returns {Promise<'action'|'alternate'|'cancel'>} The answer. Cancel, close, Escape, a press outside, abort and a newer call are 'cancel'. It answers once the prompt is gone.
 */
export function choosePrompt(message, options) {
	return askPrompt(message, confirmOptions(options), false);
}
