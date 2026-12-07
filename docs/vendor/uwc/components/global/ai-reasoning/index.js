/**
 * <i0-component name="ai-reasoning" tag="ui-ai-reasoning" version="1.5.2">
 *
 * NAME: ai-reasoning
 * TAG: ui-ai-reasoning
 * VERSION: 1.5.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Collapsible thinking disclosure. The brain names the block in its
 * tooltip, and a hairline parts it from the thought. A closed block
 * shows one line of its thought after the hairline: the first line once
 * it settles, the newest while it streams. While streaming, an empty
 * label rotates a working line there, and about 1 in 50 picks is one of
 * the nine working lines. Opening fades the whole thought in and
 * settles it inward. Body text stays escaped.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-reasoning .state.text=${'Checking the route.'} .state.streaming=${true}></ui-ai-reasoning>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiReasoning } from './index.js';
 *   const host = new UIAiReasoning({ text: 'Checking the route.', streaming: true });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-reasoning:toggle { open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-02
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { classList, WebComponent } from 'uwc';
import { StickToBottom } from 'uwc/core/dom/stickToBottom.js';
import { truncateText } from 'uwc/core/format/text.js';
import { textBlockRow, TextBlocks } from 'uwc/core/text/textBlocks.js';
import {
	isArray,
	isEmpty,
	isString,
	isTrue,
	noValue,
} from 'uwc/core/utilities.js';
import {
	buildPhrasePool,
	funAllowed,
	PHRASE_INTERVAL_MS,
	settledReasoningTitle,
	takeWorkingPhrase,
} from './phrases.js';
/* The most characters the preview holds. The sheet cuts the line at the summary's width. */
const PREVIEW_CHARS = 240;
export class UIAiReasoning extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chatRow: '../../core/dom/chat-row.css',
		reasoning: './index.css',
	};
	static state = {
		text: '',
		// Empty lets the working line rotate. A host string replaces it.
		label: '',
		// `expanded` (not `open`) avoids shadowing the native <details> property.
		expanded: false,
		streaming: false,
		// collapsed | collapsedPreview | fixedScrolling
		display: 'collapsedPreview',
		// thinking | terminal | tool — which working pool rotates.
		category: 'thinking',
		phrases: [],
		// append | replace. replace with a non-empty list drops the nine.
		phraseMode: 'append',
		phrase: '',
		durationMs: 0,
	};
	// Set when the reader toggles, or when the host opens against the display.
	readerSet = false;
	phraseInterval = null;
	categoryPool = [];
	stick = new StickToBottom();
	// The thought as sealed blocks, so a streamed write lays out only the open block.
	bodyBlocks = new TextBlocks();
	onConnect() {
		super.onConnect();
		this.captureHostOpen();
		this.observe('streaming', this.applyStreamPolicy);
		this.observe('display', this.applyStreamPolicy);
		this.observe('text', this.followBody);
		this.applyStreamPolicy();
	}
	/*
	 * A host display is applied only when it is non-empty, so an absent
	 * value leaves this default in place.
	 */
	syncDisplay(value) {
		if (!isString(value) || isEmpty(value)) {
			return;
		}
		if (this.state.display === value) {
			return;
		}
		this.state.display = value;
	}
	onDisconnect() {
		this.clearPhraseTimer();
	}
	automaticExpanded() {
		if (this.state.display === 'collapsed') {
			return false;
		}
		return isTrue(this.state.streaming);
	}
	captureHostOpen() {
		if (isTrue(this.state.expanded) && !this.automaticExpanded()) {
			this.readerSet = true;
		}
	}
	applyStreamPolicy() {
		if (!this.readerSet) {
			const streaming = isTrue(this.state.streaming);
			const collapsed = this.state.display === 'collapsed';
			// A collapsed block stays shut. Ending a preview stream closes it
			// even when the display write lands in the same turn.
			const shouldOpen = !collapsed && streaming;
			if (collapsed && !streaming) {
				if (isTrue(this.state.expanded)) {
					this.state.expanded = false;
				}
			} else if (this.state.expanded !== shouldOpen) {
				this.state.expanded = shouldOpen;
			}
		}
		this.syncPhraseTimer();
		this.followBody();
	}
	get summaryText() {
		if (isTrue(this.state.streaming) && this.state.display === 'fixedScrolling') {
			return 'Thinking';
		}
		if (isTrue(this.state.streaming) && isEmpty(this.state.label)) {
			return this.state.phrase || 'Thinking';
		}
		const title = this.state.label || 'Reasoning';
		return settledReasoningTitle(title, this.state.display, this.state.text, this.state.durationMs, this.state.streaming);
	}
	/*
	 * The words a running thought shows after the separator: the host's label,
	 * Thinking for a scrolling block, else the rotating working line. They read
	 * no streaming flag, so they stay while the line folds away at the end.
	 */
	workingText() {
		if (!isEmpty(this.state.label)) {
			return this.state.label;
		}
		if (this.state.display === 'fixedScrolling') {
			return 'Thinking';
		}
		return this.state.phrase || 'Thinking';
	}
	workingShown() {
		return isTrue(this.state.streaming);
	}
	// A folded line keeps its words for the fold, so it leaves the accessibility tree while folded.
	workingFolded() {
		return !this.workingShown();
	}
	hasBody() {
		return !isEmpty(String(this.state.text ?? '').trim());
	}
	/*
	 * One line of the thought for the closed summary: the first line once it
	 * settles, and the newest line while it streams. The words stay bound while
	 * the block opens, so the preview fades out with them.
	 */
	previewText() {
		return previewLine(this.state.text, isTrue(this.state.streaming));
	}
	previewShown() {
		return !isTrue(this.state.expanded) && this.hasBody();
	}
	handleToggle(domEvent) {
		// Mirror <details open> back. A reflected ?open write re-enters this handler.
		const next = Boolean(domEvent.target.open);
		if (next && !this.hasBody()) {
			if (this.state.expanded) {
				this.state.expanded = false;
			}
			return;
		}
		if (next === this.state.expanded) {
			return;
		}
		this.readerSet = true;
		this.state.expanded = next;
		this.emit('ai-reasoning:toggle', {
			open: next,
		});
	}
	syncPhraseTimer() {
		const spin = isTrue(this.state.streaming) && isEmpty(this.state.label) && this.state.display !== 'fixedScrolling';
		if (spin && noValue(this.phraseInterval)) {
			this.rotatePhrase(this);
			this.phraseInterval = this.addInterval(this.rotatePhrase, PHRASE_INTERVAL_MS);
			return;
		}
		if (!spin) {
			this.clearPhraseTimer();
		}
	}
	clearPhraseTimer() {
		if (noValue(this.phraseInterval)) {
			return;
		}
		this.stopInterval(this.phraseInterval);
		this.phraseInterval = null;
	}
	rotatePhrase(component) {
		const host = component || this;
		if (!hasPool(host.categoryPool)) {
			host.categoryPool = buildPhrasePool(host.state.category, host.state.phrases, host.state.phraseMode);
		}
		const draw = takeWorkingPhrase(
			host.categoryPool,
			Math.random(),
			Math.random(),
			funAllowed(host.state.phrases, host.state.phraseMode)
		);
		host.categoryPool = draw.pool;
		if (draw.phrase) {
			host.state.phrase = draw.phrase;
		}
	}
	followBody() {
		if (this.state.display !== 'fixedScrolling' || !isTrue(this.state.streaming)) {
			return;
		}
		this.stick.follow(this.refs.body);
	}
	handleBodyScroll() {
		this.stick.noteScroll(this.refs.body);
	}
	bodyBlocksPart() {
		return this.each(this.bodyBlocks.rows(this.state.text), textBlockRow);
	}
	render() {
		this.html`
			<details class="ai-reasoning" data-chat-row data-display=${this.state.display} ?open=${this.state.expanded} @toggle=${this.handleToggle}>
				<summary class="ai-reasoning-summary" data-chat-summary data-chat-toggle data-direction="row" data-align="center" data-gap="sm">
					<ui-icon class=${classList('ai-reasoning-brain', {
						'animation-pulse': isTrue(this.state.streaming),
					})} role="img" aria-label=${this.summaryText} tooltip=${this.summaryText} .state.name=${'brain'} .state.size=${'sm'}></ui-icon>
					<span class="ai-reasoning-rule" aria-hidden="true"></span>
					<span class="ai-reasoning-working" data-collapse="inline" data-collapse-fade ?data-open=${this.workingShown} ?inert=${this.workingFolded}>
						<span data-collapse-inner>
							<span class=${classList('ai-reasoning-label', {
								'animation-shimmer': isTrue(this.state.streaming),
							})}>${this.workingText}</span>
						</span>
					</span>
					<span class="ai-reasoning-preview truncate" ?data-shown=${this.previewShown}>${this.previewText}</span>
					<ui-icon class="ai-reasoning-chevron" data-chat-chevron .state.name=${'chevron-down'} .state.size=${'sm'}></ui-icon>
				</summary>
				<div #body class="ai-reasoning-body" data-chat-pad ?inert=${!this.state.expanded} @scroll=${this.handleBodyScroll}>${this.bodyBlocksPart}</div>
			</details>
		`;
	}
}
function hasPool(pool) {
	return isArray(pool) && pool.length > 0;
}
/**
 * The first or the last line of a thought that has words, with its runs of
 * space folded to one, capped at PREVIEW_CHARS.
 * @param {unknown} text - the thought
 * @param {boolean} newest - true takes the last line, false the first
 * @returns {string} the line, or '' when the thought has no words
 */
