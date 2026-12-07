/**
 * <i0-component name="typewriter" tag="ui-typewriter" version="1.1.3">
 *
 * NAME: typewriter
 * TAG: ui-typewriter
 * VERSION: 1.1.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-typewriter — Text that types itself out, one character at a time.
 * It is a char-stream text effect (zero-dep, no build). Types a phrase
 * out one character at a time; with several phrases it pauses, deletes,
 * and types the next, and rests on the last unless loop starts the list
 * over. A phrase that changes on screen is edited in place: the line
 * deletes back to the words both share and types the rest.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-typewriter .state.text=${'Ship the docs.'}></ui-typewriter>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
// Pick the active phrase list: explicit `phrases` wins, else the single `text`.
function resolvePhrases(state) {
	if (Array.isArray(state.phrases) && state.phrases.length > 0) {
		return state.phrases;
	}
	if (state.text) {
		return [state.text];
	}
	return [];
}
/*
 * The phrase at a stored index, as text. The list can shrink under the index
 * (a page drops a phrase), so an index past the end reads the last phrase.
 */
function phraseAt(phrases, phraseIndex) {
	const phraseCount = phrases.length;
	if (phraseCount === 0) {
		return '';
	}
	return String(phrases[Math.min(phraseIndex, phraseCount - 1)]);
}
export class UITypewriter extends WebComponent {
	static url = import.meta.url;
	static styles = {
		typewriter: './index.css',
	};
	static state = {
		phrases: [],
		text: '',
		displayed: '',
		speed: 55,
		deleteSpeed: 30,
		pause: 1600,
		startDelay: 250,
		loop: false,
		cursor: true,
	};
	static config = {
		debugPatchOn: false,
	};
	onConnect() {
		super.onConnect();
		/*
		 * The stream's place lives off state: only `displayed` renders. The
		 * timer is new on every connect, because a disconnect cancels its
		 * timeout but leaves the old id on the handle, and wakeStream reads
		 * that id to tell a waiting stream from a resting one.
		 */
		this.phraseIndex = 0;
		this.erasing = false;
		this.stepTimer = this.createTimeout(this.onStepDue, 0);
		this.observe([
			'text',
			'phrases',
			'loop',
		], this.wakeStream);
	}
	onMount() {
		this.startStream(this.state.startDelay);
	}
	/*
	 * Called from the timer, which passes the component first.
	 */
	onStepDue(component) {
		component.typeStep();
	}
	startStream(delayMs) {
		if (prefersReducedMotion()) {
			this.state.displayed = phraseAt(resolvePhrases(this.state), this.phraseIndex);
			return;
		}
		this.stepTimer.run(this.onStepDue, delayMs);
	}
	/*
	 * A phrase, the text or loop changed. A waiting step reads the change
	 * when it runs. A resting line has no step, so this starts one.
	 */
	wakeStream() {
		if (!this.isMounted || this.stepTimer.id) {
			return;
		}
		this.startStream(this.state.speed);
	}
	/*
	 * One edit toward the goal: the phrase at phraseIndex, or nothing while
	 * the line is erased before the next phrase. While the shown line is not
	 * the start of the goal it loses its last character, so a phrase that
	 * changes on screen is deleted back to the words both share and the rest
	 * is typed. A line that reads its goal holds for pause and is erased, or
	 * rests on the last phrase unless loop is on.
	 */
	typeStep() {
		const phrases = resolvePhrases(this.state);
		const phraseCount = phrases.length;
		const shown = this.state.displayed;
		const goal = this.erasing ? '' : phraseAt(phrases, this.phraseIndex);
		if (!goal.startsWith(shown)) {
			this.state.displayed = shown.slice(0, -1);
			this.stepTimer.run(this.onStepDue, this.state.deleteSpeed);
			return;
		}
		if (shown.length < goal.length) {
			this.state.displayed = goal.slice(0, shown.length + 1);
			this.stepTimer.run(this.onStepDue, this.state.speed);
			return;
		}
		if (this.erasing) {
			this.erasing = false;
			this.phraseIndex = this.phraseIndex + 1 < phraseCount ? this.phraseIndex + 1 : 0;
			this.stepTimer.run(this.onStepDue, this.state.speed);
			return;
		}
		if (phraseCount === 0 || (!this.state.loop && this.phraseIndex >= phraseCount - 1)) {
			return;
		}
		this.erasing = true;
		this.stepTimer.run(this.onStepDue, this.state.pause);
	}
	hideCursor() {
		return !this.state.cursor;
	}
	cursorPart() {
		if (this.hideCursor()) {
			return '';
		}
		return this.htmlElement`<span class="typewriter-cursor" aria-hidden="true"></span>`;
	}
	/*
	 * The host keeps white space (pre-wrap) so typed spaces show, so the
	 * template carries none of its own: a newline or a tab around the spans
	 * would print a blank line and an indent before the text.
	 */
	render() {
		this.html`<span class="typewriter-text">${this.state.displayed}</span>${this.cursorPart}`;
	}
}
customElements.define('ui-typewriter', UITypewriter);
