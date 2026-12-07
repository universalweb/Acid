/**
 * <i0-component name="time-ago" tag="ui-time-ago" version="1.0.2">
 *
 * NAME: time-ago
 * TAG: ui-time-ago
 * CATEGORY: base>data>metrics
 * TAGS: relative time, timestamp, ago, date, live
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * How long ago an instant was, or how long until it comes, in words
 * that keep themselves current: 5 months ago, in 3 days. The phrase
 * names the largest whole unit on the local calendar, and the exact
 * date and time show in a tooltip.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-time-ago .state.time=${this.state.updatedAt}></ui-time-ago>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   updatedAt: '2026-06-15T09:30:00Z',
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-timeline
 * ui-comment
 * ui-notification-item
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { textOf } from 'uwc/core/format/text.js';
import { epochOf } from 'uwc/core/time/instant.js';
import { formatLocaleStamp } from 'uwc/core/time/locale.js';
import {
	formatTimeSince,
	nextChangeMs,
	timeSinceReady,
} from 'uwc/core/time/since.js';
export class UITimeAgo extends WebComponent {
	static url = import.meta.url;
	static styles = {
		timeAgo: './index.css',
	};
	static state = {
		time: 0,
		now: 0,
		clock: 0,
		prefix: '',
		style: 'long',
	};
	tickTimer = null;
	onConnect() {
		super.onConnect();
		this.observe(['time', 'now'], this.armTick, {
			immediate: true,
		});
		return timeSinceReady();
	}
	/**
	 * The instant the words describe.
	 * @returns {number} Epoch milliseconds, or 0 when there is none.
	 */
	timeEpoch() {
		return epochOf(this.state.time);
	}
	/**
	 * The instant the words count from: a pinned now, else the time of this
	 * read. Reading clock, which the tick writes, is what re-reads the words;
	 * the later of it and the time is always the time, so a time written
	 * between ticks never counts from an old clock.
	 * @returns {number} Epoch milliseconds.
	 */
	nowEpoch() {
		return epochOf(this.state.now) || Math.max(this.state.clock, Date.now());
	}
	/**
	 * Reads the words again when they can next change. A pinned now, or no
	 * time, keeps no timer.
	 */
	armTick() {
		const then = this.timeEpoch();
		this.tickTimer ??= this.createTimeout(this.tick, 0);
		if (epochOf(this.state.now) || !then) {
			this.tickTimer.clear();
			return;
		}
		this.tickTimer.run(this.tick, nextChangeMs(then, Date.now()));
	}
	/**
	 * Moves the clock on, and plays the words in when they changed.
	 * @param {UITimeAgo} component - Timer callback receives the owner.
	 */
	tick(component) {
		const painted = component.phraseBox()?.textContent ?? '';
		component.state.clock = Date.now();
		component.armTick();
		if (component.phraseText() !== painted) {
			component.playChange();
		}
	}
	async playChange() {
		const phrase = this.phraseBox();
		if (phrase?.isConnected) {
			await this.animateIn({
				target: phrase,
				className: 'animation-fade-in-up',
			});
		}
	}
	timeMissing() {
		return this.timeEpoch() === 0;
	}
	phraseText() {
		const then = this.timeEpoch();
		if (!then) {
			return '';
		}
		return formatTimeSince(then, this.nowEpoch(), this.state.style) || formatLocaleStamp(then);
	}
	/**
	 * The words before the phrase, with the space that parts them.
	 * @returns {string} Prefix and a space, or ''.
	 */
	prefixWords() {
		const words = textOf(this.state.prefix).trim();
		if (words === '' || this.timeMissing()) {
			return '';
		}
		return `${words} `;
	}
	stampText() {
		return formatLocaleStamp(this.timeEpoch());
	}
	isoTime() {
		const stamp = new Date(this.timeEpoch());
		if (this.timeMissing() || Number.isNaN(stamp.getTime())) {
			return '';
		}
		return stamp.toISOString();
	}
	/**
	 * The phrase element, or null while it is out of the DOM (no time): a part
	 * that is out keeps its cached root, so the ref alone would answer a stale one.
	 * @returns {HTMLElement|null} The phrase, or null.
	 */
	phraseBox() {
		return this.timeMissing() ? null : this.refs.phrase ?? null;
	}
	phrasePart() {
		if (this.timeMissing()) {
			return '';
		}
		return this.htmlElement`<time class="time-ago-phrase" #phrase datetime=${this.isoTime} tooltip=${this.stampText} tooltipVerbatim>${this.phraseText}</time>`;
	}
	render() {
		this.html`${this.prefixWords}${this.phrasePart}`;
	}
}
customElements.define('ui-time-ago', UITimeAgo);
