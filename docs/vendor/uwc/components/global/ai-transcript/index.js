/**
 * <i0-component name="ai-transcript" tag="ui-ai-transcript" version="1.1.0">
 *
 * NAME: ai-transcript
 * TAG: ui-ai-transcript
 * VERSION: 1.1.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A long AI session in a box that follows its end, drawing only the
 * entries near the view so a chat of any length stays fast.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-transcript .state.items=${entries} .state.maxHeight=${'28rem'}></ui-ai-transcript>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiTranscript } from './index.js';
 *   const transcript = new UIAiTranscript();
 *   transcript.state.maxHeight = '28rem';
 *   transcript.state.items = [{ id: 'm1', author: 'user', content: 'Hello' }];
 *   document.body.append(transcript);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-chat
 * ui-ai-session-history
 * ui-ai-session-entry
 * ui-message-scroller
 * ui-scroll-area
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-02
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/ai-new-messages/index.js';
import 'uwc/ai-scroll-bottom/index.js';
import 'uwc/loading-bar/index.js';
import { composeAria, isTrue } from 'uwc';
import { UIAiSessionEntry } from 'uwc/ai-session-history/entry.js';
import { messageInData } from 'uwc/ai-session-history/envelope.js';
import { rafCoalesce, rafCoalesceCancel } from 'uwc/core/dom/rafCoalesce.js';
import {
	isArray,
	isFiniteNumber,
	isFunction,
	isPlainObject,
} from 'uwc/core/utilities.js';
import { UIMessageScroller } from 'uwc/message-scroller/index.js';
import { TRANSCRIPT_LIST } from './listOptions.js';
// Entries per splice, so a long history never spreads past the call stack.
const SPLICE_CHUNK = 4096;
// How far past historyHeight the entries above a reader at the end may run before the oldest drop.
const HISTORY_SLACK = 1.25;
// The transcript only notes a wheel, so the wheel never waits on it to scroll.
const READER_WHEEL = Object.freeze({
	passive: true,
});
/**
 * Insert entries at one index, a chunk per splice, keeping their order.
 * @param {Array} items - The reactive items array.
 * @param {number} start - Where the first entry goes.
 * @param {Array<object>} entries - The entries to insert.
 * @returns {void}
 */
function spliceEntries(items, start, entries) {
	const count = entries.length;
	for (let offset = 0; offset < count; offset += SPLICE_CHUNK) {
		items.splice(start + offset, 0, ...entries.slice(offset, offset + SPLICE_CHUNK));
	}
}
/**
 * How many of the entries the reader sees. The rows hide an entry whose
 * hidden flag is set.
 * @param {Array<object>} entries - Entries just added.
 * @returns {number} The count that shows.
 */
function shownCount(entries) {
	const count = entries.length;
	let shown = 0;
	for (let index = 0; index < count; index += 1) {
		if (!entries[index]?.hidden) {
			shown += 1;
		}
	}
	return shown;
}
/*
 * `<ui-ai-transcript>` — a long AI session in a box that follows its end.
 * The thread family's scroll area does the scrolling and the follow. This
 * component windows the session entries, batches streamed text to one write
 * a frame, and counts what arrives below a reader who scrolled up.
 */