function previewLine(text, newest) {
	if (!isString(text)) {
		return '';
	}
	// Read line by line from the chosen end, so a streaming thought is not split whole on every write.
	if (newest) {
		return lastWordsLine(text);
	}
	return firstWordsLine(text);
}
function firstWordsLine(text) {
	const textLength = text.length;
	for (let start = 0; start <= textLength; start = breakAfter(text, start) + 1) {
		const line = foldedLine(text.slice(start, breakAfter(text, start)));
		if (line.length > 0) {
			return truncateText(line, PREVIEW_CHARS);
		}
	}
	return '';
}
function lastWordsLine(text) {
	for (let end = text.length; end >= 0; end = breakBefore(text, end)) {
		const line = foldedLine(text.slice(breakBefore(text, end) + 1, end));
		if (line.length > 0) {
			return truncateText(line, PREVIEW_CHARS);
		}
	}
	return '';
}
// The index of the first line break at or after `index`, or the text's length.
function breakAfter(text, index) {
	const found = text.indexOf('\n', index);
	if (found < 0) {
		return text.length;
	}
	return found;
}
// The index of the last line break before `index`, or -1.
function breakBefore(text, index) {
	if (index <= 0) {
		return -1;
	}
	return text.lastIndexOf('\n', index - 1);
}
// A line with its runs of space folded to one.
function foldedLine(line) {
	return line.replace(/\s+/g, ' ').trim();
}
customElements.define('ui-ai-reasoning', UIAiReasoning);
