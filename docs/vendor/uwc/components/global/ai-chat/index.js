/**
 * <i0-component name="ai-chat" tag="ui-ai-chat" version="1.4.0">
 *
 * NAME: ai-chat
 * TAG: ui-ai-chat
 * VERSION: 1.4.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A live chat. The log is one row per item. A bare item is a message.
 * manual emits ai-chat:submit and does not open a stream. Clear empties
 * the log and emits ai-chat:clear.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-chat
 *   .state.manual=${true}
 *   .state.heading=${'Atlas'}
 *   .state.placeholder=${'Ask'}
 *   @ai-chat:submit=${this.handleSubmit}
 *   @ai-chat:clear=${this.handleClear}></ui-ai-chat>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-chat:submit detail.data is text.
 * // ai-chat:clear detail.data has no fields. The composer clears its own draft. The event carries the text.
 * static state = {
 *   sent: '',
 *   cleared: false,
 * };
 * handleSubmit(domEvent) {
 *   this.state.sent = domEvent.detail.data.text;
 * }
 * handleClear(domEvent) {
 *   this.state.cleared = true;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-chat:status { status:string }
 * ai-chat:error { message:string, kind:string }
 * ai-chat:turn-complete { id:string, content:string, reasoning:string }
 * ai-chat:submit { text:string }
 * ai-chat:clear
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-02
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/status-indicator/index.js';
import 'uwc/empty-state/index.js';
import 'uwc/ai-suggestions/index.js';
import 'uwc/ai-typing/index.js';
import 'uwc/ai-error/index.js';
import 'uwc/ai-export/index.js';
import 'uwc/ai-scroll-bottom/index.js';
import 'uwc/ai-new-messages/index.js';
import 'uwc/ai-model-select/index.js';
import 'uwc/ai-usage/index.js';
import 'uwc/ai-prompt/index.js';
import { isTrue, WebComponent } from 'uwc';
import { UIAiSessionEntry } from 'uwc/ai-session-history/entry.js';
import { isMessageEntry, messageTurn } from 'uwc/ai-session-history/envelope.js';
import { TRANSCRIPT_LIST } from 'uwc/ai-transcript/listOptions.js';
import { rafCoalesce, rafCoalesceCancel } from 'uwc/core/dom/rafCoalesce.js';
import { ResizeWatch } from 'uwc/core/dom/resizeWatch.js';
import { StickToBottom } from 'uwc/core/dom/stickToBottom.js';
import { isArray, isPlainObject } from 'uwc/core/utilities.js';
import { probeModels, streamChat } from './bridge.js';
function approvalPending(items) {
	if (!isArray(items)) {
		return false;
	}
	const count = items.length;
	for (let index = 0; index < count; index += 1) {
		const item = items[index];
		if (!isPlainObject(item) || item.kind !== 'approval') {
			continue;
		}
		const data = isPlainObject(item.data) ? item.data : item;
		if (!data.decided) {
			return true;
		}
	}
	return false;
}
const HEALTH_TIMEOUT_MS = 2500;
export class UIAiChat extends WebComponent {
	static url = import.meta.url;
	static styles = {
		chat: './index.css',
	};
	static state = {
		// Base URL `…/v1`; the transport derives /chat/completions + /models.
		endpoint: '',
		// Payload model id (not the DOM `model` global — state key only).
		model: 'local-model',
		// Optional [{ value, label }] for the header model picker; empty = hidden.
		modelItems: [],
		systemPrompt: '',
		heading: 'AI CHAT',
		placeholder: 'Send a message…',
		emptyHeading: 'Start a conversation',
		emptyHint: 'Ask anything. Answers stream live.',
		// Optional starter chips shown when the log is empty.
		suggestions: [],
		// true → emit ai-chat:submit and run NO built-in transport (full override).
		manual: false,
		items: [],
		inputValue: '',
		streaming: false,
		// Streaming started but no content token yet (shows typing chrome).
		waiting: false,
		// offline | checking | connecting | online
		status: 'offline',
		error: '',
		// error | rate-limit | quota | offline — surface for <ui-ai-error>
		errorKind: 'error',
		// Sticky "N new" chip; parent/logic increments when scrolled up.
		newMessageCount: 0,
		// Optional usage meter (0 / null = hidden fields).
		promptTokens: 0,
		completionTokens: 0,
		totalTokens: 0,
		usageCost: null,
		// Context window in tokens. 0 hides the fill on ui-ai-usage.
		usageLimit: 0,
		followUps: [],
		// full shows the header. compact is the anchored composer.
		chrome: 'full',
		// false keeps every row in the DOM. 'virtual' windows the rows and writes streamed text once a frame.
		transcript: false,
		disabled: false,
	};
	controller = null;
	healthController = null;
	messageSeq = 0;
	streamingMessageId = null;
	hasProbed = false;
	streamContent = '';
	streamReasoning = '';
	// Streamed fields that wait for the next frame in a windowed transcript, or null.
	pendingStream = null;
	// Pin-to-bottom for the message log. The same helper ui-terminal-output uses.
	stick = new StickToBottom();
	// The windowed rows' size watch, or null. Default rows have no box to watch.
	rowsWatch = null;
	onMount() {
		// Pin the log to the newest message when the user is already at bottom.
		this.observeAsync('items', this.handleLogScroll);
		this.bindScrollBottom();
		this.watchRows();
		if (this.state.endpoint) {
			this.checkConnection();
		}
	}
	onRender() {
		this.bindScrollBottom();
		this.watchRows();
	}
	onDisconnect() {
		this.rowsWatch?.disconnect();
		this.flushStream();
		rafCoalesceCancel(this);
		this.controller?.abort();
		this.controller = null;
		this.healthController?.abort();
		this.healthController = null;
		this.state.streaming = false;
		this.state.waiting = false;
	}
	get clearDisabled() {
		return this.state.items.length === 0 && !this.state.streaming;
	}
	/*
	 * ui-ai-export keeps the items array by reference. A same-array assign
	 * does not re-render it, so emptiness has to cross as its own boolean.
	 */
	get exportDisabled() {
		return this.state.items.length === 0;
	}
	// Final-condition getters: each optional part is in the DOM only while its getter is false.
	get emptyHidden() {
		return this.state.items.length > 0 || this.state.streaming;
	}
	get modelSelectHidden() {
		return this.state.modelItems.length === 0;
	}
	isPromptLocked() {
		if (isTrue(this.state.disabled)) {
			return true;
		}
		return approvalPending(this.state.items);
	}
	isFollowUpsHidden() {
		if (isTrue(this.state.streaming)) {
			return true;
		}
		if (!isArray(this.state.followUps) || this.state.followUps.length === 0) {
			return true;
		}
		if (!isArray(this.state.items) || this.state.items.length === 0) {
			return true;
		}
		return false;
	}
	isChromeHidden() {
		return this.state.chrome === 'compact';
	}
	get usageHidden() {
		const limit = Number(this.state.usageLimit);
		if (Number.isFinite(limit) && limit > 0) {
			return false;
		}
		return !this.state.totalTokens && !this.state.promptTokens && !this.state.completionTokens && this.state.usageCost == null;
	}
	bindScrollBottom() {
		const logEl = this.refs.log;
		const scroller = this.refs.scrollbottom;
		if (logEl && scroller?.setScrollTarget) {
			scroller.setScrollTarget(logEl);
		}
	}
	handleLogScroll() {
		this.stick.follow(this.refs.log);
		// The row is not in layout yet. Follow again on the next turn.
		// The scroll that assignment fires is ignored inside StickToBottom.
		this.armFollow();
	}
	armFollow() {
		if (this.followHandle) {
			this.followHandle.run();
			return;
		}
		this.followHandle = this.setTimeout(UIAiChat.followLog, 32);
	}
	static followLog(host) {
		const log = host.refs?.log;
		if (!log) {
			return;
		}
		log.getBoundingClientRect();
		host.stick.follow(log);
	}
	handleLogUserScroll() {
		const logEl = this.refs.log;
		if (!logEl) {
			return;
		}
		const pinned = this.stick.noteScroll(logEl);
		if (pinned && this.state.newMessageCount) {
			this.state.newMessageCount = 0;
		}
	}
	// ── message model ──────────────────────────────────────────────────────
	nextId() {
		this.messageSeq += 1;
		return `m${this.messageSeq}`;
	}
	findMessage(id) {
		const list = this.state.items;
		for (let index = list.length - 1; index >= 0; index -= 1) {
			if (list[index].id === id) {
				return index;
			}
		}
		return -1;
	}
	appendMessage(role, content, opts) {
		const id = this.nextId();
		const msg = {
			id,
			// `role` feeds the model payload; `author` feeds <ui-ai-message>'s
			// display state (its key dodges the native `role` prop footgun).
			role,
			author: role,
			content,
			reasoning: '',
		};
		if (opts?.hidden) {
			msg.hidden = true;
		}
		if (opts?.streaming) {
			msg.streaming = true;
		}
		this.state.items.push(msg);
		if (!this.stick.pinned && role === 'assistant') {
			this.state.newMessageCount += 1;
		}
		return id;
	}
	appendEntry(kind, data, opts) {
		const id = opts?.id ? String(opts.id) : this.nextId();
		const item = {
			id,
			kind,
			data: isPlainObject(data) ? data : {},
		};
		if (opts?.hidden) {
			item.hidden = true;
		}
		if (opts && Object.hasOwn(opts, 'time')) {
			item.time = opts.time;
		}
		this.state.items.push(item);
		return id;
	}
	patchEntry(id, dataPatch) {
		const index = this.findMessage(id);
		if (index < 0) {
			return;
		}
		const item = this.state.items[index];
		const current = isPlainObject(item.data) ? item.data : {};
		const patch = isPlainObject(dataPatch) ? dataPatch : {};
		this.state.items[index] = {
			...item,
			data: {
				...current,
				...patch,
			},
		};
	}
	patchMessage(id, patch) {
		const index = this.findMessage(id);
		if (index < 0) {
			return;
		}
		this.state.items[index] = {
			...this.state.items[index],
			...patch,
		};
	}
	// ── public driving API (used internally + by manual-mode consumers) ─────
	beginAssistant() {
		const id = this.appendMessage('assistant', '', {
			streaming: true,
		});
		this.streamingMessageId = id;
		this.streamContent = '';
		this.streamReasoning = '';
		this.state.waiting = true;
		return id;
	}
	streamToken(id, delta) {
		this.streamContent += delta;
		if (this.state.waiting) {
			this.state.waiting = false;
		}
		this.writeStream(id, 'content', this.streamContent);
		this.markOnline();
	}
	streamThinking(id, delta) {
		this.streamReasoning += delta;
		if (this.state.waiting) {
			this.state.waiting = false;
		}
		this.writeStream(id, 'reasoning', this.streamReasoning);
		this.markOnline();
	}
	/**
	 * Hand one streamed field to its message. The default patches the message
	 * on every token. A windowed transcript keeps the latest text and writes
	 * it in place once a frame, so only the streaming row repaints.
	 * @param {string} id - The message id.
	 * @param {string} field - content or reasoning.
	 * @param {string} text - The whole text so far.
	 * @returns {void}
	 */
	writeStream(id, field, text) {
		if (this.transcriptMode() === false) {
			this.patchMessage(id, {
				[field]: text,
			});
			return;
		}
		if (this.pendingStream?.id !== id) {
			this.flushStream();
			this.pendingStream = {
				id,
				fields: {},
			};
		}
		this.pendingStream.fields[field] = text;
		rafCoalesce(this, this.flushStream);
	}
	/**
	 * Write the streamed fields that wait for a frame, in place.
	 * @returns {void}
	 */
	flushStream() {
		const pending = this.pendingStream;
		if (!pending) {
			return;
		}
		this.pendingStream = null;
		const index = this.findMessage(pending.id);
		if (index < 0) {
			return;
		}
		const item = this.state.items[index];
		const fields = Object.keys(pending.fields);
		const fieldCount = fields.length;
		for (let slot = 0; slot < fieldCount; slot += 1) {
			item[fields[slot]] = pending.fields[fields[slot]];
		}
	}
	finishAssistant(id) {
		this.flushStream();
		if (this.streamingMessageId === id) {
			this.streamingMessageId = null;
		}
		this.state.waiting = false;
		const index = this.findMessage(id);
		if (index < 0) {
			return;
		}
		const msg = this.state.items[index];
		if (isTrue(msg?.hidden)) {
			this.patchMessage(id, {
				streaming: false,
			});
			return;
		}
		const content = String(msg?.content ?? '').trim();
		const reasoning = String(msg?.reasoning ?? '').trim();
		if (!content && !reasoning) {
			this.state.items.splice(index, 1);
			if (this.state.newMessageCount > 0) {
				this.state.newMessageCount -= 1;
			}
			return;
		}
		this.patchMessage(id, {
			streaming: false,
		});
	}
	setStatus(connectionStatus) {
		if (this.state.status === connectionStatus) {
			return;
		}
		this.state.status = connectionStatus;
		this.emit('ai-chat:status', {
			status: connectionStatus,
		});
	}
	setError(text, kind) {
		this.state.error = text;
		if (kind) {
			this.state.errorKind = kind;
		}
		if (text) {
			this.emit('ai-chat:error', {
				message: text,
				kind: this.state.errorKind,
			});
		}
	}
	markOnline() {
		this.setStatus('online');
	}
	// ── high-level send API ─────────────────────────────────────────────────
	sendMessage(text) {
		const trimmed = String(text ?? '').trim();
		if (!trimmed) {
			return;
		}
		this.appendMessage('user', trimmed);
		this.runTurn();
	}
	continueWith(role, content, opts) {
		// Inject a follow-up turn — a tool reply (hidden) or a priming nudge.
		this.appendMessage(role, content, opts);
		this.runTurn();
	}
	buildPayload() {
		const out = [];
		if (this.state.systemPrompt) {
			out.push({
				role: 'system',
				content: this.state.systemPrompt,
			});
		}
		const list = this.state.items;
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			const item = list[index];
			if (!isMessageEntry(item)) {
				continue;
			}
			out.push(messageTurn(item));
		}
		return {
			model: this.state.model,
			items: out,
			stream: true,
		};
	}
	async runTurn() {
		this.state.streaming = true;
		this.state.error = '';
		this.setStatus('connecting');
		const controller = new AbortController();
		this.controller = controller;
		// Build BEFORE the placeholder so the empty assistant turn isn't sent.
		const payload = this.buildPayload();
		const assistantId = this.beginAssistant();
		try {
			await streamChat({
				url: this.state.endpoint,
				payload,
				signal: controller.signal,
				thisArg: this,
				onContent: this.handleStreamContent,
				onReasoning: this.handleStreamReasoning,
			});
		} catch (streamError) {
			this.handleStreamError(streamError);
			this.finishAssistant(assistantId);
			return;
		}
		this.state.streaming = false;
		this.controller = null;
		this.setStatus('online');
		this.finishAssistant(assistantId);
		this.emit('ai-chat:turn-complete', {
			id: assistantId,
			content: this.streamContent,
			reasoning: this.streamReasoning,
		});
	}
	handleStreamContent(delta, host) {
		const component = host || this;
		component.streamToken(component.streamingMessageId, delta);
	}
	handleStreamReasoning(delta, host) {
		const component = host || this;
		component.streamThinking(component.streamingMessageId, delta);
	}
	handleStreamError(streamError) {
		this.state.streaming = false;
		this.state.waiting = false;
		this.controller = null;
		if (streamError?.name === 'AbortError') {
			return;
		}
		this.setStatus('offline');
		const text = streamError?.message ?? 'Stream failed';
		const lower = text.toLowerCase();
		let kind = 'error';
		if (lower.includes('rate') || lower.includes('429')) {
			kind = 'rate-limit';
		} else if (lower.includes('quota') || lower.includes('billing')) {
			kind = 'quota';
		} else if (lower.includes('network') || lower.includes('fetch') || lower.includes('offline')) {
			kind = 'offline';
		}
		this.setError(text, kind);
	}
	async checkConnection() {
		this.healthController?.abort();
		const controller = new AbortController();
		this.healthController = controller;
		if (!this.state.endpoint) {
			this.setStatus('offline');
			return false;
		}
		// Surface the transient 'checking' only on the first probe.
		if (!this.hasProbed) {
			this.hasProbed = true;
			this.setStatus('checking');
		}
		const abortTimer = this.setTimeout(() => {
			controller.abort();
		}, HEALTH_TIMEOUT_MS);
		const online = await probeModels(this.state.endpoint, controller.signal);
		abortTimer.clear();
		// A newer probe superseded this one — let its result stand.
		if (this.healthController !== controller) {
			return this.state.status === 'online';
		}
		this.healthController = null;
		this.setStatus(online ? 'online' : 'offline');
		return online;
	}
	// ── composer ───────────────────────────────────────────────────────────
	handleSend() {
		const text = this.state.inputValue.trim();
		if (!text) {
			return;
		}
		this.state.inputValue = '';
		this.state.error = '';
		this.emit('ai-chat:submit', {
			text,
		});
		// Manual mode: the consumer owns the turn (it heard ai-chat:submit).
		if (this.state.manual) {
			return;
		}
		this.appendMessage('user', text);
		this.runTurn();
	}
	handlePromptSubmit(domEvent) {
		const text = String(domEvent.detail?.data?.value ?? '').trim();
		if (!text) {
			return;
		}
		this.state.inputValue = text;
		this.handleSend();
	}
	handleSubmit() {
		if (this.state.streaming) {
			this.handleAbort();
			return;
		}
		this.handleSend();
	}
	handleAbort() {
		this.controller?.abort();
		this.controller = null;
		this.state.streaming = false;
		this.state.waiting = false;
		if (this.streamingMessageId) {
			this.finishAssistant(this.streamingMessageId);
		}
	}
	handleClear() {
		this.clear();
	}
	handleSuggestion(domEvent) {
		const text = domEvent.detail?.data?.value ?? domEvent.detail?.data?.label ?? '';
		if (!text) {
			return;
		}
		this.state.inputValue = text;
		this.handleSend();
	}
	handleModelChange(domEvent) {
		const next = domEvent.detail?.data?.value ?? '';
		if (next) {
			this.state.model = next;
		}
	}
	handleErrorRetry() {
		this.state.error = '';
		if (this.state.endpoint) {
			this.checkConnection();
		}
	}
	handleErrorDismiss() {
		this.state.error = '';
	}
	handleNewMessagesClick() {
		this.stick.pin();
		this.state.newMessageCount = 0;
		this.handleLogScroll();
	}
	/*
	 * A windowed log grows after the write that followed it, as the rows it
	 * mounts are measured. Watching the rows' size follows that growth while
	 * the log is pinned.
	 */
	watchRows() {
		this.rowsWatch?.disconnect();
		const rows = this.transcriptMode() === 'virtual' ? this.refs.rows : null;
		if (!rows) {
			return;
		}
		this.rowsWatch ??= new ResizeWatch(this, 'onRowsResize');
		this.rowsWatch.observe(rows);
	}
	onRowsResize() {
		this.stick.follow(this.refs.log);
	}
	/*
	 * In a windowed log the jump button's eased scroll aims at the end as it
	 * stood at the press, and rows measured as they mount move the end on.
	 * The press pins the follow instead, as the new-messages chip does.
	 */
	handleJumpClick(domEvent) {
		if (this.transcriptMode() !== 'virtual' || domEvent.detail?.data?.direction !== 'bottom') {
			return;
		}
		domEvent.preventDefault();
		this.handleNewMessagesClick();
	}
	// Public: reset the conversation (aborts any in-flight stream).
	clear() {
		this.handleAbort();
		this.state.items = [];
		this.state.error = '';
		this.state.newMessageCount = 0;
		this.stick.pin();
		this.emit('ai-chat:clear', {});
	}
	// Each optional part is in the DOM only while it shows.
	usagePart() {
		if (this.usageHidden) {
			return '';
		}
		return this.htmlElement`
			<ui-ai-usage
				.state.promptTokens=${this.state.promptTokens}
				.state.completionTokens=${this.state.completionTokens}
				.state.totalTokens=${this.state.totalTokens}
				.state.cost=${this.state.usageCost}
				.state.limit=${this.state.usageLimit}></ui-ai-usage>
		`;
	}
	endpointPart() {
		if (!this.state.endpoint) {
			return '';
		}
		return this.htmlElement`<span class="ai-chat-endpoint">${this.state.endpoint}</span>`;
	}
	modelSelectPart() {
		if (this.modelSelectHidden) {
			return '';
		}
		return this.htmlElement`
			<ui-ai-model-select
				.state.value=${this.state.model}
				.state.items=${this.state.modelItems}
				@ai-model-select:change=${this.handleModelChange}></ui-ai-model-select>
		`;
	}
	headerPart() {
		if (this.isChromeHidden()) {
			return '';
		}
		return this.htmlElement`
			<header class="ai-chat-header" data-direction="column" data-gap="xs">
				<div class="ai-chat-titlebar" data-direction="row" data-align="center" data-justify="between">
					<div class="ai-chat-title-group" data-direction="row" data-align="center" data-gap="md">
						<span class="ai-chat-title">${this.state.heading}</span>
						<ui-status-indicator .state.status=${this.state.status}></ui-status-indicator>
					</div>
					<div class="ai-chat-header-actions" data-direction="row" data-wrap data-align="center" data-justify="end" data-gap="xs">
						${this.usagePart}
						<ui-ai-export .state.items=${this.state.items} .state.disabled=${this.exportDisabled} .state.filename=${'ai-chat'}></ui-ai-export>
						<ui-button class="ai-chat-clear" .state.text=${'Clear'} .state.leadicon=${'eraser'} .state.variant=${'ghost'} .state.size=${'xs'} .state.disabled=${this.clearDisabled} @button:click=${this.handleClear}></ui-button>
					</div>
				</div>
				<div class="ai-chat-subheader" data-direction="row" data-wrap data-align="center" data-justify="between" data-gap="sm">
					${this.endpointPart}
					${this.modelSelectPart}
				</div>
			</header>
		`;
	}
	emptyPart() {
		if (this.emptyHidden) {
			return '';
		}
		return this.htmlElement`
			<div class="ai-chat-empty" data-direction="column" data-align="stretch" data-gap="xs">
				<ui-empty-state
					.state.heading=${this.state.emptyHeading}
					.state.hint=${this.state.emptyHint}></ui-empty-state>
				<ui-ai-suggestions
					.state.items=${this.state.suggestions}
					.state.disabled=${this.state.streaming}
					@ai-suggestions:select=${this.handleSuggestion}></ui-ai-suggestions>
			</div>
		`;
	}
	/**
	 * How the log draws its rows: false keeps every row in the DOM, and
	 * 'virtual' windows them.
	 * @returns {false|'virtual'} The mode.
	 */
	transcriptMode() {
		if (this.state.transcript === 'virtual') {
			return 'virtual';
		}
		return false;
	}
	/*
	 * The rows. A windowed list must be its host's only child, so it gets a
	 * column of its own. The default rows sit in a wrapper with no box and
	 * flow in the log as before.
	 */
	rowsPart() {
		if (this.transcriptMode() === 'virtual') {
			return this.htmlElement`<div #rows class="ai-chat-rows" data-direction="column" data-gap="sm">${this.filter('items', UIAiSessionEntry, 'hidden', TRANSCRIPT_LIST)}</div>`;
		}
		return this.htmlElement`<div class="ai-chat-rows">${this.filter('items', UIAiSessionEntry, 'hidden')}</div>`;
	}
	followUpsPart() {
		if (this.isFollowUpsHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-ai-suggestions
				class="ai-chat-follow-ups"
				.state.items=${this.state.followUps}
				.state.disabled=${this.state.streaming}
				@ai-suggestions:select=${this.handleSuggestion}></ui-ai-suggestions>
		`;
	}
	render() {
		this.html`
			<div class="ai-chat" data-direction="column" data-gap="md">
				${this.headerPart}
				<div class="ai-chat-log-wrap" data-direction="column">
					<div #log class="ai-chat-log" data-direction="column" data-gap="sm" @scroll=${this.handleLogUserScroll}>
						${this.emptyPart}
						${this.rowsPart}
						<ui-ai-typing .state.active=${this.state.waiting}></ui-ai-typing>
						${this.followUpsPart}
					</div>
					<div class="ai-chat-log-float" data-direction="column" data-align="center" data-gap="xs">
						<ui-ai-new-messages
							.state.count=${this.state.newMessageCount}
							@ai-new-messages:click=${this.handleNewMessagesClick}></ui-ai-new-messages>
						<ui-ai-scroll-bottom #scrollbottom @scroll-to:click=${this.handleJumpClick}></ui-ai-scroll-bottom>
					</div>
				</div>
				<ui-ai-error
					.state.message=${this.state.error}
					.state.kind=${this.state.errorKind}
					@ai-error:retry=${this.handleErrorRetry}
					@ai-error:dismiss=${this.handleErrorDismiss}></ui-ai-error>
				<footer class="ai-chat-input-row" data-direction="row" data-wrap data-align="stretch" data-gap="sm">
					<ui-ai-prompt
						.state.value=${this.state.inputValue}
						.state.placeholder=${this.state.placeholder}
						.state.streaming=${this.state.streaming}
						.state.disabled=${this.isPromptLocked}
						@ai-prompt:submit=${this.handlePromptSubmit}
						@ai-prompt:stop=${this.handleAbort}></ui-ai-prompt>
				</footer>
			</div>
		`;
	}
}
customElements.define('ui-ai-chat', UIAiChat);