export class UIAiTranscript extends UIMessageScroller {
	static url = import.meta.url;
	static styles = {
		aiTranscript: './index.css',
	};
	static state = {
		aria: {},
		// The cursor that loads the entries older than this one, so any entry can be the first one kept.
		cursorOf: null,
		// Pixels of entries a reader at the end keeps above it. 0 keeps every entry.
		historyHeight: 0,
		// Pages of the session. The newest opens it, and older ones load as the reader goes up.
		loader: null,
		// A transcript fills the box it is given. A length bounds it instead.
		maxHeight: '',
		// Entries that arrived below a reader who scrolled up. The chip jumps to them.
		newCount: 0,
	};
	// Streamed text that waits for the next frame, by entry key.
	pendingText = new Map();
	// Whether the reader is at the end, as the scroll area last reported its edges.
	readerAtEnd = true;
	onConnect() {
		super.onConnect();
		this.syncLoader();
		this.observe([
			'loader',
			'cursorOf',
		], this.syncLoader);
	}
	onRendered() {
		this.attachLoader();
	}
	onMount() {
		super.onMount();
		this.bindScrollBottom();
		this.addEvent('wheel', this.handleReaderInput, this.refs.area, READER_WHEEL);
	}
	onDisconnect() {
		this.flushText();
		rafCoalesceCancel(this);
	}
	/*
	 * The jump button scrolls this transcript's own box. Left to find a
	 * scroller itself, it takes the one with the most travel, often the page.
	 */
	bindScrollBottom() {
		const box = this.refs.area?.scrollingElement();
		if (box) {
			this.refs.scrollbottom?.setScrollTarget(box);
		}
	}
	/*
	 * A loader makes the transcript a window over a longer session. The engine
	 * opens it on the newest page and puts each older page above. A new loader
	 * is another session: the engine starts it over, and the view takes its end.
	 */
	syncLoader() {
		const loader = this.state.loader;
		if (!isFunction(loader)) {
			return;
		}
		const engine = this.collection('items');
		const swapped = isFunction(engine?.config.loader) && engine.config.loader !== loader;
		this.collection('items', {
			loader,
			cursorOf: this.state.cursorOf,
			anchor: 'end',
			// An older page starts loading a screen before the reader reaches the top.
			prefetch: '100%',
		});
		if (swapped) {
			this.state.newCount = 0;
			this.scrollToEnd();
		}
		// A loader set after the first render has no onRendered to attach it.
		if (!engine && this.isRendered) {
			this.attachLoader();
		}
	}
	// The sentinel above the rows loads the next older page when it comes into view.
	attachLoader() {
		this.collection('items')?.attach({
			sentinel: this.refs.sentinel,
		});
	}
	/*
	 * A wheel, a press or a key in the box is the reader at work. Older pages
	 * wait for it: a first paint or a growing row can report the box short of
	 * its end with no reader there at all.
	 */
	handleReaderInput() {
		this.collection('items')?.armPrior();
	}
	/*
	 * A reader at the end keeps historyHeight pixels of entries above it. Once
	 * they run a quarter past it, the oldest drop back to it, and the loader
	 * brings them back when the reader goes up.
	 */
	trimHistory() {
		const height = this.state.historyHeight;
		const engine = this.collection('items');
		if (!engine || !isFiniteNumber(height) || height <= 0 || this.readerAtEnd !== true) {
			return;
		}
		const list = this.list('items');
		if (!list || list.keyAtDistance(height * HISTORY_SLACK, 'end') === null) {
			return;
		}
		const itemKey = list.keyAtDistance(height, 'end');
		if (itemKey !== null) {
			engine.trim(itemKey);
		}
	}
	/**
	 * Add entries after the last one. While the reader has scrolled up, the
	 * ones that show count on the new-messages chip. A reader at the end keeps
	 * only historyHeight of the entries above.
	 * @param {Array<object>} entries - Session entries or bare chat items.
	 * @returns {void}
	 */
	appendItems(entries) {
		if (!isArray(entries) || entries.length === 0) {
			return;
		}
		spliceEntries(this.state.items, this.state.items.length, entries);
		if (!this.readerAtEnd) {
			this.state.newCount += shownCount(entries);
			return;
		}
		this.trimHistory();
	}
	/**
	 * Add older entries before the first one. With a loader, older entries
	 * come only through it, so this adds nothing.
	 * @param {Array<object>} entries - Session entries or bare chat items, oldest first.
	 * @returns {void}
	 */
	prependItems(entries) {
		if (isFunction(this.state.loader) || !isArray(entries) || entries.length === 0) {
			return;
		}
		spliceEntries(this.state.items, 0, entries);
	}
	/**
	 * Write fields onto one entry, one field at a time, so only its row
	 * repaints. Streamed text that waits for a frame lands first.
	 * @param {*} itemKey - The entry's key (its key or id).
	 * @param {object} patch - Fields to write.
	 * @returns {void}
	 */
	updateItem(itemKey, patch) {
		if (!isPlainObject(patch)) {
			return;
		}
		this.flushText();
		const index = this.indexOfKey(itemKey);
		if (index === -1) {
			return;
		}
		const item = this.state.items[index];
		const fields = Object.keys(patch);
		const fieldCount = fields.length;
		for (let slot = 0; slot < fieldCount; slot += 1) {
			item[fields[slot]] = patch[fields[slot]];
		}
	}
	/**
	 * Add streamed text to one message. Chunks that arrive within a frame
	 * land as one write, so the row repaints once a frame however fast the
	 * tokens come.
	 * @param {*} itemKey - The message entry's key (its key or id).
	 * @param {string} chunk - Text to add to the end of its content.
	 * @returns {void}
	 */
	appendText(itemKey, chunk) {
		const text = String(chunk ?? '');
		if (text === '') {
			return;
		}
		const pending = this.pendingText;
		pending.set(itemKey, `${pending.get(itemKey) ?? ''}${text}`);
		rafCoalesce(this, this.flushText);
	}
	/**
	 * Write the streamed text that waits for a frame.
	 * @returns {void}
	 */
	flushText() {
		const pending = this.pendingText;
		if (pending.size === 0) {
			return;
		}
		pending.forEach(this.writeText, this);
		pending.clear();
	}
	/**
	 * Add text to the end of one message's content. An envelope keeps its
	 * body in data, and a bare chat item on itself.
	 * @param {string} text - The text that waited.
	 * @param {*} itemKey - The message entry's key.
	 * @returns {void}
	 */
	writeText(text, itemKey) {
		const index = this.indexOfKey(itemKey);
		if (index === -1) {
			return;
		}
		const item = this.state.items[index];
		const body = messageInData(item) && isPlainObject(item.data) ? item.data : item;
		body.content = `${body.content ?? ''}${text}`;
	}
	/**
	 * Source index of the entry with this key, or -1.
	 * @param {*} itemKey - The entry's key (its key or id).
	 * @returns {number} The index, or -1.
	 */
	indexOfKey(itemKey) {
		return this.list('items')?.indexOfKey(itemKey) ?? -1;
	}
	/**
	 * Bring the entry with this key into view. Older pages may then load
	 * above it, as they do for a reader who scrolls there.
	 * @param {*} itemKey - The entry's key (its key or id).
	 * @returns {void}
	 */
	scrollToKey(itemKey) {
		this.collection('items')?.armPrior();
		this.list('items')?.scrollToKey(itemKey);
	}
	/*
	 * Only this transcript's own box: a row can hold a scroll area of its own.
	 * A box that follows its end has the reader there until they scroll up:
	 * a row that grew before the follow reads short of the end for a frame.
	 * A reader back at the end clears the chip, and the entries far above may drop.
	 */
	handleEdges(domEvent) {
		if (domEvent.detail?.source !== this.refs.area) {
			return;
		}
		const wasAtEnd = this.readerAtEnd;
		this.readerAtEnd = this.refs.area?.followsEnd() === true || domEvent.detail?.data?.canScrollBlockEnd !== true;
		if (!this.readerAtEnd) {
			return;
		}
		if (this.state.newCount !== 0) {
			this.state.newCount = 0;
		}
		if (!wasAtEnd) {
			this.trimHistory();
		}
	}
	handleNewMessagesClick() {
		this.state.newCount = 0;
		this.scrollToEnd();
	}
	/*
	 * The jump button's press goes through the area, which takes the follow
	 * back and lands on the end at once. The button's own eased scroll aims
	 * at the end as it stood at the press, and a row still growing below,
	 * or one measured as it mounts, leaves it short of the end.
	 */
	handleJumpClick(domEvent) {
		if (domEvent.detail?.data?.direction !== 'bottom') {
			return;
		}
		domEvent.preventDefault();
		this.scrollToEnd();
	}
	/**
	 * The log's name is Conversation unless the caller names it.
	 * @returns {object} Normalized aria suffix map.
	 */
	transcriptAria() {
		return composeAria({
			label: 'Conversation',
		}, this.state.aria, null);
	}
	// The bar shows while a page of the session loads.
	historyIdle() {
		return this.state.itemsStatus?.loading !== true;
	}
	// Only a transcript with a loader has pages to wait for.
	historyBar() {
		if (!isFunction(this.state.loader)) {
			return '';
		}
		return this.htmlElement`<div class="ai-transcript-head"><ui-loading-bar class="ai-transcript-loading" ?hidden=${this.historyIdle} .state.size=${'xs'} .state.segmentShape=${'none'} .state.variant=${'glow'}></ui-loading-bar></div>`;
	}
	render() {
		this.html`
			<ui-scroll-area #area class="ai-transcript-area" .state.maxHeight=${this.state.maxHeight} .state.fade=${'none'} .state.stickEnd=${isTrue(this.state.stick)} @scroll-area:edges=${this.handleEdges} @pointerdown=${this.handleReaderInput} @keydown=${this.handleReaderInput}>
				<div class="ai-transcript" data-direction="column">
					${this.historyBar}
					<div class="ai-transcript-sentinel" #sentinel aria-hidden="true"></div>
					<div class="ai-transcript-rows" role="log" aria=${this.transcriptAria} data-direction="column" data-gap="sm">${this.filter('items', UIAiSessionEntry, 'hidden', TRANSCRIPT_LIST)}</div>
					<div class="ai-transcript-float" data-direction="column" data-align="center" data-justify="end" data-gap="xs">
						<ui-ai-new-messages .state.count=${this.state.newCount} @ai-new-messages:click=${this.handleNewMessagesClick}></ui-ai-new-messages>
						<ui-ai-scroll-bottom #scrollbottom @scroll-to:click=${this.handleJumpClick}></ui-ai-scroll-bottom>
					</div>
				</div>
			</ui-scroll-area>
		`;
	}
}
customElements.define('ui-ai-transcript', UIAiTranscript);
